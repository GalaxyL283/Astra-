ASTRA NØVA — IDENTITY & MESSAGING UPDATE

Included:
- Larger, more visible profile photo on the dashboard ID card.
- Identity editor now saves blood group, mother tongue and religion.
- Blood group dropdown: A+ve, A-ve, B+ve, B-ve, AB+ve, AB-ve, O+ve, O-ve.
- Religion choices with emoji: Hinduism 🕉️, Muslim ☪️, Christianity ✝️, plus a custom entry.
- Messaging guidelines opened from the ⓘ button (five rules).
- Student direct-message search is limited in the interface to same-class students, teachers and admins.
- Staff direct-message search can include all accounts.
- Staff group room added for teachers and admins; staff can switch between staff and class rooms.
- Students are directed to their own class room only.

IMPORTANT SECURITY NOTE:
The app-side filters improve the interface but are NOT a security boundary. Supabase Row Level Security must enforce class/staff room membership and direct-message eligibility. Existing policies were not visible to this patch, so no potentially destructive policy replacement was made. Run sql/CHAT_RLS_DIAGNOSTIC.sql in Supabase and share its output so the exact safe RLS migration can be written for the policies currently installed.

DATABASE FIELD SETUP:
Run sql/ASTRA_Profile_Fields_Migration.sql once in Supabase SQL Editor. It only adds the three profile columns if missing.

AUTHENTICATION PRESERVATION:
No login/authentication HTML, JS handlers, Supabase config, Edge Functions, passwords, or auth settings were changed.

Checks performed: JavaScript syntax check and ZIP integrity check. Live Supabase writes, storage, and RLS behaviour have not been tested from this patch environment.
