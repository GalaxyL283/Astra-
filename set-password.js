/* ASTRA NØVA — secure recovery handler with explicit PKCE/implicit link processing. */
(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const cfg = window.ASTRA_CONFIG || {};
  const form = $('#password-form');
  const checking = $('#checking-state');
  const status = $('#password-status');
  const saveButton = $('#save-password-button');
  const recoveryFlagKey = 'astra_password_recovery_verified';

  let supabaseClient = null;
  let recoveryReady = false;
  let recoveryEmail = '';

  function setStatus(message, isError = true) {
    status.textContent = message;
    status.classList.remove('hidden');
    status.setAttribute('role', isError ? 'alert' : 'status');
  }

  function revealPasswordForm(session) {
    if (recoveryReady) return;
    recoveryReady = true;
    recoveryEmail = session?.user?.email || recoveryEmail;
    try { sessionStorage.setItem(recoveryFlagKey, '1'); } catch (_) {}
    checking.hidden = true;
    status.classList.add('hidden');
    form.hidden = false;
    // Remove one-time credentials from the address bar after Supabase stores the session.
    window.history.replaceState({}, document.title, window.location.pathname);
    $('#new-password').focus();
  }

  function showInvalidLink(detail = '') {
    checking.hidden = true;
    form.hidden = true;
    const suffix = detail ? ` Details: ${detail}` : '';
    setStatus('This password link is invalid, expired, or was opened in a different browser/device from the one that requested it. Return to ASTRA sign in, request a fresh link, and open it in the same browser.' + suffix, true);
  }

  function updatePageClock() {
    const now = new Date();
    const hours = now.getHours() % 12;
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    $('#password-clock-hour')?.setAttribute('transform', `rotate(${(hours + minutes / 60) * 30} 118 118)`);
    $('#password-clock-minute')?.setAttribute('transform', `rotate(${(minutes + seconds / 60) * 6} 118 118)`);
    $('#password-clock-second')?.setAttribute('transform', `rotate(${seconds * 6} 118 118)`);
    $('#password-clock-digital').textContent = now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});
    $('#password-clock-date').textContent = now.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase();
  }

  async function initialise() {
    updatePageClock();
    window.setInterval(updatePageClock, 1000);

    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_PUBLISHABLE_KEY || !window.supabase?.createClient) {
      checking.hidden = true;
      setStatus('ASTRA could not connect to its authentication service. Please contact your ASTRA administrator.', true);
      return;
    }

    // Disable automatic URL handling so this page can explicitly process either supported callback format.
    // That avoids racing getSession() against the browser's initial URL-detection step.
    supabaseClient = window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }
    );

    let recoveryEventSession = null;
    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session?.user) {
        recoveryEventSession = session;
        revealPasswordForm(session);
      }
    });

    const query = new URLSearchParams(window.location.search || '');
    const hash = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    const errorDescription = query.get('error_description') || hash.get('error_description') || query.get('error') || hash.get('error');
    if (errorDescription) {
      showInvalidLink(errorDescription.replace(/\+/g, ' '));
      return;
    }

    try {
      // PKCE callback: /set-password.html?code=...
      const code = query.get('code');
      if (code) {
        const { data, error } = await supabaseClient.auth.exchangeCodeForSession(code);
        if (error) throw error;
        if (data?.session?.user) {
          revealPasswordForm(data.session);
          return;
        }
      }

      // Implicit callback: /set-password.html#access_token=...&refresh_token=...&type=recovery
      const accessToken = hash.get('access_token');
      const refreshToken = hash.get('refresh_token');
      if (accessToken && refreshToken) {
        const { data, error } = await supabaseClient.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        if (error) throw error;
        if (data?.session?.user) {
          revealPasswordForm(data.session);
          return;
        }
      }

      // Custom Supabase email-template callback using a one-time token hash.
      const tokenHash = query.get('token_hash') || hash.get('token_hash');
      if (tokenHash) {
        const { data, error } = await supabaseClient.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
        if (error) throw error;
        if (data?.session?.user) {
          revealPasswordForm(data.session);
          return;
        }
      }

      // If the recovery event arrived during URL processing, use that session.
      if (recoveryEventSession?.user) {
        revealPasswordForm(recoveryEventSession);
        return;
      }

      // A reload of this tab after verification may have stripped the one-time URL token already.
      let recoveryWasVerifiedInThisTab = false;
      try { recoveryWasVerifiedInThisTab = sessionStorage.getItem(recoveryFlagKey) === '1'; } catch (_) {}
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      if (recoveryWasVerifiedInThisTab && data?.session?.user) {
        revealPasswordForm(data.session);
        return;
      }
      showInvalidLink();
    } catch (error) {
      console.warn('ASTRA recovery-link verification failed:', error);
      showInvalidLink(error?.message || 'Supabase could not verify this one-time link.');
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    if (!supabaseClient || !recoveryReady) {
      setStatus('The password setup link has not been verified. Request a fresh email link and open it in the same browser.', true);
      return;
    }

    const password = $('#new-password').value;
    const confirmation = $('#confirm-password').value;
    if (password.length < 12) {
      setStatus('Choose a password with at least 12 characters.', true);
      $('#new-password').focus();
      return;
    }
    if (password !== confirmation) {
      setStatus('The two passwords do not match. Please try again.', true);
      $('#confirm-password').focus();
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = 'Saving and verifying…';
    status.classList.add('hidden');

    try {
      const { data, error } = await supabaseClient.auth.updateUser({ password });
      if (error) throw error;
      const email = data?.user?.email || recoveryEmail;
      if (!email) throw new Error('Supabase updated the account but did not return its email address.');

      // Verify the exact new credential with a fresh password sign-in before reporting success.
      const { error: signInError } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (signInError) {
        const detail = String(signInError.message || '').toLowerCase();
        if (signInError.code === 'email_not_confirmed' || detail.includes('email not confirmed')) {
          throw new Error('Your password was updated, but Supabase still requires an administrator to confirm this account email before sign-in. Ask the ASTRA administrator to confirm it in Authentication → Users.');
        }
        throw new Error('Your password update was accepted, but Supabase could not verify a fresh sign-in with it: ' + (signInError.message || 'unknown sign-in error'));
      }

      try { sessionStorage.removeItem(recoveryFlagKey); } catch (_) {}
      const { error: signOutError } = await supabaseClient.auth.signOut({ scope: 'local' });
      if (signOutError) console.warn('ASTRA local sign-out warning after password update:', signOutError);
      window.location.replace('./?password-updated=1');
    } catch (error) {
      console.warn('ASTRA password update/sign-in verification failed:', error);
      setStatus(error?.message || 'Your password could not be saved. Request a fresh link and try again.', true);
      saveButton.disabled = false;
      saveButton.textContent = 'Save password ↗';
    }
  }

  form.addEventListener('submit', savePassword);
  initialise();
})();
