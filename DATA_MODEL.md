# Folda — Data Model

All models are defined in `miniprogram/models/index.ts` and persisted locally. There is no remote database in this release.

## 1. Identifiers and time

- IDs are string identifiers from `utils/id.ts`. Demo entities use stable IDs such as `demo_slow-morning`; user entities use time/random IDs.
- Dates used for calendar grouping are local date keys in `YYYY-MM-DD` form.
- `diaryTime`, `createdAt`, `updatedAt`, `deletedAt`, AI `generatedAt` and mood timestamps are ISO 8601 strings.
- Calendar helpers construct local dates at noon to avoid daylight-saving boundary shifts.
- `diaryDate` and `diaryTime` are both stored because the user can record a day different from the actual save moment.

## 2. Core entities

### 2.1 JournalEntry

```ts
interface JournalEntry {
  id: string;
  title: string;
  content: string;              // original user writing
  createdAt: string;            // ISO
  updatedAt: string;            // content/date/metadata edit time
  diaryDate: string;            // YYYY-MM-DD, local
  diaryTime: string;            // ISO date-time for the recorded moment
  media: MediaAttachment[];
  mood?: MoodId;
  moodSource?: 'manual' | 'ai';
  moodIntensity?: number;       // 1–5
  location?: string;
  tags: string[];
  favorite: boolean;
  deleted: boolean;
  deletedAt?: string;
  ai?: AIAnalysis;
}
```

Invariants:

- `deleted === true` implies a `deletedAt` timestamp.
- `media` and `tags` are normalized to arrays.
- `title` may be empty; UI displays a localized “Untitled entry”.
- The journal can contain multiple entries with the same `diaryDate`.
- The original `content` is never changed by AI generation. A refined revision lives in `ai.refinedText`; it is applied only on explicit confirmation, with a previous-content copy retained.

### 2.2 MediaAttachment

```ts
interface MediaAttachment {
  id: string;
  type: 'photo' | 'video' | 'audio' | 'handwriting';
  localPath: string;             // persistent path or bundled /assets/demo path
  thumbPath?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  sizeBytes?: number;
  mimeType?: string;
  missing?: boolean;             // transient display state when verified
  createdAt: string;
}
```

Notes:

- User attachments always use a persistent `wx.env.USER_DATA_PATH` path under `folda-media/`.
- Temporary picker paths must never be saved.
- Demo attachments point to read-only bundled assets under `/assets/demo/`; the media service treats these as valid package files.
- Actual media binaries are not embedded in storage JSON, only references/metadata.

### 2.3 AIAnalysis

```ts
type AIStatus = 'idle' | 'processing' | 'completed' | 'failed';

interface AIAnalysis {
  status: AIStatus;
  summary?: string;
  refinedText?: string;
  suggestedMood?: MoodId;
  topics?: string[];
  keyEvents?: string[];
  reflectionQuestions?: string[];
  suggestions?: string[];
  generatedAt?: string;
  error?: string;
  outdated?: boolean;
  language?: 'zh-CN' | 'en' | 'ja';
  previousContent?: string;      // copy of pre-apply content
  appliedAt?: string;
}
```

- Absence of `ai` or `ai.status === 'idle'` means not analysed.
- If an entry is edited after a completed analysis, `outdated = true` while prior output is retained.
- `suggestedMood` is a suggestion, not a manual mood record. It never overwrites `entry.mood`.
- Analyse runs only through a user tap.
- A saved `processing` state is treated as a stale/failed run when reopened; processing is primarily an in-session UI state.

### 2.4 MoodRecord

```ts
interface MoodRecord {
  id: string;
  date: string;                  // YYYY-MM-DD
  timestamp: string;             // ISO
  mood: MoodId;
  intensity: number;             // 1–5
  note?: string;
  source: 'manual' | 'ai';
  entryId?: string;              // linked to an entry's current mood
  createdAt: string;
  updatedAt: string;
}
```

- Multiple records per day are allowed.
- A linked record can be updated when its entry's mood changes.
- `source: 'ai'` indicates a confirmed AI inference and is excluded from the default manual distribution.
- Editing an AI-sourced record through wellbeing turns it into a manual record after user confirmation.

### 2.5 MoodId

```text
happy | excited | calm | grateful | neutral | tired | anxious | sad | frustrated
```

Sentiment values used only for visual trend bars:

```ts
happy: 2, excited: 2, calm: 1, grateful: 2,
neutral: 0, tired: -1, anxious: -1,
sad: -2, frustrated: -2
```

These are not clinical scores. They exist solely to choose a bar colour/height in the insights visual.

### 2.6 JournalDraft

```ts
interface JournalDraft {
  id: 'draft';
  dateKey: string;
  title: string;
  content: string;
  mood?: MoodId;
  media: MediaAttachment[];
  tags: string[];
  location: string;
  time: string;
  updatedAt: string;
}
```

- One draft is kept at a time.
- Autosave only applies to new entries (not edits of existing entries).
- Restore is offered on the next new-entry session if the draft is younger than 7 days.
- Saving an entry clears the draft.
- Draft media references are considered “referenced” by orphan cleanup.

### 2.7 DemoUser

```ts
interface DemoUser {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  joinedAt: string;
  isDemo: boolean;
}
```

The MVP uses a local demo identity. There is no registration, password, phone number, or remote profile.

### 2.8 AppSettings

