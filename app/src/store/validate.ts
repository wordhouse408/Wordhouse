import { BRICK_STATES } from '../engine/mastery';

// Checks a progress file before it is imported (AR-3). A bad file is refused and nothing changes.
export function validateProfile(v: unknown): string[] {
  const errs: string[] = [];
  if (!v || typeof v !== 'object' || Array.isArray(v)) return ['The file does not hold a progress record.'];
  const p = v as Record<string, unknown>;
  if (typeof p.version !== 'number') errs.push('Missing version number.');
  const w = p.wallet as Record<string, unknown> | undefined;
  if (!w || typeof w !== 'object') errs.push('Missing wallet.');
  else for (const k of ['coins', 'bricks', 'xp']) if (typeof w[k] !== 'number' || (w[k] as number) < 0) errs.push(`Wallet ${k} is not a valid number.`);
  if (!p.words || typeof p.words !== 'object' || Array.isArray(p.words)) errs.push('Missing word progress.');
  else
    for (const [sense, r] of Object.entries(p.words as Record<string, unknown>)) {
      const rec = r as Record<string, unknown>;
      if (!rec || typeof rec !== 'object' || !BRICK_STATES.includes(rec.state as never)) {
        errs.push(`Word "${sense}" has an unknown state.`);
        break;
      }
    }
  for (const k of ['lessons', 'missions', 'sessions', 'runs']) if (p[k] !== undefined && (typeof p[k] !== 'object' || Array.isArray(p[k]))) errs.push(`"${k}" is not valid.`);
  return errs;
}
