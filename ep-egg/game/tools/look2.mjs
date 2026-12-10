// phase 2 LOOK FRAMES (390x844 at deviceScaleFactor 3 = 1170x2532; 16 is 844x390): real input on the held clock. node game/tools/look2.mjs <outdir>
// 11 mid-roll silhouette, 12 a LUCKY! reveal (?save=late&seed=33: the pure roll gives Fizzle at 1 in 104), 13 a GOLD reveal (?save=late&seed=100: gold Orbit), 14 the full pen on the ground view, 16 the turned pen. (15 is stage.html?lineup=1: node game/tools/lineup_shot.mjs)
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path';
const out = path.resolve(process.argv[2] || '../reel/capture/look'); fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const F = 1000 / 60;
async function open(w, h, q) { const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(url + 'index.html?clock=held&maxdpr=3&' + q); await p.waitForFunction('window.__ready'); return { ctx, p }; }
const adv = (p, ms, r = false) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]); const egg = (p) => p.evaluate(() => window.__egg);
const tap = async (p, sel) => { const bx = await p.evaluate((s) => window.__bounds(s), sel); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); };
const snap = async (p, name) => { await adv(p, 0, true); await p.screenshot({ path: `${out}/${name}.png` }); console.log('shot', name); };
async function until(p, f, max = 3000) { for (let i = 0; i < max; i++) { await adv(p, F); const e = await egg(p); if (f(e)) return e; } return null; }
const throwIt = async (p) => { await tap(p, '#toss'); await until(p, (e) => e.marker >= 0.93); await tap(p, '#bar'); };
// 11 mid-roll silhouette (a fresh level-0 throw)
{ const { ctx, p } = await open(390, 844, 'seed=5'); await adv(p, 300); await throwIt(p); const e0 = await until(p, (e) => e.state === 'hatch'); const t0 = e0.clock; await until(p, (e) => e.clock - t0 >= 1.05); await snap(p, '11_roll_silhouette'); await ctx.close(); }
// 12 LUCKY!, at the moment the roll lands and the rays are out, the silhouette still black; 13 GOLD, the fill pop done and GOLD! showing
for (const [seed, name, cond] of [[33, '12_reveal_lucky', (e) => e.hatch && e.hatch.luckyShown && e.hatch.k === 11 && !e.hatch.filled], [100, '13_reveal_gold', (e) => e.hatch && e.hatch.filled && e.clock - e.hatch.filledAt >= 0.3]]) {
  const { ctx, p } = await open(390, 844, 'save=late&seed=' + seed); await adv(p, 300); await throwIt(p); await until(p, (e) => e.state === 'hatch', 4000); const e = await until(p, cond, 600);
  if (name === '12_reveal_lucky' && e) { for (let i = 0; i < 18; i++) await adv(p, F); }
  const info = await egg(p); console.log(name, JSON.stringify(info.hatch && { id: info.hatch.id, n: info.hatch.n, gold: info.hatch.gold, lucky: info.hatch.lucky, word: info.hatch.word })); await snap(p, name); await ctx.close(); }
// 14 / 16 the full pen: AUTO plays on its own until seven stand; the first seed (of a few) with the most different pets is kept
async function fullPen(w, h, seed, name, shoot) {
  const { ctx, p } = await open(w, h, 'save=late&seed=' + seed); await tap(p, '#auto'); let e = null;
  for (let i = 0; i < 20000; i++) { await adv(p, F * 3); e = await egg(p); if (e.penCount >= 7 && e.state === 'ground') { await tap(p, '#auto'); break; } if (e.clock > 1800) break; }
  const ids = e.penIds.slice(); if (shoot) { await adv(p, 900); await snap(p, name); } await ctx.close(); return ids; }
let best = null; for (const seed of [21, 22, 23, 24, 25, 26]) { const ids = await fullPen(390, 844, seed, '', false); const n = new Set(ids).size; console.log('seed', seed, ids.join(','), 'distinct', n); if (!best || n > best.n) best = { seed, n, ids }; if (n >= 6) break; }
console.log('best', JSON.stringify(best)); await fullPen(390, 844, best.seed, '14_pen_full', true); await fullPen(844, 390, best.seed, '16_turned_pen', true);
await b.close(); server.close();
