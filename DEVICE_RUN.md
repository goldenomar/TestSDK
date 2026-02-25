# Running on a Physical iPhone

## 1. Metro connection (fix "Could not connect to the server")

The app on your phone loads the JS bundle from your Mac. If you see:

- `Could not connect to the server`
- `http://192.168.x.x:8081/status` failed
- Error code -1004 / 1:61

do this:

### A. Start Metro so the device can reach it

From the project root:

```bash
yarn start:device
```

or:

```bash
yarn start -- --host 0.0.0.0
```

Leave this terminal open.

### B. Same Wi‑Fi

- Mac and iPhone must be on the **same Wi‑Fi network**.
- Avoid guest networks or VPNs that block device-to-device traffic.

### C. Firewall (macOS)

If it still can’t connect:

1. **System Settings → Network → Firewall**
2. Either turn Firewall **Off** temporarily, or add an rule to allow **Node** (or allow incoming on port **8081**).

### D. Run the app

With Metro already running (`yarn start:device`):

- **Option 1:** `yarn ios --device` (choose your iPhone when asked).
- **Option 2:** In Xcode, select your iPhone and press **Run** (▶).

Never run the app on device before Metro is running; otherwise you get “Could not connect to the server”.

---

## 2. Duplicate class warning (RCTSwiftUI / Test.debug.dylib)

You may see:

- `Class _TtC10RCTSwiftUI... is implemented in both ... React.framework and ... Test.debug.dylib`

This is a known React Native debug-build issue and often does **not** stop the app. If the app runs, you can ignore it.

If it causes crashes:

1. In Xcode: **Product → Clean Build Folder** (Shift+Cmd+K), then run again.
2. Or run a **Release** build on device (no debug dylib): in Xcode set scheme to **Release** and run (JS will still load from Metro if Metro is running and the app was built for development).

---

## 3. dSYM warning

“Empty dSYM file detected” is a debug-symbol warning and does not block the app from running.

---

## Quick checklist

1. Run `yarn start:device` and leave it running.
2. Connect iPhone and Mac to the same Wi‑Fi.
3. Run the app: `yarn ios --device` or run from Xcode with the device selected.
