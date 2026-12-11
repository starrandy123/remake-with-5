// look/hatch.mp4: from the crack through the roll, the reveal and the hop to the pen, frame-stepped at 30 fps on the held clock, 1170x2532, encoded with ffmpeg.
// ?save=late&seed=4255 : the pure roll gives a GOLD Fizzle at 1 in 104 (MYTHIC, LUCKY!, GOLD!). The throw itself is real taps and is not filmed. node game/tools/film_hatch.mjs <out.mp4> [frames dir]
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const outMp4 = path.resolve(process.argv[2] || '../reel/capture/look/hatch.mp4'); const dir = path.resolve(process.argv[3] || (process.env.TMPDIR || ".") + "/hatch_frames"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url + 'index.html?clock=held&save=late&seed=' + (process.env.SEED || 4255) + '&maxdpr=3'); await p.waitForFunction('window.__ready');
const FR = 1000 / 30, F = 1000 / 60; let n = 0;
const adv = (ms, r) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]); const egg = () => p.evaluate(() => window.__egg);
const tapSel = async (s) => { const bx = await p.evaluate((x) => window.__bounds(x), s); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); };
const step = async () => { await adv(FR, true); await p.screenshot({ path: path.join(dir, String(n++).padStart(5, '0') + '.png') }); };
await adv(300); await tapSel('#toss'); for (let i = 0; i < 400; i++) { await adv(F); if ((await egg()).marker >= 0.93) break; } await tapSel('#bar');
for (let i = 0; i < 4000; i++) { await adv(F); if ((await egg()).state === 'crack') break; }
for (let i = 0; i < 400; i++) { await step(); const e = await egg(); if (e.state === 'ground' && e.penCount >= 1) { for (let k = 0; k < 12; k++) await step(); break; } }
const e = await egg(); console.log('frames', n, JSON.stringify({ pet: e.lastPet, penCount: e.penCount })); await b.close(); server.close();
execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium ${outMp4}`);
console.log('wrote', outMp4);
