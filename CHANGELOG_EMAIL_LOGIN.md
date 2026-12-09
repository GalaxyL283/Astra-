# ASTRA NØVA — Email Login Notification V4

- Added immediate visible “Sending your password setup request…” feedback when the student clicks the email setup button.
- Added clear success feedback after Supabase accepts the request, with Inbox and Spam/Junk guidance.
- Added more useful rate-limit and connection-error messages.
- Added accessible status/alert semantics and subdued state styling.
- Preserved direct Supabase email/password sign-in and the separate `set-password.html` recovery page.
- No changes to database tables, profiles, Auth users, or `config.js`.

Note: Supabase may return a successful response without confirming actual mailbox delivery (for example, to avoid revealing whether an address is registered).
