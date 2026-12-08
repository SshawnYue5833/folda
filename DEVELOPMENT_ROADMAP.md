# Folda — Development Roadmap

Status reflects the implementation and verification completed in this workspace on 2026-11-30.

## Phase 0 — Environment inspection

**Status: complete**

- Confirmed the working directory was empty; no pre-existing work to overwrite.
- Found Node.js 24, npm 11, TypeScript tooling, and ffmpeg.
- Located WeChat Developer Tools at `D:\Programs\wechatDevTool`.
- Confirmed the DevTools automation/service path can be enabled.
- Identified that an AppID or Developer Tools test account is required to open the project in this tool version.
- Established the no-backend, local-first constraints.

## Phase 1 — Foundation

**Status: complete**

- Native TypeScript Mini Program scaffold.
- Project configuration, base library `3.10.3`, TypeScript compiler plugin.
- Folda branding and design tokens.
- Central localization system with three complete catalogs and required order.
- System-language detection, unsupported fallback, manual persistence.
- Domain models and service interfaces.
- Local storage and local repository implementations.
- Mock auth, AI, speech, settings, export.
- Deterministic localized demo data (18 entries + previous-year entry, media, moods, AI examples, deleted item).
- Custom navigation header and custom tab bar.
- Reproducible local asset generation: icons, mood icons, illustrations, photos, video poster/video, rain audio, handwriting.
- Unit tests for translation parity, dates, mock AI, journal and mood repositories.

## Phase 2 — Diary core

**Status: complete**

- Compact week calendar with swipe, arrows, today shortcut, month expansion.
- Six-row month grid, synchronized selected date, today, entry dots and timeline.
- Daily timeline with entry cards, media previews, mood and favourites.
- Create/edit/detail flows for multiple entries per day.
- Draft autosave with restore.
- Nine custom flat feeling-face mood illustrations, 3 × 3 selector, highlighter selected treatment.
- Autosave and local persistence verified.

## Phase 3 — Multimedia

**Status: complete in simulator; hardware capture pending**

- Photo selection/camera API wiring.
- Video selection/camera with duration/size validation and poster.
- Voice recorder overlay with timer, pause/resume, finish/cancel.
- Local audio playback component with seek/progress.
- Mock speech-to-text.
- Handwriting canvas with undo/clear/save/handoff.
- Persistent media copying to `USER_DATA_PATH`.
- Thumbnail generation and metadata timeouts.
- Media verification and missing-file states.
- Media cleanup on permanent entry deletion.
- Photo, video, audio and handwriting local persistence tested using generated temp files and page integrations.
- Actual native picker/camera/microphone on a physical device remains required.

## Phase 4 — AI and mood

**Status: complete**

- Manual-only AI insights.
- Deterministic local summary, topics, key events, questions, suggestions, revision, suggested mood.
- Processing/completed/failed states.
- Original content preserved; compare view; explicit revision apply and original copy.
- Outdated analysis after editing.
- Mood history, multiple records per day, manual/AI separation.
- AI suggestion never overrides manual mood.
- Unit tests for deterministic AI and safety-oriented companion behavior.

## Phase 5 — Wellbeing and insights

**Status: complete**

- Mood check-in and editing.
- Manual distribution and recent history.
- Morning/evening and gratitude prompts.
- Breathing exercise.
- Companion entry.
- Week/month insights, activity, mood trend, recap, previous-year memories, topics, favourites, year summary.
- Disclaimers.

## Phase 6 — Search and settings

**Status: complete**

- Offline search and filters.
- Recycle bin with restore/permanent delete and 30-day expiry.
- Local storage usage and cleanup.
- Profile statistics, language settings, AI language, demo reminder preferences.
- Explicit local metadata export.
- Privacy information.
- Logout → welcome → demo sign-in.
- Reset demo data.
- All required actions localised in three languages.

## Follow-up — Themes and celebration

**Status: complete and DevTools-verified**

- Added five persisted palettes selectable from Profile: Marker, Clay, Tide, Lilac and Honey.
- Generated theme-specific icon, mood and tab-bar assets; applied theme classes and CSS variables across pages, surfaces, controls and the custom tab bar.
- Added native control colour theming for sliders and switches.
- Added an optimized local new-entry celebration clip derived from the supplied recording, with poster/confetti fallback, skip and auto-dismiss.
- Added unit coverage for theme order, defaulting and settings persistence.

## Phase 7 — Final polish and testing

**Status: substantively complete; hardware QA remains**

Completed:

- TypeScript clean pass.
- 28/28 unit tests.
- DevTools import with test account.
- DevTools compile, simulator launch.
- Page-by-page render check across 14 routes.
- Console/no-exception checks.
- E2E flows for creation, AI, editing, language switching, search, trash, wellbeing, insights, handwriting, settings, export, logout, reset, draft, purge, media persistence and media cleanup.
- Fixes for discovered UI/behaviour defects.
- Documentation.

Remaining before a production release:

1. Physical-device QA for camera, album selection, video recording, microphone, audio/video playback, permission denial and storage pressure.
2. Replace the DevTools test AppID with the production Mini Program AppID.
3. Configure WeChat platform privacy declarations and user-agreement text for camera, microphone and album.
4. Test on very small screens, large system font settings, and multiple WeChat versions.
5. Accessibility/screen-reader pass.
6. Performance test with a much larger journal/library.
7. Remove or isolate development automation assets and test screenshots if desired.
8. Add release crash monitoring (without diary content) and a support/privacy contact.
9. Only then consider real AI, backup or sync — each with explicit consent and separate review.

## Post-MVP backlog

### P0 — Release readiness

- Real-device media QA.
- Privacy/permission configuration in the Mini Program admin console.
- Production AppID.
- Release build + audit.
- Data migration strategy as schema evolves.

### P1 — UX depth

- Entry media reordering.
- Drafts list instead of a single draft.
- Better month/year recap exports.
- Native-safe custom notification scheduling if a product rationale exists.
- Offline media export in a ZIP if supported.
- Accessibility improvements and dynamic type.

### P2 — Optional future services

- WeChat login with explicit migration choice.
- Opt-in encrypted metadata backup.
- Opt-in media backup with explicit scope.
- Real AI under a dedicated consent and provider policy.
- Cross-device sync with conflict copies.

### Explicitly deferred

- Automatic sync.
- Cloud media by default.
- Social features.
- Clinical/wellbeing scoring.
- Subscription/payment integration.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| WeChat local data loss | high | clear in-product warnings; recycle bin; future opt-in backup |
| Device permission differences | high | runtime permission handling; real-device QA before release |
| Storage quota errors | medium | typed errors, cleanup screen, local-only guidance |
| Long Japanese labels | medium | responsive layouts, simulator checks, wrapping |
| AI misread as therapy | high | explicit local mock labels, no diagnosis, crisis-safe copy |
| Accidental media deletion | high | reference checks, soft delete, confirmation, no deletion of package assets |
| DevTools only tested | high | release gate requires physical-device matrix |
| Local-only model creates data silo | medium | explicit export and future opt-in backup design |

## Milestone exit criteria

**MVP demo (current):**

- All screens implemented and rending in DevTools.
- Core local flows verified.
- No known runtime exceptions in tested paths.
- Required documentation complete.

**Pilot:**

- Physical-device media tests passed.
- AppID and privacy declarations approved.
- Data-loss and permission-denial scripts verified.
- Accessibility baseline reviewed.

**Release:**

- Full device matrix.
- Privacy review.
- Storage/migration plan.
- Crash reporting without sensitive payloads.
- Support and export paths documented for users.
