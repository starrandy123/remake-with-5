import { pw, serve } from './_env.mjs';
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal'] }); const p = await b.newPage({ viewport: { width: 950, height: 1068 } });
await p.goto(url + 'index.html'); await p.waitForFunction(() => window.__MOSA_BOOT && window.__MOSA_BOOT.ok); await p.waitForTimeout(500);
console.log(JSON.stringify(await p.evaluate(() => { const o = {}; window.__DR.stage.root.traverse((m) => { if (m.isMesh) { const k = (m.userData.mat || 'NONE') + '|' + m.material.type + '|' + m.name.replace(/\d+/g, '#').slice(0, 24); o[k] = (o[k] || 0) + 1; } }); return o; }), null, 0));
await b.close(); server.close();
