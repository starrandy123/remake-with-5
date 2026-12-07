import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
// public/ holds the 18 .glb meshes (Forma OUTPUT) and the 2 capsule .vox.json files the page fetches at run time; vite copies it to the site root.
export default defineConfig({
  root: here,
  base: './',
  publicDir: path.resolve(here, 'public'),
  cacheDir: path.resolve(here, '.vite-cache'),
  server: { port: 5291, host: 'localhost', strictPort: false },
  build: { target: 'esnext', outDir: path.resolve(here, 'dist'), emptyOutDir: true },
});
