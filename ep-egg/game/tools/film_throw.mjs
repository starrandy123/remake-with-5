// throw_late.mp4: one whole ?save=late PERFECT throw, from the tap on TOSS to the next TOSS, frame-stepped at 30 fps on the held clock, 1170x2532, encoded with ffmpeg.
// node game/tools/film_throw.mjs <out.mp4> [frames dir]
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const outMp4 = path.resolve(process.argv[2] || '../reel/capture/look/throw_late.mp4'); const dir = path.resolve(process.argv[3] || '/tmp/ep-egg-scratch/throw_frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url + 'index.html?clock=held&save=late&maxdpr=3'); await p.waitForFunction('window.__ready');
const FR = 1000 / 30; let n = 0;
const adv = (ms, r) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]); const egg = () => p.evaluate(() => window.__egg);
const grab = async () => { await adv(0, true); await p.screenshot({ path: path.join(dir, String(n++).padStart(5, '0') + '.png') }); };
const step = async () => { await adv(FR, true); await p.screenshot({ path: path.join(dir, String(n++).padStart(5, '0') + '.png') }); };
for (let i = 0; i < 8; i++) await step();                                   // the pill pulsing on the ground
const tb = await p.evaluate(() => window.__bounds('#toss')); await p.touchscreen.tap(tb.x + tb.w / 2, tb.y + tb.h / 2);   // the real tap
let tapped = false;
for (let i = 0; i < 1500; i++) {
  const e = await egg();
  if (!tapped && e.state === 'meter' && e.marker >= 0.93) { const bx = await p.evaluate(() => window.__bounds('#bar')); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); tapped = true; }
  await step(); if (tapped && e.state === 'ground' && e.throws > 0) { for (let k = 0; k < 8; k++) await step(); break; }
}
console.log('frames', n); await b.close(); server.close();
execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium ${outMp4}`);
console.log('wrote', outMp4);
