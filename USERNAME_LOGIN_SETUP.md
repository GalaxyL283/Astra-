# Username login — existing Supabase deployment

The current ASTRA website uses the already-deployed Supabase Edge Function named `username-login` for username/password sign-in. The GOD password manager and forced first-login password change also call privileged actions on that function.

**For the Geometry, Biology and profile-photo website update, do not redeploy or replace this function.** Uploading the static website does not modify the deployed Edge Function, its secrets, Supabase Auth users, database tables or RLS policies.

The Edge Function source is maintained in the existing Supabase project. This static-site package does not contain a replacement for it. In particular, do not deploy a login-only sample in place of the active function; doing so could remove the administrative password actions.

The browser's Supabase project URL and publishable key are configured in the root-level `config.js`. Keep the existing values. Never put a service-role key or secret key in `config.js` or GitHub.

If username login is already working, leave the Supabase function and its Verify JWT setting unchanged.
