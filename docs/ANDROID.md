# The Shire Table for Android

See [Household setup and weekly planning](HOUSEHOLDS.md) before distributing version 1.0.17. New installations sign in with a last name and six-character household key. The private personal menu is fetched from the Worker after authentication. Keep earlier APKs and the personal website private.

## Upgrading an existing linked household

Leave the household linked and stay signed in. Publish the new Worker and APK together, then update each phone in place. Close old planner tabs and reopen the planner. See [household profiles](HOUSEHOLDS.md#exact-grams-and-carbohydrate-tracking) for the one-time import.

## Set up both existing phones

1. In the computer planner, link your existing household before logging out. Sync pending edits using your existing codes.
2. Install over the existing app, open online and verify the menu. To use member settings, log out and sign in with the linked household key. Each person chooses their own PIN.
3. Check a grocery row on one phone, verify it reaches the other and then undo that check. With a disposable photo, try **Provisions → Grocery receipts** and check the preview before sending. Only the sender can delete a submitted receipt.
4. Sync pending edits from the old browser before retiring it. Each installation has separate storage. Water, local-only pantry entries, display preferences and unsent browser edits stay in the browser.

The package targets Android 16 and supports Android 9 or later with an up-to-date Android System WebView. It opens local React assets through an app-only HTTPS origin. It makes no request to GitHub Pages. Android handles the camera, document picker, JSON export and HTTPS requests to the existing household Worker. Network requests require the household code. The app does not request camera or broad storage permissions. The system camera receives a temporary output URI. A camera file is cleared after the image loads, on cancellation, or when the activity restarts.

## Test the upgrade to 1.0.17

On a connected 1.0.16 phone, note the water total. After publishing the signed release, open **Settings → App updates → Check for app updates**. Check for 1.0.17 and the download size. Choose **Use mobile data this time** on cellular or let the download start on unmetered Wi-Fi. Tap **Install update** and confirm in Android. Keep the existing installation and its data in place. Confirm **Installed 1.0.17** and the same water total if it is still the same local day. Try the other network type on the second phone.

### Install help on Android

With a verified update ready, **Open install permission** opens Android’s permission page for The Shire Table. The user can enable **Allow from this source** and return to install. This applies to updates installed by this app. It does not grant a browser or file manager the same permission.

On Samsung, **Open security settings** opens the Android security panel. If the system names Auto Blocker, check **Settings → Security and privacy → Auto Blocker**. This is a separate device-wide protection. Keeping it enabled blocks direct APK installs on affected phones. If the user chooses to pause it for a verified update, restore it immediately after installation. The app never changes the system setting or assumes whether it is on. Do not change restrictions on a managed phone. This guidance appears in 1.0.16 when a later release is ready. Installation from 1.0.15 still uses the older screen.

## Choosing a cooking method

On a supported recipe card or the ingredient screen in **Cook**, choose the appliance before starting the steps. For the Parmesan almond cod, try **Air fryer → Two zones**. Confirm the time panel updates and the thawing note remains. Start the vegetable and fish timers as their baskets start. The first fish alert at 12 minutes is a reminder to check the temperature. If needed, use the 2-minute timer to check again until the thickest part of each fillet reaches 145°F. Tap the floating countdown and confirm it opens the correct step. After dismissing all timers, switch back to **Oven** and confirm the ingredient checks remain.

## Cooking timers

1. On each phone, open **Settings → Cooking timers**. Tap **Allow notifications** and **Allow alarms & reminders** if shown. Return to the app after each Android prompt. You can also set up access in a recipe step with a timer.
2. Tap **Test in 10 seconds**, then lock the screen. Look for **Cooking timer test**. For a quiet alert, review **Sound & vibration** and the phone’s volume and Do Not Disturb settings. This is a single notification. It does not ring continuously or bypass silent settings.
3. In **Cook**, start a timer. For a range, the alert comes at the first time in the range. When Cook confirms background alerts, use **Save & close**, switch apps or lock the screen. Tap the notification to resume at that step. Start two timers and cancel one to verify that only the other fires. Dismiss the finished timer in Cook to start it again.
4. If Cook says to keep the view open, stay on that screen for the visual alert. Check access again if Android permissions change. Timers saved before 1.0.7 need to be reopened in Cook to schedule their remaining time.

Timers stay on the device where you start them. They work offline. Android can display the next kitchen deadline as an upcoming alarm. After a restart or force-stop, reopen the app to reschedule any remaining timers. A deadline that passed while the phone was off may have only the visual reminder in Cook.

### Floating timer over other apps

The floating timer is optional and starts off. On each phone, open **Settings → Cooking timers → Float over other apps**. If Android displays a list of apps, choose **The Shire Table**, allow **Appear on top** or **Display over other apps**, and return. You can also enable it while a recipe timer is counting down. The permission is separate from notifications and alarms. The app uses it only for this small timer window.

- Start **Test in 10 seconds** and switch apps. Drag the time to move the display. Its position is saved on this device. Tap **×** and verify the alert still arrives at the original deadline.
- Tap the countdown to return to its recipe step, even if you used **Save & close**. The countdown continues from its original deadline. Tapping the test timer opens the app without choosing a recipe.
- With several timers running, the soonest one appears first. Tap the count (for example, **1/2 ›**) to cycle through them, then tap the countdown to open the selected step. The display switches to the next active timer when one finishes and disappears after the last one.
- Returning to The Shire Table puts the display away until you switch apps again. After **×**, tap **Show floating timer** in Cook or Settings, then switch apps. Starting a new timer also restores the display. **Turn off floating timer** in Settings disables it for future timers. Only **Cancel** in Cook stops a recipe timer.
- The display uses active deadlines on this phone. Android or another app may hide overlays on protected screens. If Android closes the process, the display may disappear. Return to the app and switch away again. Scheduled alerts are independent of this display.

## App updates from 1.0.5 onward

Signed-in phones can receive future releases. For a new customer install the current signed household APK. The gear shows a gold dot for available releases and menus. **Settings → App updates** shows the installed version, release size, progress and install action.

- A small authenticated version check runs on startup, resume or reconnection, with a 15-minute cooldown after successful checks. It can use mobile data. **Check for app updates** bypasses the cooldown. This works while the app runs. It does not wake a stopped app.
- Downloads start automatically on unmetered Wi-Fi. On cellular, choose **Use mobile data this time** for the displayed APK or **Wait for Wi-Fi** to close Settings. A metered Wi-Fi connection or a network of uncertain cost also needs permission. The choice only covers that transfer on the displayed connection type. The native download is bound to the current network. An interrupted transfer starts over on the next eligible connection.
- The phone checks the expected size, SHA-256 digest, package name, increasing version and installed signing certificate. The verified APK stays in app-private storage. Tap **Install update** to open Android’s installer. If prompted, allow installs from The Shire Table, then return and tap **Install update** again. Android asks for confirmation. A cancellation leaves the current version installed.
- Changes to shopping, feedback, receipts, guest sync and weekly menu delivery follow their existing rules. The Wi-Fi restriction applies to APKs.

### Publish a signed app and the current approved menu

Build on Fedora with the original signing setup. The normal build stays local. For a private release use the versioned installer’s `--publish` step or the equivalent commands below. Use the correct APK and version code for that release. The publisher needs Python 3.11+, the Android SDK, Node and an authenticated Wrangler session with access to the existing Worker. It uses an installed Wrangler or fetches a pinned version via npx.

```sh
python3 scripts/publish_android.py mobile/out/The-Shire-Table.apk --code 17
python3 scripts/publish_android.py mobile/out/The-Shire-Table.apk --code 17 --publish
```

The first command checks the production signer and performs a Wrangler dry run. The second also deploys. The publisher stages a temporary copy of the existing private `sync/wrangler.toml` and Worker with seven assets. Publication also initializes the separate household tables and private planner credentials. It adds the protected assets block to the temporary config if absent. The existing Worker name, D1 binding and secrets must be in place. No signing key or phone code is uploaded. Only an authenticated member with a matching cook ID may read `/app/latest` and `/app/<sha256>`. Direct asset paths must return 404 and unauthenticated update requests must return 401. After deployment verify both phones can check and confirm the current version.

**Keep the last published APK for weekly releases.** Use the same publisher with the latest signed APK and its existing code after approving a new menu. This keeps both app and menu assets present in a single Worker deployment. A plain Worker deployment with only menu assets would remove app availability. Do not publish an older working tree over a newer approved menu.

To check before release, run `npm test`, `npm run test:python` and `node mobile/qa/smoke.cjs` against the built APK. Java policy tests can run independently using these commands.

```sh
mkdir -p mobile/out/policy-tests
java -m jdk.compiler/com.sun.tools.javac.Main -d mobile/out/policy-tests mobile/android/src/UpdatePolicy.java mobile/qa/UpdatePolicyTest.java
java -cp mobile/out/policy-tests com.jacobkl.shiretable.home.UpdatePolicyTest
```

For the cooking UI, run `python3 tests/cooking-alerts-browser.py` with Playwright and Chromium after building the APK. The test uses a simulated Android port. The optional `mobile/qa/CookingTimersTest.java` suite uses JUnit 4.13.2 and Robolectric 4.16 with SDK 36. Neither is packaged in the app.

On real phones, check Wi-Fi loss, metered and cellular waiting, mobile approval, installer permission, cancellation, upgrade without uninstall, and retention of ratings and grocery checks.

## Personal menus without an APK update

This section applies only to the original household. Publish customer menus through the [computer planner](HOUSEHOLDS.md).

After approval and normal weekly installation into the repository, run the following in the repository root.

```sh
npm run menu:phone
```

The command creates a menu pack and a small revision file under the ignored `sync/menu-assets/` directory. The pack includes only registered weeks through the active week. It is independent of the signing key.

- **Manual delivery** works immediately. Transfer `sync/menu-assets/menu.json` privately to both phones. Use **Settings → Menus on this phone → Import menu file**. Only import files from your own planner. The integrity check detects incomplete files. It does not authenticate the author.
- **Automatic delivery** needs a separate, authorized release of the Worker. In the existing private `sync/wrangler.toml`, copy the full `[assets]` block from `sync/wrangler.example.toml`, retaining the existing database, allowed origins, secrets and expiry trigger. Keep `run_worker_first = true` to protect both files. Do not host this folder publicly. Run the menu generation command before each approved Worker release. Use the release publisher to keep the service schema, planner and APK in place. The already deployed feedback, household, guest and receipt routes operate independently of this new route.
- Verify that direct access to `/menu.json` and `/revision.json` returns 404, that unauthenticated `/menu/<revision>` returns 401, and that both signed-in phones report an up-to-date menu. Never put personal codes in a URL. The app compares the current revision at startup and on resume, with a 15-minute cooldown. **Check for updates** skips the cooldown. A revised menu is staged in IndexedDB. A gold dot on the gear means a new menu is ready. Tap the gear to go directly to the menu controls. Open it when convenient or on the next cold launch. Checks and guest changes remain separate.

## Maintaining the Android package

The phone and website use the same application source under `src/`. The mobile boot code supplies the active week, nutrition, grocery guide and a platform-specific transport. Food photos are excluded from the client and menu payload. Older clients receive an empty photo map. The existing browser and offline builds remain available. A future iOS client can reuse the planner and menu format with a separate native host.

The Linux build uses Node 22, TypeScript from the root package, a Java development kit with keytool, zip, OpenSSL, Android SDK platform 36 and Build Tools 36.0.0. Set `ANDROID_HOME` to the SDK path. Run from the repository root. Version 1.0.17 has code 17. Increase the code for each subsequent release.

```sh
npm install --no-package-lock
VERSION_CODE=17 npm run android
npm test
npm run test:python
npm install --prefix mobile/qa --no-package-lock --ignore-scripts
node mobile/qa/smoke.cjs
```

The build aligns the APK and verifies its signature. The output is `mobile/out/The-Shire-Table.apk`. The final smoke test opens the packaged client and connects two simulated profiles to a temporary SQLite database through the local Worker. It does not install the app or exercise a real device.

Keep a secure backup of the whole private signing directory outside source control. Its default location is `$HOME/Documents/ChatGPT/meal prep/.shire-signing`. Use `SHIRE_SIGNING_DIR` for a restored copy. The key and its password belong together. Never publish either file. The build refuses to generate a replacement by default. The original signing certificate SHA-256 fingerprint is `2b2e1c1674e2281006039f199ab87ce462705d3f4d3a15e43132762c5f525b9d`.

Before distributing an update, test a clean install, a same-key upgrade, cold launch with airplane mode enabled, reconnection after grocery edits, one photo from the camera and one from the picker, cancellation, rotation, keyboard insets, Back from cooking mode and a menu import on actual Android hardware.
