// throw_late.mp4: one whole ?save=late PERFECT throw on the held clock, real taps (TOSS, then the painted bar at the top of its sweep).
//   node game/tools/film_throw.mjs <out.mp4> [frames dir]                     upright 390x844 @3x, 30 fps, from the tap on TOSS to the next TOSS (the old film)
//   node game/tools/film_throw.mjs <out.mp4> [frames dir] --landscape         TURNED, 1920x1080 @1x (the game's real landscape layout), 60 fps, from 8 frames before TOSS to the crack; writes frames.json
// frames.json (landscape): { fps, releaseFrame, crackFrame, frames: n, rows: [{ i, relT, state, distM }] }: releaseFrame = the first frame of the burst, so a pair can be aligned on the release.
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const LAND = process.argv.includes('--landscape'), THRU = process.argv.includes('--through-hatch');   // --through-hatch: keep filming through the landing, the charge and the whole hatch until the egg is back on the ground const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const outMp4 = path.resolve(args[0] || '../reel/capture/look/throw_late.mp4'); const dir = path.resolve(args[1] || (process.env.TMPDIR || ".") + "/throw_frames"); fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (/^\d{5}\.(png|jpg)$/.test(f)) fs.unlinkSync(path.join(dir, f));
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: LAND ? { width: 1920, height: 1080 } : { width: 390, height: 844 }, deviceScaleFactor: LAND ? 1 : 3, hasTouch: true }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url + `index.html?clock=held&save=late&maxdpr=${LAND ? 1 : 3}${process.env.FILM_Q || ''}`); await p.waitForFunction('window.__ready');
const FR = LAND ? 1000 / 60 : 1000 / 30; let n = 0; const rows = []; let releaseFrame = null, crackFrame = null;
const adv = (ms, r) => p.evaluate(([m, rr]) => window.__clock.advance(m, rr), [ms, r]); const egg = () => p.evaluate(() => window.__egg);
const shot = async () => { const f = path.join(dir, String(n).padStart(5, '0') + (LAND ? '.jpg' : '.png')); await p.screenshot(LAND ? { path: f, type: 'jpeg', quality: 94 } : { path: f }); };
const step = async () => { await adv(FR, true); const e = LAND ? await egg() : null; if (LAND) { if (releaseFrame == null && e.state === 'burst') releaseFrame = n; if (crackFrame == null && e.state === 'crack') crackFrame = n; rows.push({ i: n, relT: e.relT, state: e.state, distM: e.distM }); } await shot(); n++; };
for (let i = 0; i < 8; i++) await step();                                   // the pill pulsing on the ground
const tb = await p.evaluate(() => window.__bounds('#toss')); await p.touchscreen.tap(tb.x + tb.w / 2, tb.y + tb.h / 2);   // the real tap
let tapped = false;
for (let i = 0; i < 3000; i++) {
  const e = await egg();
  if (!tapped && e.state === 'meter' && e.marker >= 0.93) { const bx = await p.evaluate(() => window.__bounds('#bar')); await p.touchscreen.tap(bx.x + bx.w / 2, bx.y + bx.h / 2); tapped = true; }
  await step();
  if (LAND) { if (crackFrame != null && (THRU ? (n - crackFrame >= 60 && e.state === 'ground') || n - crackFrame > 1400 : n - crackFrame >= 20)) break; }
  else if (tapped && e.state === 'ground' && e.throws > 0) { for (let k = 0; k < 8; k++) await step(); break; }
}
console.log('frames', n, 'release', releaseFrame, 'crack', crackFrame); await b.close(); server.close();
if (LAND) fs.writeFileSync(path.join(dir, 'frames.json'), JSON.stringify({ fps: 60, releaseFrame, crackFrame, frames: n, rows }));
execSync(`ffmpeg -y -loglevel error -framerate ${LAND ? 60 : 30} -i ${dir}/%05d.${LAND ? 'jpg' : 'png'} -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium ${outMp4}`);
console.log('wrote', outMp4);
