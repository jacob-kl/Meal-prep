# The Shire Table household planner

The Android app serves individual households. You manage access, member preferences, weekly menus, reviews and receipts from a computer. Use a test household with fictional details for the first run. Keep your personal website, Git checkout, old APKs, exports and menu files private.

## Release on Fedora

For an existing 1.0.11 installation, keep the current household, PIN, planner credentials and app data. Run the sequence below. Reopen the planner and update both phones through **Settings → App updates**. You can skip the initial household linking instructions.

Download the release script to Downloads. Close other builds. From a terminal run the commands below in order.

```bash
bash ~/Downloads/shire-1.0.12.sh
bash ~/Downloads/shire-1.0.12.sh --publish
git -C "$HOME/Documents/Projects/Meal-prep" pull --ff-only "$HOME/Documents/ChatGPT/meal prep/Meal-prep" week-53
bash ~/Downloads/shire-1.0.12.sh --planner
```

The first command verifies a clean checkout and builds with your original Android key. Use `--check` for a local check without signing or merging. A successful build writes `~/Downloads/The-Shire-Table-1.0.12.apk`. Only send a verified household release to customers. The Git pull updates the other checkout. It does not push.

**Publication changes the live service.** It uses your existing Cloudflare account, D1 binding and Worker configuration, adds separate service tables, and deploys updated code, the signed app, the protected personal menu and the planner. The first deploy creates `~/.config/shire-table/planner.json` on this computer. Back up this file privately, separately from the APK, repository and Android signing key. Its admin key controls every customer account. Losing or replacing the second secret breaks verification of existing sign-ins and PINs. Keep the original Worker access codes, bindings and cleanup schedule in place. Use a current Wrangler with support for deploy secrets files. Restore the private config from backup if the computer changes. Never post it into chat or a support ticket.

