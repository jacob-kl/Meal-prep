# Extra servings at the Shire Table

Tap the gear beside the theme button and open **Visiting guests**. Choose a weekday for each end of the visit and tick one meal beside it. Both day lists always run Monday through Sunday. Only meals planned for the household can be selected. The other boxes are gray and disabled. Changing the day keeps the selected meal when available. If the new day has only dinner, Dinner is selected automatically. If an endpoint crosses the other one, the visit becomes a single meal. Choose the number of extra guests and apply the schedule. This replaces the scheduled visit for the current Monday–Sunday week. Both endpoints count. Dinner also sets its dessert. A visit that continues into the next week is handled with that week’s menu. Packed lunches, personal snacks and weekday mini-meals stay separate.

Tick **Invite a hobbit** on a meal with no visitors. Use **Extra servings** on a booked meal. Each selection is the number of extra portions above the household amount. A choice of None explicitly clears any planned guests. **Use schedule** returns that card to the shared count. Individual changes, including zero, survive adjustments to the visit unless you uncheck **Keep individual changes**. **None** in the visit pane clears the week’s shared meal counts when you confirm with **Clear guests**. **Restore planned meals** brings back the original shared meals and removes their individual changes. The single-container preview in Jake's lunch tab is display only. Laine's choice cards make one more mini-meal per extra serving. Repeat additions use the same meal-sized portion.

The household amounts stay fixed. Every extra serving of a shared dish matches Jake’s portion, including sides, sauces and dessert. For savory meals without guests, show simple household shares such as Jake 2/3 and Laine 1/3 or Jake 60% and Laine 40%. With guests at savory meals, compare Laine’s portion directly with Jake’s and show how many equal portions to make for Jake and the visitors. For a 60/40 meal, Laine gets two-thirds as much as Jake. Dinner and dessert have independent controls. Ingredients, measured method values, number of pans, plating, pantry offsets, whole-package estimates and shopping quantities update together. If the packs already bought no longer cover the meal, Provisions shows only the extra needed. Timing estimates describe the original trial yield. Use a thermometer and allow time for more batches as needed.

## Equal desserts

Build every dessert from two copies of Jake’s full portion, including each topping. Mark it as Dessert and use the household split (1, 1). Each extra serving adds half the household batch. Give every diner the same dessert, including Laine. Keep her other meals intact and reflect the extra calories in her daily total. Show the number of equal portions even when there are no guests. Use {count} in the recipe method and serving instructions where the number of cups or pieces matters.

## Shared counts

The two cooks use their existing Meal feedback URL and separate access codes. Either can change a count. Both read the same week/recipe row. Sync runs on a change, on reconnect, on focus, when the page returns to the foreground and every 30 seconds while visible. The **Sync servings** button requests a refresh. Offline changes are queued in browser storage. Keep device clocks automatic. The newer edit timestamp wins on the same meal, and the existing server value wins exact ties. An explicit zero remains zero.

The visitor count is shared. Shopping checks, added items and substitutions are shared. Laine’s daily picks, the hide-checked preference and the one-container display stay local. The count table is separate from ratings. The read-only feedback export code has no access to it. The /servings endpoint stores a single weekly visit in the existing payload table under the reserved key YYYY-Www/__visit. Its start and end are inclusive positions from Monday breakfast (0) through Sunday dinner (20). The row contains the guest count, editor, timestamp, restore flag and the last time individual overrides were cleared. Each shared recipe can also carry a separate count or a flag to follow the schedule. This allows changing the whole visit with one synced write. Update the Worker before the frontend so the service recognizes these fields. The site has no need for guest names or medical details.

## Release sequence for the existing Worker

After review, use the existing private Wrangler configuration. Back up as usual. Apply the additive schema to the existing D1 database, then update the Worker, then publish the rebuilt frontend in the usual release. Guest counts use the existing credentials. For private receipt review, follow [Provisions](PROVISIONS.md) for the separate secret and expiry trigger before releasing the Worker. From the project root the service commands are

```sh
cd sync
npx wrangler d1 execute shire-meal-feedback --remote --file schema.sql
npx wrangler deploy
```

Do not use a new database or replace wrangler.toml. The SQL creates a missing table without deleting or replacing records. Until the service is updated, changes remain local and the frontend reports that sharing is unavailable. An old copy of the app cannot display the new controls.

For a real-device test, open the same active week on both devices. Change a dinner, wait for the other device to sync, check the batch, plating and shopping amounts on both, then reset the recipe to its planned value. A downloaded review HTML file uses memory only and never contacts the service.

## Future menus

Keep one ISO Monday–Sunday week per draft. Check the dated exceptions returned by the planner's context command. Use guestServingVersion 1 and a guestPlan on every recipe. Use the Week 53 private generator as a worked example. Each plan contains

- key, a stable ISO week and recipe ID separated by a slash. Use a new key if a recipe changes identity. The same rotating choice appears once weekly.
- baseCount, defaultCount, perGuest and macros. Use shared_guest_plan(recipe, (jake_parts, laine_parts), example) from tools/servings.py after computing the household nutrition. A 3 to 2 split produces [3,2,3]. Each guest adds 3/5 of the household batch and has exactly Jake’s nutrition. Apply the same fraction to every component. In the example, use {small} for Laine and {full} for Jake. Give a practical cue using like-sized pieces, spoonfuls or ladles, and cover the sides and toppings. The browser and PDF share this wording. Avoid percentages and fractions of the full batch when guests are present. Prefer whole eggs at every yield. For separated eggs in waffles, {separateEggs} handles any remainder as grams of beaten egg. For an individual dish use baseCount 1, perGuest 1. Keep office batch ingredients at the original batch size and perGuest at its reciprocal.
- method, a list of scale-safe steps. Use {count}, {sheets}, {skillets}, {water} or {foodKey} with a matching quantity. Write oven temperatures, cooking times and doneness checks as literals. divide is the recipe-specific serving action. Optional water is the baseline amount in ml. prepRecipes maps a prep step index to a recipe ID and a template when its quantities vary.
- Store the original household batch in the typed ingredients. Keep Jake and Laine's individual nutrition fixed. Use packSpec on each shopping row with display units per package, grams per display unit, price per pack, available stock and a pantry flag. A known partial stock offsets only that amount. Build the planned shopping rows using the default guest counts, counting each scheduled recipe once and one full office batch. Review every package, sweetener label and sauce by hand.
- Keep early weeks read-only. The current-week view projects the guest plan without modifying recipe history. Run the draft audit and guest regression suite before offering PDFs. The menu PDF includes the planned counts, while the private preview permits temporary changes. Regenerate the PDFs after any requested plan change.
