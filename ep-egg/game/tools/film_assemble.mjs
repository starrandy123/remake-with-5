// C3 film: stage.html?assemble=1 stepped on its frame clock, headless, encoded with ffmpeg. node game/tools/film_assemble.mjs <out.mp4>
import { pw, serve } from './_env.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const outMp4 = path.resolve(process.argv[2]); const dir = (process.env.TMPDIR || ".") + "/assemble_frames"; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const { server, url } = await serve(new URL('..', import.meta.url).pathname);
const b = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] }); const p = await (await b.newContext({ viewport: { width: 720, height: 1280 } })).newPage(); p.on('pageerror', (e) => console.log('PAGEERR', e.message));
await p.goto(url + 'stage.html?assemble=1'); await p.waitForFunction('window.__ready'); const end = await p.evaluate(() => window.__stage.endFrame + 20); const names = await p.evaluate(() => window.__stage.names);
for (let f = 0; f <= end; f++) { await p.evaluate((n) => window.__stage.frame(n), f); await p.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.png` }); }
await b.close(); server.close(); execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%05d.png -c:v libx264 -pix_fmt yuv420p -crf 18 ${outMp4}`); console.log('frames', end + 1, 'parts', names.join(','));
