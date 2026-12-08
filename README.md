# Folda

**A quiet, local-first multimedia diary for WeChat Mini Program.**

Folda is a native WeChat Mini Program built with TypeScript, WXML, and WXSS. It keeps journal entries, photos, videos, voice memos, handwriting, moods, and reflections in the Mini Program's local user-data space. There is no backend, no cloud media storage, no sync, and no automatic upload.

![Folda diary](e2e-shots/181-final-diary-en.png)

## Highlights

- A compact week calendar that expands into a six-week month calendar.
- Multiple diary entries per day with title, text, mood, tags, place, photos, video, voice, and handwriting.
- Persistent local media copied out of temporary paths into `wx.env.USER_DATA_PATH`.
- Five persisted color themes selectable from Profile, with themed navigation, icons, moods and native controls.
- A celebratory video moment when a new diary entry is saved.
- A custom flat feeling-face mood family — no emoji glyphs.
- Fully translated interface in **简体中文 → English → 日本語** order.
- Manual-only mock AI insights, with the original text preserved and edits marked as outdated.
- Mood check-ins, breathing exercise, reflections, a local mock companion, and deterministic insights.
- Local search, filters, favourites, soft deletion, and a 30-day recycle bin.
- Profile, language settings, local storage management, privacy information, and explicit local export.
- Warm, editorial visual design with safe-area-aware custom navigation and tab bar.

| Wellbeing | Insights | Profile |
| --- | --- | --- |
| ![Wellbeing](e2e-shots/182-final-wellbeing-en.png) | ![Insights](e2e-shots/183-final-insights-en.png) | ![Profile](e2e-shots/180-profile-after-reset.png) |

| Theme picker | Celebration |
| --- | --- |
| ![Color themes](e2e-shots/theme-selected-clay.png) | ![Saved-entry celebration](e2e-shots/celebration-fullscreen.png) |

## Color themes

Profile → **Color theme** offers five complete palettes: **Marker**, **Clay**, **Tide**, **Lilac**, and **Honey**. A selection is stored locally, is applied immediately to the current page, tab bar, page backgrounds, cards, icons, active mood artwork and native sliders/switches, and is restored on later launches. Diary content and language are unaffected.

Saving a new entry triggers a full-screen confetti shower with a large headline and a quiet supporting message laid directly over the background. It has no card, panel, button or video; it covers the viewport, dismisses on tap, and closes automatically. The supplied reference recordings are preserved in [source-assets/](source-assets/) outside the Mini Program package.

## Privacy in one paragraph

All diary text and media are stored locally. Folda does not use `wx.uploadFile`, cloud storage, automatic synchronization, external AI services, or hidden network requests. The AI insights and companion are deterministic local mocks. Clearing WeChat data, deleting the Mini Program, or changing devices may make local content unrecoverable. Export creates a local JSON metadata backup only when you ask for it. See [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md).

## Technology

- Native WeChat Mini Program (no WebView UI)
- TypeScript 5.7, compiled by WeChat Developer Tools' TypeScript compiler plugin
- WXML / WXSS
- Local storage + local filesystem APIs
- `miniprogram-api-typings` for type checking
- `sharp` and `ffmpeg` for reproducible local asset generation
- `miniprogram-automator` for simulator end-to-end verification

No runtime npm packages are bundled; `node_modules` is build/test tooling only.

## Quick start

1. Install Node.js 20+ and WeChat Developer Tools.
2. Run `npm install`.
3. Open **WeChat Developer Tools → Import Project**.
4. Select this repository root (`D:\Projects_Wechat\folda`).
5. Use your own Mini Program AppID, or use a Developer Tools test account.
6. Set/confirm the base library version. This build was compiled with `3.10.3`.
7. Click **Compile**.

The checked-in `project.config.json` currently contains a local test-account AppID used during verification (`wxedd146e55d0489b3`). Replace `appid` with your production AppID before publishing. The project uses `useCompilerPlugins: ["typescript"]`, so do not import only the `miniprogram/` folder.

All assets are bundled and generated into `miniprogram/assets/`. They are already checked in. Rebuilding assets is optional:

