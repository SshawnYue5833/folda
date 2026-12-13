// Folda data models
import { generateId } from "../utils/id";

export type MediaKind = "photo" | "video" | "audio" | "handwriting";
export type MoodId =
  | "happy"
  | "excited"
  | "calm"
  | "grateful"
  | "neutral"
  | "tired"
  | "anxious"
  | "sad"
  | "frustrated";

export interface MediaRef {
  id: string;
  kind: MediaKind;
  /** persistent local path under USER_DATA_PATH */
  path: string;
  /** optional thumb path for video */
  thumb?: string;
  duration?: number; // seconds, audio/video
  size?: number; // bytes
  createdAt: number;
}

export interface AIAnalysis {
  summary: string;
  refinedText?: string;
  suggestedMood?: MoodId;
  keyEvents: string[];
  topics: string[];
  reflectionQuestions: string[];
  generatedAt: number;
  /** true when diary text edited after this analysis */
  outdated: boolean;
  appliedRefine?: boolean;
}

export interface DiaryEntry {
  id: string;
  title: string;
  text: string;
  /** creation timestamp */
  createdAt: number;
  /** diary business date, yyyy-MM-dd */
  date: string;
  /** diary business time, HH:mm */
  time: string;
  media: MediaRef[];
  mood?: MoodId;
  moodIntensity?: number; // 1-5
  location?: string;
  tags: string[];
  favorite: boolean;
  ai?: AIAnalysis;
  deleted: boolean;
  deletedAt?: number;
  updatedAt: number;
}

export interface MoodRecord {
  id: string;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm
  mood: MoodId;
  intensity: number; // 1-5
  /** source: manual selection or ai suggestion confirmed by user */
  source: "manual" | "ai";
  note?: string;
  createdAt: number;
}

export const RETENTION_DAYS = 30;

export function newMediaRef(kind: MediaKind, path: string, extra: Partial<MediaRef> = {}): MediaRef {
  return {
    id: generateId(),
    kind,
    path,
    createdAt: Date.now(),
    ...extra,
  };
}

export function newEntry(partial: Partial<DiaryEntry> = {}): DiaryEntry {
  const now = new Date();
  return {
    id: generateId(),
    title: "",
    text: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    date: toDateKey(now),
    time: toHHmm(now),
    media: [],
    tags: [],
    favorite: false,
    deleted: false,
    ...partial,
  };
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function toHHmm(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
