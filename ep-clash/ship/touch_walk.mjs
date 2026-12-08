// Touch walk for STILTWATER RAID. usage: node touch_walk.mjs <dist_dir> <out.json> [shotsDir]
// PREDICTIONS (written before the first run):
//  P1 tap "Tap to start": game.started false -> true and #start hidden.
//  P2 tap on sand: armyLeft drops by >=1 (a brute tap lands 3), spent rises.
//  P3 press-hold(350ms)-drag(90px): spent rises by >=2 more (one squad per 0.12 s of the line).
//  P4 one-finger quick drag after zoom-in: camera target moves (>0.3 world units).
//  P5 two-finger spread (pinch out): rig.zoom decreases (zooms in) by >=0.05.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url); const pw = require('playwright');
const [dist, outFile, shots = null] = process.argv.slice(2);
const MIME = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.glb':'model/gltf-binary', '.woff2':'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); } }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
if (shots) fs.mkdirSync(shots, { recursive: true });
const results = []; const rec = (engine, orient, id, predicted, observed, pass) => { results.push({ engine, orient, id, predicted, observed, pass }); console.log(pass ? 'PASS' : 'FAIL', engine, orient, id, JSON.stringify(observed)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function walk(engine, orient) {
  const [W, H] = orient === 'portrait' ? [390, 844] : [844, 390];
  const b = await pw[engine].launch({ headless: true, ...(engine === 'chromium' ? { args: ['--use-angle=metal', '--ignore-gpu-blocklist'] } : {}) });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url); await p.waitForFunction('window.__ready===true', null, { timeout: 60000 }); await sleep(900);
  const cdp = engine === 'chromium' ? await ctx.newCDPSession(p) : null;
  if (!cdp) await p.evaluate(() => { const c = document.querySelector('canvas'); c.setPointerCapture = () => {}; c.releasePointerCapture = () => {}; });
  // touch primitives: chromium = real CDP touch events; webkit = tap via touchscreen, others synthetic PointerEvents (no CDP in WebKit)
  const fingers = {};
  const send = async (type, pts) => { if (cdp) await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }); };
  // walk-exception: WebKit has no touch drag: the finger's own pointer events at real coordinates through elementFromPoint, the input channel and not a call into the game
  const synth = (type, id, x, y) => p.evaluate(([t, id, x, y]) => { const target = t === 'pointerdown' ? document.elementFromPoint(x, y) : window; const ev = new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 }); target.dispatchEvent(ev); }, [type, id, x, y]);
  const down = async (id, x, y) => { fingers[id] = [x, y]; cdp ? await send('touchStart', Object.entries(fingers).map(([i, v]) => [...v, +i])) : await synth('pointerdown', id, x, y); };
  const move = async (id, x, y) => { fingers[id] = [x, y]; cdp ? await send('touchMove', Object.entries(fingers).map(([i, v]) => [...v, +i])) : await synth('pointermove', id, x, y); };
  const up = async (id) => { const v = fingers[id]; delete fingers[id]; cdp ? await send('touchEnd', Object.entries(fingers).map(([i, w]) => [...w, +i])) : await synth('pointerup', id, v[0], v[1]); };
  const tap = async (x, y) => { if (cdp) { await down(1, x, y); await sleep(60); await up(1); } else await p.touchscreen.tap(x, y); };
  const st = () => p.evaluate(() => { const g = __game, s = g.sim.snapshot(); return { started: g.started, startHidden: document.getElementById('start').classList.contains('hidden'), armyLeft: s.armyLeft, spent: g.spent, zoom: g.rig.zoom, tx: g.rig.target.x, tz: g.rig.target.z, cam: [g.rig.cam.position.x, g.rig.cam.position.z] }; });
  const screen = (gx, gz) => p.evaluate(([x, z]) => { const q = __game.rig.cam, v = new q.position.constructor(x, 0.1, z).project(q); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, [gx, gz]);
  const shot = async (n) => { if (shots) await p.screenshot({ path: path.join(shots, `${engine}_${orient}_${n}.png`) }); };
  await shot('0_start');
  const s0 = await st();
  // P1
  const sb = await p.evaluate(() => { const r = document.querySelector('#start .a').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await tap(sb[0], sb[1]); await sleep(500); const s1 = await st();
  rec(engine, orient, 'P1_tap_to_start', 'started false->true, #start hidden', { before: s0.started, after: s1.started, startHidden: s1.startHidden }, s0.started === false && s1.started === true && s1.startHidden);
  await sleep(2500); // let the opening camera settle, tray appear
  // P2
  let gp = await screen(3.5, 19.5); await tap(gp[0], gp[1]); await sleep(500); const s2 = await st(); await shot('1_after_tap');
  rec(engine, orient, 'P2_tap_lands_squad', 'armyLeft drops >=1', { armyLeft: [s1.armyLeft, s2.armyLeft], spent: [s1.spent, s2.spent] }, s2.armyLeft <= s1.armyLeft - 1 && s2.spent > s1.spent);
  // P3 hold-drag line (along the west flats)
  const a = await screen(3.0, 18.0), c = await screen(3.0, 21.0);
  await down(1, a[0], a[1]); await sleep(350); const n = 10;
  for (let i = 1; i <= n; i++) { await move(1, a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n); await sleep(110); }
  await up(1); await sleep(400); const s3 = await st(); await shot('2_after_line');
  rec(engine, orient, 'P3_hold_drag_lays_line', 'spent rises >=2', { spent: [s2.spent, s3.spent], armyLeft: [s2.armyLeft, s3.armyLeft] }, s3.spent - s2.spent >= 2);
  // P5 pinch out (two fingers spread) around screen centre
  const cx = W / 2, cy = H / 2, d0 = Math.min(W, H) * 0.12;
  await down(1, cx - d0, cy); await down(2, cx + d0, cy);
  for (let i = 1; i <= 10; i++) { const d = d0 + (Math.min(W, H) * 0.28) * i / 10; await move(1, cx - d, cy); await move(2, cx + d, cy); await sleep(30); }
  await up(2); await up(1); await sleep(500); const s4 = await st(); await shot('3_after_pinch');
  rec(engine, orient, 'P5_pinch_zooms', 'rig.zoom decreases >=0.05', { zoom: [s3.zoom, s4.zoom] }, s4.zoom <= s3.zoom - 0.05);
  // P4 quick one-finger drag pans (after zoom-in, pan is not clamped to nothing)
  await down(1, cx, cy); for (let i = 1; i <= 8; i++) { await move(1, cx - 15 * i, cy - 5 * i); await sleep(12); } await up(1); await sleep(400); const s5 = await st(); await shot('4_after_pan');
  const dcam = Math.hypot(s5.cam[0] - s4.cam[0], s5.cam[1] - s4.cam[1]);
  rec(engine, orient, 'P4_quick_drag_pans', 'camera moves >0.3, and no squad landed by the drag', { cam: [s4.cam, s5.cam], moved: +dcam.toFixed(3), spent: [s4.spent, s5.spent] }, dcam > 0.3 && s5.spent === s4.spent);
  const surf = await p.evaluate(() => { const g = __game; const cs = [...document.querySelectorAll('canvas')].map(c => [c.width, c.height]); let sm = null; g.scene.traverse(o => { if (o.isLight && o.shadow && o.shadow.map) sm = [o.shadow.mapSize.x, o.shadow.mapSize.y]; }); return { canvases: cs, shadowMap: sm, dpr: devicePixelRatio, canvasCss: [innerWidth, innerHeight] }; });
  rec(engine, orient, 'no_page_errors', '0 uncaught', { errs }, errs.length === 0);
  results.push({ engine, orient, id: 'surfaces', observed: surf, pass: true });
  await b.close();
}
for (const engine of ['chromium', 'webkit']) for (const orient of ['portrait', 'landscape']) { try { await walk(engine, orient); } catch (e) { rec(engine, orient, 'WALK_THREW', 'no throw', String(e).slice(0, 300), false); } }
srv.close(); const failed = results.filter(r => r.pass === false);
fs.writeFileSync(outFile, JSON.stringify({ dist, when: new Date().toISOString(), verdict: failed.length ? 'RED' : 'GREEN', failed: failed.map(f => `${f.engine}/${f.orient}/${f.id}`), results }, null, 1));
console.log(failed.length ? 'RED' : 'GREEN', failed.length, 'failed'); process.exit(failed.length ? 1 : 0);
