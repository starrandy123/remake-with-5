// dev + sheet helper for the WHOLE-FRAME round: one late PERFECT throw on the held clock (real taps), TURNED, a still at each asked time after RELEASE (the burst's first frame).
//   node tools/world_shots.mjs <outDir> [w h] [plant] [times, comma list, seconds after release; default pre,0.05,0.15,0.35,2,5,7,8.3]
// "pre" = 0.4 s before release (the thrower on the ground, the meter up). Writes <outDir>/s_<t>.png and measures.json (the ruler's reading of each, tools/world_measure.mjs).
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path';
const [outDir, w = 1280, h = 720, plant = '', timesArg] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const times = (timesArg || 'pre,0.05,0.15,0.35,2,5,7,8.3').split(',');
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(url + `index.html?clock=held&save=late&maxdpr=1${plant ? '&plant=' + plant : ''}`); await p.waitForFunction('window.__ready');
const F = 1000 / 60, adv = (ms, r) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]), egg = () => p.evaluate(() => window.__egg);
for (let i = 0; i < 8; i++) await adv(F, true);
const tb = await p.evaluate(() => window.__bounds('#toss')); await p.touchscreen.tap(tb.x + tb.w / 2, tb.y + tb.h / 2);
let tapped = false, pre = false; const want = new Map(times.filter((t) => t !== 'pre').map((t) => [+t, false])); const rows = [];
for (let i = 0; i < 4000; i++) {
  const e = await egg();
  if (!tapped && e.state === 'meter' && e.marker >= 0.93) { const bx = await p.evaluate(() => window.__bounds('#bar')); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); tapped = true; }
  if (times.includes('pre') && !pre && e.state === 'heave' && e.clock - e.tapAt >= 0.4) { pre = true; await adv(0, true); await p.screenshot({ path: path.join(outDir, 's_pre.png') }); rows.push({ t: 'pre', alt: e.alt, state: e.state }); }
  if (e.relT != null && (e.state === 'burst' || e.state === 'up' || e.state === 'down' || e.state === 'crack')) for (const [t, done] of want) if (!done && e.relT >= t - 1e-6) { want.set(t, true); await adv(0, true); await p.screenshot({ path: path.join(outDir, `s_${t}.png`) }); const e2 = await egg(); rows.push({ t, alt: +e2.alt.toFixed(3), state: e2.state, zone: e2.zname, dist: e2.dist, egg: e2.eggScreen, eggW: e2.eggWidthPx, vw: e2.vw, vh: e2.vh }); }
  if ([...want.values()].every(Boolean) && (!times.includes('pre') || pre)) break;
  await adv(F, false);
}
fs.writeFileSync(path.join(outDir, 'rows.json'), JSON.stringify(rows, null, 1)); console.log(JSON.stringify(rows)); await b.close(); server.close();
