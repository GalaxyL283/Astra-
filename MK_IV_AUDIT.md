# ASTRA NØVA MK–IV — Preservation-First Repository Audit

**Audit date:** 23 December 2026  
**Repository:** `GalaxyL283/Astra-`  
**Production baseline:** `main` at `fd8f6108376cd81aa8b483039b8c630c8bb853fb`  
**Development branch:** `mk-iv/reconstruction` (created from the production baseline)  
**Scope:** Read-only inspection of the repository source and documentation. No authentication, production, or Supabase changes were made during this audit.

## 1. Executive summary

The repository is an established browser-based application, not a blank project. It contains a large single-file application controller, an accumulated sequence of CSS layers, several learning-content modules, interactive geometry and scientific visualisations, Supabase-backed records, local-browser preferences/fallbacks, and protected username/password management code.

The highest-risk areas for reconstruction are:

1. **Visual cascade complexity:** `index.html` currently loads 11 stylesheets, including several generations of overlapping ASTRA design systems and refinements.
2. **Application concentration:** `app.js` is approximately 372 KB and 1,848 lines in the fetched source. It coordinates routing, rendering, Supabase queries, local persistence, messaging, timers and numerous feature modules.
3. **Mixed persistence:** cloud-backed tables coexist with localStorage preferences and local-only fallback paths. The MK–IV daily-task board specifically stores its task list in localStorage, keyed by a normalised display name rather than an immutable account ID.
4. **Narration is not currently AI narration:** the visual-learning module uses `SpeechSynthesisUtterance` and the browser's `speechSynthesis` voice list. The inspected module contains no remote model or speech-generation request. Existing study guides and narration steps are authored/static content.
5. **Verification gap:** repository inspection does not establish that the live database schema, RLS policies, Edge Function deployment, all account roles, or live website behaviour pass the acceptance gates. Those require separately authorised runtime testing.

No live-branch changes, Supabase mutations, SQL execution, authentication edits, account changes, or production deployments were performed.

## 2. Repository baseline and layout

- Default branch: `main`.
- Starting commit: `fd8f6108376cd81aa8b483039b8c630c8bb853fb`.
- Root listing: 79 entries; no child directories were returned in the repository-root listing.
- The repository is a static-root deployment shape: `index.html`, application scripts, styles, SQL, documentation and assets are located in the root.
- The root listing did not show a `package.json`, test directory, or `.github` workflow directory. This is an observation about the inspected root, not a claim that GitHub Pages or external services have never run tests.
- `README.md` refers to `assets/` and `GEOMETRY/` folders, but those directories were not present in the current root listing. The deployment instructions should be reconciled with the actual repository tree.

## 3. File and feature inventory

