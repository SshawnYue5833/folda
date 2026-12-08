# Folda — Product Requirements

## 1. Product summary

**Folda** is a warm, private, multimedia diary for WeChat Mini Program. It helps a person keep everyday moments through text, photographs, video, voice, handwriting, mood, and optional reflection. The product is designed to feel like a personal memory space rather than a productivity or health dashboard.

- **Platform:** native WeChat Mini Program
- **Primary stack:** TypeScript, WXML, WXSS, WeChat APIs
- **Storage model:** local-first; no backend in this release
- **Interface languages:** Simplified Chinese, English, Japanese
- **Product tone:** personal, calm, warm, elegant, modern, expressive, simple

## 2. Problem and opportunity

Mainstream journals are often cloud-first, account-heavy, and visually corporate. A person who wants to keep a private everyday record on WeChat should not have to upload intimate photos, voice notes, or writing to make the journal usable. Folda treats the Mini Program's local sandbox as the primary home for a diary and makes that boundary explicit.

The product does **not** diagnose, score, or clinically assess the user. Wellbeing features are supportive and optional.

## 3. Goals

1. Make recording a day feel quick and pleasant.
2. Make revisiting past days feel calm and meaningful.
3. Keep all journal media on-device and make that promise legible.
4. Offer a complete, polished three-language interface.
5. Prove a local-first architecture that can later add explicitly opted-in services without redesign.

## 4. Non-goals for this release

- Real user accounts or a remote backend.
- Cloud media storage or automatic backup.
- Automatic cross-device sync.
- External AI calls or media analysis.
- Payments, subscriptions, or real push notifications.
- Medical, diagnostic, or therapeutic claims.
- Social sharing feed, public profiles, or engagement metrics.

## 5. Target user and core jobs

**Primary user:** a WeChat user who keeps small personal records, photographs everyday details, and wants a quiet place to reflect without publishing or creating a social profile.

**Core jobs to be done:**

- “I want to capture a thought, mood, and photo from today before it disappears.”
- “I want to find what I wrote on a particular day or about a particular tag.”
- “I want to look back over a week or month and notice patterns without being judged.”
- “I want to record a voice memo or a hand-written page alongside my words.”
- “I want to know that my private media is not being uploaded.”

## 6. Information architecture

Four primary tabs, in this order:

1. **Diary**
2. **Wellbeing**
3. **Insights**
4. **Profile**

A prominent floating **New Entry** action is available on Diary. Stack screens include entry editor/detail, search, recycle bin, settings, storage, privacy, companion, handwriting, and welcome.

## 7. Functional requirements by area

### 7.1 Diary home

- Compact weekly calendar by default; month view available by expansion.
- Month/year header, previous/next controls, return-to-today, weekday strip, entry dots.
- Horizontal swipe to move between weeks.
- Selecting a date refreshes the timeline immediately.
- Expanded six-row month grid preserves and highlights the selected date.
- Month/week navigation remains synchronized with the selected date, highlight, entry indicators, list, and count.
- Daily timeline sorted newest first.
- Each card can show time, title, excerpt, media thumbnails, mood, favourite state, and media-type indicators.
- Friendly empty state with create action.
- Custom bottom tab bar with clear active state and safe-area support.

### 7.2 Entry creation and editing

- Multiple entries per day.
- Fields: title, original content, diary date/time, media, mood, tags, location, favourite state.
- Save, edit, delete, detail view.
- Autosaved draft for new entries, with restore/discard prompt.
- Explicit local-media warning and local-only badge.
- Mock speech-to-text with clear “demo” labelling.
- No automatic AI analysis on save.
- Validation requires text or media.
- Editing existing entries marks a completed AI analysis as outdated rather than silently changing it.

### 7.3 Multimedia

- Photos from album and camera.
- Videos from album and camera, with a 15-second target validation and size limit.
- Voice memos with visible timer, pause/resume, cancel, finish, and local persistence.
- Audio playback with progress and seek.
- Handwriting canvas with undo, clear, save, and automatic attachment.
- All selected/recorded media is copied into the Mini Program user data directory; temporary paths are never stored as permanent references.
- Thumbnails are generated for photos where possible and video posters are preserved.
- Media availability is checked on detail load; missing files are shown as unavailable, not silently hidden.
- All media operations are offline.

### 7.4 Mood

- Nine moods: happy, excited, calm, grateful, neutral, tired, anxious, sad, frustrated.
- Manual selection on the editor and a wellbeing check-in.
- Intensity 1–5 and optional note.
- Multiple mood records per day.
- Mood history with edit and delete.
- Manual and AI-sourced records are stored separately.
- AI never overwrites a manually selected mood. An inferred mood can be ignored or confirmed only when the entry has no manual mood.

### 7.5 Wellbeing

- Gentle check-in flow.
- Seven-day manual mood distribution.
- Recent mood history with source indicators.
- Morning/evening reflection prompt.
- Gratitude prompt.
- Breathing exercise with inhale/hold/exhale phases and a stop control.
- Link to the mock companion.
- Clear non-medical disclaimer.

### 7.6 Insights

- Week and month period toggle.
- Entry, writing-day, favourite, and photo counts.
- Activity bars.
- Mood weather bars using local mood records.
- Deterministic weekly/monthly recap.
- “On this day” from previous years.
- Recurring themes from tags and AI topics.
- Favourite moments.
- Year summary.
- No speculative psychological conclusions.
- Empty states for insufficient data.

