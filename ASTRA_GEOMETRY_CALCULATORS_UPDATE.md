# ASTRA NØVA · GEOMETRY + Interactive Formula Calculators

This update adds a dedicated `GEOMETRY/` folder and a new `?page=geometry` workspace route.

Included:
- Circle formulas: area, circumference, diameter, semicircle, sector, arc length, segment, chord and annulus.
- 2D figures: square, rectangle, parallelogram, rhombus, trapezium, triangle, kite, general quadrilateral and 2D vector components/magnitude/direction.
- 3D solids: cube, cuboid, cylinder, cone, sphere, hemisphere, frustum, triangular prism, square pyramid, hollow cylinder, torus and regular tetrahedron.
- Responsive posters and a live shape calculator with grouped 2D/3D selectors, dynamic dimension fields, cm/m/in units, live calculations, exact formulas, substitution details, copy-result buttons and inline validation.
- Seven simple-machine models retained; the lever now lets learners switch first/second/third class, move the fulcrum or middle component, and vary load and applied effort to compare turning moments.
- Home-page Formula Calculators quick action and feature card, a matching inline SVG icon, Formula Vault Mathematics launch card, enlarged workspace emblem and clearer base typography.

The `GEOMETRY/calculator.html` page is a standalone entry point to the same poster/calculator module. The main app route uses History API state so browser Back returns to the previous page.

No Supabase schema change is required. The existing `config.js`, authentication pages and username-login function were not edited.
