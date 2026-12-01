import { useEffect, useState } from 'react';
import type { ContentFiles } from './types';

// Loads content JSON once per file and shares it. Screens get {data, error, loading} so every screen has loading and error states.
type Name = keyof ContentFiles;
const cache = new Map<Name, Promise<unknown>>();

export function loadContent<N extends Name>(name: N): Promise<ContentFiles[N]> {
  if (!cache.has(name)) {
    const p = fetch(`./content/${name}`).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${name} (${r.status})`);
      return r.json();
    });
    p.catch(() => cache.delete(name)); // allow a retry after a failure
    cache.set(name, p);
  }
  return cache.get(name) as Promise<ContentFiles[N]>;
}

export interface Loaded<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  retry: () => void;
}

export function useContent<N extends Name>(name: N): Loaded<ContentFiles[N]> {
  const [data, setData] = useState<ContentFiles[N] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setError(null);
    loadContent(name).then(
      (d) => live && setData(d),
      (e: Error) => live && setError(e.message),
    );
    return () => {
      live = false;
    };
  }, [name, attempt]);
  return { data, error, loading: !data && !error, retry: () => setAttempt((a) => a + 1) };
}
