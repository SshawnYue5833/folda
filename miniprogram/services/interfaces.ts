// Service interfaces — future backend integration points
import type { DiaryEntry, MoodRecord, MediaRef, AIAnalysis, MoodId } from "../models/index";

export interface AuthenticationService {
  getSession(): { userId: string; name: string } | null;
  login(): Promise<{ userId: string; name: string }>;
  logout(): void;
}

export interface JournalRepository {
  init(): void;
  getAll(): DiaryEntry[];
  getById(id: string): DiaryEntry | null;
  getByDate(date: string): DiaryEntry[];
  save(entry: DiaryEntry): void;
  softDelete(id: string): void;
  restore(id: string): void;
  purgeExpired(retentionDays: number): DiaryEntry[];
  search(query: string, filters: SearchFilters): DiaryEntry[];
  storageBytes(): number;
  reset(): void;
}

export interface SearchFilters {
  from?: string;
  to?: string;
  mood?: MoodId;
  favoritesOnly?: boolean;
  hasPhoto?: boolean;
  hasVideo?: boolean;
  hasAudio?: boolean;
}

export interface MoodRepository {
  init(): void;
  getAll(): MoodRecord[];
  getByDate(date: string): MoodRecord[];
  add(record: MoodRecord): void;
  remove(id: string): void;
  reset(): void;
}

export interface LocalMediaStorageService {
  /** Copy a temp file into persistent user data storage; returns permanent path. */
  persist(tempPath: string, kind: MediaRef["kind"]): Promise<MediaRef>;
  remove(ref: MediaRef): void;
  exists(path: string): boolean;
  totalBytes(): number;
  cleanOrphans(referencedPaths: string[]): number;
}

export interface AIAnalysisService {
  analyze(entry: DiaryEntry): Promise<AIAnalysis>;
}

export interface SpeechRecognitionService {
  isAvailable(): boolean;
  start(onResult: (text: string) => void, onError: (e: any) => void): void;
  stop(): void;
}

export interface ExportService {
  /** MVP: placeholder. Returns a local file path or null if unsupported. */
  exportDiaries(): Promise<string | null>;
}

export interface LocalizationService {
  locale(): string;
  setLocale(l: string): void;
  t(key: string): string;
}
