#!/usr/bin/env node
// TOUCH VERSION of film_h3.mjs: phone context (hasTouch + isMobile), each press is a real tap on the LEAP button's centre.
// H3 films on the frame clock (30 fps = advance(33.3 ms), the catch's 0.3x slow-motion applied), 1080x1920, no wall time.
//   node tools/film_h3.mjs --out X.mp4 --mode escape|caught [--query "fp=1"] [--lead 1.0] [--after 3.0]
// A still ape (no input) is grabbed. `escape`: 8 presses of LEAP 0.25 s apart from 0.3 s after the grab (g.press() = a tap of Space), then Mo runs away from the Idol.
// `caught`: no presses. Clip = `lead` s before the grab, the hold, then `after` s (the tumble, the stagger, the run).
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { pw, serve } from './_env.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(opt('out', 'h3.mp4')), mode = opt('mode', 'escape'), W = +opt('w', 1080), H = +opt('h', 1920), lead = +opt('lead', 1.0), after = +opt('after', 3.0), query = opt('query', '');
const { server, url } = await serve(GAME); const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: W / 2, height: H / 2 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const page = await ctx.newPage(); page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(url + 'index.html?test=1' + (query ? '&' + query : '')); await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 });
// run to lead seconds before the grab (game time), then film
const grabTick = await page.evaluate(() => { const g = window.__game; g.reset(1); let n = 0; while (n < 1500 && g.state().idol.state !== 'grab') { g.step(1); n++; } return n; });
await page.evaluate((t) => { const g = window.__game; g.reset(1); g.step(Math.max(0, t)); g.render(); }, grabTick - Math.round(lead * 60));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hof_h3_')); let frame = 0, grabbedAtFrame = null;
const shot = async () => { await page.screenshot({ path: path.join(dir, `f${String(frame++).padStart(4, '0')}.png`) }); };
const adv = (ms) => page.evaluate((ms) => { window.__game.advance(ms); }, ms);
const nLead = Math.round(lead * 30) + 6;                                          // a few frames past the grab tick so the cut and the slow-motion show
for (let i = 0; i < nLead; i++) { await adv(1000 / 30); await shot(); }
// the hold (game time 2.5 s from the grab, 0.3x slow for the first 0.4 s of wall time): press on the game clock
let presses = 0; const pressAt = [0.3, 0.55, 0.8, 1.05, 1.3, 1.55, 1.8, 2.05];
for (let guard = 0; guard < 400; guard++) {
  const s = await page.evaluate(() => { const g = window.__game, st = g.state(); return { held: st.held, idol: st.idol.state, since: g.state().grabAt == null ? 0 : st.t - st.grabAt, esc: st.escapes, result: st.result }; });
  if (s.esc || s.result) break;
  if (mode === 'escape' && presses < 8 && s.since >= pressAt[presses]) { const bb = await page.evaluate(() => { const r = document.querySelector('#btnLeap').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); await page.touchscreen.tap(bb.x, bb.y); presses++; }
  await adv(1000 / 30); await shot();
}
const nAfter = Math.round(after * 30);
if (mode === 'escape') await page.evaluate(() => { /* Mo backs away facing the Idol for 1.6 s (the tumble lands, the Idol staggers, eyes dim), then sprints straight away from it */ const g = window.__game, I = g.state().idol.pos, B = g.state().body.pos; const toward = Math.atan2(I.x - B.x, I.z - B.z); g.load({ segments: [{ t: 0, yaw: toward, mz: -1 }, { t: 1.6, yaw: toward + Math.PI, mz: 1, sprint: 1 }] }); });
for (let i = 0; i < nAfter; i++) { await adv(1000 / 30); await shot(); }
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%04d.png'), '-vf', `scale=${W}:${H}:flags=lanczos`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
console.log('wrote', out, 'frames', frame, 'presses', presses, 'grabTick', grabTick); fs.rmSync(dir, { recursive: true }); await browser.close(); server.close();
