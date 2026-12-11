// dev helper (and the after-still maker): a real touch throw on the held clock, a PNG at each asked offset from release. node tools/vfx_shots.mjs outdir "w,h" "0.05,0.6,..." [plant] [query]
import fs from 'node:fs'; import { pw, serve } from './_env.mjs';
const [outDir, size = '390,844', offs = '0.05', plant = '', extra = '&save=late', dpr = '1'] = process.argv.slice(2); const [W, H] = size.split(',').map(Number);
fs.mkdirSync(outDir, { recursive: true }); const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: Math.min(W, H), height: Math.max(W, H) }, deviceScaleFactor: +dpr, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(`${url}index.html?clock=held&maxdpr=${dpr}${plant ? '&plant=' + plant : ''}${extra}`); await p.waitForFunction('window.__ready', null, { timeout: 60000 });
await p.setViewportSize({ width: W, height: H }); const F = 1000 / 60, adv = (ms, r = false) => p.evaluate(([m, r2]) => window.__clock.advance(m, r2), [ms, r]), egg = () => p.evaluate(() => window.__egg);
await adv(F * 5); const box = async (s) => p.evaluate((x) => window.__bounds(x), s); let bx = await box('#toss'); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2);
for (let i = 0; i < 400; i++) { await adv(F); const e = await egg(); if (e.meterT >= 0 && e.meterT < 1.2 && e.marker >= 0.89) break; } bx = await box('#bar'); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2);
const raw = offs.split(','); const wants = raw.map((o) => (o[0] === 'T' ? { tap: true, v: +o.slice(1), n: o } : { tap: false, v: +o, n: 'r' + (+o).toFixed(2) })).sort((a, c) => (a.tap === c.tap ? a.v - c.v : a.tap ? -1 : 1)); let k = 0;
for (let i = 0; i < 1800 && k < wants.length; i++) { await adv(F); const e = await egg(); const w = wants[k]; const ok = w.tap ? (e.tapAt != null && e.clock - e.tapAt >= w.v - 1e-6) : (e.relT != null && e.relT >= w.v - 1e-6); if (ok) { await adv(0, true); await p.screenshot({ path: `${outDir}/${w.n}.png` }); console.log(JSON.stringify({rig: e.rig && { k: +e.rig.kneeDeg.toFixed(1), h: +e.rig.heelDeg.toFixed(1), r: +e.rig.hipToSoleOverHeight.toFixed(3) }}), w.n, e.state, e.zname, e.distM && e.distM.toPrecision(3), 'quarks', e.quarks); k++; } }
await b.close(); server.close();
