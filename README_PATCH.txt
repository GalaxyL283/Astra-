ASTRA NØVA — Dashboard proportions and scientific calculator enhancement

Replace these two files in your GitHub repository root:
- app.js
- ocean-minimal.css

The existing newtons_cradle.gif asset is not changed. Keep it in the repository root.

WHAT CHANGED
- Newton’s Cradle dashboard widget is smaller in both width and height; its GIF scales down while preserving its animation and aspect ratio.
- Scientific calculator supports long expressions (up to 512 characters), multi-digit and decimal numbers, scientific notation, implicit multiplication, powers, factorials, percentages, parentheses, constants, and common scientific functions.
- Calculator keypad includes additional scientific operations. Enter and the equals button use the same calculation routine.
- Calculation history consistently stores and restores the expression.
- Dashboard art clock dial is larger.
- ID-card profile photo is larger, while card padding and vertical spacing are reduced to keep the card compact beside the clock.

PROTECTION
- Login form, login function, Supabase configuration, database schema, and existing data are not changed.
- No SQL setup is required.

After committing, refresh the deployed site with Ctrl+F5.
