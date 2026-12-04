# Folda — Future Service API Specification

> **Status: specification only. No backend exists in this release.**
>
> The current Mini Program uses local repositories, local filesystem media, and deterministic mock AI. This document describes compatible service boundaries for a future, explicitly opted-in release. It must not be read as evidence that upload, sync, cloud AI, or accounts are implemented today.

## 1. Principles for any future backend

1. **Local remains the default.** The diary must continue to work offline and without an account.
2. **No silent media upload.** Any media backup/sync must be a distinct, explicit, revocable user choice with clear scope.
3. **No AI on saved content unless requested.** AI analysis requires an explicit action; media analysis requires an additional consent step.
4. **Minimum data.** Collect only account identity and content explicitly selected for sync.
5. **Encryption in transit and at rest.** Use TLS and encryption at rest; consider end-to-end encryption for private media if the product claims it.
6. **Deletion is real.** Support user-requested export and permanent deletion of cloud data.
7. **Versioned APIs.** Include API version, request IDs, idempotency keys and typed errors.
8. **No third-party model vendors without disclosure.** A future AI proxy must disclose processing location and retention.
9. **PIPL / regional privacy compliance.** Obtain appropriate consent and provide data-subject controls; this document is not legal advice.

## 2. Proposed service contracts

The existing local interfaces should remain stable where possible. A future remote implementation can sit behind `JournalRepository`, `AuthenticationService`, `AIAnalysisService`, and an opt-in backup service.

### 2.1 AuthenticationService

Current mock:

```ts
interface AuthenticationService {
  ensureSession(): DemoUser | null;
  getCurrentUser(): DemoUser | null;
  signInDemo(): DemoUser;
  logout(): void;
  isLoggedOut(): boolean;
}
```

Future remote shape:

```ts
interface RemoteAuthenticationService {
  continueAsGuest(): Promise<GuestSession>;
  signInWithWeChat(): Promise<AuthSession>;
  refreshSession(): Promise<AuthSession>;
  signOut(): Promise<void>;
  getAccount(): Promise<Account | null>;
  deleteAccount(): Promise<void>;
}
```

Suggested endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/v1/auth/wechat` | Exchange WeChat login code for short-lived session |
| POST | `/v1/auth/refresh` | Rotate access token |
| POST | `/v1/auth/logout` | Revoke session |
| DELETE | `/v1/account` | Delete account + all opted-in cloud data |

Rules:

- Guest/local mode must not require an account.
- Signing in must not automatically upload local diaries.
- Account deletion must clearly state which local data remains.

### 2.2 Backup / synchronization service (future, opt-in)

```ts
interface BackupService {
  enableBackup(scope: BackupScope, consent: ConsentReceipt): Promise<BackupStatus>;
  disableBackup(): Promise<void>;
  pushChanges(changes: EntryChangeSet): Promise<SyncResult>;
  pullChanges(cursor: string): Promise<ChangePage>;
  requestExport(): Promise<ExportJob>;
}
```

`BackupScope` must be explicit:

```ts
type BackupScope =
  | { mode: 'metadata-only' }
  | { mode: 'metadata-and-media'; mediaTypes: MediaType[] };
```

Suggested endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/v1/backup/consent` | Record explicit scope and consent version |
| POST | `/v1/backup/changes` | Push encrypted changes with idempotency key |
| GET | `/v1/backup/changes?cursor=` | Pull remote changes |
| POST | `/v1/backup/media/sign` | Short-lived signed upload URL after explicit media opt-in |
| POST | `/v1/backup/media/complete` | Register uploaded media checksum |
| GET | `/v1/backup/status` | Storage/usage and last sync state |
| DELETE | `/v1/backup` | Delete cloud backup data |

Conflict strategy: last-write-wins is not sufficient for a diary. Use per-entry version vectors or server sequence numbers, store conflict copies rather than silently overwriting, and never merge media binaries.

No endpoint should accept media until the user has turned on a media backup consent that names photos/videos/audio/handwriting. Current MVP has no such consent and no endpoint usage.

### 2.3 JournalRepository remote adapter

Current interface remains the UI boundary:

```ts
interface JournalRepository {
  listByDate(dateKey: string): JournalEntry[];
  listAll(includeDeleted?: boolean): JournalEntry[];
  listDeleted(): JournalEntry[];
  getById(id: string): JournalEntry | null;
  create(input: NewJournalEntryInput): JournalEntry;
  update(id: string, patch: Partial<JournalEntry>): JournalEntry | null;
  saveEntry(entry: JournalEntry): JournalEntry;
  toggleFavorite(id: string): JournalEntry | null;
  softDelete(id: string): JournalEntry | null;
  restore(id: string): JournalEntry | null;
  permanentlyDelete(id: string): JournalEntry | null;
  getDateCounts(fromKey: string, toKey: string): Record<string, number>;
  search(query: string, filters?: JournalFilters): JournalEntry[];
  getStats(): JournalStats;
  // ...
}
```

