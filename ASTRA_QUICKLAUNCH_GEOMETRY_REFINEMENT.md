# ASTRA NØVA — Quick Launch & Geometry Refinement

## Included changes
- Increased the height, button size, spacing, typography and hover feedback of the top Quick Launch bar.
- Added **Formula Calculator** to both the top Quick Launch and floating Quick Tools.
- Reworked the Geometry reference into two compact category widgets: **Plane Geometry (2D)** and **Solid Geometry (3D)**.
- Displayed all 27 current shape references as compact selectable tiles, five across per category widget on desktop.
- Selecting a shape opens a larger overlay with its diagram, formula references, explanation and a direct Formula Calculator action. Escape and the RETURN button close the overlay.
- Added Geometry as a Formula Vault subject, with a dedicated shape search field.
- Widened the identity-card profile photo area and kept profile text in the adjacent right-hand column.
- Replaced the Geometry SVG colour accents with the ASTRA navy/beige palette and removed pink accent text from the relevant workspace styling.
- Updated asset query versions to avoid stale browser cache entries.

## Preserved
- Supabase configuration and account data model.
- Existing login, password-reset and password-management files.
- Existing focus-dial artwork and uploaded Biology diagrams.

## Validation
- `node --check app.js`
- `node --check geometry-calculators.js`
- Geometry render smoke test: 27 shape tiles and 2 category widgets.
- Formula Calculator render smoke test.
- HTML parser and CSS brace-balance checks.

A full signed-in browser test against the live Supabase project was not performed in this environment.
