// renderer.info + ms per frame (render every frame, GL finish) mid-raid at 1920x1080 and a phone size. node tools/perf_probe.mjs
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js')); const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' }); await server.listen(); const base = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
for (const [w, h, dpr] of [[1920, 1080, 1], [390, 844, 2]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); await p.goto(`${base}/game/index.html?manual=1&replay=demo_raid&dpr=${dpr}`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
  const out = []; for (const mark of [900, 1500, 2300, 2900]) { await p.evaluate((m) => { const g = window.__game; const k = m - g.frameNo; if (k > 0) window.__advance(k, false); }, mark);
    const r = await p.evaluate(() => { const g = window.__game; const gl = g.renderer.getContext(); const t0 = performance.now(); for (let i = 0; i < 90; i++) { g.update(1 / 60); g.render(); } gl.finish(); const ms = (performance.now() - t0) / 90; const i = g.renderer.info; const live = g.curr.troops.filter((t) => t.state !== 'dead').length;
      return { ms: +ms.toFixed(2), calls: i.render.calls, tris: i.render.triangles, geoms: i.memory.geometries, tex: i.memory.textures, raiders: live, pr: g.renderer.getPixelRatio() }; }); out.push(r); }
  console.log(`${w}x${h} dpr${dpr}`, JSON.stringify(out)); await p.close();
}
await b.close(); await server.close(); process.exit(0);
