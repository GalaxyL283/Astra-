# Security and student privacy

ASTRA NØVA can hold student identity details, images, attendance, academic information and private messages. Treat this as sensitive school information.

- Do not deploy with real student data until a school-authorised adult has approved the service and its data handling.
- Keep the repository public-safe: it must contain code and non-sensitive brand assets only. Do not upload databases, real rosters, exported chats, personal photographs, passwords or API secret keys.
- Keep Supabase public sign-ups disabled. Create and revoke accounts through a trusted administrator.
- The browser may contain only the Supabase publishable key. Never expose the Supabase secret/service-role key.
- RLS must remain enabled on every exposed table. Do not disable it to make a feature work.
- Profile photos and albums use private Storage buckets with per-user folder policies.
- Direct messages are visible only to their sender and recipient by default. Authorised staff can see a direct message only after it has been reported, so they can review the report; staff can remove reported content. Class group messages are limited to the member's class room and authorised staff.
- Messaging is protected by authentication and database permissions, but it is **not end-to-end encrypted**. Do not share passwords, private contact details, medical information or other sensitive content in ASTRA messages.
- Before inviting users, test two student accounts and one teacher/admin account to verify the exact access boundaries.

## Username sign-in

- Students type their ASTRA username and their own Supabase Auth password. They do not type an email address.
- The `username-login` Supabase Edge Function looks up the matching `profiles.id` and obtains that account's email privately on the server. It then asks Supabase Auth to verify the supplied password.
- The function returns only the signed-in session tokens. It does not return the account email to the browser.
- The function uses a Supabase secret/service-role key only inside the Edge Function runtime. Never paste that key into the root-level `config.js`, GitHub, or the browser.
- The function's gateway JWT check is disabled so an unsigned-in visitor can reach the login handler; the handler itself still requires a valid username/password and delegates password verification to Supabase Auth. Do not copy this setting to other functions.
- Students should use individual passwords. A shared password across accounts makes it easier for one student to access another student's account. Forgotten-password resets should be handled by an authorised administrator.

This package is an initial migration build and has not received an independent security audit. It is not certified for school-wide production use.
