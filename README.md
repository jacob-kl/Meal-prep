# The Shire Table

Open [offline.html](offline.html) directly, or run `npm start` from the repository root to serve [index.html](index.html) at http://127.0.0.1:8000. Keep the assets and week folders alongside the HTML files for backgrounds and photos.

See [The Shire Table for Android](docs/ANDROID.md) for private installation, weekly menu delivery and signed app updates.

See [Household service](docs/HOUSEHOLDS.md) for customer onboarding, the private computer planner and household-specific menus. Keep this repository, the personal website and offline archive private.

## Find a file

| Directory | Contents |
| --- | --- |
| [src](src/) | App, week registry in `theme.js`, meal choices, feedback and tab components |
| [weeks](weeks/) | One menu per `YYYY-Www/week.json` plus historical files |
| [assets](assets/) | Editable stylesheet, artwork and generated app bundle |
| [data](data/) | Nutrition, grocery prices, preferences and generated analysis reports |
| [config](config/) | Planning policy, feature taxonomy and sentiment lexicon |
| [scripts](scripts/) | Build, development server, feedback import and analysis |
| [tools](tools/) | Receipt import, grocery pricing and week-specific generators |
| [sync](sync/) | Shared feedback Worker and D1 schema |
| [tests](tests/) | App, Worker, data and week checks |
| [vendor](vendor/) | Bundled React dependencies and licenses |
| [docs](docs/) | Guides, deployment notes and [historical releases](docs/history/) |
| [archive](archive/) | Superseded app code and original migration installer for older layouts |

## Update a week

When generating a weekly menu, include `timing` on every recipe, including desserts, full batches, shared meals, choice options and snacks. Keep copies consistent. Skip unplanned slots. Older weeks can omit timing.

```json
"timing": {
  "workingMinutes": 20,
  "totalMinutes": 195,
  "advancePrep": "Bake early and chill at least 2 hours."
}
```

Estimate whole minutes for the listed yield. Working time counts hands-on tasks. Total time includes that work plus preheating, cooking, resting, cooling and chilling, counting overlapping steps once. Assume thawed ingredients. Include an `advancePrep` note whenever significant lead time is needed, including overnight thawing, and say when to start. Omit the note for ordinary preparation. Test coverage and check that total minutes are at least working minutes.

The shared website `RecipeTiming` component displays working time with a chef-hat icon and total time with a clock icon in a single warm tan (theme-aware in dark mode) panel. When provided, the plan-ahead note appears inside that same panel below a divider with a gold accent. Preserve this layout; do not add separate timing boxes or encode the icons in week JSON.

### Standing rule for shared meals and desserts

Write one recipe for two. Set each ingredient’s `item` to its combined kitchen measure using `displayQuantity` and `displayUnit`. Keep canonical quantities, individual nutrition allocations and shopping totals in their existing fields. Write one set of `steps` for the batch and finish with `serving.instructions`. The card labels the portions as approximate. Leave individual meals and scalable batch lunches unchanged.

- For separate components, specify practical cuts or counts in the method and tell the cook how to plate each component, including sides and sauce. For example, cut 420 g of loin into three 140 g chops and serve Jake two and Laine one.
- For a soup, stew, casserole or other mixed dish, choose one planned fraction for the entire finished batch. Store Jake’s percentage in `serving.jakePercent`. The card displays both shares. Explain how to stir and weigh the food without the pot or cut equal pieces. Apply the same split to toppings.
- For new mixed dishes, use `recipe.update(mixed_batch(batch_macros, 60, "Stir and divide by finished weight."))` from [tools/shared_batch.py](tools/shared_batch.py), replacing 60 with the planned percentage. Supply the unrounded totals for the full batch. Use those same fractions for ingredient allocations and carry the returned individual macros into daily nutrition. Check both shares sum to the full batch before rounding. Week 52 preserves its original nutrition and estimates the serving percentages from each person’s planned calorie share.

### Build checklist

1. Add `weeks/YYYY-Www/week.json` and update the registry and active week in [src/theme.js](src/theme.js).
2. Add a week test under `tests/` using the `.test.js` suffix. If adding an app module, register it in load order in [scripts/build.js](scripts/build.js).
3. Refresh the cache versions in [index.html](index.html) when the bundle or stylesheet changes.
4. Run the commands below. Include the rebuilt `assets/app.bundle.js` and `offline.html` in the change. The offline snapshot embeds the data available at build time.

```sh
npm install --no-package-lock
npm run build
npm test
npm run test:python
```

The separate historical check `python3 tests/validate-week49.py` expects a `Mushrooms` key missing from the current nutrition database.

## Planning and feedback

For repeatable menu generation, use the repository-local `$weekly-meal-planning` skill in Codex. See [weekly planning agent](docs/WEEKLY-PLANNER.md) for the PDF-first draft, review and exact-install workflow.

See [grocery prices](docs/GROCERY-PRICES.md), [shared feedback](docs/PREFERENCES.md), [preference analysis](docs/PREFERENCES-V2.md) and the [flavor profile](docs/Meal-Flavor-Profile.md). Run commands from the repository root. The scheduled workflow updates feedback and reports under `data/`. Run `python3 scripts/analyze_preferences.py` to regenerate reports locally.

## Saved snacks

Use [data/recipe-book.json](data/recipe-book.json) for unscheduled, no-cook snacks. Enter full-batch gram weights, matching nutrition keys and the number of equal portions. The build calculates portion weight and macros from the package labels in [data/nutrition.json](data/nutrition.json). These cards are searchable in Recipe Book and can be starred. They add nothing to the shopping list or daily nutrition until explicitly planned. The phone menu pack includes the saved recipes.

## Recipe photos

Check [the shared library](assets/recipes/) before creating a thumbnail. Repeated dish names inherit an existing photo automatically, including Laine’s choices. For a renamed dish with the same appearance, add an alias in [recipePhotos.js](src/recipePhotos.js) or reference the existing file directly. An explicit photo takes priority.

Save new square WebP thumbnails once in `assets/recipes/` under descriptive names. Set the recipe's `photo` field to an object such as `{"src":"assets/recipes/vanilla-pecan-yogurt.webp","alt":"Serving suggestion for vanilla-pecan yogurt"}`. Keep assets and historical weeks with the offline page. The AI-generated photos illustrate serving ideas. Follow the written recipes for ingredients and portions.

### Extra servings

[Guest servings](docs/GUEST-SERVINGS.md) describes the collapsible weekly guest scheduler, per-recipe controls, additive database change, synchronization, testing and future menu format. Check the dated schedule shown by the weekly planner before preparing a draft. Guest previews use the existing LaTeX setup plus TikZ, tabularx, colortbl and hyperref. The sync tests use Node 22.13+ with node:sqlite.

[Provisions and the private inbox](docs/PROVISIONS.md) covers synchronized shopping and undo, historical price comparisons, recipe substitutions, future planning, pantry carryover, personal stars and private photo review. The receipt service needs a separate read-only planning secret and expiry trigger.
