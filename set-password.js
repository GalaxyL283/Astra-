/* ASTRA NØVA — dedicated Supabase password-recovery page. */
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

  function setStatus(message, isError = true) {
    status.textContent = message;
    status.classList.remove('hidden');
    status.setAttribute('role', isError ? 'alert' : 'status');
  }

  function hasRecoveryMarker() {
    const hash = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    const query = new URLSearchParams(window.location.search || '');
    // Supabase may return recovery tokens in the hash (implicit flow) or a code in the query (PKCE).
    return hash.get('type') === 'recovery' || query.get('type') === 'recovery' || query.has('code');
  }

  function revealPasswordForm() {
    if (recoveryReady) return;
    recoveryReady = true;
    try { sessionStorage.setItem(recoveryFlagKey, '1'); } catch (_) {}
    checking.hidden = true;
    status.classList.add('hidden');
    form.hidden = false;
    // The Supabase client has already read/exchanged the URL credentials at this point.
    window.history.replaceState({}, document.title, window.location.pathname);
    $('#new-password').focus();
  }

  function showInvalidLink() {
    checking.hidden = true;
    form.hidden = true;
    setStatus('This password link is invalid or has expired. Return to ASTRA sign in and request a new password setup email.', true);
  }

  async function initialise() {
    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_PUBLISHABLE_KEY || !window.supabase?.createClient) {
      checking.hidden = true;
      setStatus('ASTRA could not connect to its authentication service. Please contact your ASTRA administrator.', true);
      return;
    }

    const recoveryMarker = hasRecoveryMarker();
    let tabRecoveryMarker = false;
    try { tabRecoveryMarker = sessionStorage.getItem(recoveryFlagKey) === '1'; } catch (_) {}

    supabaseClient = window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
    );

    let recoveryEventSeen = false;
    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session?.user) {
        recoveryEventSeen = true;
        revealPasswordForm();
      }
    });

    try {
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      const session = data?.session;
      if (session?.user && (recoveryMarker || tabRecoveryMarker || recoveryEventSeen)) {
        revealPasswordForm();
        return;
      }
      showInvalidLink();
    } catch (error) {
      console.warn('ASTRA password link verification failed:', error);
      showInvalidLink();
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    if (!supabaseClient || !recoveryReady) {
      setStatus('The password setup link has not been verified. Request a fresh email link and open it again.', true);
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
    saveButton.textContent = 'Saving password…';
    status.classList.add('hidden');

    try {
      const { data, error } = await supabaseClient.auth.updateUser({ password });
      if (error) throw error;
      if (!data?.user) throw new Error('Supabase did not confirm the password update.');

      // Clear the temporary recovery session so the student returns to the normal sign-in screen.
      try { sessionStorage.removeItem(recoveryFlagKey); } catch (_) {}
      try { await supabaseClient.auth.signOut({ scope: 'local' }); }
      catch (signOutError) { console.warn('Local recovery-session cleanup warning:', signOutError); }
      window.location.replace('./?password-updated=1');
    } catch (error) {
      console.warn('ASTRA password update failed:', error);
      setStatus('Your password was not saved. The link may have expired; return to sign in and request a new one.', true);
      saveButton.disabled = false;
      saveButton.textContent = 'Save password ↗';
    }
  }

  form.addEventListener('submit', savePassword);
  initialise();
})();
