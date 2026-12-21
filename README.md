# TV Remote — Ad-Free Android TV Remote Control

A clean, privacy-first, completely **ad-free** React Native + Kotlin remote control app built for **Android TV / Google TV** devices — targeted specifically at the **Airtel Xstream Android TV box**.

Communicates **100% locally over Wi-Fi** using the official **Android TV Remote Protocol v2** (mDNS discovery + mutual TLS + Polo v2 SHA-256 PIN pairing + length-delimited Protocol Buffers). No cloud servers, no subscriptions, no trackers, no ads.

---

## Architecture Overview

```
src/
  components/       # Icons (SVG), StatusHeader, RemoteButton, PinModal
  hooks/            # TvRemoteProvider (discovery, pairing, connection, settings)
  navigation/       # Bottom tab navigator (Touchpad, Remote, Keyboard, Devices, Settings)
  screens/          # TouchpadScreen, RemoteScreen, KeyboardScreen, DevicesScreen, SettingsScreen
  services/
    native/         # Typed NativeModules.TvRemoteModule + event emitter bridge
    discovery/      # mDNS discovery wrapper
    pairing/        # Polo v2 PIN pairing wrapper
    connection/     # Saved devices & reconnect wrapper
    remote/         # Key injection & telemetry wrapper
    touchpad/       # TouchpadGestureEngine (delta accumulator -> D-Pad events)
    keyboard/       # TV IME batch edit wrapper
  theme/            # OLED dark theme palette & spacing
  types/            # Strict TypeScript interfaces & verified RemoteKeyCode enum
  utils/            # Haptics helper & friendly Android TV app labels

android/app/src/main/java/com/androidtvremote/
  discovery/
    TvDiscoveryManager.kt   # Android NSD (_androidtvremote2._tcp.) with serialized resolve queue + MulticastLock
  storage/
    PairedDeviceStore.kt    # Android Keystore AES-256-GCM encrypted local storage
  tvremote/
    ProtobufWire.kt         # Zero-dependency wire-format encoder/decoder (polo.proto + remotemessage.proto)
    TlsIdentityManager.kt   # RSA-2048 self-signed X.509 identity (BouncyCastle, MIT) + SHA-256 PIN verifier + cert pinning
    TvPairingClient.kt      # Polo v2 TLS pairing handshake (port 6467)
    TvRemoteClient.kt       # Persistent mTLS remote control socket (port 6466) + ping keepalive + exponential-backoff reconnect
    TvRemoteModule.kt       # React Native bridge + native vibration haptics + UI settings persistence
    TvRemotePackage.kt      # Package registration in MainApplication.kt
```

Reference protocol definitions (Apache-2.0, from `tronikos/androidtvremote2`) are included under `docs/proto/`.

---

## Supported Features (Wi-Fi Android TV Remote v2)

- **Automatic Device Discovery**: Scans local Wi-Fi via Android NSD/mDNS for `_androidtvremote2._tcp.` services.
- **Manual IP Pairing Fallback**: Works even when routers block mDNS multicast / AP isolation interferes.
- **Secure PIN Pairing**: Mutual TLS (mTLS) with RSA-2048 client certificate + 6-character hex PIN challenge (`SHA-256`), plus **certificate fingerprint pinning** on reconnect.
- **Encrypted Credential Storage**: Client private key and paired TV records are encrypted with a hardware-backed `AndroidKeyStore` AES-256-GCM master key.
- **Auto-Reconnect & Keepalive**: Responds immediately to `remote_ping_request` heartbeats and reconnects with exponential backoff on transient Wi-Fi drops.
- **D-Pad Touchpad Mode** *(default screen after connection)*:
  - 1-finger swipe / continuous glide → discrete `DPAD_UP/DOWN/LEFT/RIGHT`
  - Single tap → `DPAD_CENTER` (OK / Select)
  - Double tap → double select
  - Long press → `START_LONG` / `END_LONG` (true long-press context menu)
  - 2-finger vertical swipe → scrolling (`DPAD_UP` / `DPAD_DOWN`, optional Natural Scroll)
  - 2-finger tap → configurable `Back` or `Menu`
  - Adjustable swipe sensitivity (`0.6×` – `2.2×`) & haptic feedback
  - Quick actions strip: Back, Home, Play/Pause, Settings, Volume −/Mute/+
- **Standard Remote Mode**: Circular D-Pad + OK (with long-press), Back, Home, Menu, Power/Wake, Settings, Volume rocker with live TV volume readout, Channel Up/Down/Guide, collapsible `123` number pad, full media controls (Rewind, Play/Pause, Fast Forward, Prev, Stop, Next), Info, Apps, Captions.
- **Phone Keyboard (TV IME)**: Send text from your phone's native keyboard directly over mTLS via `remote_ime_batch_edit`, with live active-input banner, Backspace, Space, Enter, and Search trigger.

---

## Honest Limitations (Important)

