// quick dev screenshots of the game: node tools/game_shot.mjs <out.png> [w h] [query] [advanceFrames]
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js'));
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const [out, w = 1920, h = 1080, query = '', adv = 2] = process.argv.slice(2);
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' }); await server.listen();
const base = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); }); p.on('requestfailed', (r) => console.log('REQFAIL', r.url())); p.on('pageerror', (e) => console.log('pageerror', String(e)));
await p.goto(`${base}/game/index.html?manual=1&${query}`);
await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
let cur = 0; const marks = String(adv).split(',').map(Number);
for (const m of marks) { const n = m - cur; if (n > 0) await p.evaluate(([k]) => window.__advance(k, false), [n]); cur = m; await p.evaluate(() => window.__advance(1, true)); cur += 1;
  console.log(m, JSON.stringify(await p.evaluate('window.__info()'))); await p.screenshot({ path: path.resolve(marks.length > 1 ? out.replace('.png', `_${m}.png`) : out) }); } await b.close(); await server.close(); process.exit(0);
