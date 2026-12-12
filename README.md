# ASTRA NØVA — GEOMETRY

The GEOMETRY folder contains the integrated Geometry Reference and its standalone browser page.

- `geometry-calculators.js` — modular data-driven shape catalogue, poster diagrams, interactive calculators, validation, real-time results, substitution details and copy-to-clipboard.
- `geometry.css` — theme variables and responsive cream/beige layout.
- `calculator.html` — standalone page for the same posters and calculators; no database or login is needed to calculate.

The ASTRA workspace opens this section at `?page=geometry`. `app.js` registers that route with the browser history, so the browser Back button returns to the previous workspace page. The home page and Academics menu both link to GEOMETRY.

All calculations execute locally in the browser. The selected unit is applied to input dimensions and corresponding area/volume result units. Angles are in degrees. Slant heights for cones and frustums are derived from the entered perpendicular height and radii.


Geometry load recovery: the workspace loads the root-level `geometry-calculators.js` (the same source as the GEOMETRY module) so GitHub Pages resolves it consistently. `GEOMETRY/calculator.html` uses the same root-level script. The Formula Vault has five destinations: Mathematics, Geometry, Physics, Chemistry and Biology.
