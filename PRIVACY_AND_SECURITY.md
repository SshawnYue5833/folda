# Folda — Privacy and Security

## 1. Default position

Folda is local-first. The intended privacy model is simple:

> Your diary stays on this device unless you explicitly choose to export or share it.

There is no account server, cloud media store, automatic backup, automatic synchronization, external AI call, or hidden network transfer in Folda 1.0.

This document describes the implemented behaviour. It is not a substitute for a formal privacy policy or legal review before release.

## 2. Data inventory

| Data | Where it is stored | Sensitive | Leaves device in this release? |
| --- | --- | --- | --- |
| Entry title/body/location/tags | `folda.journal.v1` in WeChat local storage | yes | no |
| Entry media references/metadata | journal storage | yes | no |
| Photo files | `USER_DATA_PATH/folda-media/photos` | yes | no |
| Video files | `USER_DATA_PATH/folda-media/videos` | yes | no |
| Voice files | `USER_DATA_PATH/folda-media/audio` | yes | no |
| Handwriting images | `USER_DATA_PATH/folda-media/handwriting` | yes | no |
| Thumbnails/posters | `USER_DATA_PATH/folda-media/thumbs` | yes | no |
| Mood records | `folda.moods.v1` | yes | no |
| Draft | `folda.draft.v1` | yes | no |
| AI results | inside the journal entry | yes | no (mock/local) |
| Companion transcript | `folda.companion.v1` | yes | no |
| Settings/language/session | `folda.settings.v1`, `folda.locale.v1`, `folda.session.v1` | low | no |
| Exported JSON | `USER_DATA_PATH/exports` | yes | only if user shares it |
| Bundled demo assets | Mini Program package | no | n/a |

## 3. Network audit

### 3.1 Runtime application

A source scan of `miniprogram/` found no:

- `wx.uploadFile`
- `wx.request`
- `wx.downloadFile`
- `wx.cloud`
- cloud media storage
- remote asset URLs
- external AI endpoints
- automatic sync code

Matches for “upload” and “cloud” in the source are privacy copy, comments, and documentation. No runtime network calls are implemented.

This should be confirmed by a packet-level audit on a release build and real device before publishing.

### 3.2 DevTools and test tooling

Developer Tools, its service port, automation client and test-account login are development tooling, not part of the product’s runtime behavior. The automation scripts in `scripts/` are not packaged in the Mini Program and should not be shipped as user-facing functionality.

## 4. Media handling

- Media is chosen or recorded by explicit user action.
- Temporary picker/recorder paths are copied into the app-specific `USER_DATA_PATH`.
- Permanent references point only to those copied files or bundled package assets.
- Thumbnails/posters are local.
- No media is sent to an AI service, backend, cloud bucket or third-party processor.
- The editor shows local-only information and a privacy reminder.
- The privacy screen explains media storage limitations.

### Deleting media

- Removing an attachment from a draft/entry does not necessarily remove its file immediately if the edit is cancelled.
- On successful save, unreferenced removed files are deleted.
- Permanent entry deletion deletes files not referenced by another entry or draft.
- Storage cleanup can remove unreferenced media.
- File deletion is restricted to the Folda media root; package assets and arbitrary filesystem paths are never deleted.

## 5. AI and wellbeing claims

### 5.1 AI

- AI analysis is available only through an explicit user button.
- The current service is deterministic local code; it does not call a model provider.
- No entry text, photo, video or recording is uploaded.
- Original content is not changed by generation.
- AI output is stored separately inside the entry.
- Applying a revision requires a separate confirmation; a pre-apply copy is retained for restore.
- Suggested moods never override a manual mood.
- Editing an analysed entry marks the analysis stale.
- The UI clearly labels AI as local/demo and non-medical.

### 5.2 Companion

- Companion is a local mock conversation.
- It is not therapy, diagnosis, crisis support, or a medical device.
- The disclaimer is visible.
- The mock recognises some self-harm language and provides a supportive safety response directing users to local emergency services/trusted people rather than attempting diagnosis.
- Conversation is stored locally so the user can revisit/clear it.

### 5.3 Wellbeing

- Mood tracking and breathing are reflective tools, not clinical instruments.
- No diagnosis, treatment claim, risk score or medical conclusion is presented.
- Users can ignore AI-suggested mood records.
- The UI includes clear non-medical disclaimers.

## 6. Permissions

The app may use:

- **Photo library / camera** when the user chooses a photo or video.
- **Camera** for capture.
- **Microphone** for voice memos.

