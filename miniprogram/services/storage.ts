// Thin-safe wrapper over wx storage & filesystem
export function getJSON<T>(key: string, fallback: T): T {
  try {
    const raw = wx.getStorageSync(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (e) {
    return fallback;
  }
}

export function setJSON(key: string, value: unknown): boolean {
  try {
    wx.setStorageSync(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    wx.removeStorageSync(key);
  } catch (e) {
    /* ignore */
  }
}

export function fsm(): any {
  return wx.getFileSystemManager();
}

export const USER_DATA_PATH: string = wx.env.USER_DATA_PATH;
