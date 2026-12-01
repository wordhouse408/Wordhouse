import { useState } from 'react';
import { useContent } from '../../content/load';
import type { MansionItem } from '../../content/types';
import { xpLevel } from '../../engine/rewards';
import { useLearner } from '../../store/learner';
import { ErrorBox, Loading } from '../components/Status';
import { href } from '../router';

// My estate: every brick you earn by proving a word builds your house; coins buy furniture.
// Rooms open as your XP level grows. Nothing here can be bought with mastery: only with what you earned.

const HOUSE_STAGES = [0, 10, 25, 50, 100, 200];

export function Estate() {
  const c = useContent('mansion.json');
  const p = useLearner((s) => s.profile);
  const buy = useLearner((s) => s.buy);
  const [room, setRoom] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  if (c.error) return <ErrorBox message={c.error} retry={c.retry} />;
  if (!c.data) return <Loading what="Opening your estate" />;
  const m = c.data;
  const lvl = xpLevel(p.wallet.xp);
  const bricks = p.wallet.earned.bricks;
  const stage = HOUSE_STAGES.filter((n) => bricks >= n).length - 1;
  const nextAt = HOUSE_STAGES[stage + 1];
  const current = m.rooms.find((r) => r.id === room) ?? m.rooms[0];
  const open = lvl >= current.unlock;
  const items = m.items.filter((i) => i.room === current.id);

  return (
    <>
      <h1>My estate</h1>
      <div className="house-card">
        <div className="house-art" aria-hidden="true">
          {['🏚️', '🛖', '🏠', '🏡', '🏘️', '🏰'][stage]}
        </div>
        <div>
          <b>{m.libraryStages[stage] ?? 'Your house'}</b>
          <p className="muted">
            🧱 {bricks} bricks laid. {nextAt ? `${nextAt - bricks} more to the next stage.` : 'Fully built!'} You get a brick each time you prove a word.
          </p>
          <div className="bar">
            <i style={{ width: `${nextAt ? ((bricks - HOUSE_STAGES[stage]) / (nextAt - HOUSE_STAGES[stage])) * 100 : 100}%` }} />
          </div>
        </div>
      </div>

      <div className="room-tabs" role="tablist" aria-label="Rooms">
        {m.rooms.map((r) => (
          <button key={r.id} role="tab" aria-selected={r.id === current.id} className={r.id === current.id ? 'on' : ''} onClick={() => (setRoom(r.id), setMsg(null))}>
            {lvl >= r.unlock ? '' : '🔒 '}
            {r.name}
          </button>
        ))}
      </div>

      <div className="room" style={{ ['--wall' as string]: current.wall, ['--floor' as string]: current.floor }} aria-label={`${current.name}${open ? '' : ', locked'}`}>
        {open ? (
          items
            .filter((i) => p.mansion.owned.includes(i.id))
            .map((i) => <Placed key={i.id} item={i} />)
        ) : (
          <div className="room-lock">
            🔒 Opens at level {current.unlock}. You are level {lvl}.
          </div>
        )}
      </div>
      {msg && <p role="status">{msg}</p>}

      {open && (
        <>
          <h2>Furniture for the {current.name.toLowerCase()}</h2>
          <div className="shop">
            {items.map((i) => {
              const owned = p.mansion.owned.includes(i.id);
              return (
                <div key={i.id} className={`shop-item ${owned ? 'owned' : ''}`}>
                  <svg viewBox={i.svg.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: i.svg.body }} />
                  <b>{i.name}</b>
                  {owned ? (
                    <span className="tag ok">In your room</span>
                  ) : (
                    <button
                      className="btn"
                      disabled={p.wallet.coins < i.price}
                      onClick={() => setMsg(buy(i.id, { coins: i.price }) ? `${i.name} added to your ${current.name.toLowerCase()}!` : 'Not enough coins yet.')}
                    >
                      🪙 {i.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <h2>Milestones</h2>
      <ul className="milestones">
        {m.milestones.map((x) => {
          const got = p.mansion.milestones.includes(x.id);
          return (
            <li key={x.id} className={got ? 'ok' : ''}>
              <span aria-hidden="true">{got ? '🏅' : '○'}</span> {x.label} <span className="muted">· 🪙 {x.reward}</span>
            </li>
          );
        })}
      </ul>
      <p className="muted">
        Earn coins in <a href={href(['learn', 'vocab'])}>missions</a>, lessons and <a href={href(['games'])}>games</a>.
      </p>
    </>
  );
}

function Placed({ item: i }: { item: MansionItem }) {
  return (
    <svg
      className="placed"
      viewBox={i.svg.viewBox}
      style={{ left: `${i.x}%`, top: `${i.y}%`, width: `${i.w}%` }}
      role="img"
      aria-label={i.name}
      dangerouslySetInnerHTML={{ __html: i.svg.body }}
    />
  );
}
