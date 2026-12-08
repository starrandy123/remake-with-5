// Films a film page on its FRAME CLOCK (window.__step), never wall time: PNG frames, then ffmpeg to mp4.
//   node tools/film.mjs --page "film/build.html?src=idol" --out DIR [--w 1080 --h 1920] [--frames N] [--every 1] [--mp4 FILE] [--fps 30]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { pw, serve } from './_env.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const a = process.argv.slice(2); const o = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const out = path.resolve(o('out', '/tmp/film')), W = +o('w', 1080), H = +o('h', 1920), fps = +o('fps', 30); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(root); const browser = await pw.chromium.launch({ headless: false, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); const errs = [];
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage(); page.on('pageerror', (e) => errs.push(e.message));
const pg = o('page'); await page.goto(url + pg + (pg.includes('?') ? '&' : '?') + `w=${W}&h=${H}`); await page.waitForFunction(() => window.__MOSA_BOOT && window.__total, null, { timeout: 60000 });
const total = +o('frames', await page.evaluate(() => window.__total)); let n = 0;
for (let f = 0; f <= total; f++) { await page.evaluate(() => window.__step(1)); await page.screenshot({ path: path.join(out, `f${String(n++).padStart(5, '0')}.png`) }); }
await browser.close(); server.close(); console.log(`filmed ${n} frames of ${pg} at ${W}x${H} -> ${out}` + (errs.length ? ' | errors: ' + errs.slice(0, 2).join(' | ') : ''));
if (o('mp4')) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(out, 'f%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', path.resolve(o('mp4'))]); console.log('mp4', path.resolve(o('mp4'))); }
