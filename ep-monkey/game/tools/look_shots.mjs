// node tools/look_shots.mjs --out DIR view[:WxH] ...   (stills of look.html; view names are in look.html)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { pw, serve } from './_env.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const a = process.argv.slice(2); const oi = a.indexOf('--out'); const out = path.resolve(a[oi + 1]); const views = a.filter((x, i) => i !== oi && i !== oi + 1);
fs.mkdirSync(out, { recursive: true }); const { server, url } = await serve(root);
const browser = await pw.chromium.launch({ headless: false, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); const errs = [];
for (const spec of views) { const [view, wh = '1080x1080'] = spec.split(':'); const [W, H] = wh.split('x').map(Number);
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage(); page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await page.goto(`${url}look.html?view=${view}&still=1${view === 'start' || view === 'mo_cam' ? '&phone=1' : ''}`);
  await page.waitForFunction(() => window.__MOSA_BOOT && window.__art, null, { timeout: 30000 }); await page.waitForTimeout(400); await page.evaluate(() => window.__step());
  await page.screenshot({ path: path.join(out, `${view}.png`) }); await page.close(); console.log('shot', view, W + 'x' + H); }
if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 4).join(' | ')); await browser.close(); server.close();
