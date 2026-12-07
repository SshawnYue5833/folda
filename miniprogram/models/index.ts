export const MOOD_IDS = [
  'happy',
  'excited',
  'calm',
  'grateful',
  'neutral',
  'tired',
  'anxious',
  'sad',
  'frustrated',
] as const;

export type MoodId = (typeof MOOD_IDS)[number];
export type Locale = 'zh-CN' | 'en' | 'ja';
export type MediaType = 'photo' | 'video' | 'audio' | 'handwriting';
export type MoodSource = 'manual' | 'ai';
export const THEME_IDS = ['sage', 'clay', 'tide', 'lilac', 'honey'] as const;
export type ThemeId = (typeof THEME_IDS)[number];
export type AIStatus = 'idle' | 'processing' | 'completed' | 'failed';

export interface MediaAttachment {
  id: string;
  type: MediaType;
  localPath: string;
  thumbPath?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  sizeBytes?: number;
  mimeType?: string;
  missing?: boolean;
  createdAt: string;
}

export interface AIAnalysis {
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
  language?: Locale;
  previousContent?: string;
  appliedAt?: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  diaryDate: string;
  diaryTime: string;
  media: MediaAttachment[];
  mood?: MoodId;
  moodSource?: MoodSource;
  moodIntensity?: number;
  location?: string;
  tags: string[];
  favorite: boolean;
  deleted: boolean;
  deletedAt?: string;
  ai?: AIAnalysis;
}

export interface MoodRecord {
  id: string;
  date: string;
  timestamp: string;
  mood: MoodId;
  intensity: number;
  note?: string;
  source: MoodSource;
  entryId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalDraft {
  id: string;
  dateKey: string;
  title: string;
  content: string;
  mood?: MoodId;
  moodIntensity?: number;
  media: MediaAttachment[];
  tags: string[];
  location: string;
  time: string;
  updatedAt: string;
}

export interface DemoUser {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  joinedAt: string;
  isDemo: boolean;
}

export interface AppSettings {
  theme: ThemeId;
  aiLanguage: 'auto' | Locale;
  notificationsEnabled: boolean;
  morningReminder: boolean;
  eveningReminder: boolean;
  draftEnabled: boolean;
}

export interface JournalFilters {
  mood?: MoodId;
  favoritesOnly?: boolean;
  mediaTypes?: MediaType[];
  dateFrom?: string;
  dateTo?: string;
}

export interface CalendarDay {
  dateKey: string;
  day: number;
  weekdayIndex: number;
  inCurrentMonth?: boolean;
  isToday: boolean;
  selected: boolean;
  hasEntry: boolean;
}

export interface AIAnalysisRequest {
  title: string;
  content: string;
  mood?: MoodId;
  locale: Locale;
  responseLanguage?: 'auto' | Locale;
}

export interface AIAnalysisResult {
  summary: string;
  refinedText: string;
  suggestedMood?: MoodId;
  topics: string[];
  keyEvents: string[];
  reflectionQuestions: string[];
  suggestions: string[];
  generatedAt: string;
  language: Locale;
}

export interface CompanionMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface StorageUsage {
  metadataBytes: number;
  mediaBytes: number;
  mediaFiles: number;
  totalBytes: number;
  storageLimitBytes: number;
}

export interface JournalStats {
  totalEntries: number;
  writingDays: number;
  favorites: number;
  photos: number;
  videos: number;
  audio: number;
  handwriting: number;
}

export const MOOD_SENTIMENT: Record<MoodId, number> = {
  happy: 2,
  excited: 2,
  calm: 1,
  grateful: 2,
  neutral: 0,
  tired: -1,
  anxious: -1,
  sad: -2,
  frustrated: -2,
};
