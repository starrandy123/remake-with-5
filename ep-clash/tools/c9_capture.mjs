// C9e HARBOURS TO RAID on the opening screen with one row.
// C9 for the reel (the stretch): node tools/c9_capture.mjs [outDir]   (default reel/capture/C9_stretch)
// 1080x1920 and 1920x1080, the MANUAL clock (?manual=1: a fixed 1/60 s a frame, no real time; only the 0.2 s press-hold is timed by the wall clock, as on a phone).
//   C9a the build view: a house lifted, slid, dropped (8 frames)   C9b a refused drop glowing rust and springing back (8 frames)
//   C9c RAIDS ON YOUR HARBOUR with one row                          C9d WATCH replaying that raid (8 frames, x1)
// The pointer is a real (mouse) pointer driven through Playwright on the real Input class. The one raid on the list is a real raid of the demo_raid taps through
// game.tryDeploy on the saved harbour; the raider's name is Tove (the capture is one browser, so the store's who-am-I is switched to a friend for the raid and back).
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import(path.join(EP, 'node_modules/vite/dist/node/index.js'));
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const OUT = path.resolve(process.argv[2] || path.join(EP, 'reel/capture/C9_stretch'));
const demo = JSON.parse(fs.readFileSync(path.join(EP, 'sim/replays/demo_raid.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const server = await createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error' }); await server.listen();
const origin = `http://127.0.0.1:${server.config.server.port}`;
const b = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const log = [];
for (const [orient, W, H] of [['portrait', 1080, 1920], ['landscape', 1920, 1080]]) {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log('pageerror', String(e)));
  await p.goto(`${origin}/game/index.html?manual=1&dpr=1`); await p.waitForFunction('window.__ready===true', null, { timeout: 180000 });
  const adv = (n) => p.evaluate((k) => window.__advance(k, k === 1), n);
  const scr = (gx, gz, y = 1.0) => p.evaluate(([x, z, y]) => { const q = __game.rig.cam, v = new q.position.constructor(x, y, z).project(q); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [gx, gz, y]);
  const view = (zoom, tx, tz) => p.evaluate(([z, x, zz]) => { const g = __game; g.camMode = 'user'; g.rig.setZoom(z); g.rig.target.set(x, 0.1, zz); g.rig.apply(0); }, [zoom, tx, tz]);
  const dir = (n) => { const d = path.join(OUT, n, orient); fs.mkdirSync(d, { recursive: true }); return d; };
  const frames = {}; const snap = async (set, label) => { frames[set] = frames[set] || 0; const f = path.join(dir(set), `f${String(frames[set]++).padStart(2, '0')}_${label}.png`); await adv(1); await p.screenshot({ path: f }); };
  await adv(30);
  // the build view, by a real click on MY HARBOUR
  const hb = await p.evaluate(() => { const r = document.getElementById('harbourBtn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.click(hb[0], hb[1]); await adv(30);
  const modeBuild = await p.evaluate(() => __game.mode); log.push({ orient, mode: modeBuild });
  // ---- C9a: the east Net Loft lifted, slid four tiles east, dropped
  await view(0.5, 21, 10); await adv(20);
  const a = await scr(18.5, 8.5), c = await scr(22.5, 8.5);
  await snap('C9a', 'rest');
  await p.mouse.move(a[0], a[1]); await p.mouse.down(); await sleep(280); await adv(2); await snap('C9a', 'rising');
  await adv(7); await snap('C9a', 'lifted');
  for (let i = 1; i <= 6; i++) { await p.mouse.move(a[0] + (c[0] - a[0]) * i / 6, a[1] + (c[1] - a[1]) * i / 6); await adv(2); if (i === 3) await snap('C9a', 'sliding'); }
  await adv(8); await snap('C9a', 'over_the_tile');
  await p.mouse.up(); await adv(4); await snap('C9a', 'dropped_thud'); await adv(8); await snap('C9a', 'puff'); await adv(40); await snap('C9a', 'settled');
  // ---- C9b: the west cottage dragged off the island onto the sand flats: rust, refused, springs back
  await view(0.55, 10, 15); await adv(20);
  const cw = await scr(7.5, 13.5), hh = await scr(4.5, 13.5);
  await p.mouse.move(cw[0], cw[1]); await p.mouse.down(); await sleep(280); await adv(2); await adv(8);
  for (let i = 1; i <= 8; i++) { await p.mouse.move(cw[0] + (hh[0] - cw[0]) * i / 8, cw[1] + (hh[1] - cw[1]) * i / 8); await adv(3); }
  await snap('C9b', 'lifted_off_island_rust'); await adv(5); await snap('C9b', 'rust_pulse'); await adv(4); await snap('C9b', 'rust_pulse_2');
  await p.mouse.up(); await adv(2); await snap('C9b', 'refused_ring'); await adv(5); await snap('C9b', 'springing_back'); await adv(5); await snap('C9b', 'overshoot'); await adv(8); await snap('C9b', 'near_home'); await adv(40); await snap('C9b', 'home');
  const refused = await p.evaluate(() => ({ refusals: __game.harbour.refusals, reason: __game.harbour.lastRefusal, cottage: __game.base.buildings.find((q) => q.id === 'cottage_w1') })); log.push({ orient, refused });
  // ---- save, then a friend's raid on it (the demo taps through tryDeploy), then the owner's list
  console.log('before save', await p.evaluate(() => JSON.stringify({ mode: __game.mode, bar: document.getElementById('harbourBar').className, shown: __game.ui.shown })));
  const sv = await p.evaluate(() => { const r = document.getElementById('hbSave').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.mouse.click(sv[0], sv[1]); await adv(10); await sleep(200); console.log('saveHit', await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e && (e.id || e.className || e.tagName)) + ' ' + JSON.stringify(__game.lastSave || null) + ' dirty=' + __game.harbour.dirty; }, sv));
  const raid = await p.evaluate(async (deploys) => {
    const g = __game, st = __store, owner = st._who; st._who = () => ({ id: 'friend_tove', name: 'Tove' });
    const row = st.harbourOf(owner().id); g.raidHarbour(row); g.advance(5); let k = 0; const list = deploys.map((d, i) => ({ ...d, i })).sort((a, b) => a.t - b.t || a.i - b.i);
    for (let guard = 0; guard < 4000 && !g.over; guard++) { while (k < list.length && list[k].t <= g.sim.tick) { const d = list[k++]; g.selected = d.type; g.tryDeploy(d.x, d.z, d.count == null ? {} : { count: d.count }); } g.advance(3); }
    g.advance(120); st._who = owner; await new Promise((r) => setTimeout(r, 300));
    return { over: g.over, hash: g.result && g.result.hash, stars: g.result && g.result.stars, rows: st.raidsOn(owner().id).length, taps: g.rec.deploys.length };
  }, demo.deploys); log.push({ orient, raid });
  await p.evaluate(() => __game.enterBuild()); await adv(30); await snap('C9c', 'raids_on_your_harbour_one_row');
  // ---- C9d: WATCH
  const wb = await p.evaluate(() => { const r = document.querySelector('#raidsPanel .watch').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.mouse.click(wb[0], wb[1]); await adv(10);
  const stops = [0, 150, 480, 700, 980, 1300, 1720, 2400];   // sim ticks of the watched raid
  for (const t of stops) { await p.evaluate((tt) => { const g = __game; for (let guard = 0; guard < 20000 && g.sim.tick < tt && !g.over; guard++) g.advance(1, false); }, t); await snap('C9d', `tick${String(t).padStart(4, '0')}`); }
  const watched = await p.evaluate(() => ({ replay: !!__game.replay, tick: __game.sim.tick })); log.push({ orient, watched });
  // ---- C9e: HARBOURS TO RAID on the opening, one row (Tove's harbour; again one browser: the store's who-am-I is switched to Tove to save it, then back)
  await p.evaluate(async () => { const st = __store, owner = st._who; st._who = () => ({ id: 'friend_tove', name: 'Tove' }); const l = __game.harbour.layout; await st.saveHarbour(l, 'tove-harbour', new Date().toISOString()); st._who = owner; __game.enterBuild(); __game.leaveBuild(); });
  await adv(30); await snap('C9e', 'harbours_to_raid_one_row');
  await p.close();
}
fs.writeFileSync(path.join(OUT, 'capture_log.json'), JSON.stringify(log, null, 1)); console.log(JSON.stringify(log)); await b.close(); await server.close(); process.exit(0);
