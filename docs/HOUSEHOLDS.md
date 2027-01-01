# The Shire Table household planner

The Android app serves individual households. You manage access, member preferences, weekly menus, reviews and receipts from a computer. Use a test household with fictional details for the first run. Keep your personal website, Git checkout, old APKs, exports and menu files private.

## Release on Fedora

For an existing 1.0.16 installation, keep the current household, PIN, planner credentials and app data. Run the sequence below. Reopen the planner and update both phones through **Settings → App updates**. You can skip the initial household linking instructions.

Download the release script to Downloads. Close other builds. From a terminal run the commands below in order.

```bash
bash ~/Downloads/shire-1.0.17.sh
bash ~/Downloads/shire-1.0.17.sh --publish
git -C "$HOME/Documents/Projects/Meal-prep" pull --ff-only "$HOME/Documents/ChatGPT/meal prep/Meal-prep" week-53
bash ~/Downloads/shire-1.0.17.sh --planner
```

The first command verifies a clean checkout and builds with your original Android key. Use `--check` for a local check without signing or merging. A successful build writes `~/Downloads/The-Shire-Table-1.0.16.apk`. Only send a verified household release to customers. The Git pull updates the other checkout. It does not push.

**Publication changes the live service.** It uses your existing Cloudflare account, D1 binding and Worker configuration, adds separate service tables, and deploys updated code, the signed app, the protected personal menu and the planner. The first deploy creates `~/.config/shire-table/planner.json` on this computer. Back up this file privately, separately from the APK, repository and Android signing key. Its admin key controls every customer account. Losing or replacing the second secret breaks verification of existing sign-ins and PINs. Keep the original Worker access codes, bindings and cleanup schedule in place. Use a current Wrangler with support for deploy secrets files. Restore the private config from backup if the computer changes. Never post it into chat or a support ticket.

