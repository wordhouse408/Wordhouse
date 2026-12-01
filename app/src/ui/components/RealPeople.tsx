import type { Word } from '../../content/types';
import { useLearner } from '../../store/learner';

// Videos tab: real people on YouTube saying the word, found by YouGlish.
// Shaik still saw no videos with YouGlish's script widget (1 Dec), so the player is now YouGlish's own embed page
// in a plain iframe with a fixed size: no script to load, no timeout, nothing that can leave it zero-sized.
// YouGlish's own buttons inside the player go to the next person, replay and change speed.

export function RealPeople({ w }: { w: Word }) {
  const accent = useLearner((s) => s.profile.settings.accent);
  const q = encodeURIComponent(w.word);
  const src = `https://youglish.com/pronounce/${q}/english/${accent}/emb=1&e_id=yg-${w.id}&e_comp=255&e_rest_mode=1&e_cap_size=20`;
  return (
    <div className="tabbody real">
      <iframe
        key={`${w.sense}-${accent}`}
        className="yg-frame"
        title={`Real people saying ${w.word}`}
        src={src}
        allow="autoplay; encrypted-media; fullscreen"
        allowFullScreen
        loading="lazy"
      />
      <p className="from">
        Real clips from YouTube, found by YouGlish. Use the buttons under the video for the next person. Each video belongs to its owner and is protected by copyright.{' '}
        <a href={`https://youglish.com/pronounce/${q}/english/${accent}`} target="_blank" rel="noreferrer">
          Open on YouGlish
        </a>
      </p>
    </div>
  );
}
