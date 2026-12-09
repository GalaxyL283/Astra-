# ASTRA NØVA V6 — Username Login + GOD Password Manager

This patch changes the student-facing login field back to **Username**. Supabase Auth still keeps each account's email internally because password-based Supabase Auth signs in by email/password. The Edge Function looks up the email privately from `account_roster`; the browser never receives or displays the mapping.

## Files to put in the GitHub repository root

Replace:
- `index.html`
- `app.js`

Add:
- `god-password-manager.html`
- `god-password-manager.js`
- `change-password.html`
- `change-password.js`

Delete the old email-reset pages if present:
- `set-password.html`
- `set-password.js`

Keep `config.js`, all CSS, images, and other ASTRA files unchanged.

## Step 1 — Run the SQL migration once

Open Supabase → SQL Editor, paste the complete file `ASTRA_USERNAME_PASSWORD_TOOL_MIGRATION.sql`, and run it. It adds `profiles.must_change_password`, protects that field from self-editing, and gives the server-side function the minimum table permissions it needs.

## Step 2 — Replace the existing Edge Function

In Supabase → Edge Functions → `username-login`, replace the entire function code with:

`supabase/functions/username-login/index.ts`

Deploy the function. Keep **Verify JWT OFF** for this function because the first action is an unauthenticated sign-in. Important: the function itself validates the real Supabase access token for the two privileged actions (`set-temporary-password` and `complete-password-change`) and checks the caller's database role. Do not turn off or remove those checks.

The code reads Supabase's automatically injected `SUPABASE_SECRET_KEYS` and `SUPABASE_PUBLISHABLE_KEYS` maps (the `default` key) in the Edge Function environment. Do not paste secret keys into GitHub or browser files.

## Step 3 — Test GOD Password Manager

Open:

`https://galaxyl283.github.io/Astra-/god-password-manager.html`

Sign in with the GOD account username and its current password. The manager checks that the logged-in account has `profiles.role = 'admin'`. Select a student/teacher and press **Generate temporary password**. It does not expose or reset admin accounts. Copy the temporary password and share it privately with that account owner. The password is shown once; generate another if it is lost.

## Step 4 — Test one non-admin account

1. Open the main ASTRA website and sign in using the student's username and temporary password.
2. ASTRA should redirect to `change-password.html`.
3. Enter and confirm a new password (12+ characters).
4. Save. ASTRA updates the password server-side, clears the first-login flag, and returns to the login page.
5. Sign in again with that username and the new password.

## Important

- The first V6 login uses the existing Auth email mapping from `account_roster`. Check that every username has the correct email in `account_roster` and that the associated Supabase Auth user already exists.
- Existing passwords remain as they are until GOD resets an account through the manager.
- GOD's own account is intentionally excluded from the online reset tool to prevent accidental lockout. Use Supabase's trusted dashboard/admin recovery route for GOD's own account.
- Do not publish, paste, or share any secret/service-role key. The browser only keeps the existing publishable key in `config.js`.
- Do not send temporary passwords in a class group chat. Share them individually and privately, with adult/school administrator oversight for real school accounts.