**Open the planner** with `--planner`. It opens [the computer planner](https://shire-meal-feedback.jacob-kl.workers.dev/manage) and tries to copy the private planner key for one paste on Wayland or X11. Paste into **Private planner key**. If clipboard support is unavailable, in a private terminal run `bash ~/Downloads/shire-1.0.12.sh --planner-key` and copy only that output. Avoid screen sharing or clipboard history. Sign out when done. The phone has no management UI or admin key.

### Migrate the original two phones

1. In the planner, open **Add household**, enter your last name, generate a key and save it privately. Check **Link my existing personal household** only for your own household. This links Jake and Laine to the existing menus, reviews, shopping records and personal features. The checkbox is available once. Use your existing weekly workflow for this household.
2. Sync pending edits on both phones. From 1.0.11 use **Settings → App updates → Check for app updates**. Install over the existing app. Open online the first time. A connected phone can still use the old personal code. Confirm the existing menu and local records before switching.
3. To move to member profiles, finish cooking, sync again, log out in Settings, sign in with the new last name and household key, then select your name. Set your PIN. Repeat for the other member. The old personal codes remain valid for legacy clients. Resetting a new PIN does not change these codes.

### Add a customer

1. Create a separate household with a surname, one distinct first name or nickname per line, and a six-character key. Use **Generate key** or enter six letters and digits. Save it before creation. The same last name can be used with different keys. The short household ID on the dashboard helps distinguish families. Check the roster carefully. This version supports 1–64 members at creation and has no roster editor.
2. Leave the personal household checkbox off. Give the household only the current signed APK, surname and household key through a private channel. Each member selects their name. A single unlocked member signs in directly.
3. Ask members to use **Settings → Set my PIN** promptly. Each person chooses 4–8 digits and may change or remove the PIN. Before enrollment anyone with the key can select the profile. A PIN guards profile selection, including member switching. It does not lock a phone that is already signed in. Shared ratings, notes, groceries and portions are visible within the household. Protect the phone with its own screen lock.
4. Members stay signed in for up to 30 days. If a PIN is forgotten, verify the member's identity privately, open the member on the computer, and select **Reset PIN**. It clears the PIN and revokes that member's sessions. Arrange immediate reenrollment. No plaintext PIN is shown or recoverable. **Manage access** replaces a lost household key or pauses the household. Session revocation takes effect on the next authorized service check. It cannot erase an offline device remotely.
5. **Settings → Log out** removes the saved customer session and downloaded customer data and stops local cooking timers. Sync before logging out. Unsynced customer edits can be lost at logout or expiration. Automatic menu checks occur at launch, reconnection, foreground and about every 15 minutes of app use. The last opened week is available offline while signed in.

## Exact grams and carbohydrate tracking

Version 1.0.12 adds **Macro targets → Exact grams** and **Count carbohydrates as → Net carbs** or **Total carbs**. The same controls appear in the desktop profile editor and Android Settings. Gram inputs accept one decimal place. Calories remain independently editable. The summary compares the 4/4/9 estimate to the calorie target and shows an approximate percentage split. Small differences are expected. Saving percentages deliberately recalculates grams. To retain exact values, save in gram mode.

For customer menu JSON, `carbs` always means total carbohydrate grams, including fiber. Provide `fiber` on each portion, even if zero. Nourishment subtracts the fiber in each food for a net profile. If a measurement is missing or inconsistent the daily net amount is unavailable. A member's optional fiber target never enters this subtraction. The personal menu retains its separate net and total columns.

The first authenticated profile read for the original linked household seeds missing profiles from the previous keto plan. Opening this household in the planner initializes both. This includes food preferences and planning notes. Allergy status stays unreviewed. An existing saved profile is kept intact. A saved original protein override takes precedence on first import. Subsequent personal edits live in the member profile. Other households keep their existing total-carb percentage settings, even when they share the same names.

For an existing approximate split, open **Previous keto plan → Use previous targets** in the original member editor. **Fill empty food preferences** populates only blank likes, dislikes and notes. Review the changes and click **Save profile**. Existing allergy information is never taken from preferences. Old clients cannot save over exact gram, fiber or net-carb profiles. Update the app and reopen the editor before making changes.

## Set up each member

Both the planner and member can edit the same profile. In the app open **Settings → Diet, macros & food preferences**.

- Skip the calculator for 2,000 kcal. The starting standard split is 20% protein, 50% total carbohydrate and 30% fat. Select a diet in percentage mode for an adjustable example split. Percentages must total 100.
- For an adult estimate enter age, sex for the equation, height, weight and activity. The device calculates Mifflin–St Jeor resting energy multiplied by the selected activity factor. Choose **Enter my target** to adjust the result or supply a known target. The estimate contains no automatic deficit. Inputs stay in the form. Only the chosen target, split, calculated grams, diet, mode and food preferences are saved with the profile.
- Record likes, dislikes, allergy status, allergens, cross-contact precautions and other restrictions separately. Unknown is different from no known allergies. Review restrictions directly with the member. Labels such as DASH or keto are planning preferences. The app cannot determine whether a dish is safe, suitable or meets a medical diet. The estimate is for adults. Seek appropriate professional targets for individual medical needs.
- Profile changes do not rewrite published weeks. Recheck existing meals promptly after an allergy change. If two people edit at once, refresh and compare before saving again.

## Weekly workflow

1. Use **Refresh** on the selected customer or run `bash ~/Downloads/shire-1.0.12.sh --pull`. The command collects active customers into separate owner-only folders in `~/Documents/ChatGPT/meal prep/Households/`. It leaves the original household on its existing workflow. Each folder has `planning.json`, a copy of the newest posted menu under `published/`, and a working `drafts/` folder. Pulling never replaces working drafts. The review includes individual ratings and notes, starred dishes, a summary of high (8–10) and low (0–4) ratings, preferences and targets. The planner can show submitted receipts for 14 days. Pulling saves metadata only. Keep downloads private and remove obsolete local copies.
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
