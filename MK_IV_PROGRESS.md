# ASTRA NØVA MK–IV — Implementation checkpoint

**Checkpoint date:** 23 December 2026  
**Branch:** `mk-iv/reconstruction`  
**Production baseline:** `main` at `fd8f6108376cd81aa8b483039b8c630c8bb853fb`

This checkpoint records source changes on the isolated MK–IV branch. It is not a production release.

## Implemented on the development branch

### 1. Visual foundation

- Reworked the existing final refinement stylesheet rather than adding another stylesheet layer.
- Centralised the requested navy, beige, pink and gold colour values and compatibility aliases for existing component styles.
- Added explicit precedence so saved light/dark theme preferences do not convert ordinary workspace cards to beige.
- Scoped beige surfaces to the Reference Library, including Formula Vault cards, expanded lesson surfaces, Geometry learning surfaces, cycle panels and formula/geometry overlays.
- Added accessible focus states, restrained hover feedback, reduced-motion handling and mobile refinements.
- Added styled states for lesson transcripts, playback controls, MK–IV cloud task loading/error and legacy import.

### 2. Curated Physics lesson vertical slice

- Added a structured, authored lesson for Newton’s three laws of motion.
- Each law has its own opening, foundational explanation, six narration stages, example, misconception, takeaways and practice questions.
- Extended the visual-learning renderer to use the structured lesson data when present and retain the existing study-guide fallback for other topics.
- Added transcript access, active-stage highlighting, playback status, play/pause/resume/replay and playback-speed controls.
- Browser voice playback is explicitly labelled as **on-device voice**. This is not a neural AI speech service.
- The lesson data is marked as curated authored content, not AI-generated or teacher-approved.

### 3. Account-scoped daily task persistence

- Added `MK_IV_DAILY_TASKS_MIGRATION.sql`, an additive migration creating `public.astra_daily_tasks`.
- The table has owner-scoped SELECT, INSERT, UPDATE and DELETE RLS policies using `auth.uid() = user_id`.
- Added a narrow task-only data bridge to the existing application. It does not expose the Supabase client, authentication methods or session tokens.
- Updated the MK–IV dashboard task widget to use that data bridge for new task reads and writes.
- New tasks are no longer written to the old display-name-keyed localStorage entry.
- Existing localStorage task records are read-only and can be imported only after an explicit user action and confirmation.

**Important:** The SQL migration has not been run against the live Supabase project. Until an authorised administrator applies it to the correct project and validates RLS, the cloud task widget will display its setup/error state. Cross-device persistence is not yet verified.

## Static verification performed

- JavaScript syntax parsing passed for:
  - `app.js`
  - `astra-mk4.js`
  - `astra-visual-learning.js`
  - `astra-narrative-lessons.js`
- Stylesheet braces and parentheses are balanced.
- Script load order places curated lesson data before the app and the visual-learning renderer.
- Protected authentication files were compared against `main` and are unchanged:
  - `config.js`
  - `index.ts`
  - `set-password.js`
  - `change-password.js`
  - `god-password-manager.js`
- The login/logout handler block and app initialisation block in `app.js` match the production baseline.

## Not yet performed

- Live browser rendering / interaction testing.
- Desktop, tablet and mobile screenshot review.
- Live Supabase schema and RLS inspection.
- Applying the task migration to Supabase.
- Two-student / teacher / administrator isolation tests.
- Live narration voice/pronunciation testing across browsers/devices.
- AI provider integration or neural speech generation.
- Actual GitHub Pages production verification.
- Merge to `main` or deployment.

## Next implementation sequence

1. Apply and test the task migration in a backed-up, authorised Supabase project, then verify two-account isolation.
2. Browser-test the fixed navy workspace and beige Reference Library at the specified desktop/mobile sizes; correct any actual cascade or layout defects from screenshots.
3. Expand the curated lesson format across Mathematics, Chemistry, Biology and Geometry with reviewed content and subject-appropriate models.
4. Design the secure AI narrative endpoint, approved-source boundary, response validation and usage controls; keep provider secrets server-side.
5. Continue the architecture and feature audit/refinement module by module.
6. Complete the five release gates and request owner approval before production merge.

## Release status

**Development work in progress. Not approved for production.**

No production merge, GitHub Pages deployment, Supabase migration execution, account mutation or authentication change is recorded in this checkpoint.
