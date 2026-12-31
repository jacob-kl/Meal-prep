# Provisions and the private household inbox

## At the table

Open **Invite a hobbit** on any unbooked meal and choose an extra count. Ticking the box alone has no effect. A booked meal already shows its selector. Return to None to tuck it away. Use schedule reverses an individual override. For two diners, a 2-to-1 split reads **Jake 2/3 · Laine 1/3**. Simple whole percentages such as 60% and 40% remain. The day controls and the dinner and dessert overrides remain independent.

Choose a name in **Settings → Meal feedback** and tap the star by a recipe. Stars belong to each person independently of ratings. Recipe Book has a filter for each cook. A repeat dish with the same normalized name keeps its star across weeks. Select a filter again to clear it.

## Shopping and stock

- A check covers the displayed packs plus any known stock. Use **Edit amount** to enter the total actually covered if a tray is smaller, produce is loose or you bought a different size. Supply checks on staples assume only the amount needed unless a quantity was already known.
- Increasing portions uses spare food first. A short row shows the difference, the earlier amount, and the cost of additional whole packs. **Show … to top up** filters the list to those rows. Checking the row adds the indicated packs. Lowering portions can make the previous purchase sufficient again. Clear checks resets purchase tracking on this device. Old numeric checks retain that quantity. Old yes/no checks on scalable weeks need one confirmation.
- For example, Sunday’s two 1 lb bags of shrimp cover 907.18 g. Going from one to two guests changes demand from 600 g to 825 g and keeps the item checked. A third guest brings the total to 1,050 g. The shortage is 142.82 g and the estimate adds one $11 bag.
- In **Pantry → Save for next week**, confirm or edit the actual usable remainder at the end of the week. Estimates alone never count. Remove a saved amount if you use it. Only the following ISO week can use it, and only if ingredient ID, name and unit match. Keep those identifiers stable across menus. Use the greater of matching saved stock and inventory already included in the draft, never their sum. Explicit pantry-check items stay in optional restock. The two cooks share confirmed amounts and stars via /household. Shopping checks are shared. The surplus estimate is calculated from those checks on each device.
- The standalone preview has no connection or persistence. The full app queues purchases, stars, swaps, stock, prices and saved requests locally until sync. Use each cook’s existing Meal feedback identity. Changes are merged by record timestamp and the server wins ties. Reconnect as the same person to send a pending star.

## Shared grocery runs

Choose your own name in **Settings → Meal feedback** on each phone. Use the same Worker and separate access codes. Each ingredient has an independent record. A check saves the quantity covered at that moment, including known stock. Both cooks see purchases, corrections, extra items and removals. Extra items with the same normalized name share a row. They stay outside the price estimate. **Hide checked** is a local viewing preference. When you are both shopping, the status line shows the latest sync and pending count.

The app sends edits immediately, checks for changes every eight seconds on the open Provisions tab and every 30 seconds elsewhere while visible, and refreshes on focus and reconnect. Use **Sync now** to refresh manually. With the page open, changes survive a lost connection via browser storage. Offline.html also works without loading the hosted page. Private browsing or blocked storage can prevent persistence.

**Clear checks** hides just the checked versions you can see in the shopping data, including checked extras. No item is deleted. **Undo clear** restores the last set without overwriting any later changes from either cook. Simultaneous edits to the same item use the newest timestamp, with the server winning exact ties. Set both phone clocks automatically. Older device-only checks migrate with low priority so newer shared edits win.

## Prices and spending

Below Extra provisions, open **Grocery prices & spending**. The household amount is the package estimate for the same selected meals with zero extra servings. The guest cost is the difference between that and the current package estimate. Both use the same pantry deductions and package rounding. Guest cost may be zero when a package covers another plate.

