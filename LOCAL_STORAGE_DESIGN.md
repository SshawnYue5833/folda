# Folda — Local Storage Design

## 1. Principle

Folda's core promise is local-first. The default and only persistence implementation in this release writes to the WeChat Mini Program sandbox on the current device. There is no cloud, no synchronization, and no media upload path.

## 2. Storage categories

### 2.1 Metadata

Metadata is stored through WeChat's synchronous key-value storage:

```ts
wx.setStorageSync(key, JSON.stringify(value))
wx.getStorageSync(key)
```

Keys use a `folda.` namespace:

- `folda.journal.v1`
- `folda.moods.v1`
- `folda.settings.v1`
- `folda.session.v1`
- `folda.loggedout.v1`
- `folda.draft.v1`
- `folda.companion.v1`
- `folda.seeded.v1`
- `folda.locale.v1`

JSON is used for a stable, readable shape and predictable parsing. Storage reads fall back safely; writes throw a typed `StorageError` so UI can display appropriate feedback.

### 2.2 Media files

Persistent media is stored under:

```
${wx.env.USER_DATA_PATH}/folda-media/
├─ photos/
├─ videos/
├─ audio/
├─ handwriting/
└─ thumbs/
```

The `wx.env.USER_DATA_PATH` path is WeChat's app-specific local user data directory. Files remain across normal app restarts but are not synchronized to other devices.

### 2.3 Exports

Explicit user-initiated JSON backups are written to:

```
${wx.env.USER_DATA_PATH}/exports/folda-export-YYYYMMDD-HHmm.json
```

Exports include entry text, mood records, media references and settings. They do **not** include media binaries. Folda only creates an export after a confirmation action; whether to share it afterwards is a separate user choice.

### 2.4 Bundled demo media

Demo photos, video, audio and handwriting are read-only package assets:

```
/assets/demo/photo-*.jpg
/assets/demo/city-evening.mp4
/assets/demo/rain.mp3
/assets/demo/handwriting.png
```

They do not consume user media storage and are never deleted by cleanup. They are not uploaded.

## 3. Temporary-to-persistent pipeline

### 3.1 Photos and videos

```
chooseMedia()
  → tempFilePath
  → validate type / size / duration
  → copyFileSync(tempFilePath, USER_DATA_PATH/folda-media/...)
  → optional metadata APIs (getImageInfo / getVideoInfo / compressImage)
  → MediaAttachment with persistent localPath
  → entry/draft metadata
```

The temporary path is never saved as the permanent reference.

### 3.2 Voice

```
RecorderManager.start(...)
  → tempFilePath on stop
  → copyFileSync(... /folda-media/audio/...)
  → MediaAttachment with duration + size
  → entry/draft
```

Recording is not uploaded or transcribed remotely. The in-editor speech-to-text button is a **mock** and does not use the recording.

### 3.3 Handwriting

```
canvasToTempFilePath(...)
  → EventChannel handoff to editor
  → copyFileSync(... /folda-media/handwriting/...)
  → MediaAttachment
```

### 3.4 Thumbnails and posters

- Photos keep the original copy and, where supported, create a 720px-wide compressed thumbnail in `thumbs/`.
- If compression or image metadata APIs fail or time out, the original is still saved and used as the display image.
- Videos use `thumbTempFilePath` from the picker when available and copy it to `thumbs/`; otherwise the bundled generic video poster is used.
- Handwriting uses the saved image as its own preview.

## 4. Path ownership and safe deletion

The media service only deletes paths that:

1. begin with `${wx.env.USER_DATA_PATH}/folda-media/`, and
2. are not still referenced by any entry (including soft-deleted entries) or by the current draft.

Bundled `/assets/...` paths are never deleted.

When an entry is permanently deleted:

1. The entry is removed from the journal.
2. Linked mood records are removed.
3. Each media path is checked against remaining references.
4. Unreferenced media and thumbnails are unlinked.

When an attachment is removed during editing:

- The UI removes it from the in-memory entry.
- On save, files that are no longer referenced are deleted.
- A cancelled edit may leave an orphan until the user runs **Storage → Clean unused media** or a later cleanup.

