import { useEffect, useState } from 'react';

// Hash routes work on GitHub Pages and keep the browser Back button working.
// "#/learn/vocab/basic?word=apple%231" → path ["learn","vocab","basic"], query {word:"apple#1"}.

export interface Route {
  path: string[];
  query: Record<string, string>;
  raw: string;
}

export function parse(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/today';
  const [p, q = ''] = raw.split('?');
  const path = p.split('/').filter(Boolean).map(decodeURIComponent);
  const query: Record<string, string> = {};
  new URLSearchParams(q).forEach((v, k) => (query[k] = v));
  return { path: path.length ? path : ['today'], query, raw };
}

export function href(path: string[], query: Record<string, string | undefined> = {}): string {
  const q = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => v !== undefined && q.set(k, v));
  const qs = q.toString();
  return '#/' + path.map(encodeURIComponent).join('/') + (qs ? '?' + qs : '');
}

export const go = (path: string[], query: Record<string, string | undefined> = {}) => {
  location.hash = href(path, query);
};

/** Open a word card on top of the current screen. Closing it returns to exactly where you were. */
export function withWord(r: Route, sense: string | null): string {
  const q: Record<string, string | undefined> = { ...r.query, word: sense ?? undefined };
  return href(r.path, q);
}

export function useRoute(): Route {
  const [r, setR] = useState(() => parse(location.hash));
  useEffect(() => {
    const on = () => setR(parse(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}
