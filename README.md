# Jake & Laine — The Shire Table / Week 50

The approved December 7–13, 2026 menu, complete app source, and ready-to-open files.

## Open the meal plan

Unzip and open **offline.html** in a normal browser. No installation, server, CDN or network is needed. Keep the folder together for historical recipe photos.

For an existing hosted app, copy this folder's contents over the app's files, retaining existing week folders. `index.html` loads the app and separate JSON files. Do not delete the whole old folder before copying.

For local serving, run `python3 serve.py` (Windows: `py serve.py`). It opens http://127.0.0.1:8000. If occupied, use `python3 serve.py --port 8001`. Stop with Ctrl+C. Opening index.html directly can block JSON loading; use offline.html or the server.

## Included

- Seven dinners and Friday's chocolate-almond cheesecake pots, with separate portions.
- Four Jake lunch containers: Monday–Wednesday and Friday. Thursday is team lunch.
- No cauliflower in Jake's work lunches; cauliflower stays in dinners and Sunday's home soup.
- Twenty ground-meat daytime choices for Laine: Breakfast, Second Breakfast, Elevenses and Afternoon Tea. Shared dinner proteins keep their normal cuts.
- Separate Saturday and Sunday soup lunches: each makes two portions for that day only.
- A separate prep section, ingredients, methods, ratings, water tracking, recipe search, pantry matching and dark mode.
- Shopping in grams and pounds, package suggestions and individual cost allowances. Planned cart $173 + $20 buffer = $193; budget target $150–$200. Items marked on hand are assumed stocked.

## Meal choices and saved data

Pick once in each slot per weekday. Used choices leave that slot on later days: 5 → 4 → 3 → 2 → 1. Changing an earlier selection to a future pick clears the later duplicate. Slots are independent. Clear this day affects only that day. Viewing the sample rotation does not select meals.

Choices, checks, custom groceries, water and ratings save in this browser; they do not sync across devices. Different profiles, file paths, local ports and hosted sites may have separate storage. If storage is blocked, picks work for the current visit only.

## Nutrition

Cards show approximate net carbs. Nourishment shows Laine's actual selections or the PDF's sample rotation. Unselected mini-meals are explicitly missing; weekends are assigned.

Jake's numbers are partial: Thursday team lunch, the separate pretraining snack, coffee additions and extra food are uncounted. Existing supplements are listed separately, outside food totals. These menu estimates are not new calorie prescriptions. Package labels take priority.

## Source and rebuilding

| File | Purpose |
| --- | --- |
| offline.html | Self-contained snapshot; double-click to open |
| index.html / app.bundle.js | Ready-to-host app |
| weeks/2026-W50/week.json | Menu, schedule, shopping and nutrition |
| nutrition.json | Ingredient data plus raw ground chicken/pork |
| js/ShireWeek.js | Current screens and choice interaction |
| js/mealChoices.js | Choice, nutrition and scaling helpers |
| js/ | Other editable app components |
| styles.css | Responsive Shire styling |
| build.js / package.json | Bundle and offline snapshot build |
| tests/ | Choice logic and recipe/shopping audits |
| docs/Meal-Flavor-Profile.md | Standing preferences |
| vendor/ | React 19.2.7, React DOM 19.2.7, Scheduler 0.27.0 and licenses |

The served app reads JSON changes directly. **Rebuild offline.html after editing JSON**; it is a snapshot. Rebuild after changing JavaScript or CSS too.

With Node.js installed:

```sh
npm install
npm run build
npm test
python3 tests/audit_week.py
```

Opening the already-built app needs no npm. TypeScript 5.9.3 is the only development dependency and compiles JSX. The app is static and has no backend.

## Existing Week 49

The saved Week 49 ZIP could not be downloaded here. This package uses the available local app and history through Week 48, plus the complete Week 50 implementation. The served app also registers Week 49 as optional: it loads `weeks/2026-W49/week.json` if present in your existing installation, and does not fail if absent. Retain that folder when merging. Week 50's choice interface is implemented here; the unavailable Week 49 implementation was not copied. Rebuilding includes any retained Week 49 data in the offline snapshot.

## Validation

Choice depletion, duplicate prevention, scaling, Thursday exclusion, ground-meat rules, units, budget sums, soup yields and incomplete nutrition states were tested. Current screens passed server-side React rendering checks. Recipe quantities and Laine's sample totals were reconciled with the approved menu data. Interactive browser/visual preview was blocked by the environment; visual verification is not claimed.
