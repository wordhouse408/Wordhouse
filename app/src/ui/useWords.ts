import { useMemo } from 'react';
import { useContent } from '../content/load';
import type { District, Level, NuanceSet, Word } from '../content/types';

export interface WordIndex {
  words: Word[];
  bySense: Map<string, Word>;
  levels: Level[];
  districts: District[];
  districtById: Map<string, District>;
  nuance: Map<string, NuanceSet>;
  emptyLevels: Level['id'][];
}

/** Words, levels and districts together, with lookups. Returns loading and error states for the screens. */
export function useWords() {
  const w = useContent('words.json');
  const l = useContent('levels.json');
  const d = useContent('districts.json');
  const n = useContent('nuance.json');
  const index = useMemo<WordIndex | null>(() => {
    if (!w.data || !l.data || !d.data || !n.data) return null;
    const ids = new Set(d.data.map((x) => x.level));
    const live = w.data.filter((x) => x.review === 'published'); // drafts and retired words never reach learners
    return {
      words: live,
      bySense: new Map(live.map((x) => [x.sense, x])),
      levels: l.data,
      districts: d.data,
      districtById: new Map(d.data.map((x) => [x.id, x])),
      nuance: new Map(n.data.map((x) => [x.id, x])),
      emptyLevels: l.data.filter((x) => !ids.has(x.id)).map((x) => x.id),
    };
  }, [w.data, l.data, d.data, n.data]);
  return {
    index,
    error: w.error || l.error || d.error || n.error,
    retry: () => {
      w.retry();
      l.retry();
      d.retry();
      n.retry();
    },
  };
}
