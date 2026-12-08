#!/usr/bin/env node
// Film the game on its own frame clock (test mode: no rAF; every video frame is 2 fixed 60 Hz steps + one render).
//   node tools/film_c4.mjs --out out.mp4 [--advance]  (the wall clock with the catch's 0.3x slow-motion applied: 30 fps = advance(33.3 ms); without it a frame is two plain 60 Hz steps) [--seconds 6] [--query "fp=1&debug=1"] [--spec tests/route.json | --spec-json '{...}'] [--w 540 --h 960 --dsf 2] [--from 0] [--page index.html]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { pw, serve } from './_env.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(opt('out', 'out.mp4')), seconds = +opt('seconds', 6), W = +opt('w', 540), H = +opt('h', 960), dsf = +opt('dsf', 2), page_ = opt('page', 'index.html');
const spec = opt('spec-json') ? JSON.parse(opt('spec-json')) : opt('spec') ? JSON.parse(fs.readFileSync(path.resolve(GAME, opt('spec')), 'utf8')) : { segments: [{ t: 0, yaw: 0, mz: 1 }] };
const from = +opt('from', 0), pose = opt('pose') ? JSON.parse(opt('pose')) : null;
const { server, url } = await serve(GAME);
const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dsf });
page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(url + page_ + '?test=1' + (opt('query') ? '&' + opt('query') : '')); await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 });
await page.evaluate(([s, p, from]) => { const g = window.__game; g.reset(1); if (p) g.setPose(p); g.load(s); if (from) g.step(Math.round(from * 60)); g.render(); }, [spec, pose, from]);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hof_film_')), n = Math.round(seconds * 30);
const ADV = argv.includes('--advance');
for (let i = 0; i < n; i++) { await page.evaluate((adv) => { if (adv) window.__game.advance(1000 / 30); else { window.__game.step(2); window.__game.render(); } }, ADV); await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) }); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%04d.png'), '-vf', `scale=${W * dsf}:${H * dsf}:flags=lanczos`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
fs.rmSync(dir, { recursive: true }); await browser.close(); server.close(); console.log('wrote', out);