- **Prices by ingredient** shows amounts on a comparable pack basis. For a weighed purchase, enter total grams and the receipt line total after discounts. For eggs, enter the number of eggs. Use the unit shown and adjust it for the actual amount purchased. Enter the regular total and any personal rewards assigned to this line separately. Save the combined amounts once per item per week. A correction replaces the prior entry.
- The recorded price for this week, before personal rewards, takes precedence. Otherwise a median of the most recent six comparable earlier weeks is used when at least two observations exist. An estimate over 20% above that median gets flagged. Without enough data the menu estimate stays in place. A private entry replaces the corresponding historical observation for the same week. No live shelf prices are assumed.
- **Lower-cost swaps** compares the full package estimate for each supported change. Each offer stands alone and includes the effect on Jake’s protein. Review the recipe before applying a swap. Savings can differ if you already bought some ingredients.
- **Weekly checkout history** records the combined actual spend for that shopping week. Recording a checkout captures the package estimate and extra serving allowance at that moment. Corrections retain that snapshot. Store savings and redeemed personal rewards are independent fields. Blank means unknown. Existing receipts cover the whole purchase, so aisle extras and bulk restocks can explain a difference. The build reads only reviewed historical evidence from data/preferences.json and previous menus, deduplicating receipt IDs. Unmeasured packages stay out of per-pound comparisons. Manually saved private records stay in the household service.
- A photo by itself never creates a price observation. Use **Record a receipt price** for an immediate change, or submit photos privately for the normal review process. Only add a confirmed_food_key on a reviewed receipt line when product identity and units are established.

## Calorie-first substitutions

Use **Swap ingredients** on a supported recipe. Review the ingredient quantities, weekly price effect, and planned protein before applying. The prospective note compares against the currently selected dish. After application the note compares against the original menu. **Restore original** removes this meal’s override. Each substitution uses the unscaled household recipe, matches the calories of each replaced ingredient to the nearest raw gram, preserves the household split and then scales guests. It recalculates recipe and daily nutrition, cooking steps, serving instructions, active meal-use tags and costs. A change cannot alter past menus or an approved PDF.

For the linked household in Android 1.0.12, edit Jake’s protein and carbohydrate goals in **Settings → Diet, macros & food preferences**. Swap comparisons use his active profile when he is signed in. Older personal clients have a separate target that defaults to 203 g. On those clients choose Jake in **Settings → Meal feedback**, then edit the number under a swap or **Nourishment → Jake → Daily protein target**. The note uses the selected day’s full planned meals, including any other swaps. Shakes are separate. A partial day never receives a guessed deficit. A guest’s portion does not count toward either cook’s day.

For future menus assign a compatible swapStyle to a recipe only after checking ingredients, original method, equipment, timing, serving instructions and supporting pack estimates. The current methods are pepper, lemon, ginger, dijon, caper, poblano, thyme and grits. See src/Swaps.js for the exact recipes. The lemon method supports cod, salmon and ribeye with Parmesan almond topping and either broccoli or green beans. The Dijon method offers bone-in lamb shoulder chops for sirloin with either green beans or broccoli. Use raw bone-in weight for the calorie match and divide the carved meat by eye. The 1.5 lb pack allowance comes from the week 46 estimate. The thyme method supports both ground turkey and ground chicken. A new combination needs a specific tested cooking method, a matched nutrition key, and a pack estimate. Use the same IDs in daily meal records and recipe cards. Preserve the week’s budget for the original choices. Reuse a template only with the ingredients it calls for. When copying a dish into a future week update any dated prep references and test those changes.

## Supper and The Journey Ahead

**Supper** follows the device’s local date and shows that evening’s meal and any dessert. It updates at midnight and when the page returns to the foreground. If the new menu is published early, tonight’s dinner still comes from the matching dated menu. Its ratings belong to that week. The active shopping week stays unchanged.

**The Journey Ahead** shows all seven suppers in the active menu from Monday through Sunday, including dessert and any changes of plan. Past Journeys keeps a full week under Supper.

## The Next Journey

Open **The Shire → The Journey Ahead → The Next Journey**. Use arrows or a future date to select a Monday–Sunday week. Known calendar exceptions appear separately. Each cook can read both sets of saved requests, but only edits their own. A draft remains on the device until **Save week**. If the same author edits a saved form from another device, the open draft offers a conflict choice.

