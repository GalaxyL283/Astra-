> **Legacy V5 reference only.** The current ASTRA website uses V6 username login. Do not switch the app back to email login or follow these steps for the current Geometry/Biology/profile update.

# ASTRA NØVA Email Login — V5

## Replace these four files in the repository root
- `index.html`
- `app.js`
- `set-password.html`
- `set-password.js`

Keep `config.js`, all image assets, `style.css`, and `ocean-minimal.css` unchanged.

## Supabase Redirect URLs
Keep both redirect URLs in Authentication → URL Configuration:
- `https://galaxyl283.github.io/Astra-/`
- `https://galaxyl283.github.io/Astra-/set-password.html`

Keep Site URL set to `https://galaxyl283.github.io/Astra-/`.

## What changed
- The password setup button remains labelled **Email Sent** until the page is refreshed after Supabase accepts the request.
- A dedicated password page now explicitly processes PKCE authorization codes, implicit access/refresh tokens, and token-hash recovery links.
- The reset page verifies the chosen password by attempting a new email/password sign-in before it reports success and returns to the login page.
- Sign-in errors are more specific, including the case where the Auth user's email still needs administrator confirmation.
- The password page has a redesigned account-security layout and its own live NOVA clock.
- The main login clock is larger on phones and tablets.

## Important
Supabase may return success for a password-reset request even when the email does not belong to an Auth user, to prevent account enumeration. The UI therefore says the request was submitted and asks the user to check Inbox/Spam; it does not expose whether an account exists. If a student does not receive the email, have the project administrator check the Auth user email and Supabase email delivery settings.
