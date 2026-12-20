# Grocery pricing — Albertsons #331

Default store: 927 S China Lake Blvd, Ridgecrest, CA 93555. `data/grocery-prices.json` stores dated price evidence separately from menu quantities and nutrition. No automatic scraping or authentication is included. The official store-specific catalog could not be loaded; the December 9–15 ad was found via a third-party listing for this exact address and the images were inspected. The ad covers most Southern California stores, not a verified live shelf inventory.

For Week 51, the approved quantities and original $138–223 allowance (midpoint $180.50) are unchanged. The conditional member scenario for a Dec 13 shopping trip is $173.18 ($142.68–203.68 varying the remaining estimated rows). Actual variable weights, eligibility, inventory, and prices may differ. This is not a checkout quote or a statistical confidence interval. Nine mandatory purchase lines use store-linked ad observations; 25 are estimates and 18 are pantry checks (zero included in base checkout). No personalized coupons, earned rewards, tax, party food, or pantry restock assumed. Bacon and raspberries digital offers are reference alternatives only; ground pork online reference is not localized or current. Whole-package count and assumed variable weights are explicit, and recipe requirements are unmodified. Check that the full-size butter and unsweetened almond milk qualify and choose eligible block cheddar, not shredded. The 2 lb cauliflower weight is an assumed gross purchase weight; verify enough edible florets.

## Preferred products and stock

The household prefers [Signature SELECT Hickory Smoked Thick Cut Bacon Value Pack](https://www.albertsons.com/shop/pd/signature-select-hickory-smoked-thick-cut-bacon-value-pack-48-oz/188560212) at Albertsons #331. Substitutions are allowed. The original $160.18 conditional cart included $6.50 for 1 lb. Replacing that with one 48 oz pack adds $13.00. Without the ad discounts the revised midpoint is $193.50.

The pack price is **unverified**. Scaling the existing $5–$8/lb allowance to 3 lb gives $15–$24, midpoint $19.50. For the week's 104 g cooked requirement, the existing shopping plan allows 1 lb raw. This estimates $6.50 used and 2 lb raw (about 907 g, $13) left, assuming no starting stock. The checkout includes the whole pack exactly once. Actual cooking yield and remaining inventory must be checked.

Match the household preferred_products entry to the store and products catalog by retailer product ID. For each week, record package_estimates by that ID. Use grams in the package's form for opening_g and required_g. Set recipe_g to the original recipe requirement and document any conversion in basis. Carry confirmed leftovers into the next opening_g manually. The calculation rounds deficits up to whole packs and values stock at the estimated replacement price. A pantry check overrides purchasing. With no applicable preference or package estimate the ordinary pricing rules apply.

## Refreshing data

Add a dated week entry to `data/grocery-prices.json` with the source URL, validity window, price unit, quantity, conditions, and whether an offer belongs in the conditional scenario. Do not set `store_verified` without verifying the selected store; do not mark digital offers as selected without confirming eligibility. Use the ID from the corresponding shopping item, which must be checked against the actual product, cut, size, and recipe need. `include_in_scenario` is a manual reviewed purchase assumption, not automatic product matching or package optimization. Existing raw receipts stay in `data/preferences.json`; a future importer can normalize verified receipt unit prices when package quantity is known. No unknown item prices are invented.

```sh
python tools/build_week51.py
python tools/price_groceries.py 2026-W51 --shopping-date 2026-12-13
python -m unittest discover -s tests -p test_grocery_prices.py
node tests/week51.test.cjs
npm run build
```

The generator applies the price overlay automatically if the data file exists. The standalone CLI can reprice for a different shopping date: expired ads fall back to original allowances rather than silently using a stale price. The shopping UI displays both the original fallback and the conditional scenario with source links and item-level evidence. Rebuild hosted and offline assets after updating. Future week generators can call `apply_prices` using the same schema. Do not commit or push remote changes on the user's behalf.

## Itemized receipts

Run `python tools/import_receipt.py <receipt.json>` and then `python scripts/analyze_preferences.py`. The receipts arrays in data/grocery-prices.json and data/preferences.json mirror the same imported transactions. Count each receipt ID once and each line number once within its receipt. Use one database for statistics. Identical imports are skipped. Conflicting IDs and duplicate line numbers require review.

Week 51 has 25 lines totaling $177.05 after $49.33 sale and $5.00 department savings. The date and store are assumed from context. Purchase groups describe checkout spending. The $14.99 bacon line is possible bulk inventory, with no confirmed package match or measured leftover quantity. The source's conditional per-pound calculation is not a verified price. The butter count is tentative. Keep these observations separate from ad prices and package estimates. Reconcile quantities, pantry stock and bulk usage before comparing forecasts. The source's preliminary estimate comparisons are excluded from analysis.
