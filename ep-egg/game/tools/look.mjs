// the ten LOOK FRAMES for the orchestrator: real input on the held clock, 390x844 at deviceScaleFactor 3 (1170x2532). node game/tools/look.mjs <outdir>
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path';
const out = path.resolve(process.argv[2] || '../reel/capture/look'); fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const F = 1000 / 60;
async function open(w, h, q) { const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(url + 'index.html?clock=held&maxdpr=3&' + q); await p.waitForFunction('window.__ready'); return { ctx, p }; }
const adv = (p, ms, r = false) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]);
const egg = (p) => p.evaluate(() => window.__egg);
const tap = async (p, sel) => { const bx = await p.evaluate((s) => window.__bounds(s), sel); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); };
const snap = async (p, name) => { await adv(p, 0, true); await p.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
async function until(p, f, max = 600) { for (let i = 0; i < max; i++) { await adv(p, F); if (f(await egg(p))) return true; } return false; }
// 01 yard, 02 meter+PERFECT, 08 crack, 09 train (fresh level-0 page)
{ const { ctx, p } = await open(390, 844, ''); await adv(p, 500); await snap(p, '01_yard');
  await tap(p, '#toss'); await until(p, (e) => e.marker >= 0.93); await tap(p, '#bar'); await adv(p, F * 5); await snap(p, '02_meter_perfect'); await ctx.close(); }
{ const { ctx, p } = await open(390, 844, 'save=late'); await adv(p, 200); await tap(p, '#toss'); await until(p, (e) => e.marker >= 0.93); await tap(p, '#bar');
  const want = [[0.5, '03_rooftops'], [1.5, '04_cloud_shelf'], [2.5, '05_thin_blue'], [3.5, '06_moonside'], [4.5, '07_fizz']]; let k = 0;
  for (let i = 0; i < 1500 && k < want.length; i++) { await adv(p, F); const e = await egg(p); if (e.state === 'up' && e.alt >= want[k][0]) { await snap(p, want[k][1]); k++; } }
  await until(p, (e) => e.state === 'crack', 1500); await adv(p, F * 6); await snap(p, '08_crack'); await ctx.close(); }
{ const { ctx, p } = await open(390, 844, ''); await adv(p, 300); const bx = await p.evaluate(() => window.__bounds('#train')); await p.mouse.move(bx.x + bx.w / 2, bx.y + bx.h / 2); await p.mouse.down();
  await until(p, (e) => e.xpFloats >= 2, 300); await adv(p, F * 14); await snap(p, '09_train'); await p.mouse.up(); await ctx.close(); }
{ const { ctx, p } = await open(844, 390, 'save=late'); await adv(p, 200); await tap(p, '#toss'); await until(p, (e) => e.marker >= 0.93); await tap(p, '#bar');
  await until(p, (e) => e.state === 'up' && e.alt >= 1.55, 1500); await snap(p, '10_turned_flight'); await ctx.close(); }
await b.close(); server.close();
