# Folda — Architecture

## 1. Summary

Folda is a native WeChat Mini Program written in TypeScript with WXML and WXSS. It deliberately has no backend, no cloud media and no runtime npm packages. All persistence is through WeChat's local storage and local filesystem APIs.

The architecture separates:

1. Presentation (pages, WXML, WXSS, reusable components)
2. Navigation and user interaction
3. Localization
4. Domain models
5. Repository interfaces and local implementations
6. Platform adapters for filesystem, media capture, audio and device APIs
7. Mock AI and speech services
8. Demo data and test tooling

This keeps the UI independent of storage details and leaves room for future remote implementations behind the same contracts.

## 2. Runtime topology

```
┌──────────────────────────────────────────────────────────────┐
│                      WeChat Mini Program                     │
│                                                              │
│  Pages / custom tab bar / components                         │
│        │                                                     │
│        ├── i18n ────────────────┐                            │
│        ├── navigation helpers   │                            │
│        └── service container    │                            │
│                │                │                            │
│      ┌─────────┼──────────────┐ │                            │
│      │         │              │ │                            │
│  Repositories  Media        AI/Speech                       │
│      │         │              │                             │
│  wx storage    USER_DATA_PATH  local deterministic mock      │
│      │         │                                             │
│  folda.* keys  folda-media/                                  │
└──────────────────────────────────────────────────────────────┘

No network, no backend, no cloud storage in this release.
```

## 3. Directory layout

```
folda/
├─ miniprogram/
│  ├─ app.ts                      app lifecycle, nav metrics, bootstrap
│  ├─ app.json                    pages, custom tab bar, permissions, sitemap
│  ├─ app.wxss                    design tokens and global primitives
│  ├─ sitemap.json                all pages disallowed from indexing
│  ├─ custom-tab-bar/             localized four-tab navigation
│  ├─ components/
│  │  ├─ app-header/              custom status-bar/nav/back/brand header
│  │  ├─ mood-icon/               custom PNG line-art mood icon
│  │  ├─ mood-selector/           3 × 3 mood grid with accessibility states
│  │  ├─ audio-player/            InnerAudioContext player with seek
│  │  └─ empty-state/             shared illustration/empty treatment
│  ├─ pages/
│  │  ├─ diary/                   week/month calendar + daily timeline
│  │  ├─ editor/                  create/edit entry, media, mood, draft
│  │  ├─ detail/                  article, media, AI analysis, compare
│  │  ├─ wellbeing/               mood check-in, history, breathing, reflections
│  │  ├─ insights/                activity, mood trend, recaps, favourites
│  │  ├─ profile/                 user card, statistics, menu, data actions
│  │  ├─ settings/                language, AI language, reminders, links
│  │  ├─ search/                  offline search and filters
│  │  ├─ trash/                   recycle bin with retention and restore
│  │  ├─ storage/                 usage, quota, orphan cleanup
│  │  ├─ privacy/                 local-first privacy information
│  │  ├─ companion/               local mock supportive conversation
│  │  ├─ handwriting/             canvas drawing and attachment handoff
│  │  └─ welcome/                 demo session entry after logout
│  ├─ services/
│  │  ├─ interfaces.ts            service contracts
│  │  ├─ container.ts             singleton composition + seed lifecycle
│  │  ├─ storage.ts               namespaced JSON storage + errors
│  │  ├─ journal-repository.ts    entries, drafts, search, stats
│  │  ├─ mood-repository.ts       mood history and distribution
│  │  ├─ media-service.ts         persistent local media and cleanup
│  │  ├─ ai-service.ts            MockAIAnalysisService + companion
│  │  ├─ speech-service.ts        MockSpeechRecognitionService
│  │  ├─ auth-service.ts          MockAuthenticationService
│  │  ├─ settings-repository.ts   preferences
│  │  ├─ export-service.ts        explicit local JSON backup
│  │  ├─ localization-service.ts  adapter over i18n
│  │  └─ navigation.ts            route helpers
│  ├─ theme/index.ts               five palettes, active-theme storage, page sync
│  ├─ styles/themes.wxss           shared CSS-variable palettes
│  ├─ i18n/
│  │  ├─ index.ts                 init, persistence, t(), interpolation
│  │  ├─ language.ts              supported locale order and detection
│  │  ├─ types.ts
│  │  └─ locales/{zh-CN,en,ja}.ts complete catalogs
│  ├─ models/index.ts             domain types and mood constants
│  ├─ data/demo.ts                deterministic localized demo seed
│  ├─ utils/                      dates, text, ID helpers
│  ├─ typings/                    app option augmentations
│  └─ assets/                     custom icons, mood art, demo media
├─ scripts/                       asset generation + DevTools E2E helpers
├─ tests/                         unit tests and Wx storage mock
├─ project.config.json
├─ tsconfig.json
└─ documentation
```

