# ASTRA NØVA — Email login + separate password setup page

This patch replaces the previous inline password-recovery form with a dedicated `set-password.html` page.

## Files to put in the GitHub repository root

Replace these existing files:
- `index.html`
- `app.js`

Add these new files:
- `set-password.html`
- `set-password.js`

Keep your existing `config.js`, stylesheets, assets, and all other site files unchanged. Do not upload any Supabase secret/service-role key. `config.js` should contain only the project URL and publishable key.

## Required Supabase redirect setting

In Supabase Dashboard → Authentication → URL Configuration → Redirect URLs, keep the website root URL already added and add this exact additional URL:

`https://galaxyl283.github.io/Astra-/set-password.html`

Save the setting. The password reset request in `app.js` now sends recovery emails to this dedicated page. The login page shows an immediate “Sending…” status, then reports whether Supabase accepted the request or returned an error.

## Student flow

1. Student opens ASTRA NØVA and enters their registered email address.
2. Student selects **First time here? Set / reset password by email**.
3. ASTRA immediately shows “Sending your password setup request…”. If Supabase accepts the request, ASTRA confirms that the request was submitted and tells the student to check Inbox and Spam/Junk. (For account privacy, Supabase may not disclose whether an email address is registered.)
4. Supabase emails a secure recovery link when the address is eligible and the email service allows delivery.
5. The link opens `set-password.html`, which verifies the recovery session.
6. Student enters and confirms a new password (at least 12 characters).
7. ASTRA saves it with Supabase Auth, clears the temporary local recovery session, and returns the student to the normal sign-in page.
8. Student signs in using their registered email and the new password.

## Notes

- No database schema or existing account rows are changed.
- The username-login Edge Function is not used for normal sign-in; browser sign-in uses Supabase Auth email/password directly.
- The password setup page only enables its form after a valid recovery session has been detected.
- The recovery email service still depends on the Supabase Auth email provider / SMTP configuration and its sending limits.
- Do not delete any Supabase users or tables to install this patch.
