import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Strut V2 builds into dist/v2 next to V1, so it's served at /strutgame/v2/.
// Run from the repo root: vite build --config v2/vite.config.ts
export default defineConfig({
  root: 'v2',
  base: './',
  plugins: [react()],
  publicDir: 'public',
  build: { outDir: '../dist/v2', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { port: 5174 },
});