## 4. Startup and lifecycle

1. `App.onLaunch` reads window metrics: status bar, menu-button capsule and usable nav bar.
2. `initI18n()` reads the persisted manual locale; otherwise detects the WeChat/system language and falls back to `zh-CN`.
3. `container.bootstrap()`:
   - seeds the localized demo space if no seed marker exists;
   - does not overwrite pre-existing entries;
   - restores the mock demo session unless the user explicitly logged out.
4. Each tab page refreshes its localized labels, data and custom tab-bar label on `onShow`.
5. Hot language changes call `setLocale`, which persists immediately and bumps `globalData.localeVersion`; pages rebuild their localized view models when next shown. Visible Settings and the custom nav update immediately.
6. Media temp paths from `chooseMedia`/recorder are copied into `USER_DATA_PATH` before being added to any entry.

## 5. Presentation layer

### 5.1 Pages

Every page is a native `Page` with:

- typed page data and precomputed localized label objects (`ui`);
- derived view models instead of WXML method calls;
- repository/service calls through the `container`;
- platform action handling with localized feedback;
- cleanup of timers and audio/recorder contexts in `onHide`/`onUnload`.

### 5.2 Components

- **`app-header`** implements custom navigation because the product uses a custom `navigationStyle`. It handles the WeChat capsule inset, status bar, back fallback, brand mode, optional border and page-level back interception.
- **`mood-selector` / `mood-icon`** render a controlled 3 × 3 mood grid from custom image assets. The component does not use emoji or a generic icon font.
- **`audio-player`** wraps `wx.createInnerAudioContext`, exposes play/pause/seek, cleans up in `detached`, and pauses on page hide.
- **`empty-state`** provides shared, illustrated empty states.
- **`custom-tab-bar`** is required by `tabBar.custom = true`. It tracks the selected route, localizes labels at show time, and can hide itself for page-level modal sheets.

### 5.3 Design tokens

Global tokens live in `app.wxss`: background, card, ink, muted, accent, warm, danger, line and radius values. Components use both these shared classes and isolated component styles.

## 6. Business and data layer

### 6.1 Service interfaces

`services/interfaces.ts` defines contracts for:

- `AuthenticationService`
- `JournalRepository`
- `MoodRepository`
- `LocalMediaStorageService`
- `AIAnalysisService`
- `LocalSettingsRepository`
- `SpeechRecognitionService`
- `ExportService`
- `LocalizationService`

The concrete local/mock implementations are composed in `services/container.ts`. UI code does not read WeChat storage directly except for development/test helpers and the companion transcript helper.

### 6.2 Journal repository

- JSON-array storage under `folda.journal.v1`.
- Entries normalized on read.
- Newest-first sorting by `diaryTime`.
- CRUD, favourite toggling, soft delete/restore/permanent delete.
- Date counts for calendar indicators.
- Offline search across user text, tags, location, mood and date keys.
- Stats and media-reference checks.
- Draft stored separately to avoid mixing unfinished user edits with saved entries.
- Content fields update `updatedAt`; AI-only patches do not, so AI metadata does not look like a user edit.

### 6.3 Mood repository

- Separate storage `folda.moods.v1`.
- Manual and AI records carry a `source` field.
- One linked record can represent an entry's current mood; standalone check-ins can coexist.
- Linked records are updated/removed through `upsertEntryMood`.
- Distribution defaults to manual-only to avoid treating inferred moods as fact.
- Entry mood harmonization preserves manual selection and allows an AI suggestion only through explicit user confirmation.

### 6.4 Media service

- Copies every picked/recorded temp file into the app media root.
- Keeps original user media; creates a width-constrained thumbnail for images where possible.
- Copies video posters returned by `chooseMedia` when present.
- Adds timeouts around optional metadata/compression APIs so a slow simulator or client API can never prevent the attachment from being saved.
- Verifies persistent paths, calculates usage, recursively lists owned files, deletes only managed paths.
- Removes orphan media only when requested and not referenced by entries or a draft.
- Refuses to delete package assets or paths outside Folda's media directory.

### 6.5 AI and speech

- `MockAIAnalysisService` is deterministic for a given text and locale. It detects themes/moods from keywords and returns localized summary, reflective questions, suggestions, a structural refinement and a suggested mood.
- All AI output is local. No media is passed to external systems.
- Companion responses are local deterministic templates. Crisis-language detection produces a safety response that does not diagnose.
- Speech-to-text is explicitly a mock and is labelled as such in the UI.

### 6.6 Theme and celebration presentation