```bash
npm run assets
```

This requires `ffmpeg` on `PATH` for the demo video and rain audio.

## Commands

```bash
npm run typecheck   # tsc --noEmit
npm test            # 31 unit tests (i18n, dates, mock AI, repositories, themes)
npm run assets      # regenerate local custom assets
```

End-to-end helper scripts under `scripts/e2e-*.mjs` use `miniprogram-automator` against an already running DevTools automation port (`ws://127.0.0.1:9420`). They are development tools, not part of the Mini Program.

## Project structure

```
folda/
├─ miniprogram/
│  ├─ app.ts / app.json / app.wxss
│  ├─ pages/                14 native pages
│  ├─ components/           app header, mood selector, audio player, empty state
│  ├─ custom-tab-bar/       four-tab localized navigation
│  ├─ services/             auth, repositories, media, AI, export, settings
│  ├─ i18n/                 zh-CN, en, ja dictionaries and locale API
│  ├─ theme/                five palette definitions and page/window helpers
│  ├─ styles/               shared theme CSS variables
│  ├─ models/               journal, mood, media, AI, settings types
│  ├─ data/demo.ts          deterministic 18-entry demo space
│  ├─ utils/                dates, text, IDs
│  └─ assets/               custom icons, mood line-art, demo media
├─ scripts/                 asset generation and DevTools automation helpers
├─ tests/                   Node test-runner unit tests
├─ PRODUCT_REQUIREMENTS.md
├─ ARCHITECTURE.md
├─ DATA_MODEL.md
├─ LOCAL_STORAGE_DESIGN.md
├─ LOCALIZATION_DESIGN.md
├─ API_SPECIFICATION.md
├─ UI_UX_GUIDELINES.md
├─ DEVELOPMENT_ROADMAP.md
├─ TESTING.md
├─ PRIVACY_AND_SECURITY.md
└─ e2e-shots/               screenshots captured during verification
```

## Languages

The interface supports exactly three languages, displayed in this order everywhere:

1. 简体中文 (`zh-CN`)
2. English (`en`)
3. 日本語 (`ja`)

On first launch, Folda reads the WeChat/system language, maps it to one of these three, and falls back to Simplified Chinese for unsupported languages. A manual selection is stored and takes precedence on later launches. Switching language never modifies diary content.

## Local data

- Metadata: `wx.setStorageSync` keys prefixed `folda.`
- Media root: `${wx.env.USER_DATA_PATH}/folda-media/`
- Export: `${wx.env.USER_DATA_PATH}/exports/`
- Demo media: bundled read-only `/assets/demo/` resources
- Recycle bin retention: 30 days, with automatic purge when opening the recycle bin

See [LOCAL_STORAGE_DESIGN.md](LOCAL_STORAGE_DESIGN.md).

## Verification status

- TypeScript and component compile: **passed**
- Unit tests: **31 / 31 passed**
- DevTools preview packaging: **passed — 1,481,731 bytes (1.4 MB), under the 2 MB limit**
- WeChat Developer Tools launch: **passed** (test account)
- Main end-to-end simulator workflows: **passed**, with no runtime exceptions
- Three-language UI and restart persistence: **passed**
- Five-theme switching, native controls and restart persistence: **passed**
- Full-screen confetti-only new-entry celebration: **passed**
- Local photo/video/audio/handwriting persistence and cleanup: **passed** via programmatic media injection
- Camera capture, native media picker, microphone recording, and video playback on hardware are **not yet verified on a physical device**; see [TESTING.md](TESTING.md) for exact limitations. The celebration clip is studio-local and does not use the network.

## Documentation

- [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DATA_MODEL.md](DATA_MODEL.md)
- [LOCAL_STORAGE_DESIGN.md](LOCAL_STORAGE_DESIGN.md)
- [LOCALIZATION_DESIGN.md](LOCALIZATION_DESIGN.md)
- [API_SPECIFICATION.md](API_SPECIFICATION.md)
- [UI_UX_GUIDELINES.md](UI_UX_GUIDELINES.md)
- [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md)
- [TESTING.md](TESTING.md)
- [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md)
