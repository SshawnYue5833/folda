import { safeJsonParse } from '../utils/text';

export const STORAGE_KEYS = {
  journal: 'folda.journal.v1',
  moods: 'folda.moods.v1',
  settings: 'folda.settings.v1',
  session: 'folda.session.v1',
  loggedOut: 'folda.loggedout.v1',
  draft: 'folda.draft.v1',
  companion: 'folda.companion.v1',
  seeded: 'folda.seeded.v1',
  locale: 'folda.locale.v1',
} as const;

export class StorageError extends Error {
  code: string;

  constructor(message: string, code = 'storage') {
    super(message);
    this.name = 'StorageError';
    this.code = code;
  }
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = wx.getStorageSync(key);
    if (value === '' || value === null || value === undefined) return fallback;
    return safeJsonParse<T>(value, fallback);
  } catch (error) {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    wx.setStorageSync(key, JSON.stringify(value));
  } catch (error) {
    const message = String((error as any)?.errMsg || (error as any)?.message || error || '');
    const isQuota = /quota|exceed|full|space/i.test(message);
    throw new StorageError(message || 'Unable to write local storage', isQuota ? 'quota' : 'write');
  }
}

export function removeStorage(key: string): void {
  try {
    wx.removeStorageSync(key);
  } catch (error) {
    // Removing an already-missing key is harmless.
  }
}

export function getStorageInfoSafe(): { currentSize: number; limitSize: number; keys: string[] } {
  try {
    const info = wx.getStorageInfoSync();
    return {
      currentSize: info.currentSize || 0,
      limitSize: info.limitSize || 0,
      keys: info.keys || [],
    };
  } catch (error) {
    return { currentSize: 0, limitSize: 0, keys: [] };
  }
}

export function clearFoldaStorage(keys?: string[]): void {
  const target = keys && keys.length ? keys : Object.values(STORAGE_KEYS);
  target.forEach((key) => removeStorage(key));
}
