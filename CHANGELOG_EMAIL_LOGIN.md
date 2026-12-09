# Change Log — Email Authentication

## Email Login Update

- Replaced the username input with a validated email-address input.
- Replaced the custom `username-login` Edge Function request with direct Supabase Auth email/password sign-in.
- Added email-based password setup/reset using Supabase Auth.
- Added a recovery screen where the account owner chooses and confirms a new password after opening the email link.
- Kept profile usernames, roles, profile records, database tables, and existing page styling intact.
- No SQL migration is part of this update.

See `EMAIL_LOGIN_SETUP.md` for deployment and Supabase redirect configuration.
