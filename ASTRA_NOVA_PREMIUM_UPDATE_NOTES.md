# ASTRA NØVA — Premium workspace update

This update builds on the supplied ASTRA NØVA web project. It is intended to replace the matching files in the existing GitHub Pages repository, not to create a new Supabase project.

## Updated files

- `index.html` — loads the premium workspace stylesheet and the refreshed app script; adds global and floating Quick Launch controls plus the connection-status banner.
- `app.js` — configurable focus/break durations, configurable leave-session behaviour, month/week/day calendar views with an upcoming-events panel, selectable world-time map and city list, compact Arcade selection/preview flow, and connection retry without replacing the current page.
- `astra-premium.css` — the flat navy/beige design system with restrained cherry accent, typography, consistent cards/forms/navigation, responsive layouts, calendar, world clock and Arcade styling.
- `ASTRA_logo_gold_transparent.png` — crisp transparent-background emblem used in the signed-in shell.

## Preserved

The Supabase project URL/key configuration file, username-login code path, set-password page and script, change-password page and script, GOD password manager, uploaded focus dial, and supplied cell/cycle reference images were not modified in this update.

No Supabase SQL migration is introduced by these interface changes.

## Validation

JavaScript syntax checks and local HTML/CSS structural checks were run. The app could not be exercised in an interactive browser or against the live Supabase project in this environment, so this is not a claim that every live database action, role policy, or responsive state has been end-to-end tested. Test login and the major features in your own deployment before treating the update as production-ready.
