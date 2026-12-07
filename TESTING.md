# Folda — Testing Report

**Test date:** 2026-12-04  
**Platform:** Windows 11 Pro, WeChat Developer Tools 2.02.2609250 Stable  
**Simulator:** iPhone 12/13 profile, 390 × 844-class viewport  
**Base library configured:** 3.10.3  
**Project AppID during testing:** Developer Tools test-account `wxedd146e55d0489b3`  
**Automation:** `miniprogram-automator` over the DevTools automation port (`ws://127.0.0.1:9420`)

This document separates what was actually executed from what still requires a physical device. No physical-device test is claimed.

---

## 1. Result summary

| Area | Result |
| --- | --- |
| TypeScript type check (`tsc --noEmit`) | **PASS** |
| Unit tests | **31 / 31 PASS** |
| DevTools project import/compile | **PASS** |
| DevTools preview packaging | **PASS — 1,481,731 bytes (1.4 MB) vs 2 MB limit** |
| Simulator launch and page rendering | **PASS** |
| Runtime exceptions across main flows | **0 observed** in final runs |
| Console errors/warnings in final tested flows | **0 observed** |
| Language switching (zh/en/ja) | **PASS** |
| Language persistence across relaunch/restart | **PASS** (with settled storage before close; see §10) |
| Local media persistence and cleanup | **PASS via programmatic media injection** |
| Camera/album/microphone capture on hardware | **NOT TESTED** |
| Video playback through to completion on hardware | **NOT TESTED** |
| WeChat share sheet / real contact share | **NOT FULLY TESTED** (local export creation verified; share call mocked) |
| Storage quota exhaustion | **NOT TESTED** |
| Production AppID/release build | **NOT TESTED** |

---

## 2. Commands and unit results

```bash
npm run typecheck
npm test
```

`tsc --noEmit` completed with no errors.

Node test-runner output:

```text
tests 31
suites 0
pass 31
fail 0
cancelled 0
skipped 0
todo 0
```

### Unit coverage

**i18n.test.ts**

- Required locale order and native names.
- Regional language mapping and unsupported fallback.
- Exact key parity across zh-CN/en/ja.
- Placeholder parity across all keys.
- Every statically referenced `t()` key exists.
- No emoji in mood labels.
- Interpolation and missing-key fallback.

**dates.test.ts**

- Local date-key round trip.
- Monday-first weeks and 7-day strip.
- 42-cell six-row month grid.
- Month navigation day clamping.
- Localized month/full-date/weekday output.
- 12-hour English vs 24-hour Chinese/Japanese.
- Local wall-clock combination.
- Duration and file-size formatting.

**mock-ai.test.ts**

- Deterministic analysis for the same input.
- Requested response language.
- Keyword mood inference without mutating a manual mood.
- Deterministic companion response.
- Crisis-safe companion wording without diagnosis.

**journal-repository.test.ts**

- Create/update/sort/count.
- Offline text/date/filter search.
- Soft delete/restore/permanent delete.
- Draft persistence/clearing.
- Media-reference protection across active/deleted/draft entries.

**mood-repository.test.ts**

- Multiple check-ins per day.
- Edit and delete.
- Manual/AI distribution separation.
- Entry mood upsert without duplicates and with source preservation.

---

## 2A. Preview package size

After the initial preview error (`source size 4558KB exceed max limit 2MB`), the unused 2.4 MB source recording was moved out of the Mini Program to `source-assets/`, and the remaining PNG/JPEG assets were regenerated with palette compression and smaller dimensions. The app uses the optimized derivative `celebration.mp4` (61 KB).

WeChat Developer Tools preview then completed successfully:

```text
TOTAL  1.4 MB  1,481,731 bytes
✔ preview
```

This is below the 2 MB main-package limit. The final simulator smoke check still rendered correctly with 0 console events and 0 exceptions.

## 3. WeChat Developer Tools compilation and launch

Actual steps:

1. Located Developer Tools at `D:\Programs\wechatDevTool`.
2. Enabled the IDE service port.
3. Opened the project via the CLI with a valid test-account AppID.
4. Enabled the automator port.
5. Connected with `miniprogram-automator`.
6. Confirmed the current page was `pages/diary/index` and the app rendered.
7. Visited every page in the route table and checked page data, screenshots and console events.

