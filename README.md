# ASTRA NØVA — Smrti Academy workspace

A static website workspace for students, with Supabase authentication and data services.

## Deploying the website to GitHub Pages

1. **Extract the ZIP on your computer first. Do not upload the ZIP archive itself.** GitHub Pages serves the files in the repository; it does not unpack an uploaded ZIP.
2. Open the extracted folder. `index.html` should be visible directly inside it, alongside `app.js`, `config.js`, the stylesheets and the `assets/` and `GEOMETRY/` folders.
3. In the existing `GalaxyL283/Astra-` repository, upload the extracted contents to the repository root. Keep the `assets/` and `GEOMETRY/` folders in their original locations. Allow matching files to be replaced.
4. Commit the changes to the branch used by GitHub Pages, then hard-refresh the website with **Ctrl + Shift + R**.

## Supabase configuration

The browser configuration is in the root-level `config.js` file. It may contain the project's public URL and publishable/anon key. **Never put a Supabase service-role key or any secret key in this file or in GitHub.** The existing `username-login` Edge Function remains deployed separately in Supabase; uploading the static website does not deploy or change that function.

The UI changes in this package do not require a new Supabase project or a change to existing accounts. Optional SQL migration files are included as separate reference material; do not run a migration unless the related feature actually needs it and the database has been backed up.

## Important folder layout

`index.html` must be at the repository root for the existing GitHub Pages setup. Do not upload the enclosing ZIP as a single repository file and do not leave the project nested one folder deeper than the repository root.
