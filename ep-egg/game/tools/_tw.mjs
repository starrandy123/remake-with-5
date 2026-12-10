import { pw, serve } from './_env.mjs'; import { trailWidth } from './trailw.mjs';
const { server, url } = await serve(new URL('..', import.meta.url).pathname); const b = await pw.chromium.launch({ args: ['--use-angle=metal'] });
for (const [w, h] of [[390, 844], [844, 390]]) { const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); await p.goto(url + 'index.html?clock=held&save=late&maxdpr=1' + (process.argv[2] || '')); await p.waitForFunction('window.__ready');
  const bx = await p.evaluate(() => __bounds('#toss')); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); for (let i = 0; i < 300; i++) { await p.evaluate(() => __clock.advance(16.7)); if (await p.evaluate(() => __egg.marker > 0.93)) break; }
  const bb = await p.evaluate(() => __bounds('#bar')); await p.touchscreen.tap(bb.x + bb.w / 2, bb.y + 30);
  for (const al of [0.6, 1.5, 2.6]) { for (let i = 0; i < 900; i++) { await p.evaluate(() => __clock.advance(16.7)); if (await p.evaluate((a) => __egg.state === 'up' && __egg.alt >= a, al)) break; }
    await p.evaluate(() => __clock.advance(0, true)); const e = await p.evaluate(() => __egg); const png = await p.screenshot({ type: 'png' }); const t = await trailWidth(png, e.eggBottomY, w, h);
    const side = Math.min(w, h); console.log(w + 'x' + h, 'alt', al, 'width/W', t[0.05].toFixed(3), 'width/short', (t[0.05] * w / side).toFixed(3), 'tail(0.35H)/W', t[0.35].toFixed(3)); } }
await b.close(); server.close();