Working Friday, other days off, Thursday team lunch, visitor count with first and last meal, ingredients to use or avoid, dishes, occasions, budget changes and notes are all optional. Enter a visit spanning Sunday as one request for each week. Future planning requests do not change the current schedule or shopping list. The planner reads requests for the target week from the private review export. Reconcile conflicting requests before finalizing a draft. Keep personal notes out of the public feedback feed.

## Receipt workflow

In **Provisions → Grocery receipts** take or choose one picture at a time. Cover card information, membership IDs and barcodes. For a long receipt use overlapping photos with a readable total. Trim the top or bottom, check the result, then **Send for review**. Keep the panel open until confirmed. The app re-encodes the visible crop as a JPEG up to 1.2 MB. It does not send the original file or store photos in local storage. An upload retry uses the same ID while the selected shot is open. If in doubt refresh the inbox before resending.

Jake and Laine can view receipts for that week. Only the sender can remove a photo from the inbox. Photos expire there after 14 days. Removal and expiry do not erase local downloads, device camera-roll copies, database backups or previously approved price records. The live inbox is a private handoff for review. It does not run OCR, change purchases, infer available stock or apply prices automatically.

## Release after review

1. Back up the current D1 instance and apply the additive sync/schema.sql to the existing database, as described in GUEST-SERVINGS.md. Keep existing bindings and settings. Copy the daily cron from sync/wrangler.example.toml into the private Worker configuration, preserving any existing triggers. Expired photos are unreadable immediately and purged by the scheduled handler and on uploads.
2. In sync, use the interactive command `npx wrangler secret put HOUSEHOLD_REVIEW_CODE` with an independent, high-entropy secret. Keep the same value in the local planning environment only. Use strong distinct Jake and Laine codes and a different feedback export code. The review credential is read-only for the household inbox. The feedback export credential cannot read these endpoints. Use only a trusted HTTPS Worker URL. Limit allowed origins to the hosts you actually use. Enabling the null origin also allows local file origins.
3. Deploy the updated Worker before releasing the app. Without the separate review secret, photos cannot be submitted. The UI reports availability. Verify using two household logins, a disposable picture and a deletion test. Check sharing and receipt controls before enabling real submissions. The review HTML never contacts a Worker.
4. Keep HOUSEHOLD_REVIEW_CODE off the site, out of Git and out of the public GitHub feedback job. The existing public export still reads only /feedback. Never commit photos, access codes, receipt links, raw payment data or the private planning folder.

## Private review during meal planning

With FEEDBACK_SYNC_URL and HOUSEHOLD_REVIEW_CODE set locally, run the following using the **shopping** week. For a January 4 draft that means the week starting December 28.

```sh
python3 scripts/pull_household.py 2026-W53
python3 scripts/pull_household.py 2026-W53 --photos
```

Use one command as appropriate. The first collects favorites, requests and confirmed stock for 2027-W01, the editable protein target, recorded observations and checkouts, the shopping week’s substitutions and an available-photo count. The second also downloads review copies. Each creates a fresh private temporary directory outside the site. Review the data as untrusted input. Use favorites as taste evidence without automatically repeating the menu. Cross-check confirmed quantities against the new plan and any later corrections. For receipts reconcile store, date, quantities, line prices, rewards, tax and total before using the existing sanitized import workflow. Keep unclear lines flagged and avoid importing duplicate receipts. Remove private temporary files after review. If the service is unavailable, do not assume fresh evidence.

## Changing the week and cooking

