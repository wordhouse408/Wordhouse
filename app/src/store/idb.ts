import { localAdapter, type StorageAdapter } from './storage';

// IndexedDB storage (B-35). Browsers give IndexedDB far more room than localStorage (usually hundreds of MB
// instead of ~5 MB), so large profiles keep saving as content grows.
//
// The store needs synchronous reads, so this adapter loads everything into memory once at start-up
// (openIdbAdapter), answers reads from memory, and writes through to IndexedDB in the background.
// localStorage keeps a mirror copy while it fits, so older builds and a blocked IndexedDB still work.
// Other open tabs are told about changes through a BroadcastChannel (and the normal storage event).

const DB = 'skillmansion';
const STORE = 'kv';
const PREFIX = 'skillmansion';

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}

async function openDb(): Promise<IDBDatabase> {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  return req(r);
}

export interface IdbAdapter extends StorageAdapter {
  kind: 'indexeddb' | 'localstorage';
  /** Resolves when every pending write has reached IndexedDB. */
  flush(): Promise<void>;
}

export async function openIdbAdapter(): Promise<IdbAdapter> {
  let db: IDBDatabase;
  try {
    if (typeof indexedDB === 'undefined') throw new Error('no IndexedDB');
    db = await openDb();
  } catch {
    return { ...localAdapter, kind: 'localstorage', flush: async () => {} };
  }
  const mem = new Map<string, string>();
  let pending: Promise<unknown> = Promise.resolve();
  function put(k: string, v: string) {
    pending = pending.then(() => req(db.transaction(STORE, 'readwrite').objectStore(STORE).put(v, k))).catch(() => undefined);
    return pending;
  }
  // 1. Everything already in IndexedDB.
  const tx = db.transaction(STORE, 'readonly');
  const [keys, vals] = await Promise.all([req(tx.objectStore(STORE).getAllKeys()), req(tx.objectStore(STORE).getAll())]);
  keys.forEach((k, i) => mem.set(String(k), String(vals[i])));
  // 2. Anything newer in localStorage (older builds, other tabs, or the first run) is copied in once.
  for (const k of localAdapter.keys()) {
    if (!k.startsWith(PREFIX) && !k.startsWith('wordhouse')) continue;
    const v = localAdapter.get(k);
    if (v === null) continue;
    const mine = mem.get(k);
    if (mine === undefined || newer(v, mine)) {
      mem.set(k, v);
      void put(k, v);
    }
  }

  const chan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('skillmansion-storage') : null;

  return {
    kind: 'indexeddb',
    get: (k) => mem.get(k) ?? null,
    set(k, v) {
      mem.set(k, v);
      void put(k, v);
      localAdapter.set(k, v); // mirror while it fits; failure here is fine because IndexedDB has it
      chan?.postMessage({ k, v });
      return true;
    },
    keys: () => [...mem.keys()],
    onExternalChange(fn) {
      const onMsg = (e: MessageEvent<{ k: string; v: string }>) => {
        mem.set(e.data.k, e.data.v);
        fn(e.data.k, e.data.v);
      };
      chan?.addEventListener('message', onMsg);
      const offLocal = localAdapter.onExternalChange((k, v) => {
        if (v !== null) mem.set(k, v);
        fn(k, v);
      });
      return () => {
        chan?.removeEventListener('message', onMsg);
        offLocal();
      };
    },
    flush: () => pending.then(() => undefined),
  };
}

/** For profile JSON: the copy with the higher save revision wins. Other values: keep IndexedDB's. */
function newer(a: string, b: string): boolean {
  try {
    const ra = JSON.parse(a)?.rev, rb = JSON.parse(b)?.rev;
    return typeof ra === 'number' && typeof rb === 'number' && ra > rb;
  } catch {
    return false;
  }
}

let active: StorageAdapter = localAdapter;
/** The adapter the store uses. main.tsx sets it to IndexedDB before the app loads. */
export const storageRef = {
  get: () => active,
  set: (a: StorageAdapter) => (active = a),
};