**Open the planner** with `--planner`. It opens [the computer planner](https://shire-meal-feedback.jacob-kl.workers.dev/manage) and tries to copy the private planner key for one paste on Wayland or X11. Paste into **Private planner key**. If clipboard support is unavailable, in a private terminal run `bash ~/Downloads/shire-1.0.17.sh --planner-key` and copy only that output. Avoid screen sharing or clipboard history. Sign out when done. The phone has no management UI or admin key.

### Migrate the original two phones

1. In the planner, open **Add household**, enter your last name, generate a key and save it privately. Check **Link my existing personal household** only for your own household. This links Jake and Laine to the existing menus, reviews, shopping records and personal features. The checkbox is available once. Use your existing weekly workflow for this household.
2. Sync pending edits on both phones. From 1.0.11 use **Settings → App updates → Check for app updates**. Install over the existing app. Open online the first time. A connected phone can still use the old personal code. Confirm the existing menu and local records before switching.
3. To move to member profiles, finish cooking, sync again, log out in Settings, sign in with the new last name and household key, then select your name. Set your PIN. Repeat for the other member. The old personal codes remain valid for legacy clients. Resetting a new PIN does not change these codes.

### Add a customer

1. Create a separate household with a surname, one distinct first name or nickname per line, and a six-character key. Use **Generate key** or enter six letters and digits. Save it before creation. The same last name can be used with different keys. The short household ID on the dashboard helps distinguish families. Check the roster carefully. A household supports 1–64 members. Select a role for each member.
2. Leave the personal household checkbox off. Give the household only the current signed APK, surname and household key through a private channel. Each sign-in enabled member selects their name. A single unlocked member signs in directly.
3. Ask members to use **Settings → Set my PIN** promptly. Each person chooses 4–8 digits and may change or remove the PIN. Before enrollment anyone with the key can select the profile. A PIN guards profile selection, including member switching. It does not lock a phone that is already signed in. Shared ratings, notes, groceries and portions are visible within the household. Protect the phone with its own screen lock.
4. Members stay signed in for up to 30 days. If a PIN is forgotten, verify the member's identity privately, open the member on the computer, and select **Reset PIN**. It clears the PIN and revokes that member's sessions. Arrange immediate reenrollment. No plaintext PIN is shown or recoverable. **Manage access** replaces a lost household key or pauses the household. Session revocation takes effect on the next authorized service check. It cannot erase an offline device remotely.
5. **Settings → Log out** removes the saved customer session and downloaded customer data and stops local cooking timers. Sync before logging out. Unsynced customer edits can be lost at logout or expiration. Automatic menu checks occur at launch, reconnection, foreground and about every 15 minutes of app use. The last opened week is available offline while signed in.

## Batch prep and previous weeks in 1.0.17

Open **Meals** or **The week**. The card above the days shows each active batch, who gets it, the planned days and the total container count. Use **Open batch recipe** to jump directly to that recipe, or **Batch prep** to see all batches. A daily lunch points to the batch. Packing a box does not add a second batch to Provisions. Without a batch the regular **Prep** tab stays in place.

Tap the date range above the menu to see **Later weeks** and **Previous weeks** relative to the open week. Connect to change weeks. Only the last opened menu is cached offline. When starting online the phone uses the most recent posted week at or before the current week, or the earliest available one if all are upcoming. Choose a future menu manually to preview it. Switching back uses the older recipe and checkmarks with current household schedules and safety checks. A change to the roster or restrictions can pause a menu until it is reviewed.

On the computer the latest posted week by menu date is first. Earlier entries are in **Previous weeks**. To roll forward, load a file with a new ISO week and matching dates. Check that the preview says **New week** and confirm the household. The preview lists active batches separately above the daily meals.

## Adult meal schedules in 1.0.16

Update everyone’s phone before changing a schedule. On the computer, choose **Meal schedule** beside a name in **Member profiles**. This opens the same calendar as expanding the profile, closing **Diet & macros** and opening **Meal schedule**. Choose **Save profile** when finished. Children under two stay off the meal schedule. Each adult can also edit their own schedule in **Settings → Diet, macros & food preferences → Meal schedule**. Household members can see attendance and prep assignments. Adult measurements, targets and personal notes stay out of the shared schedule. Existing adults default to Home for any slot where the menu already includes a portion.

- **Home** includes this person in the shared meal. **Pack to go** includes the same portion and marks it for packing.
- **Meal prep** replaces that person’s shared portion with one container from a dedicated weekly batch. **Away**, **Skip**, **School provides** and **Daycare provides** leave out both.
- Choose **Set Monday to Friday**, select the meal and plan, then **Apply to weekdays**. Adjust individual days. Use **Alternate weeks** for a second week anchored to a Monday, or **One-time change** for a dated override. An exception stores the whole day. Save the profile.
- Choose **Member profiles → Copy week**, or **Copy week to…** in a member’s meal schedule. Select the source and recipient. If either alternates, choose which week to read and which week to replace. Review the changes, then **Confirm**. This copies all 42 choices from the current editor, including unsaved adjustments. Edit the recipient’s days independently and select **Save profile** for the recipient. The source has its own save button. Until you save, a refresh discards the copy.
- The copy keeps each person’s dates, exceptions, alternating schedule, other week, portion sizes, allergies and preferences. A roster-only infant has no schedule. A week with adult-only **Meal prep** cannot be copied to a child or teen. A copied **School provides** stays that way. To change all five lunches afterward, use **Set Monday to Friday → Lunch → Daycare provides → Apply to weekdays** before saving.
- In the updated dashboard, **Copy day** is below the six choices in a recurring day. Select any other days or use **Select weekdays** in the desired week. **Confirm** replaces all six choices on the selected days for this person. Edit any copy independently, then choose **Save profile**. Cancel or Escape leaves existing choices alone. One-time date changes still override the weekly schedule.
- See the combined batch and packing days in **Prep**. On the scheduled day the recipe appears as a single-container meal. **Nourishment** uses that day’s portion. Provisions combines the batch with remaining shared quantities and keeps existing purchase credits.
- An unassigned prep slot shows a warning and adds no invented groceries. Supply that recipe before relying on totals. Measured menus support households with or without children. For older free-text menus or the linked original personal format, the saved schedule informs the next plan. Those existing fixed menus do not rescale. Older measured menus need individual items or a stated equal split to remove one adult reliably.

### Weekly prep recipe format

For a measured menu use `family: true`, including when all diners are adults. In addition to `meals`, optionally add a top-level `mealPrep` array. Keep text-only reminders in `prep`. Each batch follows the measured recipe format below with a distinct ID, the week’s Monday as its date, a slot such as Lunch, and an empty `plates` object. A given adult can have one batch per slot. List eligible adults in `portions`, with items and nutrition for **one container each**. Set servings to the number of eligible adults and base to their combined single-container ingredients. Do not multiply by weekdays in the draft. The schedule handles that multiplication and the shopping list. Use cooking steps that scale with the active quantity, including storage and reheating. A batch with zero containers is visible in the planner for review and omitted from the phone’s totals. Safety checks cover all optional recipes even when inactive.

## Family cooking in 1.0.15

Open **The week** to see seven collapsed days. Tap any day to open or close it independently. Under **Ingredients**, tap a food to see who gets it. The amount beside the name is the whole recipe. The rows underneath show each person's prep quantity and approximate fraction of that ingredient. “None” means the recipe omits that ingredient from the plate.

**Serve by eye** shows a divided plate for shared foods. Pick one ingredient to see its own pie and precise amounts. Slice sizes follow the current servings. The largest serving of the shared food is one scoop. Give each diner their relative amount and repeat the round until you have divided the food. The guide lists just the foods with similar proportions. Reserve plain servings before mixing. Always follow the household's separate preparation instructions. A scoop is a visual comparison, with no fixed number of cups or grams.

Provisions shows pounds or US fluid ounces first for measured weights or volumes. For gram-based groceries you may provide a label conversion such as `{"buyAs":{"grams":50,"unit":"eggs"}}`. Use a plural unit for pieces, rounded up for shopping. Use `fl oz` only with the grams per US fluid ounce for that specific product. The original units still determine purchases, portion changes and outstanding amounts.

## Teen sign-in in 1.0.14

When a teen has independent sign-in enabled and a guardian still needs a PIN, the member picker explains the requirement. Each parent or guardian should sign into their own profile, open **Settings → Set my PIN**, and save a PIN. After the last parent has done this, start a fresh household sign-in on the teen’s device. A parent-managed teen stays off the sign-in list by design.

## Family pilot in 1.0.13

Update all phones before changing a customer roster. Existing households keep their roles. The linked original household stays on its personal workflow. Adult-only households have no child controls.

1. Try a fictional household with two parents and children aged 6 and 3. Choose roles beside each name during creation. In **Members & roles** you can also add people or change age and role in a customer household. Existing names and order stay fixed. Sync first. Saving the roster signs that household out. Review affected profiles and republish the menus before serving.
2. Assign a **Parent or guardian**. Enroll each guardian’s PIN privately before sharing access. Under 2 is roster only, with no meals or sign-in. Ages 2–12 are parent-managed. Ages 13–17 can stay parent-managed or use optional sign-in once every guardian has a PIN. Teens can edit tastes and submit their own feedback. Guardians control restrictions, servings, schedules and independent access. Changing teen access signs out the household. Attendance, shopping and meal logistics are shared.
3. Use the planner’s profile editor or a guardian’s **Settings → Children, teens & schedules**. Child and teen profiles have no adult calorie or diet default. Enter likes, dislikes, familiar foods, textures and seasoning preferences. Set a weekly schedule or alternate two weeks from a Monday. A date exception replaces that day’s schedule. **Home** and **Pack to go** add portions. School, daycare, away and skipped meals count as zero.
4. Review allergies with every member including adults and infants. Unknown status or unresolved kitchen rules block publication. Use a whole-kitchen exclusion or, only under an explicit household plan, confirmed separate prep. Checks cover declared names and tags, including every alternative and optional taste. They cannot detect missing tags, label changes or cross-contact. Manually verify all ingredients, labels, equipment and cooking steps. Never use a taste offer to test a restriction.
5. Choose a week and **Start family template**. This creates one editable example supper. Adults get ginger chicken with cabbage. Children can have chicken, rice and cabbage mixed or served apart, a familiar side or a simple alternative. Replace and expand the draft for this household. Review age-appropriate preparation and amounts. These are example preparation quantities, not prescribed intakes. Recheck and republish after safety changes. Offline copies cannot verify current instructions.
6. In **Family portions & feedback**, try 125% for one child and check the recipe and Provisions. Then try **Away** for that dinner. The serving should drop out. Profile, portion and feedback edits need a connection. Refresh on the computer to check the reviews.

### Family menu files

- Keep `family: true`. Give each dish a stable `recipeKey` across weeks and each meal a distinct ID. Slots are Breakfast, Morning snack, Lunch, Afternoon snack, Dinner and Evening snack. Use the current roster and template. Free-text recipes need measured ingredients before family use.
- In `groceries`, include `unit` and an explicit `allergens` array for each product. Set `base` to the total adult quantities keyed by grocery ID, in these units. `servings` equals the count of adult `portions`. A child-only meal has zero and empty adult objects. List each intended child and teen in `plates` even if their usual schedule might exclude them. Give each `options.same` with `items` and `prep`. Optional keys are `apart`, `side` and `backup`. Each lists a full plate at 100%. Adapt the cooking steps to the alternatives.
- If a child’s confirmed separate-preparation plan permits an ingredient, it can appear in the adult base only and requires `separatePrep` instructions. Adult listed allergens are excluded throughout. After reviewing and resolving child intolerances, set `restrictionsReviewed` to `true`. The flag records your manual review.
- Optional `offer` needs a stable `food` ID, separate grocery `item`, `amount` and `prep`. Parents opt in and choose a small taste for the meal. They can pause specific food IDs. A decline delays the next offer by six calendar months. Three declines since the last acceptance pause further offers.
- For a measured family, put an `items` object on **every** adult portion, with the same ingredient IDs and prep units as `base`. Omit ingredients a diner does not get. Per-ingredient sums must match `base`. Older menus with an explicit equal adult split or a single adult still work. Other legacy adult amounts stay grouped until a measured breakdown is available.
- Write steps for a first-time cook. Specify the pan, heat, preparation, batch size, turning or stirring, approximate time and a doneness check. Include a thermometer endpoint when applicable. Explain when to set plain components aside, then how to finish the rest. Keep weighing optional. Separate instructions into short actions for timers.
- Record taste separately from whether the portion was finished. For leftovers, record why and which food was involved. A smaller suggestion needs repeated fullness. Texture, dislike or uncertainty alone never reduce a portion. For each child and recipe, two matching signals at the same size among the last three eligible responses, including the latest, change the suggestion by 25 percentage points within 50–150%. Otherwise the last rated amount carries forward. The parent can override the amount on any meal.

## Exact grams and carbohydrate tracking

Version 1.0.12 adds **Macro targets → Exact grams** and **Count carbohydrates as → Net carbs** or **Total carbs**. The same controls appear in the desktop profile editor and Android Settings. Gram inputs accept one decimal place. Calories remain independently editable. The summary compares the 4/4/9 estimate to the calorie target and shows an approximate percentage split. Small differences are expected. Saving percentages deliberately recalculates grams. To retain exact values, save in gram mode.

For customer menu JSON, `carbs` always means total carbohydrate grams, including fiber. Provide `fiber` on each portion, even if zero. Nourishment subtracts the fiber in each food for a net profile. If a measurement is missing or inconsistent the daily net amount is unavailable. A member's optional fiber target never enters this subtraction. The personal menu retains its separate net and total columns.

The first authenticated profile read for the original linked household seeds missing profiles from the previous keto plan. Opening this household in the planner initializes both. This includes food preferences and planning notes. Allergy status stays unreviewed. An existing saved profile is kept intact. A saved original protein override takes precedence on first import. Subsequent personal edits live in the member profile. Other households keep their existing total-carb percentage settings, even when they share the same names.

For an existing approximate split, open **Previous keto plan → Use previous targets** in the original member editor. **Fill empty food preferences** populates only blank likes, dislikes and notes. Review the changes and click **Save profile**. Existing allergy information is never taken from preferences. Old clients cannot save over exact gram, fiber or net-carb profiles. Update the app and reopen the editor before making changes.

## Set up each adult

Both the planner and member can edit the same profile. In the app open **Settings → Diet, macros & food preferences**.

- Skip the calculator for 2,000 kcal. The starting standard split is 20% protein, 50% total carbohydrate and 30% fat. Select a diet in percentage mode for an adjustable example split. Percentages must total 100.
- For an adult estimate enter age, sex for the equation, height, weight and activity. The device calculates Mifflin–St Jeor resting energy multiplied by the selected activity factor. Choose **Enter my target** to adjust the result or supply a known target. The estimate contains no automatic deficit. Inputs stay in the form. Only the chosen target, split, calculated grams, diet, mode and food preferences are saved with the profile.
- Record likes, dislikes, allergy status, allergens, cross-contact precautions and other restrictions separately. Unknown is different from no known allergies. Review restrictions directly with the member. Labels such as DASH or keto are planning preferences. The app cannot determine whether a dish is safe, suitable or meets a medical diet. The estimate is for adults. Seek appropriate professional targets for individual medical needs.
- Profile changes do not rewrite published weeks. Recheck existing meals promptly after an allergy change. If two people edit at once, refresh and compare before saving again.

## Weekly workflow

1. Use **Refresh** on the selected customer or run `bash ~/Downloads/shire-1.0.17.sh --pull`. The command collects active customers into separate owner-only folders in `~/Documents/ChatGPT/meal prep/Households/`. It leaves the original household on its existing workflow. Each folder has `planning.json`, a copy of the newest posted menu under `published/`, and a working `drafts/` folder. Pulling never replaces working drafts. The review includes individual ratings and notes, starred dishes, a summary of high (8–10) and low (0–4) ratings, preferences and targets. The planner can show submitted receipts for 14 days. Pulling saves metadata only. Keep downloads private and remove obsolete local copies.
2. Open the selected household, check the ID and roster, choose the ISO week and use **Start from template**. Save the draft. Prepare the menu in that household's private folder with only its preferences, feedback, allergies and schedule. Use feedback as context for a varied next week. A highly rated dish is a preference signal, not a request for an automatic repeat.
3. Load the completed JSON or paste it into the editor. **Preview menu**, expand the recipes and check portions, alternatives, ingredients, cross-contact and groceries. Resolve unknown allergies directly before publishing. Verify the six displayed ID characters and names, tick the review checkbox and confirm the destination. Published weeks can be reopened, edited and replaced. Changes to profiles or the same week since preview require a refresh. Publishing a customer menu needs no app build, Git commit or Worker deployment.
4. On a test phone confirm the new week, rate a dish, check an item and verify the review on the computer. Check a second household and confirm that it has its own menu. New households use the weekly roster, portions, nutrition, recipes, timers, shared groceries, receipts and review tools. The original household retains its specialized guest, swap, budget and personal schedule logic.

### Menu file reference

Use the generated template to obtain the full `home` ID, current roster and Monday date. The planner attaches the selected household to untagged legacy imports. Saved drafts carry the ID and a mismatched ID is rejected.

- Top-level fields are `home`, `id` (ISO week), `meals`, `groceries` and optional `prep` (array of lines). Each meal has a unique lowercase `id`, `date` within the week, `slot`, `name`, numeric `servings`, `ingredients` as lines, `methods`, `serve` and optional `advancePrep` and `portions`. Keep stable meal and grocery IDs across edits for ratings and shopping checks.
- Each method has `id`, `label`, optional `detail`, `workingMinutes`, `totalMinutes`, and a nonempty `steps` array of strings. Timings are whole minutes. An optional `parallel` object for the `air` method supplies alternate timings, detail and steps for two zones. Check food safety for every method.
- `portions` is keyed by member IDs such as `m1`. Provide a serving description in `serving`, plus optional numeric `calories`, `protein`, `carbs` (total), `fat` and `fiber` per person. Nutrients are grams. Each grocery requires `id`, `name`, `amount` and optional `group`. Include quantities and units explicitly.
- A meal represents one dated recipe. Up to 100 meals, 400 groceries and eight methods per meal are supported. Keep uploads below 950 KB. Drafts can be incomplete while being prepared. The server validates published data.

## Before accepting real customer data

Use fictional profiles for the first pilot. Confirm consent, who has access, retention, deletion, backups, credential recovery and incident procedures. Arrange an independent security and privacy review. The current planner has a single privileged credential, no staff audit log or self-service account deletion. Pausing an account retains data. A shared six-character key is suitable only for a controlled pilot with throttling and prompt PIN enrollment. Never distribute the legacy website, offline file, installer, signing files or source repository to customers.