| Area / files | Current implementation observed | Data source / persistence | Known limitation or next verification |
|---|---|---|---|
| `index.html` | Main entry document, auth screen, boot screen, app shell and script/style loading. Loads 9 script entries (including Supabase SDK) and 11 stylesheets. | Static repository files and browser configuration. | Many presentation layers are loaded concurrently. The inline auth feedback styles should be preserved until a safe extraction is designed. |
| `app.js` | Main application controller; route set includes dashboard, identity, academics, H.E.L.I.X, calculator, formulas, geometry, formula calculator, calendar, attendance, timetable, time centre, notes, announcements, DMs, group chat, reports, games, albums, daily logs, VORTEX and settings. | Supabase helpers plus selected localStorage fallbacks/preferences. | Large monolith; module boundaries and shared state need mapping before refactoring. |
| `config.js` | Browser-side Supabase URL and publishable key. | Static public configuration. | Publishable/anon key is expected to be public; never place a service-role/secret key here. Keep this file and its values unchanged during the visual pass. |
| Authentication in `app.js` | Initialises Supabase with persisted sessions, token refresh and URL session detection; username sign-in invokes the `username-login` Edge Function; logout uses Supabase Auth sign-out. | Supabase Auth and the separately deployed Edge Function. | Protected. No changes made. Confirm live Edge Function and session flows during a separate test pass. |
| Password pages/scripts | `set-password.html/js`, `change-password.html/js`, `god-password-manager.html/js`. Recovery and password changes use Supabase sessions / `username-login` actions. | Supabase Auth and the Edge Function. | Protected. Must not be treated as ordinary UI refactoring targets. |
| `index.ts` | Deno Edge Function source that reads Supabase secrets from environment variables, maps username to profile/auth account server-side and returns session tokens after password verification. | Environment secrets, `profiles`, Supabase Auth. | Do not move secret values to the browser. The inspected source permits wildcard CORS; assess deployment requirements and endpoint restrictions separately, without changing the login flow in this phase. |
| CSS stack | `style.css`, `ocean-minimal.css`, `geometry.css`, `astra-premium.css`, `astra-compact.css`, `astra-mk4.css`, `astra-signature.css`, `astra-theme-refinement.css`, `astra-learning-upgrade.css`, `astra-visual-learning.css`, `astra-breathable-refinement.css`. | CSS cascade and custom properties. | Multiple token vocabularies and duplicate variable declarations exist. Some layers retain light/dark card themes and some use separate geometry tokens. Establish one authoritative contract with visual regression evidence before removing old rules. |
| Dashboard / NOVA watch | Dashboard markup/rendering is in `app.js`; watch assets and SVG clock elements are present. | Browser clock and database-derived records for displayed modules. | Verify actual time update behaviour, local-time/date handling, calculations and responsive scaling in a browser. |
| Reference Library base | `vault-study-content.js`, `vault-curriculum-2026.js`, `vault-advanced-extension-2026.js` plus rendering in `app.js`. Existing update documentation reports 288 formula references and 49 non-duplicate detailed study topics across four subject data groups, with Geometry handled as its own module/page. | Curated in-repository JavaScript data. | Verify actual topic counts, grade filters and curriculum mapping against official materials. Content documentation is not itself a live test. |
| Interactive learning | `astra-learning-upgrade.js` adds simple-machine controls, clickable diagram hotspots and formula examples. `astra-visual-learning.js` adds diagrams, stages, geometry visual controls and narration highlighting. | Static study-guide definitions and client-side SVG/DOM. | Keep visual models and explanatory data in sync; test keyboard access, diagrams and mathematical/scientific correctness. |
| Narration | Browser `speechSynthesis`, `SpeechSynthesisUtterance`, voice preference heuristic, section progression and highlighting. | Browser/OS speech voices. | Not an AI content-generation or neural speech service. Voice availability/pronunciation varies by device. No remote AI provider was found in the inspected narration module. |
| Geometry | `geometry-calculators.js`, `geometry.css`, plus Geometry route in `app.js`. Calculator definitions include 2D/3D shapes, dimensions, metrics, diagrams and unit inputs. | Deterministic client-side formulas and SVG. | Validate formulae, units, boundary conditions, precision and mobile diagram readability. Geometry surfaces must be brought into the beige-card Reference Library contract. |
| MK–IV daily tasks | `astra-mk4.js` injects a daily-task panel and command palette. | `localStorage` under `astra_mk4_tasks_v1_<display-name-slug>`. | Not cloud-synchronised; display-name keys are not robust immutable account identifiers. Requires an additive, account-scoped Supabase table/RLS design and migration before cross-device sync can be claimed. |
| Preferences / timers | `app.js` uses localStorage for preferences, focus/alarm state, homework/exam mode and pinned DMs. | Browser localStorage. | Local preferences can remain local by design. Any timer state intended to persist cross-device needs an explicit product decision and schema. |
| Notes / timetable fallbacks | Main app uses Supabase data paths, with localStorage fallback in selected missing-schema/error paths. | Cloud when supported; local-only fallback otherwise. | A fallback is not cross-device cloud persistence. Provide visible local-only status and reconcile/upgrade schemas before claiming sync. |
| Calendar / exams / attendance | Main app references `calendar_events`, `exams`, `class_exam_schedules`, `class_exam_results`, `attendance_records` and related data. | Supabase tables. | Actual table existence, indexes, constraints, RLS and role semantics need live schema/policy review. |
| Messaging / announcements | Main app references `direct_messages`, `group_messages`, `announcements`, `message_reports`, profile directories and Realtime subscriptions. | Supabase database + Realtime. | Validate participant/class boundaries, reported-message access, edit/delete policy and multi-account isolation against live RLS. |
| Albums / profile photos / daily-log media | Storage buckets observed in code: `astra-albums`, `astra-profiles`, `astra-daily-logs`; signed URLs and per-user paths are used. | Supabase Storage and metadata records. | Verify bucket privacy and object policies in the actual project; do not infer them from client code. |
| Arcade | Game routes and existing launcher/game logic are present in `app.js`; score records reference `game_scores`. | Client-side game state; scores also attempt Supabase persistence. | Test game start/pause/restart/exit, touch controls, score writes and reduced-motion/accessibility. |
| VORTEX | Route and UI feature references exist in `app.js`. | Browser-observable values. | Keep telemetry claims within browser capabilities; verify no implied OS-level hardware access. |
| Documentation / migrations | Multiple prior update notes, SQL files, security notes and CSV templates exist. | Repository documentation. | Reconcile documentation with the current checked-in implementation and live schema before applying any migration. |

