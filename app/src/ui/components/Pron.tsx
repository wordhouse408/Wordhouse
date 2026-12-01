import type { Word } from '../../content/types';

/** Written pronunciation: IPA in your accent (US or UK), then an easy "say it like" spelling. */
export function Pron({ w, accent }: { w: Word; accent: 'us' | 'uk' }) {
  if (!w.pron) return null;
  return (
    <span className="pron" aria-label={`Pronunciation: ${w.pron.say}`}>
      <span className="ipa" title={accent === 'uk' ? 'British' : 'American'}>
        {accent === 'uk' ? w.pron.uk : w.pron.us}
      </span>
      <span className="say">{w.pron.say}</span>
    </span>
  );
}
