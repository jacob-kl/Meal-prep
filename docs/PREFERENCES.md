# Shared meal feedback: setup and data workflow

The application still runs entirely on GitHub Pages. A small Cloudflare Worker + D1 database is the shared feedback inbox. The repository remains the canonical historical and analysis store (`data/preferences.json`, `data/preferences-analysis.json`). The Worker does not serve meal plans, require a GitHub token, or change the repo itself. Both phones can read the household's synced feedback; a personal code authorizes writing only that person's ratings. This is a two-person shared system, not a public rating service.

## 1. Deploy the shared inbox (one-time)

Prerequisites: a Cloudflare account, Node/npm, and access to the GitHub repository. Cloudflare usage and pricing depend on your account; check current limits before deployment. The Worker and D1 configuration have been prepared but not deployed by ChatGPT.

From the repository root:

```sh
cd sync
npx wrangler login
npx wrangler d1 create shire-meal-feedback
cp wrangler.example.toml wrangler.toml
```

Paste the database ID returned by the create command into `wrangler.toml`, replacing `REPLACE_WITH_D1_DATABASE_ID`. If you use a custom GitHub Pages domain, add its exact origin to `ALLOWED_ORIGINS`. Remove `null` if you do not want authenticated requests from standalone file snapshots. Remove localhost origins after testing if desired. The generated local config is ignored by git.

```sh
npx wrangler d1 execute shire-meal-feedback --remote --file schema.sql
```

Generate three **different**, high-entropy codes, for example by running this command three times and storing the results privately:

```sh
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Set the secrets interactively (paste the corresponding code when prompted; do not put it in shell arguments, files, or commits):

```sh
npx wrangler secret put JAKE_CODE
npx wrangler secret put LAINE_CODE
npx wrangler secret put EXPORT_CODE
npx wrangler deploy
```

If Wrangler asks to create the Worker first, run `npx wrangler deploy` and then set the secrets and deploy again. Requests cannot authenticate without configured secrets. Save the HTTPS Worker URL printed by Wrangler. Confirm the backend with an authenticated GET using the export code, or use the app's Sync now control. Never publish the codes. Each code can be rotated with the same `wrangler secret put` command. A phone's code is limited to that person's feedback writes, not GitHub repository access; anyone holding it can read the shared feedback and write as that person.

## 2. Publish the updated GitHub Pages frontend

Copy the updated tree over your existing clone (or use the included ZIP as a source snapshot). Remove the obsolete `data/meal-ratings.json` and `install_preferences.py` from the clone if they are still there; the legacy data is preserved inside data/preferences.json. Do not replace your existing `.git` directory. Review `git diff`, then commit/push the changes including `app.bundle.js`, `offline.html`, and the workflow. The static app is ready to use locally before the Worker is configured. For a source rebuild: `npm install` then `npm run build`. The app uses a new cache-busting version in index.html.

## 3. Configure each phone

On the GitHub Pages site, tap the gear beside the theme button and expand **Meal feedback**. Select Jake or Laine, enter the same HTTPS Worker URL on both phones, and enter the respective personal code. Save settings. The status should say Synced. Rate meals using the existing colored slider or keyboard, add optional notes, and click the save button. Ratings 0–10 and notes-only feedback are supported. A device stores its own edits immediately; a successful remote acknowledgement changes the status to Synced. It retries on reconnect and once a minute while the page is open; it does not run after the browser is closed. Reopen the app to flush pending edits. A failed connection does not erase local data. Use Export feedback to save a manual backup, especially before clearing browser data or switching devices. The personal access code is stored in that browser's localStorage; it is not included in exports. Browser storage is per origin/profile; a downloaded offline file and the live website may have different local storage, but can share the same remote inbox.

Each meal has an identity `meal:<encoded ISO week>:<encoded meal key>:<person>`. Jake and Laine never overwrite one another. Edits to one person's same meal update that record (latest client UTC timestamp wins, server rejects dates over five minutes in the future); keep device clocks automatic. Historical scores of unknown origin remain separate, not silently assigned to an individual. Old `jl_ratings` scores are shown as unverified legacy scores; choose Use as my rating only if the meal/week and attribution are correct. The old Week 50 choice keys are recognized. Export retains raw legacy scores and any pre-existing v1 feedback for manual review. No rating is assigned to a recipe-book item without a specific week; open its week in Past Journeys to rate it.

## 4. Connect GitHub Actions (one-time)

Repository Settings > Secrets and variables > Actions:

- Variables: `FEEDBACK_SYNC_URL` = the HTTPS Worker URL, without `/feedback`.
- Secrets: `FEEDBACK_EXPORT_CODE` = the third (read-only) code.

Enable Actions and ensure workflow permissions allow writing contents to the default branch (branch protection may require manual approval or a different workflow). In the Actions tab, run **Analyze and collect meal preferences** once via Run workflow. It fetches both phones' rows, merges into data/preferences.json, regenerates data/preferences-analysis.json, commits only changed data on the default branch, and uploads the analysis as an artifact. The schedule attempts a run every six hours; GitHub may delay scheduled workflows. Concurrent repository changes can reject a push; the next run can re-import idempotently. If configuration is missing, the workflow analyzes local data only. A GITHUB_TOKEN-generated commit may not trigger GitHub Pages' branch deployment; the live feedback inbox still updates immediately, but regenerate the standalone snapshot with `npm run build` and push it normally when publishing a new week. For an immediate local refresh before generating a meal plan, set the two environment variables securely in your shell and run `python scripts/pull_feedback.py`. You can also trigger the GitHub workflow then pull the latest commit.

## 5. Analysis and manual import

```sh
python scripts/analyze_preferences.py
python scripts/analyze_preferences.py --import-feedback ~/Downloads/meal-feedback-2026-12-12.json
python -m unittest discover -s tests -p test_preferences.py
npm test
npm run build
# Optional real browser test: pip install playwright; set CHROMIUM_PATH if needed
python tests/feedback-browser.py
```

The offline lexical analyzer extracts sentiment and aspects from notes; it is not a trained model. Title-derived tags are associations rather than causal ingredient effects. Explicit rules override inferred preferences. Data includes 25 historical feedback records (21 scores, mean 8.43), four receipt summaries, historical rules, qualitative preferences and substitutions. The 12 rows from data/meal-ratings.json matched existing seed rows; they are preserved as original `legacy_sources` rather than double-counted. Receipt summaries are incomplete and not reverified against all original receipts. Old unassigned scores are archived for review by the analyzer, not guessed. When planning the next week use the latest repository preferences and analysis plus existing rules; the app itself does not automatically generate menus. Public repository commits can expose ratings, notes and receipt amounts; no personal codes are committed. Do not use the note field for private information.

## Validation limits

The bundled app was rebuilt and static/menu/contrast tests, seven Python tests, and Worker logic tests with a mock D1 binding passed. The browser integration test is included but Chromium navigation was blocked by the execution environment, so actual mobile/browser sync has not been verified here. Cloudflare deployment, live D1 operations and GitHub Actions execution require your account and have not been tested against live services.
