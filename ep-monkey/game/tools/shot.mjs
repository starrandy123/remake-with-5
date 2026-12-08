#!/usr/bin/env node
// Stills on the frame clock: node tools/shot.mjs --out DIR --times 1,3.5,5 [--spec tests/route.json] [--query "fp=1"] [--pose JSON] [--w 540 --h 960 --dsf 2] [--js "extra js run before each shot, g = __game"]
import fs from 'node:fs'; import path from 'node:path'; import { pw, serve } from './_env.mjs';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]; };
const GAME = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(opt('out', '/tmp/shots')); fs.mkdirSync(out, { recursive: true });
const times = opt('times', '1').split(',').map(Number), W = +opt('w', 540), H = +opt('h', 960), dsf = +opt('dsf', 2);
const spec = opt('spec-json') ? JSON.parse(opt('spec-json')) : JSON.parse(fs.readFileSync(path.resolve(GAME, opt('spec', 'tests/route.json')), 'utf8')); const pose = opt('pose') ? JSON.parse(opt('pose')) : null;
const { server, url } = await serve(GAME); const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dsf }); page.on('pageerror', (e) => console.log('pageerror', e.message));
await page.goto(url + 'index.html?test=1' + (opt('query') ? '&' + opt('query') : '')); await page.waitForFunction(() => window.__gameReady, null, { timeout: 30000 });
await page.evaluate(([s, p]) => { const g = window.__game; g.reset(1); if (p) g.setPose(p); g.load(s); g.render(); }, [spec, pose]);
let at = 0;
for (const t of times) { const n = Math.round((t - at) * 60); at = t; await page.evaluate(([n, js]) => { const g = window.__game; if (n > 0) g.step(n); if (js) new Function('g', js)(g); g.render(); }, [n, opt('js', '')]); const f = path.join(out, `t${String(t).replace('.', '_')}.png`); await page.screenshot({ path: f }); console.log(f); }
await browser.close(); server.close();
