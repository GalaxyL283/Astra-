# ASTRA NØVA — Email Login Setup

This update changes the sign-in field from **Username** to **Email address**.

## What changes

- Students, teachers and administrators sign in using the real email address on their Supabase Auth account and their password.
- The website authenticates directly with Supabase Auth. The `username-login` Edge Function is no longer used for sign-in.
- The login page includes **First time here? Set / reset password by email**. Supabase sends a secure password-reset link to the registered email address. After opening the link, the user chooses a new password of at least 12 characters.
- The `username` field in `public.profiles` is retained for profile display and school identification. It is not the login credential.
- No database table or SQL schema changes are required for this front-end update.

## Replace the live website files

1. Download and extract `ASTRA_NOVA_EMAIL_LOGIN_PATCH.zip`.
2. In the GitHub repository, replace **`index.html`** and **`app.js`** with the two files from the ZIP.
3. Leave your existing **`config.js`** unchanged. It must contain your project's Supabase URL and **publishable** key only. Never put a secret/service-role key in a public GitHub repository.
4. Commit the changes. GitHub Pages will publish the update.

The ZIP files are arranged for the repository root (the same location as the live `index.html`).

## One Supabase setting for password setup emails

In the Supabase Dashboard for the ASTRA project:

1. Open **Authentication → URL Configuration**.
2. Under **Redirect URLs**, add this exact website address:

   `https://galaxyl283.github.io/Astra-/`

3. Save the setting.

This allow-list is needed so the password-reset email can safely return the user to the ASTRA website. The website calls Supabase `resetPasswordForEmail()` and then `updateUser({ password })` after the email link is opened.

## How each user signs in

- Enter the real email address shown for their account under **Supabase → Authentication → Users**.
- Enter the password they have set.
- Select **Sign in**.

For a first-time user or anyone who does not know their password:

1. Enter their registered email address in the Email address field.
2. Select **First time here? Set / reset password by email**.
3. Open the password email and follow its secure link back to ASTRA.
4. Choose and confirm a private password with at least 12 characters.

The password email is a secure reset link, not a numeric code. Supabase does not reveal whether an email exists when a reset is requested; an email is sent only for an eligible account.

## Important

- Use the email already registered on that person's Supabase Auth user. Do not use their ASTRA username in the email field.
- Keep each account's profile linked to its Auth user by the same user ID (`profiles.id = auth.users.id`). The existing profiles and usernames are not deleted or renamed by this update.
- Do not share passwords or post the roster publicly.
- The old `username-login` Edge Function can remain in Supabase for now; this website no longer calls it. Do not put its secret key in `config.js` or any browser file.
