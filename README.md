# Nivii — Local-First Daily Planner, Kanban & Timebox

Nivii is organized into two standalone applications:

- **`desktop/`** — Electron + React + Vite + TypeScript desktop app (`Windows`, `macOS`, `Linux`)
- **`android/`** — Native Android Kotlin + Jetpack Compose app (`minSdk = 26`, `targetSdk = 35`)

---

## Project Layout

```text
nivii/
├── desktop/        # Electron + React desktop app (src/, electron/, assets/, scripts/)
├── android/        # Native Android Kotlin + Compose app (app/, gradle/)
├── package.json    # Root convenience scripts forwarding to desktop/
└── README.md
```

---

## Desktop (`desktop/`)

Run commands either from the repository root (`npm ...`) or directly inside `desktop/`:

```bash
# Install dependencies (if needed)
npm --prefix desktop install

# Run web dev server
npm run dev

# Launch full Electron desktop app in dev mode
npm run dev:electron

# Build production bundle & launch desktop app
npm run build
npm run start:electron

# Typecheck & run Vitest suite
npm run typecheck
npm test
```

Desktop shortcut on Windows: `C:\Users\abhis\Desktop\Nivii.lnk`

---

## Android (`android/`)

Built with Kotlin, Jetpack Compose, and Gradle (`JAVA_HOME` JDK 17 + Android SDK):

```powershell
cd android
$env:JAVA_HOME = "C:\Users\abhis\AppData\Local\Android\jdk-17"
$env:ANDROID_HOME = "C:\Users\abhis\AppData\Local\Android\Sdk"

# Run JVM unit tests, Android Lint, and build debug APK
.\gradlew.bat testDebugUnitTest lintDebug assembleDebug --no-daemon

# Install debug APK onto a USB-connected Android device
& "$env:ANDROID_HOME\platform-tools\adb.exe" install -r "app\build\outputs\apk\debug\app-debug.apk"
```

Generated APK location: `android\app\build\outputs\apk\debug\app-debug.apk`
