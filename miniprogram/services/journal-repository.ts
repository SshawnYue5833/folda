import { JournalDraft, JournalEntry, JournalFilters, JournalStats } from '../models/index';
import { createId } from '../utils/id';
import { normalizeSearchText } from '../utils/text';
import { JournalRepository, NewJournalEntryInput } from './interfaces';
import { STORAGE_KEYS, readStorage, writeStorage } from './storage';

const CONTENT_FIELDS: Array<keyof JournalEntry> = [
  'title',
  'content',
  'media',
  'mood',
  'moodSource',
  'moodIntensity',
  'location',
  'tags',
  'diaryDate',
  'diaryTime',
];

function sortNewestFirst(a: JournalEntry, b: JournalEntry): number {
  const left = new Date(a.diaryTime || a.createdAt).getTime();
  const right = new Date(b.diaryTime || b.createdAt).getTime();
  if (right !== left) return right - left;
  return String(b.id).localeCompare(String(a.id));
}

function sortDeletedFirst(a: JournalEntry, b: JournalEntry): number {
  const left = new Date(a.deletedAt || a.updatedAt).getTime();
  const right = new Date(b.deletedAt || b.updatedAt).getTime();
  if (right !== left) return right - left;
  return sortNewestFirst(a, b);
}

function normalizeEntry(entry: JournalEntry): JournalEntry {
  return {
    ...entry,
    title: entry.title || '',
    content: entry.content || '',
    media: Array.isArray(entry.media) ? entry.media : [],
    tags: Array.isArray(entry.tags) ? entry.tags : [],
    favorite: Boolean(entry.favorite),
    deleted: Boolean(entry.deleted),
  };
}

export class LocalJournalRepository implements JournalRepository {
  private read(): JournalEntry[] {
    const entries = readStorage<JournalEntry[]>(STORAGE_KEYS.journal, []);
    if (!Array.isArray(entries)) return [];
    return entries.map(normalizeEntry);
  }

  private write(entries: JournalEntry[]): void {
    writeStorage(STORAGE_KEYS.journal, entries);
  }

  listByDate(dateKey: string): JournalEntry[] {
    return this.read()
      .filter((entry) => !entry.deleted && entry.diaryDate === dateKey)
      .sort(sortNewestFirst);
  }

  listAll(includeDeleted = false): JournalEntry[] {
    const entries = this.read();
    return entries
      .filter((entry) => includeDeleted || !entry.deleted)
      .sort(sortNewestFirst);
  }

  listDeleted(): JournalEntry[] {
    return this.read().filter((entry) => entry.deleted).sort(sortDeletedFirst);
  }

  getById(id: string): JournalEntry | null {
    return this.read().find((entry) => entry.id === id) || null;
  }

  create(input: NewJournalEntryInput): JournalEntry {
    const now = new Date().toISOString();
    const entry: JournalEntry = {
      id: createId('entry'),
      title: String(input.title || '').trim(),
      content: String(input.content || ''),
      createdAt: now,
      updatedAt: now,
      diaryDate: input.diaryDate,
      diaryTime: input.diaryTime,
      media: input.media || [],
      mood: input.mood,
      moodSource: input.moodSource,
      moodIntensity: input.moodIntensity,
      location: input.location || '',
      tags: input.tags || [],
      favorite: Boolean(input.favorite),
      deleted: false,
      ai: input.ai,
    };
    const entries = this.read();
    entries.push(entry);
    this.write(entries);
    return entry;
  }

  update(id: string, patch: Partial<JournalEntry>): JournalEntry | null {
    const entries = this.read();
    const index = entries.findIndex((entry) => entry.id === id);
    if (index === -1) return null;
    const current = entries[index];
    const touchesContent = CONTENT_FIELDS.some((field) => field in patch);
    const next: JournalEntry = {
      ...current,
      ...patch,
      id: current.id,
      createdAt: current.createdAt,
      updatedAt: touchesContent ? new Date().toISOString() : current.updatedAt,
    };
    entries[index] = normalizeEntry(next);
    this.write(entries);
    return entries[index];
  }

  saveEntry(entry: JournalEntry): JournalEntry {
    const entries = this.read();
    const index = entries.findIndex((item) => item.id === entry.id);
    const normalized = normalizeEntry(entry);
    if (index === -1) entries.push(normalized);
    else entries[index] = normalized;
    this.write(entries);
    return normalized;
  }

  toggleFavorite(id: string): JournalEntry | null {
    const entries = this.read();
    const entry = entries.find((item) => item.id === id);
    if (!entry) return null;
    entry.favorite = !entry.favorite;
    this.write(entries);
    return entry;
  }

