// dev: a late-save PERFECT throw on the held clock; stills at given altitudes. node tools/frames.mjs outdir [dpr]
import { pw, serve } from './_env.mjs'; import fs from 'node:fs';
const [out, dpr = 2, ...alts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +dpr, hasTouch: true });
const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(url + 'index.html?clock=held&save=late&maxdpr=' + dpr + (process.env.QX || '')); await p.waitForFunction('window.__ready');
await p.evaluate(() => window.__clock.advance(300, true));
const box = await p.evaluate(() => __bounds('#toss')); await p.touchscreen.tap(box.x + box.w / 2, box.y + box.h / 2);
// wait for the top of the meter, then tap
for (let i = 0; i < 400; i++) { await p.evaluate(() => window.__clock.advance(16.667, false)); if (await p.evaluate(() => __egg.marker > 0.985)) break; }
const bar = await p.evaluate(() => __bounds('#bar')); await p.touchscreen.tap(bar.x + bar.w / 2, bar.y + bar.h / 2);
console.log(JSON.stringify(await p.evaluate(() => ({ last: __egg.last, st: __egg.state }))));
const want = alts.map(Number); let k = 0;
for (let i = 0; i < 1500 && k < want.length; i++) { await p.evaluate(() => window.__clock.advance(16.667, false)); const e = await p.evaluate(() => ({ a: __egg.alt, s: __egg.state })); if (e.s === 'up' && e.a >= want[k]) { await p.evaluate(() => window.__clock.advance(0, true)); await p.screenshot({ path: `${out}/a${want[k]}.png` }); console.log('shot', want[k], JSON.stringify(await p.evaluate(() => ({ d: __egg.dist, z: __egg.zname, l: __layers().length })))); k++; } }
await b.close(); server.close();
