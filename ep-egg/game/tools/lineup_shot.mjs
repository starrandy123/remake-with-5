// look/15_pets_lineup.png: all eight pets side by side on the grass, front three-quarter (film-only stage.html?lineup=1), 1170x2532. node game/tools/lineup_shot.mjs <out.png> [gold=all]
import { pw, serve } from './_env.mjs'; import path from 'node:path';
const { server, url } = await serve(new URL('..', import.meta.url).pathname); const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1170, height: 2532 }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url + 'stage.html?lineup=1&w=1170&h=2532&' + (process.argv[3] || '')); await p.waitForFunction('window.__ready'); await p.evaluate(() => window.__stage.frame(52));
await p.screenshot({ path: path.resolve(process.argv[2] || '../reel/capture/look/15_pets_lineup.png') }); await b.close(); server.close(); console.log('wrote');
