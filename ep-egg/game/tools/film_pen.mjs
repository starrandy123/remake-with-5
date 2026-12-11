// look/pen_moving.mp4: the full pen (7 pets) on the ground view, filmed moving, frame-stepped at 30 fps on the held clock, 1170x2532, ffmpeg.
// AUTO plays unfilmed until seven stand (?save=late&seed=22, the seed look/14 used), then 3.5 s are filmed. node game/tools/film_pen.mjs <out.mp4> [frames dir]
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const outMp4 = path.resolve(process.argv[2] || '../reel/capture/look/pen_moving.mp4'); const dir = path.resolve(process.argv[3] || (process.env.TMPDIR || ".") + "/pen_frames"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url + 'index.html?clock=held&save=late&seed=' + (process.env.SEED || 22) + '&maxdpr=3'); await p.waitForFunction('window.__ready');
const F = 1000 / 60, FR = 1000 / 30; let n = 0;
const adv = (ms, r) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]); const egg = () => p.evaluate(() => window.__egg);
const tapSel = async (s) => { const bx = await p.evaluate((x) => window.__bounds(x), s); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); };
await adv(300); await tapSel('#auto'); let e = null;
for (let i = 0; i < 20000; i++) { await adv(FR * 3); e = await egg(); if (e.penCount >= 7 && e.state === 'ground') { await tapSel('#auto'); break; } if (e.clock > 1800) break; }
await adv(900);
for (let i = 0; i < 105; i++) { await adv(FR, true); await p.screenshot({ path: path.join(dir, String(n++).padStart(5, '0') + '.png') }); }
console.log('frames', n, JSON.stringify({ penCount: e.penCount, ids: e.penIds })); await b.close(); server.close();
execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium ${outMp4}`);
console.log('wrote', outMp4);