CLI results:

- `cli open --project D:\Projects_Wechat\folda` → `✔ open`
- `cli auto --project D:\Projects_Wechat\folda --auto-port 9420` → `✔ auto`
- Automator connection and `currentPage()` succeeded.

Pages rendered and inspected:

1. Diary
2. Wellbeing
3. Insights
4. Profile
5. Settings
6. Search
7. Recycle bin
8. Local storage
9. Privacy & data
10. Companion
11. Entry editor
12. Entry detail
13. Handwriting
14. Welcome

The page tour produced **0 exceptions**. Initial tests exposed only component property warnings from empty initial UI state; those bindings were corrected and the final run had no warnings in tested paths.

Screenshots are in `e2e-shots/` (see §9).

---

## 4. End-to-end workflows actually executed

### Workflow 1 — First launch and language

| Step | Observation | Status |
| --- | --- | --- |
| Launch project | Diary opened in system-derived English | PASS |
| Render tabs and new-entry action | Four localized tabs and FAB visible | PASS |
| System language mapping | Device language `en` → `en` | PASS |
| Unsupported fallback | Covered by unit test; `fr-FR` → `zh-CN` | PASS (unit) |
| Manual selection order | 简体中文, English, 日本語 | PASS |
| Switch to Chinese | UI, month, tabs, timeline labels updated immediately | PASS |
| Switch to Japanese | UI, tabs, labels updated; no clipping observed in tested screens | PASS |
| Restore English | UI restored | PASS |
| Diary content unchanged | English demo content remained English in zh/ja UI | PASS |
| Persistence through `reLaunch` | Locale remained zh-CN | PASS |
| Persistence through project close/reopen | Locale remained zh-CN in repeat test | PASS |
| Full three-language screen matrix | All major routes checked in zh-CN/en/ja; 0 raw translation keys, 0 console events, 0 exceptions | PASS |

The language matrix covered Settings, Diary, Wellbeing, Insights, Profile, Search, Recycle bin, Storage, Privacy, Companion, Detail, Editor and Handwriting in each of the three languages. The final state was restored to English. Representative screenshots: `200-language-matrix-zh-CN.png`, `200-language-matrix-en.png`, `200-language-matrix-ja.png`.

### Workflow 2 — Create a diary entry

1. Tapped Diary FAB.
2. Entered title and body.
3. Selected the Happy mood card.
4. Verified draft was stored under `folda.draft.v1`.
5. Tapped header Save.
6. Returned to Diary; entry count changed from 2 to 3 on 2026-11-30.
7. Confirmed draft key was cleared.
8. Opened the new card.

**Result: PASS.** Screenshots: `20-diary-before-create.png`, `21-editor-filled.png`, `22-diary-after-create.png`, `23-detail-created.png`.

### Workflow 3 — AI insights

1. Opened a created entry with no AI analysis.
2. Tapped **Generate AI insights**.
3. Observed processing then completion.
4. Verified generated summary (205 characters), topics, key events, questions, suggested mood and revision.
5. Compared stored original content with pre-generation content.
6. Opened the compare sheet.
7. Edited the entry title.
8. Verified AI was marked **outdated** on return.
9. Confirmed the manually selected Happy mood was not replaced by the AI suggestion Calm.

**Result: PASS.** Screenshot: `24-detail-ai.png`, `25-detail-compare.png`, `26-detail-edited-outdated.png`.

### Workflow 4 — Multimedia persistence

Native system pickers and microphone capture cannot be driven by the simulator automation SDK. The persistence path was exercised by generating real local temp files in the Mini Program sandbox and invoking the same editor/page media persistence methods used after a picker/recorder result.

| Media | Injection | Copied to `folda-media` | Displayed after save/reopen | Status |
| --- | --- | --- | --- | --- |
| Photo (JPEG) | Real bundled image copied to user data | yes | yes | PASS |
| Video (MP4) | Real bundled video + poster copied to user data | yes | yes, poster/play UI shown | PASS (display); playback not fully run |
| Audio (MP3) | Real bundled rain audio copied | yes | yes, audio player; play progressed to 0:01/0:08 | PASS |
| Handwriting (PNG) | Saved hand-drawn canvas | yes | yes | PASS |
| Audio timer/player | Tapped play; pause icon and progress shown | n/a | n/a | PASS |
| Persistence after DevTools restart | Existing local paths remained accessible | yes | n/a | PASS |
| Permanent delete cleanup | Media files reported missing after confirmed deletion | n/a | n/a | PASS |