The code uses WeChat media/recorder APIs only after the corresponding user action and handles denial with an explanatory modal and Settings link. The core text diary remains usable without these permissions.

Runtime permission text configured in the app and WeChat platform settings should be reviewed for the production account. Platform privacy prompts are outside the app's localization engine.

No location permission or automatic geolocation is used. Location in an entry is optional free text.

The new-entry celebration is a CSS confetti animation; it creates no media file, makes no network request and stores no personal data. Theme choices are local settings and never modify diary content or media.

## 7. Export and sharing

- Export is user-initiated through a confirmation dialog.
- A JSON metadata backup is written locally under `USER_DATA_PATH/exports`.
- Media binaries are not included.
- Sharing is a separate user action via WeChat's file-sharing UI where available.
- Once the user shares a file, its confidentiality depends on the recipient/platform; Folda cannot control that.
- The in-app copy explains that media is not included.

## 8. Logging and diagnostics

- No telemetry or analytics SDK is included.
- The app does not log entry text/media to a remote service.
- Debug `console.error` lines exist for local development of media failures; they are not transmitted.
- Production release monitoring, if added, must not include diary content, titles, tags, exact locations, media paths, or AI text.

## 9. Security boundaries and threat model

### Protected by

- WeChat Mini Program sandbox.
- App-specific local storage and `USER_DATA_PATH`.
- No remote attack surface through API endpoints in this release.
- Explicit user action for export/share.
- File deletion restricted to Folda-managed paths.

### Not protected against

- A person with physical/unlocked access to the device and WeChat.
- WeChat/device data extraction by someone with elevated privileges.
- Malicious modifications to the Mini Program package or developer tools.
- Screenshots or user-initiated sharing.
- Loss from clearing data, deleting the Mini Program, uninstalling WeChat or changing devices.
- At-rest encryption beyond what WeChat/OS provides. Folda does not currently implement application-level encryption.

No security system can promise absolute protection of intimate diary content on an unlocked consumer device.

## 10. Backup, sync and device change

This release intentionally has none.

- There is no cloud backup.
- There is no automatic cross-device transfer.
- Export is metadata-only and manual.
- Clearing WeChat data/removing the Mini Program can cause permanent loss.
- Changing devices does not bring content.
- The recycle bin is local only.

If backup/sync is later added, it must be:

1. explicit and opt-in;
2. separate for metadata and media;
3. revocable;
4. transparent about retention and processing region;
5. designed with deletion/export rights;
6. tested for encryption and access control.

See `API_SPECIFICATION.md` for a non-implemented future design.

## 11. Data deletion

- Soft delete: hides entry, keeps in recycle bin up to 30 days.
- Restore: returns it; missing media is reported.
- Permanent delete: removes entry, linked mood records and unreferenced media.
- Auto purge: entries older than 30 days are removed when the bin opens.
- Reset Demo Data: clears journal, moods, draft, companion history and managed media, then reseeds demo content. Settings/language are retained.
- Uninstall/clear data: controlled by WeChat/OS, outside Folda's control.

Cloud deletion is not applicable because no cloud data exists.

## 12. Third parties

- No runtime third-party SDKs or remote services.
- WeChat provides the local sandbox/storage/APIs.
- Developer Tools test account was used only for local QA.
- Generated demo images and icons are original project assets; no remote images are fetched.
- `sharp` and `ffmpeg` are build-time tools, not shipped to end users.

## 13. Production release checklist

- [ ] Replace the development test AppID.
- [ ] Publish a formal user privacy policy and Mini Program privacy declarations.
- [ ] Review camera/album/microphone permission descriptions in the Mini Program admin console.
- [ ] Confirm no network domains are needed/listed or list only expected domains.
- [ ] Perform physical-device permission-denial and data-loss QA.
- [ ] Review export/share language and legal implications.
- [ ] Add a support contact for privacy questions.
- [ ] Decide whether app-level encryption is required; if so, design key recovery honestly.
- [ ] Add dependency/security scans for build tooling.
- [ ] Remove development automation artifacts or keep them out of the release bundle (they are outside `miniprogram/`).
- [ ] Consider a data-retention and account-deletion policy if a backend is added later.

## 14. Incident/contact guidance for a future release

A production privacy policy should include:

- data controller identity/contact;
- categories of data processed;
- local-only processing explanation;
- permissions and purposes;
- retention/deletion;
- export/sharing;
- children's privacy if applicable;
- complaint contact;
- update/version date.

This document is an engineering description, not a legal document.