## 5. Physical storage display

The Storage screen shows:

- Metadata size from `wx.getStorageInfoSync()`.
- Total size and file count of Folda's managed media.
- A metadata/media proportion bar.
- The WeChat local storage limit when available.
- A reminder that recycle-bin entries continue to consume space.
- A reminder that switching devices does not transfer content.

The media filesystem and key-value storage may be reported differently by different base libraries; the screen handles missing limit values gracefully.

## 6. Quotas and errors

Local storage operations are wrapped:

- key-value write failures produce `StorageError` with code `quota` where the message indicates a quota/full condition;
- media copy failures are classified as `quota` or `copy-failed`;
- the UI maps quota failures to a localized storage-space explanation;
- missing files are shown as unavailable rather than crashing;
- optional metadata APIs are time-bounded (1.6 s) and failure-tolerant.

The simulator was not used to force actual device quota exhaustion. A physical-device test remains required.

## 7. Data loss risks

Folda displays these limitations in Privacy and Storage:

- Clearing WeChat data can remove Folda metadata and media.
- Deleting the Mini Program can remove the local sandbox.
- Uninstalling WeChat can remove the data.
- Changing devices does not transfer entries or media.
- The recycle bin reduces accidental loss but is not a backup.
- Metadata-only JSON export does not include media files.

There is no automatic backup or sync in this release.

## 8. Retention and deletion

Default recycle-bin retention is **30 days**.

- Soft delete keeps media and a deletion timestamp.
- Restore first verifies media paths and reports missing files.
- Permanent delete removes unreferenced media.
- Expired entries are purged when the recycle bin opens.
- Reset Demo Data removes journal, moods, draft, companion history, and all Folda-managed media, then reseeds demo content.

## 9. Restart and persistence guarantees

Verified in DevTools automation:

- Closing and reopening the project preserves diary entries, mood records, language and media references.
- Photo/video/audio/handwriting files copied to `folda-media/` remain accessible after restart.
- Language selection remains after a full project close/reopen.
- A deleted entry's media references stay intact while the entry is in the recycle bin.
- Permanent deletion removes unreferenced files.

Not verified on a physical device:

- Behavior across actual WeChat process kills.
- WeChat data clearing scenarios.
- Real device storage limit enforcement.
- Device migration.

## 10. Storage update paths

| Action | Keys/files touched |
| --- | --- |
| Create entry | `folda.journal.v1`, maybe `folda.moods.v1`, media files |
| Edit entry | journal, linked mood, potentially orphaned old media |
| Autosave draft | `folda.draft.v1` |
| Save draft as entry | journal, draft removal, media already owned |
| Add media | copy to `folda-media/`, draft/entry metadata |
| Remove media | draft/entry metadata; file removed on save if unreferenced |
| Soft delete | journal |
| Restore | journal, media verification |
| Permanent delete | journal, moods, media unlink |
| Mood check-in | `folda.moods.v1` |
| Language change | `folda.locale.v1` |
| Settings/theme change | `folda.settings.v1` |
| Demo reset | journal/moods/draft/companion keys + media root |
| Export | `exports/*.json` only |

## 11. Runtime assets

Icons, mood icons, illustrations and demo media are bundled in `miniprogram/assets/`. No remote URLs are required. This makes the core experience available offline and avoids runtime third-party image dependencies.

## 12. Theme and celebration storage

- The selected theme is stored in the same local settings record as other preferences; it never leaves the device.
- Theme CSS and icon palettes are bundled assets. Changing theme only updates local settings and UI state.
- The new-entry celebration is rendered with WXSS confetti and does not store or copy any media file. The reference recordings live outside the app package in `source-assets/`.

## 13. Recommendations for a future release

- Add schema migrations before changing storage shapes.
- Add optional, consent-gated encrypted backup with explicit media opt-in.
- Use a device-tested quota simulation and storage pressure handling.
- Add export of media into a ZIP if WeChat file APIs permit and the privacy design is explicit.
- Add tests for filesystem failures and permission denial on physical hardware.