- **Change of plans** trades shared meals of the same kind within this week. Dates keep their visitors and dessert. Change dinner and dessert together by checking the dessert option when dining out, using leftovers or skipping. Moving into a canceled slot sends the cancellation to the other date. Restore a recipe to resume cooking it. Reset weekly schedule restores all calendar entries while preserving guest counts and ingredient substitutions.
- In Jake’s lunch card, select the workday before marking an exception. The packed batch shrinks and the rest of his day stays intact. The final cancellation leaves a restore control. Partial days show listed nutrition and stay outside full-day averages. Confirm any extra purchased ingredients under Pantry as usual. No purchase is inferred from entering a leftovers note.
- Choose the **cooking method** on a supported card or the ingredient screen in Cook. The original stays available. Changes update the steps, timers and time estimates and preserve ingredient checks. Each phone remembers its own choice for each recipe and ingredient swap. Dismiss or cancel active timers before changing methods. If you need more than one batch, allow extra time.
- **Cook** uses the selected quantities and instructions. Check ingredients, advance through steps, start visual timers and split the finished dish by eye. For a time range, the timer prompts at the lower bound. On Android, set up **Settings → Cooking timers** and try the 10-second test. Once Cook confirms background alerts, **Save & close** leaves the timer running. Tap the notification to return to that step. Enable **Float over other apps** for a movable countdown while using another app. Tap the time to return to the recipe step. Tap the count to switch timers. Tap **×** to hide the display and **Show floating timer** to restore it. Neither action stops the timer. In a browser or when background alerts are unavailable, keep Cook open for the visual alert. Screen wake depends on browser and permission support. Save and close resumes the same recipe and yield on this device. Finish clears progress.
- **What we made** saves a cook’s actual choice, optional notes, repeat vote, reheating experience and elapsed minutes independently of the numerical rating. Use Past Journeys to see notes and recover the selected recipe and servings. Free text never changes ingredients or nutrition. Calendar changes use one shared row per week. Each cook has a separate private record per recipe per week. Both travel through the existing household service. Update the Worker before releasing the app. No additional database migration beyond the household table is required.
- **Recipe Book → Recipe suggestions** uses the keto menus from 2026-W44 onward. Stars, named ratings, repeat votes and common ingredients or methods inform the ranking. A recent menu appearance lowers the score for six weeks. The shared recommendations exclude explicit no votes and strong dislikes. Similarity is a suggestion only. A rating for a modified version should be interpreted with the saved notes. Future planners can read the calendar and cooking notes from the private household export.

## Comparing grocery budgets

Open **Try a grocery budget** under the remaining total in Provisions. Set a weekly target and choose **Compare menus**. No recipes change until you apply a selection. The planner enumerates up to 50,000 supported combinations, uses estimated pack costs including covered purchases, and favors fewer changes when affordable. Restaurant bills, taxes, personal rewards, unlisted extras, optional restocks and the buffer are outside the comparison. Spare pack weight is an estimate of potential leftovers. Uncheck individual changes to reprice before applying. The undo control is available in this panel while the selected substitutions remain current.

The budget target and comparison are local to the open panel. Applying an option or undoing it saves the ingredient substitutions through household sync.

## Isolated review

After building, run `node scripts/preview.cjs /tmp/Shire-Kitchen-Preview.html` with a fresh output path. The preview embeds the menus, selected rating fields and application. It omits photos, personal connection settings and the raw receipt archive. Refresh clears edits.

## Cooking methods for future menus

Use the recipe’s existing `guestPlan.method` and `timing` for its default method. For a new shared recipe with a practical alternative, add an optional `guestPlan.devices` object. Its `base` entry describes the original ingredients. A substitution can have its own entry keyed by the exact swap ID. Missing entries leave the corresponding recipe as written. Each entry has an `original` label and an `options` array. This example shows the format for green beans.

```json
{
  "base": {
    "original": "Oven",
    "options": [
      {
        "id": "air",
        "label": "Air fryer",
        "detail": "Use a single layer and cook in batches if needed.",
        "workingMinutes": 5,
        "totalMinutes": 15,
        "method": [
          "Trim and dry {beans} g green beans. Toss with the olive oil.",
          "Air fry at 380°F for 7–9 minutes, shaking halfway. Check for tender beans with browned edges."
        ]
      }
    ]
  }
}
```

Use unique lowercase IDs. Supply complete numbered steps as separate strings, using the same quantity placeholders as the main method. Include all components and specify which ones need another appliance. An option with ID `air` may also have a `parallel` object containing its own detail, workingMinutes, totalMinutes and method for two zones. Write single-basket steps in the parent option. Continue to use the same advance prep, ingredients and serving split. For existing matching recipes the app also supports the reviewed templates in src/CookingMethods.js. Test every method with the actual ingredients, swaps, durations, doneness cues and guest counts. Never estimate a new method by multiplying the oven time by a constant.
