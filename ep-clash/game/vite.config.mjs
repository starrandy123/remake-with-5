import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  resolve: { dedupe: ['three'] },
  root: here, base: './', cacheDir: path.join(here, '../.vite-cache-game'),
  server: { port: 5292, host: '127.0.0.1', strictPort: false, fs: { strict: false } },
  build: { target: 'esnext', outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
