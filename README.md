# ASTRA NØVA — Smrti Academy, Grade 9A

A web workspace for students: clock, academics, calendar, notes, games, class chat and school announcements.

## Website deployment

1. Upload the contents of this folder to your GitHub Pages repository.
2. In `js/config.js`, add your Supabase Project URL and **publishable** key. Never use a secret/service-role key in this file.
3. Deploy the Supabase Edge Function in `supabase/functions/username-login/index.ts` by following `USERNAME_LOGIN_SETUP.md`.
4. Enable GitHub Pages for the repository.

Students sign in with the username stored in `public.profiles.username` and the password set on their existing Supabase Auth account. The website does not ask students to enter their email address.

This ZIP intentionally excludes SQL schema files, account rosters, passwords, private admin tools and exported student data. The Supabase project and its existing tables/accounts are not changed by uploading this website.
