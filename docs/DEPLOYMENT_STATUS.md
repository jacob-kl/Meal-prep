# Shared meal feedback deployment

Last verified December 12, 2026. **The Worker is live. Jake has synced feedback. GitHub Actions imports and analysis are verified.** Update this file with every infrastructure change, including the date, verification results and outstanding work. Record secret names only.

## December 31, 2026 · Android 1.0.17 and planner

Prepared locally for the existing Android signing workflow. Family menus display active batches on Meals and The week. The phone and planner show previous weeks. A local Worker and the phone web bundle were tested with two menu weeks, separate shopping state, a batch opening in Cook and an offline restart. No customer data or schema changes are included. Device signing, deployment and on-device verification are pending.

## December 31, 2026 · Copy week

Prepared for the desktop planner. Copy one recurring week between eligible members, review differences and adjust the recipient before saving. Local Firefox and Chromium tests covered cancellation, edits, independent profiles, dates, alternating weeks, adult prep and child restrictions. Run `python3 tests/copy-week-browser.py` with Playwright and CHROMIUM_PATH, or set ENGINE=firefox. The signed 1.0.16 APK is unchanged. Deployment is pending.

## December 31, 2026 · Copy day

Prepared locally for the planner. The shared schedule editor copies six choices to independently editable days within one profile. Recurring days and dated overrides remain separate. Local Firefox and Chromium tests covered a weekday copy, cancellation, alternating weeks, exceptions, edits and save/reload. The dashboard update reuses the signed 1.0.16 APK. The phone control is prepared for the next Android build. No schema change or customer menu publication is needed.

## December 31, 2026 · Planner schedule shortcuts

The live planner's public files matched the Android 1.0.16 release. Its existing schedule editor was verified against a local household in Firefox. Local dashboard changes add direct links to that editor for each diner. Firefox and Chromium tests covered adult weekday prep, a date exception, child options, a roster-only infant and persisted schedules. Publication is pending. The Android package, customer menu data and database schema are unchanged.

## December 31, 2026 · Android 1.0.16 and planner

Prepared locally. The existing profile payload stores adult schedules. The household service returns shared attendance separately from private adult targets and notes. The existing menu format supports optional measured prep recipes. No new secrets or database migrations are required. Local tests covered a three-container schedule, two adults, a dated override, a simulated Android update, meal preview fallback and the protected review flow. The Worker passed a Wrangler dry run with a local test configuration. Production publication and physical device checks remain with the operator.

## December 28, 2026 · Android 1.0.5 update feed

Local preparation only. The Worker adds authenticated GETs for release metadata and a digest-specific APK. Both share the protected MENUS binding with the weekly menu. Existing D1, household access and receipt handling are unchanged. The release script checks the existing signing certificate and stages only the approved feed files. Local tests cover access control and a simulated update flow. A Wrangler dry run used a disposable fixture configuration. Live deployment and real-device confirmation remain outstanding. See [Android release instructions](ANDROID.md).

## Preferences v2 on December 12, 2026

Local commit `d6aa7022b98953d6470624c6c5f1a275dc38c3dc` applies the checked patch to `4428ed9` and links a unique supplemental clarification to an otherwise unknown modification outcome. The matching week, meal, rater, ingredient, action and attempt status keep the clarification specific to the source record. No changes to synchronization settings, Worker, frontend or weekly plans.

- All 14 Python preference tests passed locally. Repeated generation produced identical `data/preferences-analysis.json`, `data/recipe-features.json` and `data/planning-brief.json`. The original `data/preferences.json` was byte-for-byte unchanged.
- 31 records include 27 ratings. Five overlapping historical ratings remain stored but are excluded from the aggregate. The 22 eligible meals averaged 8.45/10 (SD 1.535). Of 499 indexed recipes, feedback joins produced 18 exact matches and one alias match across 31 records. Twelve historical records remain unmatched. No paired ratings yet.
- Nine notes yielded five positive, two mixed and two negative results. Cheesecake enjoyment was positive with a negative mousse-like texture mismatch. The ribeye sauce was too thin. The separately attributed clarification identifies cornstarch as unsuccessful and incompatible with the keto plan. The original phone note is intact.
- GitHub rejected the workflow file push because the CLI lacks workflow scope. SSH was unavailable. The v2 workflow has not yet run remotely. Earlier successful runs below cover the original pipeline only.

## Live infrastructure

- Worker `shire-meal-feedback` runs the existing `sync/worker.mjs` at **https://shire-meal-feedback.jacob-kl.workers.dev**. Use this base URL for phones and GitHub Actions. The API handles GET and POST at `/feedback`.
- The account had no Workers subdomain. Deployment registered `jacob-kl.workers.dev`. No DNS records or unrelated resources changed. No paid resources were provisioned.
- D1 database `shire-meal-feedback` already existed and was empty. The deployment reused it, bound it as `DB` and applied `sync/schema.sql` remotely. The `feedback` table has `id TEXT PRIMARY KEY`, `updated_at TEXT NOT NULL` and `payload TEXT NOT NULL`.
- GitHub Pages serves the app. D1 holds shared feedback. The repository remains the historical store in `data/preferences.json` and `data/preferences-analysis.json`. The Worker does not update GitHub directly.

