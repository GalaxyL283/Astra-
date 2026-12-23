# ASTRA NØVA MK–IV — Implementation checkpoint

**Checkpoint date:** 23 December 2026  
**Development branch:** `mk-iv/reconstruction`  
**Current production head observed:** `248f92a28a8bc7db95dd6d70a1f16f7aa2adc447`

The earlier MK–IV implementation checkpoint is now present in `main` through the repository's merge commit `248f92a`. The contrast, grid, read-out removal and task-sync diagnostic changes below are later development-branch changes only; they have not been merged to production.

## Latest requested refinements implemented on the development branch

### 1. Strict text contrast

- Added high-specificity contrast rules so common text elements follow their parent surface.
- Workspace and ordinary widgets use beige text on navy surfaces.
- Beige Reference Library cards and their descendants use navy text.
- The Formula Collection wrapper remains navy so it frames individual beige cards.
- Form controls inside beige learning cards use light-beige input surfaces and navy text.
- Geometry reference notes, model cards, formula cards, guide cards, visual learning panels and nested explanation panels receive the correct text/surface pairing.

### 2. Three-column Reference Library layout

At desktop widths of 1000 px and above, these card collections now use three columns:
- Formula cards.
- Study-guide/topic cards.
- Geometry poster cards.
- Geometry category widgets.
- Geometry shape tiles.
- Biology cycle cards.
- Expanded visual lesson sections.

At tablet widths, they reduce to two columns. At narrow phone widths, they use one column to avoid unusably narrow text.

### 3. Removed the slow read-out

- Removed browser SpeechSynthesis and SpeechSynthesisUtterance usage from the visual-learning module.
- Removed Play, Pause, Resume, Replay, playback-speed and spoken Geometry explanation controls.
- Removed the corresponding event handlers and playback state.
- Kept written curated lessons, transcripts, diagram views and optional written AI supplements.
- Kept 2D/3D diagram switching.

### 4. Clearer Supabase task-sync diagnostics

- Added an explicit task-service mode signal: demo, cloud or offline.
- Added a visible task sync label to the dashboard.
- A successful read from the account-scoped task table is labelled `SUPABASE · ACCOUNT SYNCED`.
- Demo data is labelled as not cloud-synchronised.
- A missing table/schema-cache error is labelled `DATABASE MIGRATION REQUIRED`.
- Other read failures are labelled `SUPABASE CONNECTION ERROR` and display the returned error message.
- Existing account-scoped SELECT/INSERT/UPDATE/DELETE code remains in place.
- New task writes do not use the old display-name-keyed localStorage key. Legacy entries remain read-only until the user explicitly confirms import.

**Important backend limitation:** I have not accessed the live Supabase project in this turn. The database migration may still be unapplied; I cannot truthfully mark daily tasks as cloud-connected until a successful authenticated read/write against the actual project has been verified. Supabase connection was suggested so the project can be inspected and the migration applied safely.

## Static checks

- JavaScript syntax parsing passed for `app.js`, `astra-mk4.js` and `astra-visual-learning.js`.
- The visual-learning module contains no SpeechSynthesis or playback-control code.
- The written AI supplement and 2D/3D view controls remain.
- CSS braces and parentheses are balanced.
- All six primary card collections and expanded visual lesson sections have three desktop columns, two tablet columns and one mobile column.
- Cache-busting version strings were updated for the app, task widget, refinement stylesheet and visual-learning script.
- Protected auth files match `main`: `config.js`, `index.ts`, `set-password.js`, `change-password.js`, and `god-password-manager.js`.
- The login/logout block and app-initialisation block in `app.js` match the main-branch versions.
- No Supabase migration was executed and no Edge Function was deployed.

## Remaining verification

- Browser screenshots and visual review of every subject at desktop/tablet/mobile sizes.
- Apply/verify `MK_IV_DAILY_TASKS_MIGRATION.sql` through an authorised Supabase connection.
- Test task create, reload, complete, delete and cross-device persistence with two different student accounts.
- Test teacher/admin permissions and RLS denial for another student's task rows.
- Verify actual browser operation of 2D/3D Geometry and each Reference Library subject.
- Complete release gates and obtain explicit approval before merging the latest changes to production.

## Release status

**The requested contrast, layout and read-out source changes are committed to the development branch. The daily-task code is prepared for Supabase, but its live database connection is not yet verified. These latest refinements are not yet merged to `main`.**
