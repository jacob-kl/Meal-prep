# The Shire Table for Android

This household package is for Jake and Laine. Keep it private. The APK contains historical menus, names, approved planning notes, grocery estimates, reviewed price history and recipe photos. It contains no personal access codes, raw receipt photos or separate feedback export. Friends need a separate household build and isolated data before testing.

## Set up both phones

1. Open the signed APK on each Android phone. For an update, install over the existing app. Keep the previous installation and its on-device records.
2. Tap the gear beside the theme button. In **Settings → Meal feedback**, select the correct name and enter that person's existing code. Tap **Save settings**. The app already has the household service address. You can also leave the code empty to use local mode.
3. Check a grocery row on one phone, verify it reaches the other and then undo that check. With a disposable photo, try **Provisions → Grocery receipts** and check the preview before sending. Only the sender can delete a submitted receipt.
4. Sync pending edits from the old browser before retiring it. Each installation has separate storage. Water, local-only pantry entries, display preferences and unsent browser edits stay in the browser.

The package targets Android 16 and supports Android 9 or later with an up-to-date Android System WebView. It opens local React assets through an app-only HTTPS origin. It makes no request to GitHub Pages. Android handles the camera, document picker, JSON export and HTTPS requests to the existing household Worker. Network requests require the household code. The app does not request camera or broad storage permissions. The system camera receives a temporary output URI. A camera file is cleared after the image loads, on cancellation, or when the activity restarts.

## Weekly menus without an APK update

After approval and normal weekly installation into the repository, run the following in the repository root.

```sh
npm run menu:phone
```

The command creates a menu pack and a small revision file under the ignored `sync/menu-assets/` directory. The pack includes only registered weeks through the active week. It is independent of the signing key.

- **Manual delivery** works immediately. Transfer `sync/menu-assets/menu.json` privately to both phones. Use **Settings → Menus on this phone → Import menu file**. Only import files from your own planner. The integrity check detects incomplete files. It does not authenticate the author.
- **Automatic delivery** needs a separate, authorized release of the Worker. In the existing private `sync/wrangler.toml`, copy the full `[assets]` block from `sync/wrangler.example.toml`, retaining the existing database, allowed origins, secrets and expiry trigger. Keep `run_worker_first = true` to protect both files. Do not host this folder publicly. Run the menu generation command before each approved Worker release. No schema changes are needed for menu delivery. The already deployed feedback, household, guest and receipt routes operate independently of this new route.
- Verify that direct access to `/menu.json` and `/revision.json` returns 404, that unauthenticated `/menu/<revision>` returns 401, and that both signed-in phones report an up-to-date menu. Never put personal codes in a URL. The app compares the current revision at startup and on resume, with a 15-minute cooldown. **Check for updates** skips the cooldown. A revised menu is staged in IndexedDB. A gold dot on the gear means a new menu is ready. Tap the gear to go directly to the menu controls. Open it when convenient or on the next cold launch. Checks and guest changes remain separate.

## Maintaining the Android package

The phone and website use the same application source under `src/`. The mobile boot code supplies the active week, offline photos, nutrition, grocery guide and a platform-specific transport. The existing browser and offline builds remain available. A future iOS client can reuse the planner and menu format with a separate native host.

The Linux build uses Node 22, TypeScript from the root package, a Java development kit with keytool, zip, OpenSSL, Android SDK platform 36 and Build Tools 36.0.0. Set `ANDROID_HOME` to the SDK path. Run from the repository root. Version 1.0.4 has code 4. Increase the code for each subsequent release.

```sh
npm install --no-package-lock
VERSION_CODE=4 npm run android
npm test
npm run test:python
npm install --prefix mobile/qa --no-package-lock --ignore-scripts
node mobile/qa/smoke.cjs
```

The build aligns the APK and verifies its signature. The output is `mobile/out/The-Shire-Table.apk`. The final smoke test opens the packaged client and connects two simulated profiles to a temporary SQLite database through the local Worker. It does not install the app or exercise a real device.

Keep a secure backup of the whole private signing directory outside source control. Its default location is `$HOME/Documents/ChatGPT/meal prep/.shire-signing`. Use `SHIRE_SIGNING_DIR` for a restored copy. The key and its password belong together. Never publish either file. The build refuses to generate a replacement by default. The original signing certificate SHA-256 fingerprint is `2b2e1c1674e2281006039f199ab87ce462705d3f4d3a15e43132762c5f525b9d`.

Before distributing an update, test a clean install, a same-key upgrade, cold launch with airplane mode enabled, reconnection after grocery edits, one photo from the camera and one from the picker, cancellation, rotation, keyboard insets, Back from cooking mode and a menu import on actual Android hardware.
