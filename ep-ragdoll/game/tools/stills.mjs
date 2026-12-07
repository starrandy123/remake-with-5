#!/usr/bin/env node
// Builder B's still tool: load index.html?film=1 headless-Metal, reset(seed), optionally press, step and screenshot a list of times.
//   node tools/stills.mjs --out DIR [--seed 1] [--press 1.0] [--times 0,0.5,1] [--w 950 --h 1068] [--query "cam=..."] [--dsf 1]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { pw, serve } from './_env.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const out = path.resolve(opt('out', '/tmp/stills')), seed = +opt('seed', 1), pressAt = opt('press', null), times = opt('times', '0').split(',').map(Number), W = +opt('w', 950), H = +opt('h', 1068), dsf = +opt('dsf', 1);
fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(root);
const browser = await pw.chromium.launch({ headless: false, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${W},${H}`] });
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dsf })).newPage(); const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.addInitScript(() => { let now = 0, q = []; performance.now = () => now; window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; }; window.__step = (ms) => { now += ms; const r = q; q = []; for (const cb of r) cb(now); }; });
await page.goto(url + 'index.html?film=1' + (opt('query') ? '&' + opt('query') : ''));
for (let i = 0; i < 3000; i++) { if (await page.evaluate(() => { window.__step(16); return !!(window.__MOSA_BOOT && window.__MOSA_BOOT.ok && window.__film && window.__film.step); })) break; if (i % 50 === 49) await page.waitForTimeout(40); }
await page.evaluate((s) => window.__film.reset(s), seed);
let t = 0; const dt = 1 / 30, hud = [];
for (const T of times) {
  while (t < T - 1e-6) {
    await page.evaluate(([tt, press]) => { if (press !== null && tt >= press - 1e-6 && !window.__pressed) { window.__pressed = true; window.__film.press(); } window.__film.step(2); window.__step(33); }, [t, pressAt === null ? null : +pressAt]); t += dt;
  }
  const f = path.join(out, `t${T.toFixed(2).padStart(5, '0')}.png`); await page.screenshot({ path: f }); hud.push(f); if (argv.includes('--log')) { const st = await page.evaluate(() => { const s = window.__film.state(); return JSON.stringify({ st: s.state, pel: s.pelvis && s.pelvis.map((v) => +v.toFixed(1)), pop: s.popT && +s.popT.toFixed(2), kick: s.kickT && +s.kickT.toFixed(2) }); }); console.log(T, st); }
}
console.log(hud.length + ' stills in ' + out + (errs.length ? ' | errors: ' + errs.slice(0, 3).join(' | ') : ''));
await browser.close(); server.close();
