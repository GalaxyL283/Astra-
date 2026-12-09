ASTRA NØVA — NEWTON’S CRADLE & FULL-SCREEN CALCULATOR PATCH

Replace these two existing files in the root of the GitHub repository:
- app.js
- ocean-minimal.css

Also include newtons_cradle.gif in the repository root (this copy is included
in this ZIP; overwrite the existing file with the same name).

WHAT CHANGED
- Adds a large Newton’s Cradle GIF widget to the dashboard; clicking anywhere
  on it opens the calculator.
- Calculator page is now a dedicated full-screen calculator view with no
  cradle-launch card, page heading, topbar, or footer. The main navigation
  remains available.
- Desktop layout reserves 3.5/5 for the calculator, 1/5 for history and
  0.5/5 as a dark-navy gutter. Calculator starts at the top-left.
- Calculation history is scrollable and saved expressions can be reused.
- Authentication markup and login function are not changed.
- Supabase config, database schema, policies, and existing data are not changed.

After committing, refresh the site with Ctrl+F5.