  softDelete(id: string): JournalEntry | null {
    const entries = this.read();
    const entry = entries.find((item) => item.id === id);
    if (!entry) return null;
    entry.deleted = true;
    entry.deletedAt = new Date().toISOString();
    this.write(entries);
    return entry;
  }

  restore(id: string): JournalEntry | null {
    const entries = this.read();
    const entry = entries.find((item) => item.id === id);
    if (!entry) return null;
    entry.deleted = false;
    delete entry.deletedAt;
    this.write(entries);
    return entry;
  }

  permanentlyDelete(id: string): JournalEntry | null {
    const entries = this.read();
    const index = entries.findIndex((item) => item.id === id);
    if (index === -1) return null;
    const [removed] = entries.splice(index, 1);
    this.write(entries);
    return removed;
  }

  getDateCounts(fromKey: string, toKeyValue: string): Record<string, number> {
    const counts: Record<string, number> = {};
    this.read().forEach((entry) => {
      if (entry.deleted) return;
      if (entry.diaryDate < fromKey || entry.diaryDate > toKeyValue) return;
      counts[entry.diaryDate] = (counts[entry.diaryDate] || 0) + 1;
    });
    return counts;
  }

  search(query: string, filters?: JournalFilters): JournalEntry[] {
    const normalizedQuery = normalizeSearchText(query);
    const activeFilters = filters || {};
    const dateFrom = activeFilters.dateFrom || '';
    const dateTo = activeFilters.dateTo || '';
    return this.read()
      .filter((entry) => !entry.deleted)
      .filter((entry) => {
        if (activeFilters.favoritesOnly && !entry.favorite) return false;
        if (activeFilters.mood && entry.mood !== activeFilters.mood) return false;
        if (dateFrom && entry.diaryDate < dateFrom) return false;
        if (dateTo && entry.diaryDate > dateTo) return false;
        if (activeFilters.mediaTypes && activeFilters.mediaTypes.length) {
          const hasMedia = entry.media.some((item) => activeFilters.mediaTypes!.indexOf(item.type) >= 0);
          if (!hasMedia) return false;
        }
        return true;
      })
      .filter((entry) => {
        if (!normalizedQuery) return true;
        const haystack = normalizeSearchText(
          [
            entry.title,
            entry.content,
            entry.location,
            entry.tags.join(' '),
            entry.diaryDate,
            entry.diaryDate.replace(/-/g, ''),
            entry.mood || '',
          ].join('\n')
        );
        return haystack.indexOf(normalizedQuery) !== -1;
      })
      .sort(sortNewestFirst);
  }

  getStats(): JournalStats {
    const entries = this.read().filter((entry) => !entry.deleted);
    const dates: Record<string, boolean> = {};
    const stats: JournalStats = {
      totalEntries: entries.length,
      writingDays: 0,
      favorites: 0,
      photos: 0,
      videos: 0,
      audio: 0,
      handwriting: 0,
    };
    entries.forEach((entry) => {
      dates[entry.diaryDate] = true;
      if (entry.favorite) stats.favorites += 1;
      entry.media.forEach((media) => {
        if (media.type === 'photo') stats.photos += 1;
        if (media.type === 'video') stats.videos += 1;
        if (media.type === 'audio') stats.audio += 1;
        if (media.type === 'handwriting') stats.handwriting += 1;
      });
    });
    stats.writingDays = Object.keys(dates).length;
    return stats;
  }

  replaceAll(entries: JournalEntry[]): void {
    this.write((entries || []).map(normalizeEntry));
  }

  clear(): void {
    this.write([]);
    this.clearDraft();
  }

  isPathReferenced(path: string): boolean {
    if (!path) return false;
    const referenced = this.read().some((entry) =>
      entry.media.some((item) => item.localPath === path || item.thumbPath === path)
    );
    if (referenced) return true;
    const draft = this.getDraft();
    if (!draft) return false;
    return draft.media.some((item) => item.localPath === path || item.thumbPath === path);
  }

  saveDraft(draft: JournalDraft): void {
    writeStorage(STORAGE_KEYS.draft, draft);
  }

  getDraft(): JournalDraft | null {
    return readStorage<JournalDraft | null>(STORAGE_KEYS.draft, null);
  }

  clearDraft(): void {
    try {
      wx.removeStorageSync(STORAGE_KEYS.draft);
    } catch (error) {
      // A missing draft is already the desired state.
    }
  }
}
