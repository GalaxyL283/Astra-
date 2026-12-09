# ASTRA NØVA Email Login Patch V3

- Added `set-password.html` as a dedicated password-setting / recovery page.
- Added `set-password.js` to verify the Supabase recovery session and save the student's new password.
- Updated `app.js` so password-reset emails redirect to `set-password.html`.
- Removed the recovery form from the main login page.
- Added a post-success message on the normal login page.
- Marked the sign-in password field as required.
- Kept the existing schema, roster, profiles, user IDs, CSS, images, and `config.js` untouched.

See `EMAIL_LOGIN_SETUP.md` for the exact GitHub upload and Supabase redirect URL steps.