Screenshots: `30-editor-media.png`, `32-detail-media-top.png`, `33-detail-media-scrolled.png`, `36-detail-media-retry.png`, `37-detail-media-retry-scrolled.png`, `40-detail-audio-entry.png`, `42-detail-audio-playing.png`.

**Not tested:** camera capture, album picker, video recorder, microphone recording, hardware playback, permission prompts.

### Workflow 5 — No upload

Static source audit:

```bash
grep -rnE 'wx\.(uploadFile|request|downloadFile|cloud)|cloud\.|uploadFile' miniprogram
```

No upload/network/cloud API call exists in app source. Matches were limited to privacy copy and documentation comments. No remote asset URLs exist in WXML/WXSS/TS/JSON. Export is user-triggered and writes JSON locally.

**Result: PASS at source scan level.** Runtime packet capture on hardware remains a release QA task.

### Workflow 6 — Edit an entry

- Opened detail → edit.
- Existing content loaded.
- Changed title; saved.
- Detail reflected new title.
- AI analysis became outdated.

**Result: PASS.**

### Workflow 7 — Mood and wellbeing

- Saved a manual mood check-in with note.
- Week count updated 12 → 13 records.
- Mood history updated.
- Opened history item, changed selected mood, saved; history reflected change.
- Started breathing exercise; observed active inhale state and countdown; stopped.
- Mood edit sheet visually verified after hiding the custom tab bar.

**Result: PASS** for check-in, edit, breathing state and history. A later themed-control test also exercised `onIntensityChange` and verified the native slider thumb colour. Direct drag via automator still remains an automation limitation.

Screenshots: `81-wellbeing-saved.png`, `82-wellbeing-edit.png`, `84-wellbeing-breathing.png`, `131-wellbeing-modal-tabbar.png`.

### Workflow 8 — Companion

- Sent a message.
- Observed typing state and a deterministic supportive reply.
- Persisted conversation.

**Result: PASS.** Screenshots: `85-companion-typing.png`, `86-companion-reply.png`.

Unit tests additionally cover crisis-safe copy.

### Workflow 9 — Insights

- Week period stats/charts/recap rendered.
- Switched to Month; entries/days/photos counts and 30 activity bars updated.
- Previous-year "On this day", themes, favourites and year card rendered.

**Result: PASS.** Screenshots: `90-insights-week.png`, `91-insights-week-lower.png`, `92-insights-month.png`, `93-insights-month-lower.png`.

### Workflow 10 — Search and filters

- Query `rain` returned 2 matching entries.
- Applied Tired mood filter; result narrowed to 1, filter badge shown.
- No-results query showed empty state.
- Favourites shortcut returned 8 favourite entries at the time.

**Result: PASS.** Screenshots: `60-search-rain.png`, `61-search-filtered.png`, `62-search-empty.png`, `63-search-favorites.png`.

### Workflow 11 — Recycle bin

- Soft deleted an entry with local media.
- Verified it left the diary and appeared in the bin with 30-day retention.
- Media files remained while in bin.
- Restored from bin; media references still valid.
- Soft-deleted again and permanently removed it.
- Confirmed both media files no longer exist.
- Aged a deleted demo entry to 31 days; opening the bin purged it.

**Result: PASS.** Screenshots: `70-trash-with-entry.png`, `71-trash-after-restore.png`, `72-trash-permanent-delete.png`, `160-trash-after-purge.png`.

### Workflow 12 — Draft

- Entered title/content/mood/tags/location.
- Verified autosave.
- Left editor without saving.
- Reopened new editor and restored the draft.
- Verified tags, location, mood and content.
- Saved; verified draft cleared and fields stored.

**Result: PASS.** Screenshot: `140-draft-restored.png`.

### Workflow 13 — Handwriting

- Opened handwriting from editor.
- Drew two strokes (one visible in screenshot; touch automation approximated).
- Undo/Clear state and canvas save.
- Editor received and persisted the handwriting attachment.
- Saved entry with the attachment.

