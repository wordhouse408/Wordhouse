import type { ReactNode } from 'react';

export function Loading({ what = 'Loading' }: { what?: string }) {
  return (
    <div className="status" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      {what}…
    </div>
  );
}

export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="status error" role="alert">
      <p>Something went wrong: {message}</p>
      <p>Your progress is safe. It is saved on this device.</p>
      {retry && (
        <button className="btn" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="status empty">{children}</div>;
}

/** Shown for parts of today's app not moved yet. It never pretends to work. */
export function NotYet({ what, release }: { what: string; release: string }) {
  return (
    <div className="card notyet">
      <b>{what}</b>
      <p>
        This moves into the new app in {release}. Until then it works in the current app at{' '}
        <a href="https://wordhouse408.github.io/Wordhouse/" target="_blank" rel="noreferrer">
          wordhouse408.github.io/Wordhouse
        </a>
        .
      </p>
    </div>
  );
}
