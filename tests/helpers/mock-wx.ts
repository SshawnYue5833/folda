export function installWxMock() {
  const store = new Map<string, unknown>();
  const wxMock = {
    getStorageSync(key: string) {
      return store.has(key) ? store.get(key) : '';
    },
    setStorageSync(key: string, value: unknown) {
      store.set(key, value);
    },
    removeStorageSync(key: string) {
      store.delete(key);
    },
    getStorageInfoSync() {
      return { keys: Array.from(store.keys()), currentSize: 1, limitSize: 10240 };
    },
  };
  (globalThis as any).wx = wxMock;
  return { store, wx: wxMock };
}