**Result: PASS** for drawing state, canvas export, attachment handoff and persistence. Repeated stroke rendering under automation was imperfect; physical touch testing is still recommended.

Screenshots: `120-handwriting-empty.png`, `121-handwriting-drawn.png`, `122-editor-handwriting-added.png`, `132-handwriting-clean.png`.

### Workflow 14 — Settings, export, logout and reset

- AI response language changed via mocked native action sheet; preference persisted.
- Notification preferences toggled; persisted.
- Local export created `folda-export-20261130-2121.json` in `USER_DATA_PATH/exports`.
- Share sheet call was mocked; local export creation verified.
- Logout routed to Welcome; continuing demo sign-in restored diary with entries intact.
- Reset Demo Data returned the seeded space to 18 entries (17 active, 1 deleted), no draft and no managed media; subsequent/test mood history was preserved separately.
- Settings restored to AI auto, notifications off, English.
- Final state screens captured.

**Result: PASS** for local export, preferences, logout/welcome and reset. Actual share UI contact flow not tested.

Screenshots: `100-settings-ai-language.png`, `101-settings-notifications.png`, `102-profile-export.png`, `150-welcome.png`, `180-profile-after-reset.png`.

### Workflow 15 — Restart persistence

- Full DevTools project close → open → automator reattach.
- Diary entries and moods remained.
- Locale persisted.
- Persistent media paths verified after restart.
- Final demo reset state verified.

**Result: PASS.**

---

### Workflow 16 — Color themes and celebration

- Opened Profile → Color Theme; verified five options in the order Marker, Clay, Tide, Lilac, Honey.
- Switched to Clay, Tide, Lilac, Honey and back to Marker; verified page background, card surfaces, accent icons, active mood art, tab-bar active icon, native switch and slider colours updated immediately.
- Closed/reopened the project with Lilac selected; verified the selected theme and page palette persisted.
- Saved a new diary entry; verified the full-screen confetti layer appeared with the headline and supporting message over the background and no card, button or video panel, dismissed automatically after about 3.8 seconds, and the diary received the entry. Existing-entry edits continue without the celebration.
- The test entry was removed afterwards; final local state remains 18 demo entries, no test titles, theme Marker.

Screenshots: `theme-selected-clay.png`, `theme-clay-diary.png`, `theme-clay-wellbeing.png`, `theme-clay-settings-enabled.png`, `theme-clay-wellbeing-intensity.png`, `theme-lilac-insights.png`, `theme-honey-profile.png`, `celebration-fullscreen.png`, `optimized-final-profile.png`, `optimized-final-wellbeing.png`.

## 5. Defects found and fixed during verification

1. **Photo and video directory mismatch**
   - `ensureDirectories()` created `photos/` and `videos/`, while the copy destination used singular `photo/` and `video/`.
   - Photo/video persistence failed silently to the UI after catching `copyFileSync` error.
   - Fixed `dirPath()` to use the correct type-to-directory map.
   - Re-tested photo and video saved/displayed successfully.

2. **Optional metadata APIs could block media save**
   - Added bounded timeouts for `getImageInfo`, `getVideoInfo` and `compressImage`, so media still saves if a simulator/client API fails or hangs.

3. **Component null-property warnings**
   - Initial empty `ui` state passed `null` to app-header and empty-state string properties.
   - Normalized bindings and re-ran page tour; final tested paths reported zero console warnings.

4. **Custom tab bar visible above mood-edit modal**
   - Added a hidden state to the custom tab bar and hide/show it around the Wellbeing edit sheet.
   - Re-tested; screenshot confirms full-sheet layering.

5. **Misleading “Has entries” placeholder mood on cards**
   - Entries without a mood displayed a fake mood-like chip.
   - Removed the fallback; only a genuine mood is shown.

6. **Handwriting page repeated its hint three times**
   - Simplified header and canvas instructions to one clear hint.

7. **Japanese demo content typo**
   - Replaced a simplified-Chinese character in the Japanese mother's-voice demo sample with the correct Japanese character.

8. **Search filter cancel label**
   - Changed the panel's dismiss button from “Clear all” to a correctly localized “Close”.

9. **Celebration felt like a pop-up panel**
   - Removed the card, button and video surface. Replaced it with a full-viewport CSS confetti animation plus a large headline and muted supporting line set directly on the background; it dismisses on tap or automatically. The reference videos remain outside the app package.

