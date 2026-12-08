import { defineConfig } from 'vite';
export default defineConfig({
  resolve: { dedupe: ['three'] },
  cacheDir: '.vite-cache',
  server: { port: 5291, host: '127.0.0.1', strictPort: false, fs: { strict: false } },
  build: { target: 'esnext' },
});