```ts
interface AppSettings {
  theme: 'sage' | 'clay' | 'tide' | 'lilac' | 'honey';
  aiLanguage: 'auto' | 'zh-CN' | 'en' | 'ja';
  notificationsEnabled: boolean;
  morningReminder: boolean;
  eveningReminder: boolean;
  draftEnabled: boolean;
}
```

Language is canonical in the i18n module (`folda.locale.v1`), not duplicated in settings. Theme defaults to `sage` (the Highlighter palette) and is sanitized on read; it participates in the normal settings record and export.

### 2.9 CompanionMessage

```ts
interface CompanionMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}
```

Conversation is capped to the most recent 80 messages when displayed/written back. Clearing removes the conversation and starts a localized greeting.

## 3. View models

Pages derive display-only objects rather than sending raw entities directly to WXML. Examples:

- `DayCell`: date key, day number, weekday label, today/selected flags, entry dot, accessibility label.
- `EntryCard`: localized time, title fallback, excerpt, mood label, favourite, preview tiles, media chips.
- `PreparedMedia`: display path, type flags, duration label, missing state.
- `MoodHistoryItem`: localized date/time, intensity dots, source label.
- `ResultItem`: search result with date, excerpt, thumbnail, media icons.
- `ActivityBar` / `MoodBar`: heights, colours and accessibility text.

This avoids calling locale/AI/date functions from WXML and keeps rendering deterministic.

## 4. Storage keys

| Key | Shape | Purpose |
| --- | --- | --- |
| `folda.journal.v1` | `JournalEntry[]` | All entries, including soft-deleted |
| `folda.moods.v1` | `MoodRecord[]` | Mood history |
| `folda.settings.v1` | `AppSettings` | Preferences |
| `folda.session.v1` | `DemoUser` | Mock session |
| `folda.loggedout.v1` | boolean | Prevent auto sign-in after logout |
| `folda.draft.v1` | `JournalDraft` | Autosaved new entry |
| `folda.companion.v1` | `CompanionMessage[]` | Local conversation |
| `folda.seeded.v1` | boolean | Demo seed marker |
| `folda.locale.v1` | `'zh-CN' \| 'en' \| 'ja'` | Language preference |

Storage values are written as JSON strings for predictable parsing.

## 5. Relationships

```
JournalEntry (1) ──< MediaAttachment (many)
JournalEntry (1) ──< MoodRecord (0..n, entryId link)
MoodRecord (standalone check-ins) ── no entry
JournalDraft (0..1) ──< MediaAttachment
AIAnalysis (0..1) belongs to JournalEntry
```

Media references are not shared deliberately by user flows, but code checks references before file deletion so a future reuse cannot accidentally delete data still in use. Demo assets may be referenced by multiple demo entries and are never deleted.

## 6. Media metadata and permanence

The persisted attachment does not store the original transient `tempFilePath`; it stores:

- a generated ID;
- a copied path;
- an optional thumbnail/poster path;
- dimensions/duration/size when available;
- MIME type;
- creation time.

Metadata APIs (`wx.getImageInfo`, `wx.getVideoInfo`, `wx.compressImage`) are treated as optional. A timeout allows media to be saved even if those APIs fail or never call back on a particular simulator/device.

## 7. Deletion semantics

### Soft delete

- `deleted = true`, `deletedAt = now`
- Entry disappears from diary/search/insights and appears in the recycle bin.
- Media remain on disk.
- Linked mood records remain in history until permanent deletion.

### Restore

- Persisted media paths are verified.
- Missing attachments remain in metadata with a `missing` display state.
- Entry is returned to its original date.

### Permanent deletion

- Entry is removed from the journal array.
- Linked mood records are removed.
- Referenced media are deleted only if no other entry or draft references them.
- Orphan files are also removable through Storage.

### Retention

- 30 days by default.
- Opening the recycle bin removes entries whose `deletedAt` is at or beyond 30 days.

## 8. Search semantics

The repository constructs a normalized haystack per active entry containing:

- title
- content
- location
- joined tags
- mood ID
- `diaryDate` in `YYYY-MM-DD` and digits-only forms

Filters are applied before query matching:

- favourite
- exact mood
- date-from/date-to
- any selected media type

Search never translates content and runs synchronously against local storage.

## 9. Demo data

`data/demo.ts` creates deterministic relative-to-today content:

- 18 entries spanning today through 18 days ago, plus one entry from the same day in the previous year.
- Multiple entries on selected days.
- A deleted entry in the recycle bin.
- Manual and AI-sourced mood records.
- Completed AI analyses and entries without analysis.
- Bundled photo, video, audio and handwriting attachments.
- English, Simplified Chinese and Japanese seed text selected at seed time.

The demo is only seeded when the seed marker is absent and the journal/moods are empty. Reset explicitly clears journal/moods/draft/media and reseeds with the current interface language.

## 10. Versioning and migration

Keys carry a `.v1` suffix. Current code normalizes arrays and missing fields defensively, but there is no general migration framework yet. Before changing a schema:

1. add a new storage key version;
2. write a migration from v1;
3. persist only after a successful migration;
4. add unit tests for old and new shapes.

Reset Demo Data is the safe recovery path for development data.

## 11. Privacy classification

| Data | Sensitive? | Leaves device? |
| --- | --- | --- |
| Entry text, title, tags, location | yes | no |
| Photos/videos/audio/handwriting | yes | no |
| Mood records | yes | no |
| AI output | yes | no (mock generation) |
| Language/settings | low | no |
| Export JSON | yes | only when user explicitly shares it |
| Bundled demo assets | no | n/a (packaged) |
