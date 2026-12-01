// The storage layer (AR-1). The learning engines and the store never touch browser storage directly,
// so a secure server can replace this later without rewriting them.
//
// Today: localStorage. A profile for the current 1,811 words stays well under 1 MB. At about 10,500 words
// with full histories it can approach the ~5 MB browser limit, so the plan is to move this adapter to
// IndexedDB (same interface) before content grows past ~5,000 words. See the Tracker, B-35.

export interface StorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): boolean; // false when the browser refuses (full or blocked)
  keys(): string[];
  /** Called when another open tab changes a key. Returns an unsubscribe function. */
  onExternalChange(fn: (key: string, value: string | null) => void): () => void;
}

export const localAdapter: StorageAdapter = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  keys() {
    try {
      return Object.keys(localStorage);
    } catch {
      return [];
    }
  },
  onExternalChange(fn) {
    if (typeof window === 'undefined') return () => {};
    const on = (e: StorageEvent) => e.key && fn(e.key, e.newValue);
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  },
};

/** In-memory adapter for tests. */
export function memoryAdapter(init: Record<string, string> = {}): StorageAdapter & { data: Record<string, string> } {
  const data = { ...init };
  return {
    data,
    get: (k) => (k in data ? data[k] : null),
    set: (k, v) => ((data[k] = v), true),
    keys: () => Object.keys(data),
    onExternalChange: () => () => {},
  };
}

/** Keep a copy of a value under a backup key, once. Old saves are copied before migration (AR-2). */
export function backupOnce(s: StorageAdapter, key: string, backupKey: string): boolean {
  const v = s.get(key);
  if (v === null || s.get(backupKey) !== null) return false;
  return s.set(backupKey, v);
}
