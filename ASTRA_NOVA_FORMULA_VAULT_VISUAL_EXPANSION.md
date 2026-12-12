# ASTRA NØVA — Formula Vault and Interactive Atlas Expansion

## What's included

- Persistent top-level Mathematics, Physics, Chemistry and Biology subject tabs. The selected subject owns its formula cards, geometry models, study topics, source links and related tools.
- Larger type, clearer subject introductions, grade filters and more organised study-guide cards.
- 288 built-in formula references and 49 non-duplicate detailed study topics across the four subjects.
- Ratio-aware SVG geometry for algebraic identities, triangles, circles, sectors, segments, quadrilaterals and 3-D figures. Hover over a model component or select it to see its label and reasoning. The 13–14–15 Heron model and equilateral-triangle model use consistent proportional dimensions.
- Four illustrated natural-cycle diagrams (water, carbon, nitrogen and oxygen). Select a labelled stage to reveal its detailed explanation; the full explanation is not shown until a stage is selected.
- A clean image-first cell atlas. The plant and animal cell diagrams and organelle list open individual organelle reference pages with a dedicated SVG illustration and vertically organised details.
- The seven-model simple-machine lab is featured at the top of the Physics subject. Its sliders move the parts of each lever, pulley, inclined plane, wheel-and-axle, wedge and screw diagram, and update the explanation/readout.
- The Reference Library dashboard widget remains available with direct Mathematics, Physics, Biology and Chemistry buttons.
- Arcade game cards and game-menu labels use more compact sizing.

## Curriculum scope and source notes

- Grades 7–8 are presented as NCERT-aligned foundation references, not as a separate CBSE board syllabus.
- Grades 9–10 Science remains an integrated CBSE subject. ASTRA groups the related topics into Physics, Chemistry and Biology tabs for navigation.
- Grade 11 content uses the current CBSE 2026–27 subject curriculum, including Class XI Mathematics, Physics, Chemistry and Biology topics.
- Some requested natural cycles are included as cross-grade Biology/environment references, even where they are not a specific Class XI unit.

Official references:
- CBSE 2026–27 curriculum portal: https://cbseacademic.nic.in/curriculum_2027.html
- CBSE Class IX Mathematics 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1IX_2026-27.pdf
- CBSE Class X Mathematics 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1X_2026-27.pdf
- CBSE Class X Integrated Science 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Science_SecP1_2026-27.pdf
- CBSE Class XI Mathematics 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Maths_SecP2_2026-27.pdf
- CBSE Class XI Physics 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Physics_SecP2_2026-27.pdf
- CBSE Class XI Chemistry 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Chemistry_SecP2_2026-27.pdf
- CBSE Class XI Biology 2026–27: https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Biology_SecP2_2026-27.pdf
- NCERT textbook portal (foundation reference for Grades 7–8): https://ncert.nic.in/textbook.php

## Files changed

- `app.js` — Formula Vault composition, geometry hover explanations, cycle diagrams, organelle detail pages, featured simple-machine lab.
- `ocean-minimal.css` — subject navigation, readability, model, cycle and cell visual refinements, compact arcade cards.
- `vault-curriculum-2026.js` — dedicated Heron-triangle geometry and unit-circle geometry links.
- `vault-advanced-extension-2026.js` — additional formulas, study topics, geometry notes and official curriculum links.
- `index.html` — loads the new curriculum extension before `app.js`.

No database migration is required for this Formula Vault update. The login form, authentication handler, Supabase project configuration and Edge Function source are not changed.


December 2026 refinement: added Grade XII Mathematics references (matrices, determinants, calculus, vectors, 3D vector basics and probability) aligned to the CBSE 2026–27 senior-secondary Mathematics course. Quadratic-equation references are grouped at the end of the Mathematics list as a Grade 10 core topic and senior-secondary algebra revision bridge; they are not mislabelled as a new Grade XI/XII chapter. Cell diagram reference code supplied in Pasted text.txt was an incomplete HTML fragment; its beige palette and labelled-cell approach were adapted into the app's existing interactive SVG cell atlas.
