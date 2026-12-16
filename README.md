# Exam Countdown

A dark, minimal countdown to your IGCSE exams. Runs in the browser and as a desktop app.

- **Website:** https://eyadsharaf.github.io/exam-countdown/
- **Desktop installers (Mac + Windows):** see [Releases](../../releases/latest)

Every install starts with the same 10 exams (May/June 2027 series); add, edit or delete them in the app and your list is saved on your own device.

## Features

- Days-left badge on every paper, plus a **Next up** panel for the closest exam
- Add, edit and delete exams in the app
- Filter pills per subject, list/grid layout toggle, finished exams collapsed under **Done**
- The countdown follows your device's clock and refreshes every minute, on window focus and at midnight

## Use it

**Browser:** open the website. Each browser/device keeps its own list.

**Mac:** download the `Exam Countdown_<version>_universal.dmg` from Releases (works on Apple Silicon and Intel), open it and drag the app to Applications.
The app is not signed with an Apple Developer certificate, so macOS blocks the very first launch: open **System Settings → Privacy & Security**, scroll to the blocked-app message and click **Open Anyway** (once). Or run `xattr -d com.apple.quarantine "/Applications/Exam Countdown.app"`.

**Windows:** download the `Exam Countdown_<version>_x64-setup.exe` from Releases and run it.
It is not signed, so Windows SmartScreen shows "Windows protected your PC": click **More info → Run anyway** (once).

## Where your exams are saved

- Mac app: `~/Library/Application Support/com.eyadshady.examcountdown/exams.json` (plain JSON, safe to edit by hand)
- Windows app: `%APPDATA%\com.eyadshady.examcountdown\exams.json`
- Browser: the site's local storage

To start over with the default list, delete that file (desktop) or clear the site data (browser).

## Develop

Requires Node 20+ (and Rust + Xcode Command Line Tools for the desktop app).

```sh
npm install
npm run dev          # http://localhost:5173
npm run typecheck
npm run build
```

Preview any date while developing: `http://localhost:5173/?date=2027-05-10`

### Build the desktop app

```sh
npm run tauri build                                      # Mac app for this Mac's architecture
npm run tauri build -- --target universal-apple-darwin   # Mac app for Apple Silicon + Intel
```

Windows installers are built by GitHub Actions: push a tag (`git tag v1.0.1 && git push origin v1.0.1`) or run the **Build Windows installer** workflow manually; the `.exe` is attached to the release. Output lives in `src-tauri/target/release/bundle/`.

### Update the website

Push to `main` — GitHub Actions deploys it (`.github/workflows/pages.yml`).

## Tech

React 19 · TypeScript · Vite · Tailwind CSS v4 · Tauri v2
