import { href } from '../router';

export interface Crumb {
  label: string;
  path?: string[];
}

/**
 * One clear Back button to the screen above (Shaik, 1 Dec: "I'm not able to go back").
 * The trail Learn › Vocabulary › Starter stays in the code, but only the step back is shown.
 */
export function Crumbs({ items }: { items: Crumb[] }) {
  const up = [...items.slice(0, -1)].reverse().find((c) => c.path);
  if (!up?.path) return null;
  const home = up.path.length === 1 && up.path[0] === 'learn';
  return (
    <nav className="crumbs" aria-label="Back">
      <a className="back-btn" href={href(home ? ['home'] : up.path)}>
        <span aria-hidden="true">‹</span> {home ? 'Home' : up.label}
      </a>
    </nav>
  );
}