### 7.7 New-entry celebration

- When a **new** diary entry is saved successfully, show a short, full-screen confetti animation.
- Do not use a card, panel, title, copy, button or video window.
- The animation covers the whole viewport using themed festive colors.
- Editing an existing entry does not show the celebration.
- The animation dismisses on tap and automatically; saving and navigation must never be blocked.

### 7.8 AI insights and companion

- Insights run only on explicit user action.
- Mock, deterministic local outputs: summary, revision, suggested mood, key events, topics, questions, gentle suggestions.
- States: not analysed, processing, completed, failed.
- Original content is never modified by generation.
- Refined text is shown separately and applied only after an explicit confirmation modal.
- A copy of the pre-application content is retained for restore.
- Companion is clearly labelled as local mock conversation, not therapy or diagnosis.
- Crisis language gets a supportive, safety-oriented response directing the user to real emergency/trusted support.

### 7.8 Search and filters

- Offline search across title, content, tags, location, mood, and date strings.
- Filters for date range, mood, favourites, and media type.
- Result count, empty state, clear-all.
- Favourites shortcut from Profile.
- Diary content is never translated during search.

### 7.9 Recycle bin

- Soft deletion moves entries to bin.
- Default retention: 30 days.
- Restore verifies media availability and reports missing attachments.
- Permanent deletion removes associated unreferenced media and linked mood records.
- Expired entries are purged when the bin is opened.
- Destructive actions require confirmation except for documented retention expiry.

### 7.10 Profile, settings, and data management

- Demo account identity and since-date.
- Entry/day/favourite statistics.
- Links to search, favourites, recycle bin, settings, storage, privacy, export, companion.
- Future sync and subscription placeholders clearly marked unavailable.
- Logout and local data reset.
- Five local color themes (Marker, Clay, Tide, Lilac, Honey) selectable from Profile; theme selection is persisted and changes page surfaces, accent icons, active mood artwork, tab bar and native slider/switch colors immediately.
- Language selector order is exactly: 简体中文, English, 日本語.
- AI response language preference (auto / three languages).
- Local reminder preferences (demo only; no scheduled push).
- Explicit JSON export (metadata only; no media binaries) with local file creation and optional share.
- Storage usage by metadata/media.
- Orphan media cleanup.
- Privacy and local-data explanations.

## 8. Localization requirements

- Exactly `zh-CN`, `en`, `ja` as supported locales.
- Display order is always Simplified Chinese → English → Japanese.
- Detect WeChat/system language on first launch.
- Unsupported language falls back to Simplified Chinese.
- Manual language selection is persisted and takes priority on later launches.
- Language updates immediately without restart.
- Navigation, page titles, dialogs, errors, validation, empty states, tooltips, mood labels, dates, numbers, storage sizes, and accessibility labels are all localized.
- Interface language never changes diary content.
- AI output language preference: explicit selection → detected entry language → interface language.
- Long Japanese labels must not clip.

## 9. Privacy and trust requirements

- No `wx.uploadFile` for diary media.
- No cloud storage.
- No synchronization or silent transfer.
- No external AI.
- No hidden network requests.
- Permissions requested only in direct response to a media action.
- Media and diary content remain usable offline.
- Clear limits: clearing WeChat data or deleting the Mini Program may remove content; changing devices does not transfer it.
- Recycle bin and media cleanup behaviour are documented in-product.
- Future backup/sync would need a separate, explicitly enabled design.

## 10. Non-functional requirements

- Responsive to small screens from 320 px-class widths and safe areas.
- Touch targets at least approximately 44 CSS px for primary actions.
- Content scrolls without hiding behind the custom tab bar.
- TypeScript type-check clean.
- No runtime exceptions during the main simulator flows.
- Deterministic local demo data.
- No remote visual assets; local assets only.
- Lightweight transitions; no heavy animation loops except intentional breathing/audio/recording states.
- Data operations fail with readable localized feedback rather than crashing.

## 11. Acceptance criteria (current release)

- [x] Native WeChat Mini Program with TypeScript/WXML/WXSS.
- [x] Four-tab navigation and new-entry action.
- [x] Compact expandable calendar and daily timeline.
- [x] Create/edit/detail/delete multiple entries per day.
- [x] Photos, videos, voice, handwriting local persistence architecture.
- [x] No media upload or cloud storage code.
- [x] Nine custom flat feeling-face mood illustrations and a highlighter-yellow selected state.
- [x] Chinese/English/Japanese complete catalogs with required order.
- [x] Language detection, fallback, manual selection, restart persistence.
- [x] Manual AI insights; original text preserved; stale-state handling.
- [x] Five persisted color themes in Profile, applied across icons, tab bar and native controls.
- [x] Local new-entry celebration video with fallback and skip.
- [x] Wellbeing, insights, search, recycle bin, profile, settings, storage, privacy.
- [x] DevTools compile and launch with main E2E simulator flows.
- [x] Unit test suite and type-check pass.
- [ ] Physical-device camera, microphone, recording, and video playback verification.
- [ ] Production AppID, privacy declaration review, and release build.

## 12. Success measures for a future release

- A new user can create a first multimedia entry within 60 seconds.
- A returning user can find an entry by date, text, or tag in under 15 seconds.
- 100% of the visible interface is localized with no missing keys.
- 0 media-transfer network calls in a release privacy audit.
- Main diary flows remain fully usable with network disabled.
- No data-loss regression across app restarts, editor cancellations, or recycle-bin operations.
