# Weekly planning agent

The repository-local skill uses Codex as the menu planner; Python handles reproducible
checks and PDF generation. No separate API service or extra token is needed.

## Normal operation

From the Meal-prep checkout open `codex`. Ask:

> Use $weekly-meal-planning to plan next week's menu. PDF first.

Provide exceptions to the work schedule, holiday meals to leave blank, or pantry
updates as needed. Codex should check feedback freshness and use current repo sources.
The agent saves drafts under ignored `.meal-planner/YYYY-Www/`. The preview command
requires pdfLaTeX (TeX Live with geometry, xcolor, mathpazo, enumitem, longtable and
fancyhdr; already installed on Jake's current computer), and Python 3.10+. No pip
dependencies. The preview and shopping-only PDFs are generated from the same JSON;
the shopping PDF contains totals, not where they are used. No draft or approvals
are tracked in Git.

When satisfied, tell Codex **Approve this PDF revision and put it on the site. Commit
locally, don't push.** Keep the displayed token in the conversation. Codex then
installs the exact approved JSON, registers it, builds and tests before committing.
If asked to revise, regenerate and obtain approval for the new revision.

## Commands (from repository root)

```sh
python3 tools/weekly_planner.py context 2026-W53
# Codex creates .meal-planner/2026-W53/week.json using current schemas.
python3 tools/weekly_planner.py preview 2026-W53
# Only after Jake explicitly approves the displayed revision:
python3 tools/weekly_planner.py approve 2026-W53 --token <displayed-token>
python3 tools/weekly_planner.py install 2026-W53
# Codex then registers/builds/tests/commits locally; Jake reviews and pushes.
```

The preview gate hashes the draft and both PDFs; approval records the manifest
fingerprint. Any change to the draft/PDFs requires another preview and approval.
This is an accidental-drift guard, not cryptographic user authentication: the skill
must still obtain actual human approval. Install never overwrites an existing
different week and never touches the registry or Git. Use a separate explicit
revision workflow for changes to an already published week.

The audit covers modern typed recipes: ISO dates, blank slots, lunch/choice schedule,
timing, shared portions, ingredient unit consistency and estimated recipe macros,
planned meal quantities against every shopping row, and checkout arithmetic. It is
not a medical, food-safety, price-availability, or comprehensive semantic validator.
Review actual instructions, prep/storage, nutrition estimates, price evidence,
pantry assumptions, PDFs and week-specific app tests manually. The legacy W52
mixed-serving estimate is allowed an approximate split; newly constructed mixed
dishes must use their exact planned fractions. The historical audit remains intact.

For sync and price provenance see docs/PREFERENCES.md and docs/GROCERY-PRICES.md.
The context command reports timestamps present on disk, not synchronization
success. Manual receipt imports and GitHub's existing scheduled analysis continue
to work as before.
