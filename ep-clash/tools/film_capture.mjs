// node tools/film_capture.mjs <page: replay|assemble|paths> <outDir> [--w 1920] [--h 1080] [--from 0] [--to 300] [--step 1] [--replay demo_raid] [--cam wide|close|follow] [--dpr 1] [--q "extra=1"]
// Renders frames [from, to] of a film page on the MANUAL CLOCK (a fixed 1/60 s a frame, no real time) to PNGs, at any resolution.
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js'));
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const a = process.argv.slice(2); const page = a[0] || 'replay', outDir = path.resolve(a[1] || 'out'); const opt = { w: 1920, h: 1080, from: 0, to: 300, step: 1, replay: 'demo_raid', cam: 'wide', dpr: 1, q: '', hud: '' };
for (let i = 2; i < a.length; i += 2) opt[a[i].replace(/^--/, '')] = a[i + 1];
fs.mkdirSync(outDir, { recursive: true });
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' }); await server.listen();
const base = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +opt.w, height: +opt.h }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('pageerror', String(e)));
const url = `${base}/film/${page}.html?${page === "assemble" ? "" : `replay=${opt.replay}`}&w=${opt.w}&h=${opt.h}&cam=${opt.cam}&dpr=${opt.dpr}${opt.hud !== '' ? `&hud=${opt.hud}` : ''}${opt.q ? '&' + opt.q : ''}`;
await p.goto(url); await p.waitForFunction('window.__ready===true', null, { timeout: 180000 });
let cur = await p.evaluate('window.__game.frameNo'); const from = +opt.from, to = +opt.to, step = +opt.step; let n = 0;
for (let f = from; f <= to; f += step) { const adv = f - cur; if (adv > 0) await p.evaluate(([k]) => window.__advance(k, false), [adv]); cur = f; await p.evaluate(() => window.__advance(1, true)); cur += 1;
  await p.screenshot({ path: path.join(outDir, `f${String(f).padStart(6, '0')}.png`) }); n++; }
console.log(`${n} frames -> ${outDir}`); await b.close(); await server.close(); process.exit(0);