A remote adapter would use local data as the source of truth unless sync is enabled, expose explicit sync status, and retain offline reads/writes. The current UI does not show network states because there is no remote service.

### 2.4 MoodRepository remote adapter

```ts
interface MoodRepository {
  listAll(): MoodRecord[];
  listByDate(dateKey: string): MoodRecord[];
  listRange(fromKey: string, toKey: string): MoodRecord[];
  add(record: NewMoodRecord): MoodRecord;
  update(id: string, patch: Partial<MoodRecord>): MoodRecord | null;
  remove(id: string): boolean;
  upsertEntryMood(entry: JournalEntry): MoodRecord | null;
  getDistribution(days: number, includeAI?: boolean): Array<{ mood: MoodId; count: number }>;
}
```

Future API must keep manual and AI-sourced records distinguishable and must never overwrite manually recorded moods from inferred ones.

### 2.5 Media backup (future only)

This is the **only** place where media transfer could exist in a future release. It is not implemented.

Requirements before implementation:

- explicit media backup toggle and scope;
- separate consent from metadata backup;
- signed, short-lived upload URLs;
- checksums and MIME validation;
- no AI processing by default;
- user-visible removal of cloud copies;
- clear offline/local distinction in UI;
- if end-to-end encrypted, server-side preview/AI is impossible; disclose this trade-off.

Suggested request:

```http
POST /v1/backup/media/sign
Authorization: Bearer <session>
Content-Type: application/json

{
  "attachmentId": "media_...",
  "type": "photo",
  "mimeType": "image/jpeg",
  "sizeBytes": 838400,
  "sha256": "...",
  "consentVersion": "backup-media-v1"
}
```

Suggested response:

```json
{
  "uploadUrl": "https://...",
  "expiresAt": "2026-12-01T00:15:00Z",
  "uploadId": "upl_..."
}
```

**Not present in Folda 1.0.**

### 2.6 AIAnalysisService

Current implementation is explicitly local and deterministic. Future remote AI would require a separate consent and policy design.

```ts
interface AIAnalysisService {
  analyze(request: AIAnalysisRequest): Promise<AIAnalysisResult>;
  companionReply(message: string, locale: Locale, history?: CompanionMessage[]): Promise<string>;
}
```

Future remote contract:

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/v1/ai/analyze` | Analyze a specific entry only after explicit user action |
| POST | `/v1/ai/companion` | Generate a bounded, non-diagnostic companion reply |
| DELETE | `/v1/ai/history` | Delete AI request history if retained |

Responsibilities:

- Do not accept audio/photo/video unless a separate media-analysis consent exists.
- Never overwrite original user text.
- Return structured suggestions, not edited content in place.
- Include model/policy version, retention period and processing region.
- Refuse diagnostic/clinical claims.
- Provide crisis redirect resources where appropriate.
- Rate-limit and abuse-protect.

### 2.7 ExportService

Current local export service:

```ts
interface ExportService {
  exportData(): Promise<{ filePath: string; fileName: string; bytes: number }>;
}
```

Future server-side export (optional) could produce a downloadable archive after a user-initiated request. It must include only data the user selected and must be time-limited, encrypted, and auditable. Existing local export remains metadata-only unless media export is explicitly designed.

### 2.8 Settings / account preferences

Future remote preference API may sync only low-risk preferences such as:

- UI language;
- AI response language;
- reminder opt-ins (if real notifications are added).

Do not sync diary content merely because preferences are synced.

## 3. Error model

All future endpoints should return typed errors:

```json
{
  "error": {
    "code": "consent_required",
    "message": "Explicit media backup consent is required.",
    "requestId": "req_...",
    "retryable": false
  }
}
```

Suggested codes:

- `auth_required`, `auth_expired`, `forbidden`
- `consent_required`, `consent_revoked`
- `validation_failed`
- `not_found`
- `conflict`
- `quota_exceeded`
- `rate_limited`
- `temporarily_unavailable`
- `unsupported_media`
- `checksum_mismatch`
- `server_error`

The Mini Program should surface localized, non-technical messages and preserve local data if a remote operation fails.

## 4. Non-functional API requirements

- TLS only.
- Idempotency keys for writes.
- Pagination for large journals.
- Client-generated UUIDs for entries and attachments.
- Server timestamps + client clocks distinguished.
- Size limits with clear error codes.
- Upload resumability if media backup is enabled.
- Correlation IDs across client/server logs.
- No analytics containing diary text, titles, tags, media paths or mood content by default.
- Data residency/retention documented before launch.
- Security review and threat model before any endpoint is enabled.

## 5. Explicitly not part of this release

- `wx.uploadFile`
- WeChat Cloud Development media storage
- Automatic sync
- Cloud AI
- Third-party media processing
- Account login
- Remote push notifications
- Payments/subscriptions

These require separate product, privacy and security approval.
