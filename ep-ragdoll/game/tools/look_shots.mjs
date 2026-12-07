// Builder B's round-1 pictures from look.html: frame 1, the HUD on a phone upright and turned.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { pw, serve } from './_env.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, '..', 'out', 'r1'); fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(root);
const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
async function shot(name, w, h, q, dsf = 1, eva) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: w < 900 && dsf > 1 }), page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || m.text().startsWith('[look]')) errs.push(m.type() + ': ' + m.text()); });
  await page.goto(url + 'look.html?preserve=1' + q); await page.waitForFunction(() => window.__MOSA_BOOT && window.__MOSA_BOOT.ok, null, { timeout: 40000 });
  if (eva) await page.evaluate(eva); await page.waitForTimeout(1800);
  await page.screenshot({ path: path.join(out, name) }); console.log(name, errs.length ? errs.slice(0, 6).join(' | ') : 'ok'); await ctx.close();
}
const which = process.argv[2] || 'all';
if (which === 'all' || which === 'f1') await shot('B_frame1_1900x2136.png', 1900, 2136, '&hint=1&hurt=0');
if (which === 'all' || which === 'hud') {
  await shot('B_hud_phone_390x844.png', 390, 844, '&phone=1&hurt=1&hint=1', 3);
  await shot('B_hud_phone_844x390.png', 844, 390, '&phone=1&hurt=1&hint=1', 3);
}
await browser.close(); server.close();
