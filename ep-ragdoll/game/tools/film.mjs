#!/usr/bin/env node
// DUMMY RUN film tool (Builder B, skeleton for round 3). Chromium HEADED with the Mac's GPU (Metal), the page's clock held by us:
// before each capture the page is stepped one fixed frame (30 fps film = 2 game steps of 1/60), so every film frame is a distinct,
// smooth game frame however slow the effects are to draw. Frames go to disk as PNG (lossless), ffmpeg makes the mp4.
//   node tools/film.mjs [--page index.html] [--query "seed=3"] [--seconds 10] [--fps 30] [--w 1900] [--h 2136]
//        [--shot shots/frame1.js] [--out out/film.mp4] [--frames-only]
// The page flag: ?film=1 is added to the URL. A's main.js then runs no loop of its own and exposes window.__film = { reset(seed), press(), step(n), state() }
// (this tool never assigns it); this tool holds the clock (performance.now/Date.now/requestAnimationFrame) and exposes window.__step(ms).
// The optional --shot file sets window.__shot = (t, dt) => {} (called before every frame: press at t, place the camera, the bubble...).
// The shot file is evaluated in the page once __MOSA_BOOT.ok is true. window.__filmLog (array of strings) is printed at the end.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pw, serve } from './_env.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const pageName = opt('page', 'index.html'), seconds = +opt('seconds', 10), fps = +opt('fps', 30), W = +opt('w', 1900), H = +opt('h', 2136), DSF = +opt('dsf', 2);   // the page is laid out at W/DSF x H/DSF CSS px (a 950 px reel column), the frames are W x H
const shot = opt('shot') ? fs.readFileSync(path.resolve(root, opt('shot')), 'utf8') : '';
const out = path.resolve(root, opt('out', 'out/film.mp4')), framesOnly = argv.includes('--frames-only');
const eventsFile = opt('events') ? JSON.parse(fs.readFileSync(path.resolve(root, opt('events')), 'utf8')) : [];   // [{t, kind:'down'|'up'|'key', sel|key}]: REAL mouse and key events at film time t (a held click shows the button's pressed state)
const q = 'film=1' + (opt('query') ? '&' + opt('query') : '');

const { server, url } = await serve(root);
// headed + Metal: the film shows what a player's GPU shows (headless software GL draws the sky and bloom differently)
const browser = await pw.chromium.launch({ headless: false, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W / DSF},${H / DSF}`] });
const ctx = await browser.newContext({ viewport: { width: W / DSF, height: H / DSF }, deviceScaleFactor: DSF });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e.message || e)));
await page.addInitScript(() => {
  let now = 0, queue = [];
  performance.now = () => now; const d0 = 1.7e12; Date.now = () => d0 + now;
  window.requestAnimationFrame = (cb) => { queue.push(cb); return queue.length; }; window.cancelAnimationFrame = () => {};
  window.__step = (ms) => { now += ms; const run = queue; queue = []; for (const cb of run) cb(now); return run.length; };
});
await page.goto(url + pageName + '?' + q);
for (let i = 0; i < 3000; i++) {                       // boot on the held clock: step until the first painted frame
  const ok = await page.evaluate(() => { window.__step(1000 / 60); return !!(window.__MOSA_BOOT && window.__MOSA_BOOT.ok && window.__film && window.__film.step); });
  if (ok) break; if (i % 50 === 49) await page.waitForTimeout(40);
}
if (shot) await page.evaluate(shot);
const dir = framesOnly ? path.dirname(out) : fs.mkdtempSync(path.join(os.tmpdir(), 'dr-film-'));
const N = Math.round(seconds * fps), dt = 1 / fps, sub = Math.max(1, Math.round(60 / fps));   // 2 game steps of 1/60 per film frame at 30 fps
for (let i = 0; i < N; i++) {
  for (const ev of eventsFile.filter((e) => e.t > (i - 1) * dt + 1e-9 && e.t <= i * dt + 1e-9)) {
    if (ev.kind === 'key') { await page.keyboard.press(ev.key); continue; }
    const bb = await page.locator(ev.sel).first().boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
    if (ev.kind === 'down') await page.mouse.down(); else await page.mouse.up();
  }
  await page.evaluate(([t, d, n]) => {
    window.__filmT = t; if (window.__shot) window.__shot(t, d); window.__film.step(n); window.__step(1000 / 30);
    // CSS animations (the button's pulse) run on the real clock: pin them to film time so every frame is deterministic
    for (const a of document.getAnimations()) if (a.animationName) { a.pause(); a.currentTime = t * 1000; }
  }, [i * dt, dt, sub]);
  await page.screenshot({ path: path.join(dir, framesOnly ? `f${String(i).padStart(5, '0')}.png` : `${String(i).padStart(5, '0')}.png`), type: 'png' });
}
const log = await page.evaluate(() => (window.__filmLog || []).concat(window.__filmReport ? ['dummy size before the pop (longest side / frame height): ' + JSON.stringify(window.__filmReport())] : []));
await browser.close(); server.close();
if (!framesOnly) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, '%05d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true, force: true });
}
if (log.length) console.log(log.join('\n'));
console.log(`${out}: ${N} frames at ${fps} fps, ${W}x${H}${errors.length ? ' | page errors: ' + errors.slice(0, 3).join(' | ') : ' | no page errors'}`);
