# V6 changes
- Restored username-only sign-in UI.
- Removed student-facing email reset requests and reset-page dependency.
- Added private username-to-email lookup in the existing `username-login` Edge Function.
- Added GOD-only temporary-password manager with server-side role verification.
- Added forced password choice after the first temporary-password login.
- Added a SQL migration to track and protect `must_change_password`.
- Kept secret API keys server-side; no secret keys are included in this package.
