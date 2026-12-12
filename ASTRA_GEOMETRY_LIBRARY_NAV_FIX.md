# ASTRA NØVA — Geometry Library Navigation & Loading Fix

## Included changes

- Geometry calculator module is available from the repository root as `geometry-calculators.js` and remains in `GEOMETRY/geometry-calculators.js`.
- The SPA loads and awaits the root Geometry module before rendering the Geometry page. If it cannot load, the page displays a useful missing-asset message and a Retry button.
- The standalone page `GEOMETRY/calculator.html` also loads the root module.
- Geometry shape formulas (triangles, quadrilaterals, circles, and 3D solids) are excluded from the main Mathematics formula list; the Geometry page contains the geometry posters and calculators.
- Quick Launch contains exactly: Focus Timer, Formula Vault, Calculator, ASTRA SCRIPT, Class GC, DM, and Formula Calculator.
- The Home Reference Library has five destinations: Mathematics, Geometry, Physics, Chemistry, Biology.
- The Formula Vault subject navigation has the same five destinations; Geometry opens its own page.
- The exact uploaded plant/animal cell comparison image and exact uploaded four-cycle poster are copied byte-for-byte into `assets/` and used in the Biology reference section. Cycle explanations remain selectable through each cycle's process buttons.

## Deployment

Upload the **contents** of `Astra--main` to the existing GitHub repository root. Keep the `GEOMETRY/` and `assets/` folders and the root `geometry-calculators.js` file. Do not upload only `index.html` and `app.js`.

No Supabase migration is required.

## Authentication preservation

`config.js`, `set-password.js`, `change-password.js`, and `god-password-manager.js` are byte-for-byte unchanged. `index.html` differs from the previous package only by changing the Geometry script reference to the stable root-level file. No Supabase Edge Function or login form code was changed.
