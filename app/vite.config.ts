import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Built into ../next so the test link sits beside the live app. Content JSON is served from ./content/.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: '../next', emptyOutDir: true },
  test: { globals: true, environment: 'node' },
});
