# The Shire Table

Open [offline.html](offline.html) directly, or run `npm start` from the repository root to serve [index.html](index.html) at http://127.0.0.1:8000. Keep the assets and week folders alongside the HTML files for backgrounds and photos.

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

See [grocery prices](docs/GROCERY-PRICES.md), [shared feedback](docs/PREFERENCES.md), [preference analysis](docs/PREFERENCES-V2.md) and the [flavor profile](docs/Meal-Flavor-Profile.md). Run commands from the repository root. The scheduled workflow updates feedback and reports under `data/`. Run `python3 scripts/analyze_preferences.py` to regenerate reports locally.

## Recipe photos

Check [the shared library](assets/recipes/) before creating a thumbnail. Repeated dish names inherit an existing photo automatically, including Laine’s choices. For a renamed dish with the same appearance, add an alias in [recipePhotos.js](src/recipePhotos.js) or reference the existing file directly. An explicit photo takes priority.

Save new square WebP thumbnails once in `assets/recipes/` under descriptive names. Set the recipe's `photo` field to an object such as `{"src":"assets/recipes/vanilla-pecan-yogurt.webp","alt":"Serving suggestion for vanilla-pecan yogurt"}`. Keep assets and historical weeks with the offline page. The AI-generated photos illustrate serving ideas. Follow the written recipes for ingredients and portions.
