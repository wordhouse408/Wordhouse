import { href } from '../router';

export interface Crumb {
  label: string;
  path?: string[];
}

/** Where am I: Learn › Vocabulary › Intermediate › Emotions › Mission 4 */
export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="You are here">
      <ol>
        {items.map((c, i) => (
          <li key={i}>
            {c.path && i < items.length - 1 ? <a href={href(c.path)}>{c.label}</a> : <span aria-current={i === items.length - 1 ? 'page' : undefined}>{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
