# ASTRA NØVA — AI narrative Edge Function setup

**Development branch only:** `mk-iv/reconstruction`  
**Function:** `astra-narrative`  
**Current supported source:** Newton's three laws of motion (Grades 9–10)  
**Deployment status:** Source committed; not deployed.

## What the function does

- Requires the Supabase gateway JWT check and independently verifies the caller's user token.
- Reads only the signed-in user's `profiles.class_name` and `profiles.role` to determine grade access.
- Accepts fixed topic/section identifiers and a difficulty level. It does not accept free-form lesson source text from the browser.
- Uses the server-side allowlisted source in `approved-sources.ts`.
- Calls the OpenAI Responses API using Structured Outputs and validates the returned lesson structure.
- Returns an explicitly labelled `ai_supplement_unreviewed` result with its source ID and generation metadata.
- Sets `store: false` for the Responses request. This disables stored Response objects, but it is not a substitute for reviewing the provider account's data-retention and privacy settings.
- Applies an account-level quota of 3 requests per minute and 25 per day.
- Stores usage timestamps only; it does not store prompts or generated lesson text in the ASTRA quota table.
- Sends only the grade, difficulty and approved lesson source to the AI provider. The function does not send the student's name, email, marks, attendance or messages.

## Required setup by an authorised project administrator

1. Back up the correct Supabase project before running database migrations.
2. Run `MK_IV_AI_NARRATIVE_MIGRATION.sql` in that project's SQL Editor. This creates the private usage table and the server-only quota function.
3. Add `OPENAI_API_KEY` as a Supabase Edge Function secret. Do not put it in `config.js`, browser JavaScript, HTML, GitHub Pages or a chat message.
4. Set `OPENAI_MODEL` (the current default in the example is `gpt-6.3-astra`) and `ASTRA_ALLOWED_ORIGINS` to the exact deployed website origin. The example uses `https://galaxyl283.github.io`; change it if the deployed origin differs.
5. Use a local `supabase/functions/.env` copied from `supabase/functions/.env.example` only for local testing. Keep real values in the local ignored file or Supabase secret manager; never commit it.
6. Link the local Supabase project and deploy only the new function:

   ```sh
   supabase link --project-ref axtvhrhwhfkgiisgwhpb
   supabase functions deploy astra-narrative --project-ref axtvhrhwhfkgiisgwhpb
   ```

7. Confirm that the function's JWT verification remains enabled. The new function must be called by an authenticated ASTRA user. The existing `username-login` function setting remains separately preserved in `supabase/config.toml`.
8. Test with a Grade 9 or Grade 10 student account. Test a teacher/admin account separately, and confirm the generated result is visibly labelled as unreviewed supplementary content.
9. Check usage/quota responses, missing-key handling, model-provider failures, invalid sessions, and the origin allowlist.

## Current limitations

- Only the Newton's-laws source IDs are allowlisted. Other topics return “not yet available for AI adaptation” until their reviewed source records are added to the server-side list.
- The AI output is supplementary and unreviewed. It must not be presented as teacher-approved or as a replacement for the curated lesson.
- The browser's existing speech playback remains device text-to-speech. This function generates text only; neural speech generation is a separate future integration.
- No provider key, database migration, Edge Function deployment, live account test, or production release has been performed from this branch.

## References

- Supabase Edge Function secrets: https://supabase.com/docs/guides/functions/secrets
- Supabase Edge Function authentication: https://supabase.com/docs/guides/functions/auth
- OpenAI Structured Outputs: https://developers.openai.com/api/docs/guides/structured-outputs
- OpenAI Responses API and response storage: https://developers.openai.com/api/docs/guides/migrate-to-responses
