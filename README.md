# Jake & Laine — The Shire Table / Week 50

The December 7–13, 2026 menu with the latest meal, calorie, shopping and theme revisions. Complete source and ready-to-open files; this revision does not create a PDF.

## Open the meal plan

Unzip and open **offline.html** in a normal browser. No installation, server, CDN or network is needed. Keep the folder together for the Shire backgrounds and historical recipe photos.

For an existing hosted app, copy this folder's contents over the app's files, retaining existing week folders. `index.html` loads the app and separate JSON files. Do not delete the whole old folder before copying.

For local serving, run `python3 serve.py` (Windows: `py serve.py`). It opens http://127.0.0.1:8000. If occupied, use `python3 serve.py --port 8001`. Stop with Ctrl+C. Opening index.html directly can block JSON loading; use offline.html or the server.

## Included

- Seven dinners and Friday's chocolate-almond cheesecake pots, with separate portions.
- Four Jake lunch containers: Monday–Wednesday and Friday. Thursday is team lunch.
- No cauliflower in Jake's work lunches; cauliflower stays in dinners and Sunday's home soup.
- Twenty ground-meat daytime choices for Laine: Breakfast, Second Breakfast, Elevenses and Afternoon Tea. Shared dinner proteins keep their normal cuts.
- Separate Saturday and Sunday soup lunches: each makes two portions for that day only.
- A separate prep section, lightly Hobbit-themed descriptions, ingredients, methods, ratings, water tracking, recipe search, pantry matching and dark mode. The redundant supper-rule banner is removed. Subtle day/night Shire backgrounds and higher-contrast dark text are included.
- Shopping in grams and pounds, meal-use labels, package suggestions and individual cost allowances. Budget target $150–$200; recorded checkout $208.90. Wednesday uses already-purchased ribeye and stocked heavy cream/bouillon. The other per-item costs remain estimates; the receipt is the actual total.

## Meal choices and saved data

Pick once in each slot per weekday. Used choices leave that slot on later days: 5 → 4 → 3 → 2 → 1. Changing an earlier selection to a future pick clears the later duplicate. Slots are independent. Clear this day affects only that day. Viewing the sample rotation does not select meals.

Choices, checks, custom groceries, water and ratings save in this browser; they do not sync across devices. Different profiles, file paths, local ports and hosted sites may have separate storage. If storage is blocked, picks work for the current visit only.

## Nutrition

Cards show approximate net carbs. Nourishment shows Laine’s actual weekday choices or the current sample rotation. Unselected mini-meals are explicitly missing. On weekends and Fridays off, Laine has only Breakfast, Luncheon and Supper, providing about 1,200 calories (80% of the current 1,500-calorie planning reference) and leaving around 300 calories for snacks. Friday December 11 remains a workday in this menu.

Jake’s planned food totals 1,750–1,850 calories every day, excluding shakes and discretionary snacks. Thursday includes a 750-calorie team-lunch allowance and a small cheddar-pecan plate; lunch macros are unknown and are shown as known minimums rather than invented values. No meal exceeds 950 calories, counting Friday dinner and dessert together. Existing supplements are separate from food totals. Package labels take priority. Butter is displayed in tablespoons in recipes (14 g per tablespoon internally), while shopping keeps grams and pounds.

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
| docs/Meal-Flavor-Profile.md | Standing preferences and recovered meal ratings |
| preferences.json | Canonical historical ratings, notes, rules and grocery receipts |
| sync/ | Optional shared feedback backend (see PREFERENCES.md) |
| assets/shire-day.svg / shire-night.svg | Subtle light and dark background artwork |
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

Checks cover choice depletion, duplicate prevention, scaling, Thursday exclusion, ground-meat rules, butter units, use labels, shopping sums, one-day soup yields, the daily calorie range, the 950-calorie meal ceiling and three-meal weekend days. Text/background combinations in both themes pass a 4.5:1 contrast check. Current screens passed server-side React rendering checks. Interactive browser/visual preview was blocked by the environment; visual verification is not claimed.

## December 6 pantry substitution

Wednesday’s salmon is replaced by ribeye with beef-cream pan sauce and garlic-butter green beans. Use 250 g raw edible steak for Jake and 85 g for Laine. The sauce for two uses 80 g heavy cream and 100 mL prepared beef bouillon, plus the pan juices; divide it 70%/30%. Butter is for the beans: 1/2 tbsp Jake, 1/4 tbsp Laine. No new sauce ingredients are required.

Estimated Wednesday supper is 926 kcal for Jake and 348 kcal for Laine. Jake’s day is about 1,774 planned food calories, excluding shakes. The ribeye estimate includes lean and fat; actual trimming and the package label can change nutrition. Steak weights exclude bone.
