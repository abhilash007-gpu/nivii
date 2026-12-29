# Nivii — Calm Daily Planner, Kanban & Timebox

Unified repository for **Nivii** across **Desktop**, **Android**, and **Web**:

- **Live Website**: https://abhilash007-gpu.github.io/nivii/
- **Downloads (Releases)**: https://github.com/abhilash007-gpu/nivii/releases/latest
- **Repository**: https://github.com/abhilash007-gpu/nivii

---

## Folder Structure

```text
nivii/
├── desktop/                     # Electron + React + Vite + electron-builder
├── android/                     # Native Android Kotlin + Jetpack Compose
├── web/                         # Public landing website & instant download portal
├── .github/workflows/           # Auto-deploys web/ on every push to main
├── package.json                 # Root wrapper scripts (forwarding to desktop/)
└── README.md
```

---

## Customizing the Website (`web/`)

All personal creator details, social links, testimonials, optional sections, pricing toggles, and release URLs live in one editable file:

- [`web/src/data/siteConfig.ts`](web/src/data/siteConfig.ts)

After editing, push to GitHub and GitHub Pages updates automatically:

```bash
git add .
git commit -m "update website details"
git push
```

---

## Commands

### Desktop (`desktop/`)
```bash
npm run dev:electron     # Live Electron + Vite dev mode
npm run typecheck        # Typecheck web + Electron
npm test                 # Run Vitest unit & UI tests
npm run build            # Build production bundle
npm --prefix desktop run dist:win   # Package Windows Setup .exe
```
Windows Desktop shortcut: `C:\Users\abhis\Desktop\Nivii.lnk`

### Website (`web/`)
```bash
npm --prefix web run dev
npm --prefix web run typecheck
npm --prefix web test
npm --prefix web run build
```

### Android (`android/`)
```powershell
cd android
$env:JAVA_HOME = "C:\Users\abhis\AppData\Local\Android\jdk-17"
$env:ANDROID_HOME = "C:\Users\abhis\AppData\Local\Android\Sdk"
.\gradlew.bat testDebugUnitTest lintDebug assembleDebug assembleRelease --no-daemon
```