## Repository and Git

- Updated the existing local `sync/wrangler.toml` to replace the database ID placeholder with the live D1 ID. It is ignored by `sync/.gitignore`. On a fresh clone, copy `sync/wrangler.example.toml` and look up the existing database ID in Cloudflare before deploying. Do not create a second database.
- Pushed the importer fix in `scripts/pull_feedback.py` (commit `0c29b42`). GitHub Actions pushed `data/preferences.json` and `data/preferences-analysis.json` in [4428ed9](https://github.com/jacob-kl/Meal-prep/commit/4428ed9). Local main was fast-forwarded to that commit. This handoff is local and uncommitted.
- Worker code, schema, workflow, GitHub Pages frontend, weekly plans and existing credentials were unchanged during Actions setup.

## Access and verification

Cloudflare Worker secrets are `JAKE_CODE`, `LAINE_CODE` and `EXPORT_CODE`. Copies are in the deploying computer's desktop keyring under service `shire-meal-feedback` with person labels Jake, Laine and Export. Each phone can read both people's feedback and write only its owner's records. Export is read-only.

All three codes were independently generated from cryptographically secure randomness. At Jake's request, both personal codes were subsequently rotated to eight uppercase letters or digits, excluding I, O, 1 and 0. These are easier to enter and less resistant to guessing than the original long codes. The export code remains long and unchanged.

| Check | Result |
| --- | --- |
| Local Worker tests in `tests/feedback-worker.test.mjs` | Passed |
| Live requests with GitHub Pages origin | Both people and export authenticated and read shared data. The expected CORS origin was returned. |
| Same meal and week | Jake and Laine saved distinct scores and notes. All three readers saw both records. A notes-only update also persisted. |
| Unauthorized requests | Missing authentication on GET and invalid authentication on POST returned 401. Export writes returned 403. Both cross-person writes returned 400. |
| Cleanup | Removed the two temporary D1 records and verified zero matching rows remained. |
| After code rotation | Both new codes authenticated as the correct person, both previous codes returned 401 and export still worked. Write tests preceded rotation. |

The initial TLS handshake failure resolved on retry with certificate verification enabled. No physical phone or end-to-end browser test was performed.

## Live feedback check

On December 12, 2026, an authenticated read with the existing export credential returned six Jake ratings, three with notes, and no Laine records. These records are separate from the removed deployment tests. The Worker records the rater but cannot identify a specific handset. All six matched the committed records. The database now contains 31 records including 25 historical entries. A fresh Python calculation matched the committed analysis exactly, including the three new notes.

## Original GitHub Actions verification

- GitHub CLI authenticated as `jacob-kl`. Actions is enabled on public repository `jacob-kl/Meal-prep`. Repository defaults remain read-only. The job logs confirmed the workflow's explicit `contents: write` permission.
- Set repository variable `FEEDBACK_SYNC_URL` to the Worker base URL and repository secret `FEEDBACK_EXPORT_CODE` from the existing keyring copy of `EXPORT_CODE`. Ratings and notes committed by the workflow are public.
- The first manual run failed with HTTP 403. Reproduced Cloudflare error 1010 with the default Python urllib user agent. Identifying the importer as ShireMealFeedback returned HTTP 200 with the same credentials.
- [Push run](https://github.com/jacob-kl/Meal-prep/actions/runs/49041216477) added six records and pushed the two JSON files. [Manual rerun](https://github.com/jacob-kl/Meal-prep/actions/runs/49041238361) found all six unchanged and created no duplicate commit. Both passed seven tests and uploaded the preferences-analysis artifact.
- The existing workflow schedules imports every six hours at minute 17 UTC. A scheduled run has yet to be verified. Follow PREFERENCES.md when rebuilding the standalone snapshot since bot pushes may not trigger Pages.

## Phone setup

1. On each phone, open [Meal Prep on GitHub Pages](https://jacob-kl.github.io/Meal-prep/) and open **Settings → Meal feedback** using the gear beside the theme button.
2. Select Jake on Jake's phone and Laine on Laine's. Enter the same Worker base URL above, without `/feedback`.
3. Retrieve the corresponding current personal code privately from the desktop keyring. Enter it on that phone, replacing any previous code. Never use the export code on a phone.
4. Save settings and confirm **Synced**. Have each person save feedback for the same meal, then use **Sync now** on both phones and verify both ratings and notes.
5. Keep using the same browser profile. Settings are stored locally. Reopen the app after offline edits so pending writes can sync. See `PREFERENCES.md` for backup and recovery instructions.
