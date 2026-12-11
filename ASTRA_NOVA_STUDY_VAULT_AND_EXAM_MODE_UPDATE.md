# ASTRA NØVA — Study Vault & Exam Mode update

## Included

- Expanded Formula Vault across Mathematics, Physics, Chemistry and Biology.
- Geometric approach panels for algebraic square/cube identities and Pythagorean/trigonometric identities. SVG components have hover/focus tooltips and transparent backgrounds.
- Physics notes for Newton's three laws, derivations of all three constant-acceleration equations, work, kinetic/potential/mechanical energy, power, efficiency, momentum and related equations.
- Chemistry notes on atomic mass, Dalton's theory, Thomson/Rutherford/Bohr models, conservation of mass, constant proportions and conservation of energy.
- Biology notes and diagrams for the water/carbon/nitrogen/oxygen cycles, common organelles, plant/animal cell comparison, five-kingdom overview, taxonomic hierarchy and levels of organisation.
- Top-bar mode renamed to EXAM MODE, retaining compatibility with any existing saved Homework Mode preference.
- GOD_3713-only class examination date publishing, including individual entry and CSV import. Students see only their own class schedule and can enter marks in a private per-account results table. GOD can also enter marks in the GOD account's own personal copy.
- Existing personal exam records remain available as a separate personal planner.

## Required Supabase migration

Before using the shared examination tracker, run `ASTRA_EXAM_TRACKER_MIGRATION.sql` in the SQL Editor of the same Supabase project configured in `config.js`.

The migration is additive. It creates:

- `public.class_exam_schedules`
- `public.class_exam_results`
- `public.is_god()` and RLS policies that allow only the `GOD_3713` profile to publish or edit class schedules.

Student results are private: each signed-in user can read and update only their own `class_exam_results` rows. The schedule's class is checked against the signed-in profile before marks are saved. The database also rejects a mark above the published maximum.

## CSV upload format

Use `ASTRA_EXAM_SCHEDULE_TEMPLATE.csv`. Required headers:

`class_name,exam_title,subject_name,exam_date,max_marks,notes`

One exam per row. `class_name` currently accepts `9A`, `9B`, or `10A`. Dates may be `YYYY-MM-DD` or `DD/MM/YYYY`. `max_marks` and `notes` may be blank. Re-importing the same class/title/subject/date updates that schedule rather than making a duplicate.

## Deployment

Upload the contents of the `Astra--main` folder to the existing GitHub repository root. Keep `config.js` pointing to the correct existing Supabase project.

The original login screen, username-login Edge Function, Supabase config and password-management pages were not intentionally edited in this update. No live Supabase or GitHub deployment is performed by generating this ZIP.