## 4. Confirmed protected-auth boundary

The following files and associated backend behaviour are explicitly out of scope for the initial visual/learning reconstruction:

- `config.js`
- Authentication and session code in `app.js`
- `index.ts` / deployed `username-login` Edge Function
- `set-password.html`, `set-password.js`
- `change-password.html`, `change-password.js`
- `god-password-manager.html`, `god-password-manager.js`
- Existing Supabase Auth users, profiles, passwords, sessions and RLS policies

Any future correction to these areas requires a separately identified defect, a minimal isolated patch, explicit test coverage and a reversible change. No such correction was made in this audit.

## 5. Styling observations

The loaded stylesheet order is:

1. `style.css`
2. `ocean-minimal.css`
3. `geometry.css`
4. `astra-premium.css`
5. `astra-compact.css`
6. `astra-mk4.css`
7. `astra-signature.css`
8. `astra-theme-refinement.css`
9. `astra-learning-upgrade.css`
10. `astra-visual-learning.css`
11. `astra-breathable-refinement.css`

Observed competing token systems include `--navy`, `--cream`, `--astra-navy`, `--astra-paper`, `--astra-ink`, `--mk4-navy`, `--ui-bg`, `--geometry-bg` and related variants. Values are not identical across layers. Some files redefine the same variables in multiple selectors. The theme refinement file explicitly styles both light and dark modes, while the requested MK–IV contract calls for a stable midnight-navy workspace and beige learning surfaces.

The final design-system implementation should:
- Define the requested palette once in a dedicated token source.
- Set the app shell, sidebar, navigation, spaces and non-library surfaces to navy.
- Apply beige surfaces only within the Reference Library's complete content hierarchy, including opened/expanded lesson panels.
- Scope Geometry to the Reference Library treatment where it is a learning surface.
- Keep card text navy on beige and beige typography on navy.
- Use pink and gold only as restrained states/accents.
- Respect reduced-motion settings.
- Preserve existing component geometry/spacing until screenshot comparison validates the replacement.

Do not remove existing stylesheets until a consolidation layer has passed page-by-page visual regression checks.

## 6. Persistence and security findings

### Cloud-backed implementation references observed

The main app contains data access calls involving:

`account_roster`, `album_items`, `announcements`, `attendance_records`, `calculator_history`, `calendar_events`, `chapters`, `chat_profile_directory`, `class_exam_results`, `class_exam_schedules`, `daily_logs`, `direct_messages`, `exams`, `focus_sessions`, `formulas`, `game_scores`, `group_messages`, `message_reports`, `notes`, `profile_directory`, `profiles`, `subjects`, and `timetable_entries`.

This is a client-code inventory only. It does not confirm that all these tables exist in the connected Supabase project or that their RLS policies are correct.

### Local-only data and fallback behaviour

- MK–IV tasks are currently localStorage-only.
- Preferences, focus/alarm values, exam-mode flags and pinned-DM IDs use browser localStorage.
- Some notes/timetable flows fall back to localStorage after selected missing-schema errors.
- Demo mode keeps local data separately.

The reconstruction must distinguish local device preferences, offline drafts and shared cloud records. Do not silently label local data as cloud-synchronised.

### Security documentation

The repository's `SECURITY.md` explicitly says that the project has not received an independent security audit and calls for testing at least two student accounts and one teacher/admin account. It describes RLS, private Storage buckets, non-public sign-up expectations and message-access boundaries. Those statements should be treated as intended requirements until confirmed against the live Supabase project.

## 7. AI and educational-content findings

- Existing learning content is bundled as static JavaScript reference data.
- Existing diagrams are mostly SVG/HTML generated in the browser with supplied image assets for cell/cycle references.
- Current narration is browser-native speech synthesis with a locally selected available voice.
- Existing narration is synchronised to learning stages/highlights in the visual-learning module.
- No remote AI text-generation or AI speech-generation provider call was found in the inspected learning modules.

