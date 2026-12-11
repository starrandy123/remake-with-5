// stills of ours at counter heights, on the held clock: node tools/setpiece_shots.mjs <outdir> [--plant x] up:4.0 up:6.14 down:9.5 ...   (dir:log10 of the counter in LIGHT YEARS; for the Sun the number is log10 of KILOMETRES with `km`: down:km6.5)
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path';
const argv = process.argv.slice(2); const out = path.resolve(argv[0]); fs.mkdirSync(out, { recursive: true });
const plant = argv.includes('--plant') ? argv[argv.indexOf('--plant') + 1] : ''; const targets = argv.slice(1).filter((a) => /^(up|down):/.test(a));
const W = +(process.env.SW || 1920), H = +(process.env.SH || 1080);
const LY = 9.4607e15; const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] }); const F = 1000 / 60;
for (const tg of targets) {
  const [dir, v] = tg.split(':'); const isKm = v.startsWith('km'); const want = isKm ? 3 + parseFloat(v.slice(2)) : Math.log10(LY) + parseFloat(v);   // log10 metres
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(url + `index.html?clock=held&save=late&maxdpr=1${plant ? '&plant=' + plant : ''}`); await p.waitForFunction('window.__ready');
  const adv = (ms, r) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]); const egg = () => p.evaluate(() => window.__egg);
  await adv(F * 5); let tb = await p.evaluate(() => window.__bounds('#toss')); await p.touchscreen.tap(tb.x + tb.w / 2, tb.y + tb.h / 2);
  for (let i = 0; i < 400; i++) { await adv(F); const e = await egg(); if (e.meterT >= 0 && e.meterT < 1.2 && e.marker >= 0.89) break; }
  const bx = await p.evaluate(() => window.__bounds('#bar')); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2);
  let got = null, best = 1e9; for (let i = 0; i < 2400; i++) { await adv(F); const e = await egg(); if (e.state === 'crack') break; if (e.state !== dir) continue; const lg = Math.log10(Math.max(1, e.distM)); const d = Math.abs(lg - want); if (d < best) { best = d; got = i; } if (best < 0.03 || (e.state === dir && best < 1e8 && Math.abs(lg - want) > best + 0.4 && best < 0.5)) break; }
  const f = path.join(out, `${tg.replace(':', '_')}${plant ? '_' + plant : ''}.png`); await adv(0, true); await p.screenshot({ path: f }); const e = await egg(); const sp = await p.evaluate(() => window.__setpieces && window.__setpieces());
  console.log(tg, 'alt', e.alt && +e.alt.toFixed(3), 'dist log', +Math.log10(e.distM).toFixed(3), 'want', +want.toFixed(3), JSON.stringify(sp), '->', f); await ctx.close();
}
await b.close(); server.close();
