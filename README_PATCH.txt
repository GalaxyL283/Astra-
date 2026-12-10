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

ASTRA NØVA — WORKSPACE & ARCADE UPDATE
=====================================

Included in this update:
- Reversible, per-account Homework Mode with a focused set of study tools.
- Blood group, mother tongue and religion profile fields now save using the returned Supabase profile row; missing-column migration is included separately.
- Class chat now refreshes only its message list (instead of rebuilding the full composer on a 2-second poll), uses a 10-second message-only fallback, and only shows mention suggestions after the user types @.
- Press ENTER in the class chat composer to send.
- Newton's Cradle dashboard tile restored to a full-width tile and paired with a live H.E.L.I.X question widget.
- Five rebuilt canvas arcade games: Flappy-style AeroRush with a plane and paired poles, Chrome-Dino-style Age of Rex, Venom Trail, full Tetris-style Apex Blocks, and Pac-Man-style Pixel Pursuit.
- Compact ARCADE dropdown with five game tiles and a matching ALBUM tile. No game high-score labels are displayed in the dropdown or game cards.

ONE-TIME DATABASE STEP FOR IDENTITY FIELDS
------------------------------------------
If Blood Group / Mother Tongue / Religion columns are missing in your Supabase profiles table,
run ASTRA_PROFILE_IDENTITY_FIELDS.sql in the Supabase SQL Editor. It is safe to run more than once.

AUTHENTICATION
--------------
The sign-in screen markup, username-login handler, config.js and Edge Function were not changed.
Keep username-login Verify JWT OFF and the Supabase Email provider ON, as in your working setup.


FOLLOW-UP UPDATE — NEWTON'S CRADLE + ARCADE ALBUM
- Increased the Newton's Cradle dashboard tile and GIF display area for a substantially larger animation.
- Added an Albums card directly to the Arcade page, opening the existing private Album workspace.
- Kept the existing Arcade dropdown Album entry and all authentication files unchanged.
