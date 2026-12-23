# The Shire Table — repository guidance

- For a weekly menu, review, revision, receipt or approved menu installation, use the
  repository skill at `.agents/skills/weekly-meal-planning/SKILL.md`.
- A menu is not approved merely because it is generated. First deliver the PDF from
  the exact draft; obtain explicit approval before writing a new published week,
  changing the active week, rebuilding the site or committing that menu.
- For approved repo changes, run the relevant tests, rebuild generated files as
  documented in README, and commit locally for Jake to review. Never push or deploy.
- Do not expose credentials, raw receipt/payment details, or private drafts. Preserve
  existing user's edits; stop on overlap rather than resetting or overwriting work.
- Keep UI changes scoped to the request. Use the existing data schemas and helpers
  instead of duplicating the site's calculations or feedback storage.