- `models.ThemeId` and `AppSettings.theme` persist one of five palettes in the existing local settings record.
- `theme/index.ts` defines palette metadata, reads the active theme without a service-container dependency, synchronizes live pages, and updates the WeChat window background.
- `styles/themes.wxss` defines `.theme-sage` (the default Highlighter palette, kept under the legacy storage id), `.theme-clay`, `.theme-tide`, `.theme-lilac`, and `.theme-honey` CSS-variable sets. Page roots receive `theme-{{theme}}`; the custom tab bar receives its own theme class.
- Theme-specific icon, mood and tab-bar assets are generated at build time. Page/component icon URLs use the active theme suffix so imagery follows the palette.
- `startCelebration` after a new-entry save renders a full-screen CSS confetti shower (56 pieces driven by themed colors and staggered animations) with a large headline and a muted supporting sentence laid directly over the viewport. There is no card, panel, button or video; the layer dismisses on tap and automatically after 3.8 seconds. Existing-entry edits do not celebrate.

### 6.7 Settings and auth

- Preferences are stored under `folda.settings.v1`; language is owned by the i18n module and persisted under `folda.locale.v1`.
- The demo user is stored under `folda.session.v1`; logout sets `folda.loggedout.v1`.
- First launch creates the demo session automatically. A logged-out session routes to Welcome, where the user can continue into the demo space.

## 7. Navigation

- Tabs use `wx.switchTab` through the custom tab bar.
- Stack navigation uses `wx.navigateTo` / `wx.navigateBack` through `services/navigation.ts`.
- Detail back falls back to Diary if no stack history.
- Editor save sets `app.globalData.pendingDiaryDate`, allowing Diary to open the saved date even if the user changed it.
- Welcome uses `wx.reLaunch` so the logged-out state cannot be bypassed by back navigation.

## 8. Localization architecture

- All three catalogs are flat key-value maps with matching keys and placeholders.
- `translate(locale, key, params)` is pure and testable; runtime `t()` adds the current locale.
- Locale metadata fixes the display order.
- Date and size formatting is explicit rather than relying on browser locale support.
- No user-facing text is hardcoded in WXML page markup; labels are computed from catalogs in page/component TypeScript.
- Dynamic elements such as mood labels, counts, custom tab labels, page titles, validation and error dialogs all use translation keys.
- Demo content is generated in the detected language at seed time. After that it behaves like real user content and is never translated.

## 9. Build and tooling

- `project.config.json` sets `"useCompilerPlugins": ["typescript"]`; DevTools compiles `.ts` directly. There is no generated JavaScript source in the repo.
- `tsconfig.json` uses `miniprogram-api-typings` + Node types (tests/tooling).
- `scripts/generate-assets.mjs` derives all local PNG icons, mood icons, demo photography, demo video/audio and illustrations from bundled SVG/FFmpeg inputs.
- `scripts/e2e-*.mjs` drive DevTools through `miniprogram-automator` for simulator verification.
- `tests/` runs with Node's test runner through `tsx`.

## 10. Failure handling

- Storage writes throw a typed `StorageError` with `quota` or `write` code; pages surface localized quota/generic feedback.
- Media copy catches quota/permission errors and reports them.
- AI generation failures are represented in the UI and never silently alter entry content.
- Missing persistent media is marked visually in detail views.
- Permission denial opens a settings explanation and does not crash the flow.
- Draft autosave is best-effort and never blocks typing.
- Recycle-bin expiry only removes entries beyond the documented retention period.

## 11. Extension points

- Add a backend implementation behind `JournalRepository` and synchronize through an explicit, consent-gated service.
- Replace `MockAIAnalysisService` with a remote implementation only if product policy and privacy consent are redesigned.
- Replace `MockAuthenticationService` with WeChat login.
- Add real speech-to-text behind `SpeechRecognitionService` only with an upload-consent design.
- Introduce migrations keyed by a schema version before changing storage shapes.
- Add image/video capture device integration tests when a physical-device runner is available.

## 12. Key architectural decisions

| Decision | Reason |
| --- | --- |
| Native Mini Program, not WebView | required platform behavior, media APIs, permissions and local filesystem |
| TypeScript everywhere | model safety and maintainable services |
| No runtime npm dependencies | predictable Mini Program bundle and review |
| Local JSON storage + custom filesystem media | simple, transparent, offline-first MVP |
| Manual-only AI | preserves user agency and avoids surprise data transfer |
| Custom tab bar | same labels and design can update immediately across three languages |
| Custom mood icons as PNG derivatives of authored SVG | coherent reference-inspired line-art that works reliably in Mini Program image rendering |
| Deterministic demo seed | repeatable QA and a warm first-run experience |
