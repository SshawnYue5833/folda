import {
  AIAnalysisRequest,
  AIAnalysisResult,
  AppSettings,
  CompanionMessage,
  DemoUser,
  JournalDraft,
  JournalEntry,
  JournalFilters,
  JournalStats,
  Locale,
  MediaAttachment,
  MediaType,
  MoodRecord,
  StorageUsage,
} from '../models/index';

export interface AuthenticationService {
  ensureSession(): DemoUser | null;
  getCurrentUser(): DemoUser | null;
  signInDemo(): DemoUser;
  logout(): void;
  isLoggedOut(): boolean;
}

export interface NewJournalEntryInput {
  title: string;
  content: string;
  diaryDate: string;
  diaryTime: string;
  media?: MediaAttachment[];
  mood?: JournalEntry['mood'];
  moodSource?: JournalEntry['moodSource'];
  moodIntensity?: number;
  location?: string;
  tags?: string[];
  favorite?: boolean;
  ai?: JournalEntry['ai'];
}

export interface JournalRepository {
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
  replaceAll(entries: JournalEntry[]): void;
  clear(): void;
  isPathReferenced(path: string): boolean;
  saveDraft(draft: JournalDraft): void;
  getDraft(): JournalDraft | null;
  clearDraft(): void;
}

export interface MoodRepository {
  listAll(): MoodRecord[];
  listByDate(dateKey: string): MoodRecord[];
  listRange(fromKey: string, toKey: string): MoodRecord[];
  getById(id: string): MoodRecord | null;
  add(record: Omit<MoodRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): MoodRecord;
  update(id: string, patch: Partial<MoodRecord>): MoodRecord | null;
  remove(id: string): boolean;
  removeForEntry(entryId: string): void;
  upsertEntryMood(entry: JournalEntry): MoodRecord | null;
  getDistribution(days: number, includeAI?: boolean): Array<{ mood: MoodRecord['mood']; count: number }>;
  replaceAll(records: MoodRecord[]): void;
  clear(): void;
}

export interface LocalMediaStorageService {
  ensureDirectories(): void;
  persistTempFile(
    tempPath: string,
    type: MediaType,
    options?: {
      durationSeconds?: number;
      width?: number;
      height?: number;
      sizeBytes?: number;
      thumbTempPath?: string;
      mimeType?: string;
    }
  ): Promise<MediaAttachment>;
  deleteAttachment(attachment: MediaAttachment): Promise<void>;
  deleteByPath(path: string): Promise<void>;
  exists(path: string): boolean;
  verifyAttachments(attachments: MediaAttachment[]): Promise<MediaAttachment[]>;
  getUsage(): Promise<StorageUsage>;
  listManagedFiles(): string[];
  isManagedPath(path: string): boolean;
  clearAllMedia(): Promise<void>;
  cleanupOrphans(referencedPaths: string[], minimumAgeMinutes?: number): Promise<{ count: number; bytes: number }>;
  isPersistentPath(path: string): boolean;
}

export interface AIAnalysisService {
  analyze(request: AIAnalysisRequest): Promise<AIAnalysisResult>;
  companionReply(message: string, locale: Locale, history?: CompanionMessage[]): Promise<string>;
}

export interface LocalSettingsRepository {
  get(): AppSettings;
  update(patch: Partial<AppSettings>): AppSettings;
  reset(): AppSettings;
  getLanguage(): Locale;
  setLanguage(locale: Locale): void;
}

export interface SpeechRecognitionService {
  readonly isMock: boolean;
  transcribe(locale: Locale): Promise<string>;
}

export interface ExportService {
  exportData(): Promise<{ filePath: string; fileName: string; bytes: number }>;
}

export interface LocalizationService {
  getLocale(): Locale;
  setLocale(locale: Locale): void;
  t(key: string, params?: Record<string, string | number>): string;
  supportedLocales(): Locale[];
}
