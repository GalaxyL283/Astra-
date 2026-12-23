# ASTRA NØVA MK–IV — Implementation checkpoint

**Checkpoint date:** 23 December 2026  
**Branch:** `mk-iv/reconstruction`  
**Production baseline:** `main` at `fd8f6108376cd81aa8b483039b8c630c8bb853fb`

This checkpoint records source changes on the isolated development branch. It is not a production release.

## Implemented on the development branch

### 1. Visual foundation

- Reworked the existing final refinement stylesheet rather than adding another stylesheet layer.
- Centralised the exact requested navy, beige, pink and gold values and compatibility aliases for existing components.
- Added precedence so saved light/dark theme preferences do not turn ordinary workspace cards beige.
- Scoped beige surfaces to the Reference Library, including Formula Vault, Geometry, cycle, formula, interactive learning and expanded lesson surfaces.
- Added focus states, restrained hover feedback, reduced-motion handling and responsive refinements.
- Styled narration, AI supplement, cloud-task loading/error and legacy-import states.

The source layer is implemented, but actual browser screenshots and visual approval are still outstanding.

### 2. Curated Physics lesson vertical slice

- Added a structured authored lesson for Newton’s three laws of motion.
- Each law has an opening, foundational explanation, six narration stages, worked example, misconception, key takeaways and practice questions.
- Extended the visual-learning renderer to use the authored structure while retaining the existing guide fallback for all other topics.
- Added a readable transcript, active-stage highlighting, playback status, play/pause/resume/replay and playback-speed controls.
- Browser voice playback is labelled **on-device voice**. This is not a neural AI voice service.
- Curated lesson content is not labelled as teacher-approved unless a real review has taken place.

### 3. Secure AI narrative pilot

Files added/updated:
- `supabase/functions/astra-narrative/index.ts`
- `supabase/functions/astra-narrative/approved-sources.ts`
- `supabase/config.toml`
- `supabase/functions/.env.example`
- `MK_IV_AI_NARRATIVE_MIGRATION.sql`
- `ASTRA_NARRATIVE_EDGE_FUNCTION_SETUP.md`
- Authenticated client bridge in `app.js`
- AI supplement control and separate output panel in `astra-visual-learning.js`

The pilot:
- Requires a valid signed-in user JWT; `verify_jwt` is enabled for the new function.
- Derives student grade from the signed-in user's own profile.
- Accepts fixed source identifiers and a difficulty, not arbitrary lesson text from the browser.
- Currently allowlists only the three Newton’s-laws sections for Grades 9–10.
- Uses OpenAI Responses API Structured Outputs with a fixed schema and validates the response.
- Returns metadata that labels the result `ai_supplement_unreviewed` and identifies the approved source.
- Sets `store: false` for Responses so the response object is not stored by that API feature.
- Applies account-level quotas of 3 requests/minute and 25 requests/day.
- Stores quota timestamps only; prompts and generated lesson text are not written into the ASTRA quota table.
- Does not send the student’s name, email, marks, attendance or messages to the model.

**Not live:** the AI quota migration has not been applied, no provider secret has been configured, and the Edge Function has not been deployed or called against the live project. The AI button will therefore report a setup/service error until an authorised project administrator completes setup. The browser TTS fallback remains separate from AI generation.

### 4. Account-scoped daily task persistence

- Added `MK_IV_DAILY_TASKS_MIGRATION.sql` creating `public.astra_daily_tasks`.
- Added owner-only SELECT, INSERT, UPDATE and DELETE RLS policies using `auth.uid() = user_id`.
- Added a narrow task-only bridge in `app.js`; it does not expose the Supabase client, authentication methods or tokens.
- Updated the MK–IV dashboard task widget to use that service for new reads and writes.
- New task writes no longer use the old display-name-based localStorage key.
- Existing browser-only task records are read-only and can be imported only after an explicit button action and confirmation.

**Not live:** the task migration has not been applied to Supabase. Until an administrator applies it and tests RLS, the task widget will show its setup/error state. Cross-device persistence is not verified.

## Static verification performed

- JavaScript syntax parsing passed for:
  - `app.js`
  - `astra-mk4.js`
  - `astra-visual-learning.js`
  - `astra-narrative-lessons.js`
- TypeScript edge-function/source syntax passed after removing TypeScript-only annotations/import lines for a JavaScript parser check. A full Deno type-check/build has not been run.
- Stylesheet braces and parentheses are balanced.
- Script load order places curated narrative data before the app, and the visual-learning renderer after it.
- The exact navy and beige tokens are present, and no additional stylesheet link was introduced.
- The task widget no longer writes new tasks to its legacy localStorage key.
- Protected authentication files match `main`:
  - `config.js`
  - `index.ts`
  - `set-password.js`
  - `change-password.js`
  - `god-password-manager.js`
- The login/logout handler block and application initialisation block in `app.js` match the production baseline.

## Not yet performed

- Full Deno/TypeScript type-check or Edge Function local serve test.
- Live browser rendering, interaction tests or screenshot review.
- Desktop, tablet and mobile visual acceptance.
- Applying either SQL migration to the live Supabase project.
- Deploying the new Edge Function or configuring its provider secret.
- Live provider generation test and actual voice pronunciation/playback test across devices.
- Multi-account student/teacher/admin isolation tests.
- Live GitHub Pages production verification.
- Merge to `main` or deployment.

## Next implementation sequence

1. Have an authorised project administrator back up the correct Supabase project, apply the two migrations when approved, set the Edge Function secrets securely and deploy only `astra-narrative`.
2. Test task ownership and narrative generation with authorised test accounts; verify quota, failure handling and profile-grade restrictions.
3. Review the actual dashboard, Reference Library, Geometry and mobile layouts in a browser and correct screenshot-confirmed defects.
4. Extend the reviewed source catalogue and curated narratives across Mathematics, Chemistry, Biology and Geometry.
5. Add a separate secure speech-generation provider only after its privacy, cost and deployment settings have been approved.
6. Continue modular architecture and remaining module refinement, then complete all five release gates.

## Release status

**Development work in progress. Not approved for production.**

No production merge, GitHub Pages deployment, SQL migration execution, provider-secret configuration, Edge Function deployment, account mutation or authentication change is recorded in this checkpoint.