10. **Theme hard-coded accents**
   - Consolidated page/component colours into semantic CSS variables, generated theme-specific icon/mood/tab assets, and themed native controls.

---

## 6. Test data cleanup

After testing, **Reset Demo Data** was executed through the app. Final verified state:

- English interface
- 18 total demo entries (17 active, 1 in recycle bin)
- Existing local mood history preserved (not reset by the feature tests)
- no draft
- no managed user media files
- no companion conversation
- AI language `auto`
- notifications off
- no test titles in the diary

The export test file remains in the simulator's `USER_DATA_PATH/exports` because exports are deliberately separate from demo reset. This is simulator-only data.

---

## 7. Not tested and not claimed

- Camera capture on a real iPhone/Android device.
- Selecting media from a real WeChat album.
- Microphone permission dialogs and recording on hardware.
- Audio playback through hardware speakers/headphones.
- Full video playback, seek and pause on hardware.
- Permission-denial and “open settings” flows on hardware.
- Storage quota exhaustion and filesystem failures on hardware.
- WeChat share sheet and sharing to a real contact.
- Payment/subscription placeholders (not implemented by design).
- True push notifications (not implemented by design).
- System OS language changes while app is running.
- Device migration/data loss scenarios.
- Large library performance (hundreds/thousands of entries).
- Full screen-reader and enlarged-font accessibility.
- 320 px and tablet visual layout matrix.
- Production AppID / privacy platform configuration / release audit.

## 8. Requires physical-device verification

The following must be validated on at least one iOS and one Android device before release:

1. Photo album + camera selection and the resulting local copy.
2. Video album + recording, duration/size validation, poster, playback.
3. Microphone permission, recording, pause/resume, audio playback.
4. Permission denial and re-enable via WeChat settings.
5. Persistent media after WeChat process restart and data clearing.
6. Storage quota and full-device behavior.
7. Keyboard/safe-area behavior across phone sizes and system font sizes.
8. Japanese and Chinese layout at large WeChat font settings.
9. Local export share flow.
10. No hidden network calls in a release packet capture.

## 9. Screenshot evidence

All captures are in `e2e-shots/`.

Key screenshots:

- `01-diary.png` — first simulator render
- `02-wellbeing.png`
- `03-insights.png`
- `04-profile.png`
- `05-settings.png`
- `11-settings-zh.png`, `12-diary-zh.png`
- `13-settings-ja.png`, `14-diary-ja.png`
- `50-calendar-month.png`, `51-calendar-next-month.png`, `55-month-headers.png`
- `60-search-rain.png`, `61-search-filtered.png`
- `70-trash-with-entry.png`
- `81-wellbeing-saved.png`
- `90-insights-week.png`
- `100-settings-ai-language.png`
- `120-handwriting-empty.png`, `121-handwriting-drawn.png`
- `130-settings-check.png`
- `131-wellbeing-modal-tabbar.png`
- `150-welcome.png`
- `180-profile-after-reset.png`
- `181-final-diary-en.png`
- `182-final-wellbeing-en.png`
- `183-final-insights-en.png`

## 10. Notes on DevTools test-account and persistence timing

- The project was opened with a Developer Tools test-account AppID because no production AppID was supplied and `touristappid` was rejected by this DevTools version.
- One immediate close/reopen check ran before the local storage write had visibly settled and showed the prior language; a repeat test that allowed the write to settle before restart passed. Language is written synchronously with `wx.setStorageSync`, but release QA should still test a cold process kill on hardware.
- The native picker/recorder paths are outside the automator's control. Media persistence was therefore verified by creating genuine local temp files and invoking the same page methods that consume picker/recorder results. This validates Folda's copy/metadata/display/cleanup path, not WeChat's system picker itself.

## 11. How to reproduce key tests

```bash
npm install
npm run typecheck
npm test
```

For simulator automation:

1. Open the project in WeChat Developer Tools.
2. Enable Security Settings → Service Port and Automation.
3. Run `cli.bat auto --project <path> --auto-port 9420`.
4. Run the relevant `node scripts/e2e-*.mjs` helper.

The automation helpers are development-only and assume the current test-account setup. They are not part of the Mini Program bundle.
