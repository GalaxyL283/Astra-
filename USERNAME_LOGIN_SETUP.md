# Username sign-in setup (one-time)

The website accepts a username, but Supabase Auth verifies the account's existing password. This is handled by the Edge Function included at:

`supabase/functions/username-login/index.ts`

## Deploy it in Supabase

1. Open the **same Supabase project** that contains the 16 `profiles` rows.
2. Open **Edge Functions** in the left menu.
3. Choose **Deploy a new function** → **Via Editor**.
4. Name the function exactly: `username-login`.
5. Replace the starter code with the complete contents of `supabase/functions/username-login/index.ts` from this package.
6. Deploy the function.
7. Open the deployed function's details and switch **Verify JWT** OFF for this function only. This is needed because the login handler authenticates the submitted username/password itself. Do not turn this off for other functions.

The function reads the standard Supabase project environment variables at runtime. Its secret/service-role key stays inside Supabase and is not part of this website package.

## Connect the website

Open `js/config.js` and fill in:

- `SUPABASE_URL`: your Supabase Project URL.
- `SUPABASE_PUBLISHABLE_KEY`: the project's publishable key (or legacy anon key if that is what the project provides).

Do **not** put a secret/service-role key in this file.

## Login behavior

A student enters the username exactly as it appears in `profiles.username` and the password set for that student's Supabase Auth account. The function finds the account by its profile UUID, retrieves the email only on the server, then checks the password with Supabase Auth. It never sends the email back to the browser.

The placeholder examples shown on the login form (`Username_12A` and `Student_123`) are examples only. They are not real accounts or actual passwords.
