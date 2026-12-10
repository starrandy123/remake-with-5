// dev helper: node tools/shot.mjs "<query>" out.png [w h dpr] [advanceMs] -> a still of the real page on the held clock
import { pw, serve } from './_env.mjs';
const [q, out, w = 390, h = 844, dpr = 2, adv = 0] = process.argv.slice(2);
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, hasTouch: true });
const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
await p.goto(url + 'index.html?clock=held&maxdpr=' + dpr + '&' + q); await p.waitForFunction('window.__ready', null, { timeout: 60000 });
if (+adv) await p.evaluate((a) => window.__clock.advance(a, true), +adv);
await p.screenshot({ path: out }); console.log(JSON.stringify(await p.evaluate(() => ({ s: __egg.state, a: __egg.alt, z: __egg.zname }))));
await b.close(); server.close();
