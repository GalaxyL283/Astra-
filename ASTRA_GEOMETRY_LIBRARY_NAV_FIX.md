# ASTRA NØVA — Geometry, Formula Calculator and messaging refinement

## Geometry library
- The Geometry page is a reference-only page containing 2D and 3D shape posters, vectors and related figures.
- Poster items are compact widgets: formula/explanation text on the left, a proportioned diagram on the right. Cards and diagrams illuminate on hover.
- Shape geometry formulas and geometry/mensuration study guides are filtered out of the main Mathematics collection. They appear in the dedicated Geometry page formula index and Geometry study-guide section. Algebraic identities stay in Mathematics.
- The Geometry page has a separate button that opens the Formula Calculator route.

## Separate Formula Calculator
- Dedicated in-app route: `?page=formula-calculator`.
- Workflow: select a 2D/3D shape, choose the quantity, see the formula, enter the dimensions, then view the live answer and optional step-by-step substitution.
- Includes cm, m and in units, validation, shape preview, and copy-result action.

## Exact Biology poster assets
- `cell-structure-comparison.webp` and `biogeochemical-cycles.webp` are byte-for-byte copies of the exact two images supplied by the user.
- Root-relative paths are used in the Formula Vault so they resolve on a GitHub Pages project site, including when a route query is active.
- Identical copies remain in `assets/` for existing asset references.

## Quick Launch and navigation
Quick Launch contains exactly seven items: Focus Timer, Formula Vault, Calculator, ASTRA SCRIPT, Class Group Chat, Direct Message and Formula Calculator.
The reference library has Mathematics, Geometry, Physics, Chemistry and Biology destinations.
The workspace logo is compact and has no CSS glow/drop-shadow.

## Message unread badges
- Direct Message unread counts use the existing `direct_messages.read_at` field and mark the selected conversation read when opened.
- Class Group Chat unread counts are per account and per room, using a browser-local last-seen timestamp. They count new messages from other members since the room was last opened. This does not require a database migration; the marker is per browser/device.
- Badges are hidden when the unread count is zero.

## Deployment
Upload the contents of `Astra--main` to the existing GitHub repository root. Keep the root-level Biology image files, `geometry-calculators.js`, and the complete `GEOMETRY/` folder. No Supabase SQL migration is required for these UI changes.

Authentication files, `config.js`, password-management files and login UI were not modified in this update.