### Why there is no free-moving mouse cursor
**Android TV Remote Protocol v2 does NOT include mouse pointer coordinates (`dx/dy`), hover, or click messages.** It only exposes D-Pad/keycodes, IME text editing, power/volume telemetry, voice audio, and app deep links.

To stay truthful, this app **does not fake or label D-Pad navigation as a mouse cursor** — the touchpad is explicitly labeled **D-Pad Touchpad Mode (Wi-Fi)**.

If you want a **real OS mouse cursor** in the future, the viable paths are:
1. **Bluetooth HID (`BluetoothHidDevice`, Android 9+)**: Turns the phone into a real hardware Bluetooth mouse + scroll wheel (no TV app needed), though operator-locked Airtel Xstream firmware can restrict non-audio Bluetooth pairing and native Leanback apps ignore mouse pointers.
2. **ADB over TCP/IP**: Injects low-level pointer events, but requires enabling Developer Options / Network Debugging on the box.
3. **Companion TV Accessibility Service**: Requires sideloading a helper app onto the TV box.

---

## Android Permissions Explained

| Permission | Why It Is Needed |
|---|---|
| `INTERNET` | Local Wi-Fi TCP/TLS communication with your Android TV (ports `6466` & `6467`). |
| `ACCESS_NETWORK_STATE` / `ACCESS_WIFI_STATE` | Check local Wi-Fi status for discovery and reconnects. |
| `CHANGE_WIFI_MULTICAST_STATE` | Receive mDNS (`_androidtvremote2._tcp`) broadcasts while actively scanning (lock is released immediately when scanning stops). |
| `VIBRATE` | Optional haptic feedback on buttons and touchpad gestures. |

---

## Building the APK in Android Studio

> **Note about spaces in folder paths on Windows**: This project was placed at `C:\Users\Piyush Joshi\Desktop\TV remote` as requested. If Gradle, CMake, or NDK reports a path-with-spaces error on Windows during native compilation, move/copy the folder to a path without spaces (e.g. `C:\dev\AndroidTvRemote`) before building.

1. Open **Android Studio** (with JDK 17+ and Android SDK installed).
2. Choose **Open** → select the `android` folder inside this project.
3. Let Gradle sync (it downloads `org.bouncycastle:bcpkix-jdk18on:1.78.1`, React Native 0.89 Android artifacts, and autolinked native libraries).
   - Note: `compileSdk = 37`, `buildToolsVersion = "37.0.0"`, `ndkVersion = "28.2.13676358"` come from the React Native 0.89.1 template. Ensure those are installed in **SDK Manager**, or lower `compileSdk`/`targetSdk` only if your SDK doesn't have API 37 yet.
4. Build an installable APK:
   - **Debug APK (quick test)**: `Build → Build Bundle(s) / APK(s) → Build APK(s)`
     - Output: `android/app/build/outputs/apk/debug/app-debug.apk`
   - **Release APK**:
     ```powershell
     cd android
     .\gradlew assembleRelease
     ```
     - Output: `android/app/build/outputs/apk/release/app-release.apk`
     - *(For production distribution, replace the default debug signingConfig in `android/app/build.gradle` with your own release keystore.)*

---

## Installing & Testing on Airtel Xstream Android TV Box

1. Copy the generated APK to your Android phone and install it (allow "Install unknown apps" for your file manager).
2. Ensure **both your phone and Airtel Xstream box are on the exact same Wi-Fi network** (avoid guest Wi-Fi or router AP isolation).
3. Power on the Airtel Xstream box and open the **TV Remote** app.
4. On the **Devices** tab, wait a few seconds for your Airtel Xstream box to appear under **Nearby on Wi-Fi**.
   - If it doesn't appear, check the box's IP under **Settings → Network & Internet → Wi-Fi/Ethernet** and enter it under **Manual IP Pairing**.
5. Tap **Pair**. A **6-character hexadecimal code** (digits `0–9`, letters `A–F`) will appear on your TV screen.
6. Type the code in the app and tap **Pair**.
7. Once paired, the app automatically connects over mTLS and switches to the **D-Pad Touchpad** screen.
8. Verify:
   - Swipe on the touchpad → TV focus moves cleanly; tap → selects item; hold → long press.
   - Switch to **Remote** → verify D-Pad, Back, Home, Volume, Mute, Play/Pause, Channel +/-.
   - Open YouTube or Search on the TV → switch to **Keyboard**, type text, tap **Send to TV**, then **Enter**.
   - Close & reopen the app → verify it auto-reconnects to your paired Airtel Xstream box without re-pairing.

---

## Development Scripts

```powershell
npx tsc --noEmit     # TypeScript typecheck
npm test             # Run Jest unit tests
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android-test.bundle
```

---

## Third-Party Licensing

- **Protocol schemas** (`docs/proto/polo.proto`, `docs/proto/remotemessage.proto`): **Apache-2.0** (from `tronikos/androidtvremote2`).
- **BouncyCastle** (`org.bouncycastle:bcpkix-jdk18on`): **MIT License**.
- **React Native, React Navigation, Reanimated, Gesture Handler, Safe Area Context, Screens, SVG**: **MIT License**.
