// usage: node tools/shot.mjs "<query>" out.png [w h]   e.g. "set=buildings" forma/LINEUP.png 1920 1080
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js'));
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' });
await server.listen();
const base = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
// jobs: argv = [query,out,w,h] repeated groups of 4, or a JSON file of jobs
const args = process.argv.slice(2); const jobs = [];
for (let i = 0; i + 3 < args.length + 0 || i < args.length; i += 4) { if (args[i] === undefined) break; jobs.push({ q: args[i], out: args[i + 1], w: +(args[i + 2] || 1920), h: +(args[i + 3] || 1080) }); }
for (const j of jobs) {
  const p = await b.newPage({ viewport: { width: j.w, height: j.h } });
  p.on('console', (m) => { if (m.type() === 'error') console.log('console.error', m.text()); });
  p.on('pageerror', (e) => console.log('pageerror', String(e)));
  await p.goto(`${base}/tools/viewer/look.html?${j.q}&w=${j.w}&h=${j.h}`);
  await p.waitForFunction('window.__READY===true', null, { timeout: 90000 });
  await p.screenshot({ path: path.join(EP, j.out) }); console.log(j.out); await p.close();
}
await b.close(); await server.close(); process.exit(0);
