// Touch walk for the STRETCH (the harbour). usage: node stretch_touch_walk.mjs <dist_dir> <out.json> [shotsDir]
// 390x844 at DPR 3, Chromium (real CDP touch) and WebKit (synthetic touch PointerEvents, as ship/touch_walk.mjs), upright, no bridge (the in-memory store).
// PREDICTIONS (written before the first run):
//  H1 tap MY HARBOUR (touch) -> game.mode 'build', #hud.build, the save bar visible, the raid HUD hidden, the sim does not tick.
//  H2 press-hold 0.35 s on the Salt Pan then drag 2 tiles west and release -> lifted while held (o.lift > 0.3), the building's sim x goes 30 -> 28, layout row moves,
//     no raiders landed (spent 0).
//  H3 press-hold the west cottage and drop it on the Hearth -> refused: it springs back to its own tile, harbour.refusals +1, reason 'overlap', layout unchanged.
//  H4 (after the pinch has zoomed in, as ship/touch_walk.mjs does: at full zoom the pan is clamped to nothing) a quick one-finger drag on the water -> the camera target moves > 0.3, no building moved, no lift.
//  H5 a two-finger spread -> rig.zoom drops >= 0.05 (pinch still zooms), no building moved.
//  H6 tap SAVE HARBOUR -> the store holds the owner's row, its layout hash = the layout's hash.
//  H7 tap RAID IT -> mode 'raid', the Salt Pan stands at x 28 in the raid village; a tap on the sand lands a squad (spent > 0); the recorder holds that deploy.
//  H8 sound the retreat and run the clock out -> the raid row is in the store (raider = the owner here) with a result hash = game.result.hash, and replaying the row
//     in Node (sim/replay.js) gives that same hash and stars.
//  H9 back to the harbour -> the list shows 1 row; tap WATCH -> a replay runs on the SAME layout and ends on the SAME hash.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url); const pw = require((process.env.PLAYWRIGHT_DIR || process.cwd()) + "/node_modules/playwright");
const [dist, outFile, shots = null] = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.md': 'text/plain', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); } }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
if (shots) fs.mkdirSync(shots, { recursive: true });
const { replayRow } = await import(pathToFileURL(path.join(EP, 'game/src/raids.js')).href); const BASE = JSON.parse(fs.readFileSync(path.join(EP, 'sim/base.json'), 'utf8'));
const results = []; const rec = (engine, id, predicted, observed, pass) => { results.push({ engine, id, predicted, observed, pass }); console.log(pass ? 'PASS' : 'FAIL', engine, id, JSON.stringify(observed)); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function walk(engine) {
  const [W, H] = [390, 844];
  const b = await pw[engine].launch({ headless: true, ...(engine === 'chromium' ? { args: ['--use-angle=metal', '--ignore-gpu-blocklist'] } : {}) });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url); await p.waitForFunction('window.__ready===true', null, { timeout: 60000 }); await sleep(900);
  const cdp = engine === 'chromium' ? await ctx.newCDPSession(p) : null;
  if (!cdp) await p.evaluate(() => { const c = document.querySelector('canvas'); c.setPointerCapture = () => {}; c.releasePointerCapture = () => {}; });
  const fingers = {};
  const send = async (type, pts) => { if (cdp) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }); };
  // walk-exception: WebKit has no touch drag: the finger's own pointer events at real coordinates through elementFromPoint, the input channel and not a call into the game
  const synth = (type, id, x, y) => p.evaluate(([t, id, x, y]) => { const target = t === 'pointerdown' ? document.elementFromPoint(x, y) : window; const ev = new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 }); target.dispatchEvent(ev); }, [type, id, x, y]);
  const down = async (id, x, y) => { fingers[id] = [x, y]; cdp ? await send('touchStart', Object.entries(fingers).map(([i, v]) => [...v, +i])) : await synth('pointerdown', id, x, y); };
  const move = async (id, x, y) => { fingers[id] = [x, y]; cdp ? await send('touchMove', Object.entries(fingers).map(([i, v]) => [...v, +i])) : await synth('pointermove', id, x, y); };
  const up = async (id) => { const v = fingers[id]; delete fingers[id]; cdp ? await send('touchEnd', Object.entries(fingers).map(([i, w]) => [...w, +i])) : await synth('pointerup', id, v[0], v[1]); };
  const tap = async (x, y) => { if (cdp) { await down(1, x, y); await sleep(60); await up(1); } else await p.touchscreen.tap(x, y); };
  const centre = (sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
  const screen = (gx, gz, y = 1.0) => p.evaluate(([x, z, y]) => { const q = __game.rig.cam, v = new q.position.constructor(x, y, z).project(q); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [gx, gz, y]);
  const st = () => p.evaluate(() => { const g = __game; const sp = g.base.buildings.find((q) => q.id === 'salt_pan'), cw = g.base.buildings.find((q) => q.id === 'cottage_w1'); return { mode: g.mode, hudBuild: document.getElementById('hud').classList.contains('build'), barShown: !document.getElementById('harbourBar').classList.contains('hidden'), razedShown: getComputedStyle(document.getElementById('razed')).display !== 'none', tick: g.sim.tick, spent: g.spent, zoom: g.rig.zoom, cam: [g.rig.target.x, g.rig.target.z], drag: !!g.harbour.drag, lift: g.harbour.drag ? g.harbour.drag.o.lift : 0, saltX: sp.x, saltZ: sp.z, cwX: cw.x, cwZ: cw.z, refusals: g.harbour.refusals || 0, reason: g.harbour.lastRefusal || null, layoutSalt: g.harbour.layout.buildings.find((q) => q.id === 'salt_pan').x, over: g.over, replay: !!g.replay, recDeploys: g.rec.deploys.length }; });
  const shot = async (n) => { if (shots) await p.screenshot({ path: path.join(shots, `${engine}_${n}.png`) }); };
  const holdDrag = async (from, to, steps = 12) => { await down(1, from[0], from[1]); await sleep(350); const l = await st(); for (let i = 1; i <= steps; i++) { await move(1, from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps); await sleep(60); } const mid = await st(); return { l, mid }; };
  await shot('0_opening');
  // H1
  const hb = await centre('#harbourBtn'); await tap(hb[0], hb[1]); await sleep(900); let s = await st(); await shot('1_build_view'); const t0 = s.tick; await sleep(500); const s1b = await st();
  rec(engine, 'H1_my_harbour_opens', "mode 'build', #hud.build, bar shown, razed hidden, sim not ticking", { mode: s.mode, hudBuild: s.hudBuild, barShown: s.barShown, razedShown: s.razedShown, tick: [t0, s1b.tick] }, s.mode === 'build' && s.hudBuild && s.barShown && !s.razedShown && s1b.tick === t0);
  // H2 lift, slide 2 tiles west, drop
  const a = await screen(31.5, 8.5), c = await screen(29.5, 8.5);   // the Salt Pan stands on x 30..32: its centre is (31.5, 8.5); two tiles west
  const before = await st(); const { l, mid } = await holdDrag(a, c); await shot('2_lifted'); await up(1); await sleep(700); s = await st(); await shot('3_dropped');
  rec(engine, 'H2_hold_lifts_drag_slides_release_drops', 'lifted > 0.3 while held, salt pan x 30 -> 28, layout moved, spent 0', { held: { drag: mid.drag, lift: +(mid.lift || 0).toFixed(2) }, saltX: [before.saltX, s.saltX], layoutSalt: s.layoutSalt, spent: s.spent }, mid.drag && mid.lift > 0.3 && before.saltX === 30 && s.saltX === 28 && s.layoutSalt === 28 && s.spent === 0);
  // H3 refused drop: the west cottage dropped on the Hearth
  const cw = await screen(7.5, 13.5), hh = await screen(18, 20); const b3 = await st(); await holdDrag(cw, hh, 16); await sleep(100); await shot('4_refused_glow'); await up(1); await sleep(900); s = await st(); await shot('5_spring_back');
  rec(engine, 'H3_refused_drop_springs_back', "cottage stays on its own tile (6,12), refusals +1, reason 'overlap'", { cottage: [[b3.cwX, b3.cwZ], [s.cwX, s.cwZ]], refusals: [b3.refusals, s.refusals], reason: s.reason }, s.cwX === 6 && s.cwZ === 12 && s.refusals === b3.refusals + 1 && s.reason === 'overlap');
  // H5 pinch out
  const cx = W / 2, cy = H / 2, d0 = 40; const b5 = await st(); await down(1, cx - d0, cy); await down(2, cx + d0, cy); for (let i = 1; i <= 10; i++) { const d = d0 + 100 * i / 10; await move(1, cx - d, cy); await move(2, cx + d, cy); await sleep(30); } await up(2); await up(1); await sleep(500); s = await st();
  rec(engine, 'H5_pinch_zooms', 'zoom drops >= 0.05, no building moved', { zoom: [b5.zoom, s.zoom], saltX: s.saltX }, s.zoom <= b5.zoom - 0.05 && s.saltX === 28);
  // H4 quick drag pans
  const wa = [W * 0.5, H * 0.42]; const b4 = await st(); await down(1, wa[0], wa[1]); for (let i = 1; i <= 8; i++) { await move(1, wa[0] - 14 * i, wa[1] - 5 * i); await sleep(12); } await up(1); await sleep(400); s = await st();
  const dcam = Math.hypot(s.cam[0] - b4.cam[0], s.cam[1] - b4.cam[1]);
  rec(engine, 'H4_quick_drag_pans', 'camera moves > 0.3, no lift, nothing moved', { moved: +dcam.toFixed(3), drag: s.drag, saltX: s.saltX }, dcam > 0.3 && !s.drag && s.saltX === 28);
  await p.evaluate(() => { __game.rig.setZoom(1); __game.rig.target.set(__game.rig.center.x, 0.1, __game.rig.center.z); __game.camMode = 'wide'; });
  // H6 save
  const sv = await centre('#hbSave'); await tap(sv[0], sv[1]); await sleep(600);
  const saved = await p.evaluate(() => { const me = __store.me(); const row = __store.harbourOf(me.id); return row ? { owner: row.owner, hash: row.hash, n: row.layout.buildings.length, salt: row.layout.buildings.find((q) => q.id === 'salt_pan').x } : null; });
  rec(engine, 'H6_save_harbour', 'the store holds the owner row with the moved salt pan', saved, !!saved && saved.salt === 28 && saved.n === 16);
  // H7 raid it, land one squad
  const rb = await centre('#hbRaid'); await tap(rb[0], rb[1]); await sleep(1500); s = await st(); await shot('6_raid_on_my_harbour');
  const gp = await screen(3.5, 19.5, 0.1); await tap(gp[0], gp[1]); await sleep(500); const s7 = await st();
  rec(engine, 'H7_raid_it_lands_a_squad', "mode 'raid', salt pan at x 28 in the raid village, a deploy landed and recorded", { mode: s.mode, saltX: s.saltX, spent: s7.spent, rec: s7.recDeploys }, s.mode === 'raid' && s.saltX === 28 && s7.spent > 0 && s7.recDeploys >= 1);
  // H8 run it out
  await p.evaluate(() => { __game.retreat(); });
  await p.evaluate(() => { for (let i = 0; i < 12 && !__game.over; i++) __game.advance(300, false); }); await sleep(1200);
  const raid = await p.evaluate(() => { const me = __store.me(); const rows = __store.raidsOn(me.id); return { over: __game.over, result: __game.result, rows: JSON.parse(JSON.stringify(rows)) }; });
  let back = null; try { if (raid.rows[0]) back = replayRow(BASE, raid.rows[0]).end; } catch (e) { back = { err: String(e) }; }
  rec(engine, 'H8_raid_row_written_and_replays_in_node', 'one raid row; its result hash = the game\'s; replaying it in Node gives the same hash and stars', { rows: raid.rows.length, game: raid.result && { h: raid.result.hash, s: raid.result.stars }, node: back && { h: back.hash, s: back.stars } }, raid.rows.length === 1 && raid.result && back && back.hash === raid.result.hash && back.stars === raid.result.stars && raid.rows[0].result.hash === raid.result.hash);
  // H9 WATCH
  await p.evaluate(() => { __game.enterBuild(); }); await sleep(500); await shot('7_raids_list');
  const w = await centre('#raidsPanel .watch'); await tap(w[0], w[1]); await sleep(700);
  await p.evaluate(() => { for (let i = 0; i < 40 && !__game.over; i++) __game.advance(300, false); }); await sleep(900);
  const wt = await p.evaluate(() => ({ replay: !!__game.replay, over: __game.over, hash: __game.result && __game.result.hash, mode: __game.mode, salt: __game.base.buildings.find((q) => q.id === 'salt_pan').x }));
  rec(engine, 'H9_watch_replays_the_same_ending', 'the WATCH runs the stored list on the same layout and ends on the same hash', { watch: wt, expect: raid.result && raid.result.hash }, wt.replay && wt.over && raid.result && wt.hash === raid.result.hash && wt.salt === 28);
  await shot('8_watch_end');
  rec(engine, 'no_page_errors', '0 uncaught', { errs }, errs.length === 0);
  await b.close();
}
for (const engine of ['chromium', 'webkit']) { try { await walk(engine); } catch (e) { rec(engine, 'WALK_THREW', 'no throw', String(e).slice(0, 400), false); } }
srv.close(); const failed = results.filter((r) => r.pass === false);
fs.writeFileSync(outFile, JSON.stringify({ dist, when: new Date().toISOString(), verdict: failed.length ? 'RED' : 'GREEN', failed: failed.map((f) => `${f.engine}/${f.id}`), results }, null, 1));
console.log(failed.length ? 'RED' : 'GREEN', failed.length, 'failed'); process.exit(failed.length ? 1 : 0);
