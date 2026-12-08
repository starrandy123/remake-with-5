// The full-size shots in game/shots/: node tools/make_shots.mjs
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const OUT = path.join(EP, 'game/shots'); fs.mkdirSync(OUT, { recursive: true });
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js')); const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' }); await server.listen(); const base = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const SHOTS = [
  { name: '01_opening_1920x1080', w: 1920, h: 1080, q: '', frames: 90 },
  { name: '02_opening_1080x1920', w: 1080, h: 1920, q: '', frames: 90 },
  { name: '03_first_tower_fires', w: 1920, h: 1080, q: 'replay=demo_raid&zoom=0.46&tx=11&tz=17', frames: 63 },
  { name: '04_building_mid_crumble', w: 1920, h: 1080, q: 'replay=demo_raid&zoom=0.5&tx=9&tz=16', frames: 564 },
  { name: '05_keg_blast', w: 1920, h: 1080, q: 'replay=demo_raid&zoom=0.5&tx=15&tz=19', frames: 2459 },
  { name: '06_results_card', w: 1920, h: 1080, q: 'replay=demo_raid', frames: 'end' },
  { name: '07_debug_paths', w: 1920, h: 1080, q: 'replay=demo_raid&debug=paths&hud=0&zoom=0.62&tx=15&tz=17', frames: 2230 },
  { name: '08_results_card_phone', w: 390, h: 844, dpr: 2, touch: true, q: 'replay=demo_raid', frames: 'end' },
  { name: '10_opening_tap_fire', w: 1920, h: 1080, q: 'replay=opening', frames: 112 },
  { name: '11_crumble_dust', w: 1920, h: 1080, q: 'replay=demo_raid', frames: 584 },
  { name: '13_dust_fixed', w: 1920, h: 1080, q: 'replay=demo_raid', frames: [566, 590, 626], crop: [250, 80, 900, 560] },
  { name: '09_phone_playing', w: 390, h: 844, dpr: 2, touch: true, q: 'replay=demo_raid&zoom=0.55&tx=12&tz=18', frames: 2459 },
];
const only = process.argv.slice(2);
for (const s of SHOTS) { if (only.length && !only.some((o) => s.name.startsWith(o))) continue;
  const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr || 1, ...(s.touch ? { hasTouch: true, isMobile: true } : {}) }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('pageerror', String(e)));
  await p.goto(`${base}/game/index.html?manual=1&dpr=${s.dpr || 1}&${s.q}`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 }); await p.waitForTimeout(400);
  if (Array.isArray(s.frames)) { const tiles = []; for (const f of s.frames) { await p.evaluate((n) => { const k = n - window.__game.frameNo; if (k > 0) window.__advance(k, false); window.__advance(1, true); }, f); await p.waitForTimeout(250); const pf = path.join(OUT, `_t${f}.png`); await p.screenshot({ path: pf, clip: { x: s.crop[0], y: s.crop[1], width: s.crop[2], height: s.crop[3] } }); tiles.push(pf); }
    const { spawnSync } = await import('node:child_process'); spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...tiles.flatMap((t) => ['-i', t]), '-filter_complex', `hstack=inputs=${tiles.length}`, path.join(OUT, s.name + '.png')]); for (const t of tiles) fs.unlinkSync(t); console.log(s.name); await ctx.close(); continue; }
  if (s.frames === 'end') { for (let i = 0; i < 80; i++) { await p.evaluate(() => window.__advance(300, false)); if (await p.evaluate(() => !!window.__result)) break; } await p.evaluate(() => window.__advance(150, false)); await p.waitForTimeout(900); await p.evaluate(() => window.__advance(2, true)); }
  else { await p.evaluate((n) => { const k = n - window.__game.frameNo; if (k > 0) window.__advance(k, false); window.__advance(1, true); }, s.frames); }
  await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, s.name + '.png') }); console.log(s.name); await ctx.close(); }
await b.close(); await server.close(); process.exit(0);
