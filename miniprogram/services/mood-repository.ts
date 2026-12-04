import { JournalEntry, MOOD_IDS, MoodRecord } from '../models/index';
import { addDaysKey, todayKey } from '../utils/dates';
import { createId } from '../utils/id';
import { MoodRepository } from './interfaces';
import { STORAGE_KEYS, readStorage, writeStorage } from './storage';

function clampIntensity(value: number): number {
  const numeric = Number(value) || 3;
  return Math.max(1, Math.min(5, Math.round(numeric)));
}

function sortNewestFirst(a: MoodRecord, b: MoodRecord): number {
  const left = new Date(a.timestamp || a.createdAt).getTime();
  const right = new Date(b.timestamp || b.createdAt).getTime();
  return right - left;
}

export class LocalMoodRepository implements MoodRepository {
  private read(): MoodRecord[] {
    const records = readStorage<MoodRecord[]>(STORAGE_KEYS.moods, []);
    return Array.isArray(records) ? records : [];
  }

  private write(records: MoodRecord[]): void {
    writeStorage(STORAGE_KEYS.moods, records);
  }

  listAll(): MoodRecord[] {
    return this.read().sort(sortNewestFirst);
  }

  listByDate(dateKey: string): MoodRecord[] {
    return this.read().filter((record) => record.date === dateKey).sort(sortNewestFirst);
  }

  listRange(fromKey: string, toKeyValue: string): MoodRecord[] {
    return this.read()
      .filter((record) => record.date >= fromKey && record.date <= toKeyValue)
      .sort(sortNewestFirst);
  }

  getById(id: string): MoodRecord | null {
    return this.read().find((record) => record.id === id) || null;
  }

  add(record: Omit<MoodRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): MoodRecord {
    const now = new Date().toISOString();
    const entry: MoodRecord = {
      ...record,
      id: record.id || createId('mood'),
      intensity: clampIntensity(record.intensity),
      source: record.source === 'ai' ? 'ai' : 'manual',
      createdAt: now,
      updatedAt: now,
    };
    const records = this.read();
    records.push(entry);
    this.write(records);
    return entry;
  }

  update(id: string, patch: Partial<MoodRecord>): MoodRecord | null {
    const records = this.read();
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;
    const current = records[index];
    const next: MoodRecord = {
      ...current,
      ...patch,
      id: current.id,
      createdAt: current.createdAt,
      updatedAt: new Date().toISOString(),
    };
    if (next.intensity !== undefined) next.intensity = clampIntensity(next.intensity);
    records[index] = next;
    this.write(records);
    return next;
  }

  remove(id: string): boolean {
    const records = this.read();
    const next = records.filter((record) => record.id !== id);
    if (next.length === records.length) return false;
    this.write(next);
    return true;
  }

  removeForEntry(entryId: string): void {
    const records = this.read();
    const next = records.filter((record) => record.entryId !== entryId);
    if (next.length !== records.length) this.write(next);
  }

  upsertEntryMood(entry: JournalEntry): MoodRecord | null {
    const records = this.read();
    const index = records.findIndex((record) => record.entryId === entry.id);
    if (!entry.mood) {
      if (index >= 0) {
        records.splice(index, 1);
        this.write(records);
      }
      return null;
    }
    const now = new Date().toISOString();
    const source = entry.moodSource === 'ai' ? 'ai' : 'manual';
    if (index >= 0) {
      const existing = records[index];
      existing.mood = entry.mood;
      existing.intensity = clampIntensity(entry.moodIntensity || 3);
      existing.date = entry.diaryDate;
      existing.timestamp = entry.diaryTime;
      existing.source = source;
      existing.updatedAt = now;
      this.write(records);
      return existing;
    }
    const record: MoodRecord = {
      id: createId('mood'),
      date: entry.diaryDate,
      timestamp: entry.diaryTime,
      mood: entry.mood,
      intensity: clampIntensity(entry.moodIntensity || 3),
      source,
      entryId: entry.id,
      createdAt: now,
      updatedAt: now,
    };
    records.push(record);
    this.write(records);
    return record;
  }

  getDistribution(days: number, includeAI = false): Array<{ mood: MoodRecord['mood']; count: number }> {
    const start = addDaysKey(todayKey(), -(Math.max(1, days) - 1));
    const end = todayKey();
    const counts: Record<string, number> = {};
    MOOD_IDS.forEach((mood) => {
      counts[mood] = 0;
    });
    this.read().forEach((record) => {
      if (record.date < start || record.date > end) return;
      if (!includeAI && record.source === 'ai') return;
      counts[record.mood] = (counts[record.mood] || 0) + 1;
    });
    return MOOD_IDS.map((mood) => ({ mood, count: counts[mood] || 0 }));
  }

  replaceAll(records: MoodRecord[]): void {
    this.write(Array.isArray(records) ? records : []);
  }

  clear(): void {
    this.write([]);
  }
}
