// C8: node tools/c8_capture.mjs stretch|pairs|compose|all   (outputs in reel/capture/C8/, see NOTES.md)
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const OUT = path.join(EP, 'reel/capture/C8'); fs.mkdirSync(OUT, { recursive: true });
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js')); const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const mode = process.argv[2] || 'all';
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' }); await server.listen(); const base = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
// a game frame is 1/60 s; sim tick T lands at about frame 3T. Frames are captured at 30 fps = every second game frame.
async function run(name, w, h, q, fromFrame, n, dir) { for (let a = 0; a < 4; a++) { try { return await run1(name, w, h, q, fromFrame, n, dir); } catch (e) { console.log('retry', name, String(e).slice(0, 80)); } } throw new Error('failed ' + name); }
async function run1(name, w, h, q, fromFrame, n, dir) {
  fs.mkdirSync(dir, { recursive: true }); const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('pageerror', String(e))); await p.goto(`${base}/game/index.html?manual=1&${q}`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
  await p.evaluate((f) => { const k = f - window.__game.frameNo; if (k > 0) window.__advance(k, false); }, fromFrame);
  for (let i = 0; i < n; i++) { await p.evaluate(() => window.__advance(2, true)); await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) }); }
  await p.close(); console.log(name, n);
}
const mp4 = (dir, out) => spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', out], { stdio: 'inherit' });
if (mode === 'stretch' || mode === 'all') {
  // ticks 700..860 of demo_raid = 35.0 .. 43.0 s: the Breachers land (t700-750), net_loft_n2 crumbles (710), towers fire throughout, a keg blows the inner ring (820, 835, 855)
  const F0 = 655 * 3 - 2, N = 240;   // sim/replays/stretch.json, window ticks 655-815 found by tools/find_stretch.mjs; beats box centre (17, 7.5)
  for (const [orient, w, h, zoom] of [['land', 1920, 1080, 0.4], ['port', 1080, 1920, 0.5]]) {
    await run(`stretch_${orient}_framed`, w, h, `replay=stretch&zoom=${zoom}&tx=17&tz=7.5`, F0, N, path.join(OUT, `stretch_${orient}_framed`)); mp4(path.join(OUT, `stretch_${orient}_framed`), path.join(OUT, `stretch_${orient}_framed.mp4`));
    if (process.argv[3] !== 'framed') await run(`stretch_${orient}_wide`, w, h, 'replay=stretch', F0, N, path.join(OUT, `stretch_${orient}_wide`)); if (process.argv[3] !== 'framed') mp4(path.join(OUT, `stretch_${orient}_wide`), path.join(OUT, `stretch_${orient}_wide.mp4`));
  }
}
const BEATS = [
  { id: 'first_defense_fire', replay: 'opening', tick: 37, cam: 'zoom=0.5&tx=9&tz=18', theirs: 'yt1_49s20f_mortar_or_cannon_fire.png', theirsRange: '49s18f-49s23f', note: 'a defense fires on the first raiders' },
  { id: 'wall_blown', replay: 'demo_raid', tick: 820, cam: 'zoom=0.5&tx=14&tz=19', theirs: 'yt1_31s20f_wallbreaker_blast.png', theirsRange: '31s19f-31s26f', note: 'a keg blows a palisade segment' },
  { id: 'crumble_star', replay: 'demo_raid', tick: 960, cam: 'zoom=0.5&tx=17&tz=19', theirs: 'yt1_73s21f_storage_crumble_star.png', theirsRange: '73s18f-73s27f', note: 'the Hearth falls: rubble, the % jumps, a star in its slot' },
];
if (mode === 'pairs' || mode === 'all') for (const t of BEATS) { await run(t.id, 1920, 1080, `replay=${t.replay}&${t.cam}`, t.tick * 3 - 6, 12, path.join(OUT, 'pairs', t.id)); await run(t.id + '_wide', 1920, 1080, `replay=${t.replay}`, t.tick * 3 - 6, 12, path.join(OUT, 'pairs', t.id + '_wide')); }
if (mode === 'compose' || mode === 'all') {
  for (const t of BEATS) for (const wide of [false, true]) {
    const ours = path.join(OUT, 'pairs', t.id + (wide ? '_wide' : ''), 'f0003.png'), theirs = path.join(EP, 'research/frames', t.theirs);
    const html = `<body style="margin:0;background:#241913;width:1280px;font-family:'Arial Narrow',Arial,sans-serif"><div style="background:#241913;color:#E6DCC6;font:700 30px 'Arial Narrow',Arial;padding:10px 18px">CLASH OF CLANS (Supercell) - ${t.theirs.replace(/\.png$/, '')} (reference frame, looking only)</div><img src="file://${theirs}" style="width:1280px;display:block"><div style="background:#B4532A;color:#EFE6D2;font:700 30px 'Arial Narrow',Arial;padding:10px 18px">OURS: STILTWATER RAID - ${t.id.replace(/_/g, ' ')} (${t.replay}, sim tick ${t.tick})</div><img src="file://${ours}" style="width:1280px;display:block"></body>`;
    const hp = path.join(OUT, 'pairs', `_${t.id}.html`); fs.writeFileSync(hp, html); const p = await b.newPage({ viewport: { width: 1280, height: 600 } }); await p.goto('file://' + hp); await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(OUT, 'pairs', `${t.id}_side_by_side${wide ? '_wide' : ''}.png`), fullPage: true }); await p.close(); fs.unlinkSync(hp); console.log('pair', t.id);
  }
}
await b.close(); await server.close(); process.exit(0);
