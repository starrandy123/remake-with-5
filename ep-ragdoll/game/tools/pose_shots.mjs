// B round 2: render index.html at a list of poses (yaw,pitch,dist,fx,fy,fz) at 950x1068 to /tmp/dr_poses
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { pw, serve } from './_env.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = process['env'].OUT || '/tmp/dr_poses'; fs.mkdirSync(out, { recursive: true });
const { server, url } = await serve(root);
const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const W = +(process['env'].W || 950), H = +(process['env'].H || 1068);
for (const [i, pose] of process.argv.slice(2).entries()) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(process['env'].DSF || 1) }), page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(url + 'index.html?phone=1&cam=' + pose); await page.waitForFunction(() => window.__MOSA_BOOT && window.__MOSA_BOOT.ok, null, { timeout: 40000 }).catch(() => {});
  await page.waitForTimeout(1500); await page.screenshot({ path: path.join(out, `p${i}.png`) }); console.log(i, pose, errs.slice(0, 3).join('|') || 'ok'); await ctx.close();
}
await browser.close(); server.close();
