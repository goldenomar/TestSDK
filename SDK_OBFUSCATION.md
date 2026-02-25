# Tarqia SDK – Obfuscation Checklist

After obfuscating the SDK, the host app expects these to work:

## 1. Main package (`tarqialbsdk`)

These **named exports** must exist and work (from `lib/module/index.js` or your main entry):

- `Router` – React component (default or named)
- `store` – Redux store from `configureStore`
- `persistor` – from `persistStore(store)`
- `queryClient` – React Query client
- `COLORS` – object with at least `transparent`
- `toastConfig` – for `react-native-toast-message`
- `ErrorBoundary` – React component

**Obfuscator settings:** Do **not** rename (or do not strip) these export names. Many obfuscators have a “reserved names” or “export names” option – add the list above so they stay as-is.

## 2. Subpath `tarqialbsdk/i18n`

The app does `require('tarqialbsdk/i18n')` and uses the **default** export as an i18next instance.

- Either **export** `./i18n` from `package.json` and ship a built file, e.g.:
  - `"i18n": "./lib/i18n.js"` in `exports`, and a built `lib/i18n.js` that exports a default i18n instance.
- Or keep a non-obfuscated (or lightly obfuscated) `i18n.ts` / `i18n.js` at package root so `tarqialbsdk/i18n` still resolves and returns a valid i18n instance.

If `tarqialbsdk/i18n` fails to load, the app uses a minimal in-app i18n so it can still run; the SDK screens may still need the real i18n from the package.

## 3. Redux persist

`store` and `persistor` come from your `redux/store` (or equivalent). Obfuscation must not:

- Rename the **export** names `store` and `persistor`.
- Break `persistReducer` / `persistStore` or the `storage` adapter (e.g. keys like `authData` or whatever you use in `persistConfig`).

If the storage adapter or its keys are mangled, rehydration can hang or fail and the app may stay on the loading screen.

## 4. Quick test after obfuscating

In the host app (this repo):

1. Reinstall the SDK:  
   `npm install /path/to/your/tarqialbsdk-1.0.0.tgz` (or your version).
2. Run the app.  
   - If you see **“SDK failed to load”** or **“SDK incomplete”**, the main bundle or one of the exports above is broken.
3. If the app loads but stays on **“Loading…”** or a black screen, the problem is likely **persistor/rehydration** or **Router** (e.g. navigation or routing code broken by obfuscation).

## 5. Suggested obfuscator config (javascript-obfuscator)

- **identifierNamesGenerator:** `mangled-short` or `hex` is fine for **internal** names.
- **reservedNames:** add at least:  
  `Router`, `store`, `persistor`, `queryClient`, `COLORS`, `toastConfig`, `ErrorBoundary`, and any other names you export from the main entry and from `redux/store`.
- **reservedStrings:** consider reserving keys used in Redux persist (e.g. `authData`) and any string keys your code or storage depends on.
- Exclude or separately process the **entry** file that re-exports the public API so that **export names** are never renamed.

Applying this should keep the SDK working after obfuscation while still protecting the rest of the code.
