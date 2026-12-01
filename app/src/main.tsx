import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { openIdbAdapter } from './store/idb';
import { storageRef } from './store/idb';
import './ui/styles.css';

// Open the big IndexedDB storage first, then load the app (the store reads the saved profile on load).
(async () => {
  try {
    storageRef.set(await openIdbAdapter());
  } catch {
    /* stays on localStorage */
  }
  const { App } = await import('./ui/App');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
})();
