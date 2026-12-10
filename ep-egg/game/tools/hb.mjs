import { pw, serve } from './_env.mjs';
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal'] }); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
await p.goto(url + 'index.html?clock=held&save=late'); await p.waitForFunction('window.__ready');
const tb = await p.evaluate(() => __bounds('#toss')); await p.touchscreen.tap(tb.x + 5, tb.y + 5);
for (let i = 0; i < 300; i++) { await p.evaluate(() => __clock.advance(16.7)); if (await p.evaluate(() => __egg.marker > 0.93)) break; }
const bb = await p.evaluate(() => __bounds('#bar')); await p.touchscreen.tap(bb.x + 3, bb.y + 20);
for (let i = 0; i < 200; i++) await p.evaluate(() => __clock.advance(16.7));
console.log(JSON.stringify(await p.evaluate(() => ({ s: __egg.state, banner: __bounds('#banner'), luck: __bounds('#luck'), z: __bounds('#zname'), pills: __bounds('#pills') }))));
await b.close(); server.close();
