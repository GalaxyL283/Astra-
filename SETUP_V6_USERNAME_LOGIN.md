# ASTRA NØVA V6 — username login and GOD password manager

This is a reference note for the V6 login architecture. The current Geometry, Biology and identity-photo website update does not require a login migration.

## For the current website update

- Keep the existing `username-login` Edge Function deployed in Supabase.
- Do not replace its source code or change its Verify JWT setting as part of this website upload.
- Keep the existing root-level `config.js` values. It must contain only the Supabase Project URL and publishable/anon key, never a secret/service-role key.
- Do not run SQL migrations just to install the visual Geometry, Biology or profile-photo updates.

The live Edge Function contains both ordinary username sign-in and the privileged actions used by the GOD password manager and first-login password-change page. This static website package intentionally does not provide a replacement Edge Function source file. A login-only function would be incomplete and could break those account-management features.

## Normal sign-in flow

Students enter their ASTRA username and the password associated with their existing Supabase Auth account. The Edge Function resolves the username privately and asks Supabase Auth to validate the password. The browser does not display the account email.

## Security

Keep RLS enabled. Never expose a service-role/secret key in browser code or a public GitHub repository. Password resets and temporary-password issuance must remain restricted to the authorised administrator through the active server-side function.