Required future architecture:
1. Keep reviewed static lesson content available offline and as the fallback source of truth.
2. Add a server-side AI narrative endpoint; no provider credentials in browser files.
3. Ground generated explanations in approved topic content, grade and difficulty.
4. Store provenance/status separately from teacher-reviewed content.
5. Validate structured sections and numerical/formula outputs.
6. Provide transcript, playback state and accessible controls independent of voice-provider availability.
7. Label browser speech as a fallback rather than calling it premium AI voice generation.

## 8. Immediate defect / risk register

| ID | Severity | Finding | Required response |
|---|---|---|---|
| MK4-01 | High | MK–IV daily tasks are localStorage-only and keyed by display-name slug. | Design additive user-ID-scoped cloud table and RLS policies; build migration; test two users; do not claim cloud sync until live test succeeds. |
| VIS-01 | High | 11 stylesheet cascade layers contain overlapping/redefined tokens and different theme assumptions. | Introduce central tokens and scoped component styles; verify all pages before removing legacy CSS. |
| AI-01 | High | Current narration is browser TTS, not AI narration or hosted voice generation. | Build secure server-side generation/speech integration behind a controlled feature boundary, retaining static lessons and fallback. |
| ARCH-01 | Medium | `app.js` is a large single-file application controller. | Extract modules incrementally behind stable APIs; do not perform a one-shot rewrite. |
| DATA-01 | High | Existing local-only fallbacks can be mistaken for cross-device persistence. | Mark local-only state explicitly and reconcile schema/persistence contracts feature by feature. |
| CURR-01 | Medium | Existing documentation claims curriculum alignment across several grade bands. | Review content against current official CBSE/NCERT sources and school sequencing before presenting any entry as syllabus-authoritative. |
| DOC-01 | Low | README deployment instructions refer to folders absent from the inspected root listing. | Refresh deployment documentation to match the actual root layout. |
| TEST-01 | High | No automated test harness/configuration was visible in the inspected root. | Add focused smoke/unit tests for pure logic and create a manual multi-account/browser acceptance checklist. |
| SEC-01 | High | Security notes state no independent audit has been completed; live RLS/Storage state is unverified. | Conduct a read-only policy/schema review and authorised multi-role tests before release. |

## 9. Recommended MK–IV implementation sequence

1. **Preservation baseline:** keep `main` unchanged; use only `mk-iv/reconstruction` for development; keep auth and live data protected.
2. **Design system:** add central ocean tokens and a scoped component layer; capture/compare the key dashboard, library, geometry, calendar, messaging and mobile surfaces before deleting old CSS.
3. **Reference Library vertical slice:** complete one subject/topic end-to-end (reviewed explanation, beige expanded content, diagram, narrated transcript, playback/highlight, example, misconception and knowledge check); then apply the verified pattern across the other subjects.
4. **Narrative backend boundary:** define server-side provider interface, approved-source grounding, schema validation, rate/usage controls, error handling and static fallback. Do not place model/voice keys in frontend code.
5. **Persistence upgrade:** design and document additive schema/RLS for tasks and other genuinely shared features; apply only after backup and owner-controlled migration approval.
6. **Module extraction:** progressively separate data/services and page modules from `app.js`, preserving route contracts and existing features.
7. **Testing and release:** build browser tests and multi-account role checks; verify mobile sizes and live HTTPS deployment; obtain owner approval before any production merge.

## 10. Audit completion status

| Check | Status |
|---|---|
| Repository and default branch confirmed | Complete |
| Starting commit recorded | Complete |
| Isolated MK–IV branch created | Complete |
| Root file inventory inspected | Complete |
| Main entry and stylesheet/script loading inspected | Complete |
| Main application routing / persistence patterns inspected | Complete |
| Existing learning and narration modules inspected | Complete |
| Protected authentication files and flows identified | Complete — read-only |
| Live Supabase schema / RLS verified | Not performed |
| Live browser UI / responsive tests | Not performed |
| Automated test suite executed | Not performed |
| Screenshots captured | Not performed |
| Production release gates passed | Not passed / not yet assessed |

**Integrity statement:** This document records source-level observations only. It does not claim runtime correctness, a security audit, successful role isolation, complete functionality, AI-provider integration, or production readiness.
