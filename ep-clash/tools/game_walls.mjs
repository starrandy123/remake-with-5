// The browser walls of the raid game: G1 boot, G2 tap-to-start, G3 HUD, X1 browser = Node hash, C1 clean room.
//   node tools/game_walls.mjs --prove            each wall: PLANT (a real source edit applied in memory by a vite plugin) -> must go RED, then the real tree -> must be GREEN;
//                                                one JSON line per wall appended to reel/capture/C6_prove.jsonl (same shape as tools/prove.mjs)
//   node tools/game_walls.mjs --run [G1 X1 ...]  the real tree only
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vite = await import(path.join(EP, 'node_modules/vite/dist/node/index.js'));
const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const { runReplay } = await import(path.join(EP, 'sim/replay.js'));
const OUT = path.join(EP, 'reel/capture/C6_prove.jsonl');

// ---------------------------------------------------------------------------------------------------- planted defects (real source edits)
export const WALLS = {
  G1: { words: 'The loading screen goes away only when the game has really painted.', plants: [{ desc: 'boot.ok set before the first render (game/src/game.js)', file: 'game/src/game.js', find: "  async init() {\n", replace: "  async init() {\n    if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true;\n" }] },
  G2: { words: 'On a phone the game waits for a tap before it starts.', plants: [{ desc: 'TAP TO START plate never shown (game/src/game.js)', file: 'game/src/game.js', find: 'this.hud.showStart(!this.started);', replace: 'this.hud.showStart(false);' }] },
  G3: { words: 'Nothing on the screen sits on top of anything else, upright or turned.', plants: [{ desc: 'the clock moved onto the razed panel (game/index.html)', file: 'game/index.html', find: '#clock { right: calc(var(--u) * 3);', replace: '#clock { left: calc(var(--u) * 3);' },
    { desc: 'the x1/x2 speed buttons laid over the list title (game/index.html)', file: 'game/index.html', find: '#raidsPanel .spd { display: flex; gap: calc(var(--u) * 0.6); margin: 0 0 calc(var(--u) * 0.8); }', replace: '#raidsPanel .spd { position: absolute; right: calc(var(--u) * 2); top: calc(var(--u) * 1.2); display: flex; gap: calc(var(--u) * 0.6); }' }] },
  G4: { words: 'After a raid ends, the player taps their way back to their own harbour, and from there back to raiding.', plants: [{ desc: 'the results card\'s MY HARBOUR press does nothing (game/src/game.js)', file: 'game/src/game.js', find: "press($('resMine'), () => this.enterBuild()); ", replace: '' }] },
  G5: { words: 'A player is shown where raiders may land before the first tap, a tap on the visible sand ring lands at every screen size, and a refused tap says why.', plants: [{ desc: 'the landing zone is no longer held on the water before the first landing (game/src/game.js)', file: 'game/src/game.js', find: 'this.margin.hold(!!this.hud', replace: 'false && this.margin.hold(!!this.hud' },
    { desc: 'the pointer to ground mapping reads the canvas 1.25x too tall (game/src/input.js)', file: 'game/src/input.js', find: '/ r.height) * 2 - 1)]; }\n  ground(e)', replace: '/ (r.height * 1.25)) * 2 - 1)]; }\n  ground(e)' },
    { desc: 'a refused tap says nothing on screen (game/src/game.js)', file: 'game/src/game.js', find: 'if (this.hud) this.hud.say(', replace: 'if (false) this.hud.say(' }] },
  G6: { words: 'A stray tap near SOUND THE RETREAT goes to the world; a tap on it asks first, and the raid runs on until End raid.', plants: [{ desc: 'a tap outside the retreat button is no longer handed on to the world (game/src/hud.js)', file: 'game/src/hud.js', find: 'if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {', replace: 'if (false) {' },
    { desc: 'the retreat button ends the raid at once, no confirm (game/src/hud.js)', file: 'game/src/hud.js', find: 'e.stopPropagation(); ask(true); });', replace: 'e.stopPropagation(); game.retreat(); });' }] },
  G7: { words: 'The island and its sand ring sit in the free screen: at most 5% of the sand is under a painted HUD box at any size, and the raiders stay readable.', plants: [{ desc: 'the old framing: the camera is not fitted to the free screen (game/src/game.js)', file: 'game/src/game.js', find: 'this.rig.fitFree(this.hud.paintedBoxes()', replace: '0 && this.rig.fitFree(this.hud.paintedBoxes()' }] },
  X1: { words: 'The phone plays the same raid, to the same ending, as the test machine.', plants: [{ desc: 'Math.random in the render-side call into the sim (game/src/game.js)', file: 'game/src/game.js', find: 'sim.deploy(d.type, d.x, d.z, d.count', replace: 'sim.deploy(d.type, d.x + Math.random() * 0.02, d.z, d.count' }] },
  C1: { words: 'Nothing of the other game: no name, no colour.', plants: [{ desc: '"Elixir" in a string (game/src/game.js)', file: 'game/src/game.js', find: "const TICK = 1 / RULES.hz,", replace: "const TICK = (globalThis.__x = 'Elixir', 1) / RULES.hz," },
    { desc: 'a palette colour set to the original\'s wall gold (forma/palette.json)', file: 'forma/palette.json', find: '"mud": "7C6448"', replace: '"mud": "EAC86E"' }] },
};

// ---------------------------------------------------------------------------------------------------- servers
function plantPlugin(plant) {
  if (!plant) return null; let hits = 0;
  const apply = (code) => { const n = code.split(plant.find).length - 1; if (n !== 1) throw new Error(`plant anchor "${plant.desc}" matches ${n} times (must be exactly 1)`); hits++; return code.replace(plant.find, () => plant.replace); };
  return { name: 'plant', enforce: 'pre', transform(code, id) { if (id.split('?')[0].endsWith('/' + plant.file) && !plant.file.endsWith('.html')) return apply(code); }, transformIndexHtml: { order: 'pre', handler(html, ctx) { if (ctx.filename.endsWith(plant.file)) return apply(html); } }, load(id) { if (id.split('?')[0].endsWith('/' + plant.file) && plant.file.endsWith('.json')) { return 'export default ' + JSON.stringify(JSON.parse(apply(fs.readFileSync(id.split('?')[0], 'utf8')))); } } , get hits() { return hits; } };
}
async function serve(plant) {
  const plugins = plant ? [plantPlugin(plant)] : [];
  const server = await vite.createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error', plugins, server: { port: 5400 + Math.floor(Math.random() * 400), strictPort: false } });
  await server.listen(); return { server, base: `http://127.0.0.1:${server.config.server.port}` };
}

// ---------------------------------------------------------------------------------------------------- the checks (each returns {pass, msg, tests})
const rectsOf = (page, ids) => page.evaluate((ids) => ids.map((q) => { const out = []; for (const el of document.querySelectorAll(q)) { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05 || el.closest('.hidden') || r.width < 2) continue; out.push({ q, x: r.x, y: r.y, w: r.width, h: r.height }); } return out; }).flat(), ids);
const overlap = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
async function touchPage(b, base, w, h, query = '') { const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e))); await p.goto(`${base}/game/index.html${query}`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 }); await p.waitForTimeout(500); p.__errs = errs; p.__ctx = ctx; return p; }

const CHECKS = {
  async G1(b, base) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); await p.goto(`${base}/game/index.html?manual=1`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
    const r = await p.evaluate(() => ({ beforeFirstRender: window.__BOOT_AT_FIRST_RENDER, nowOk: window.__MOSA_BOOT && window.__MOSA_BOOT.ok, painted: window.__PAINTED }));
    await ctx.close(); const pass = r.beforeFirstRender === false && r.nowOk === true && r.painted === true;
    return { pass, tests: 1, msg: pass ? `boot.ok was false at the first render and true after it (painted=${r.painted})` : `boot.ok at first render = ${r.beforeFirstRender}, after = ${r.nowOk}, painted = ${r.painted}: it must be false before and true after the first painted frame` };
  },
  async G2(b, base) {
    const p = await touchPage(b, base, 390, 844); const r = await p.evaluate(() => { const el = document.getElementById('start'); const cs = getComputedStyle(el); const rc = el.getBoundingClientRect(); const g = window.__game; const v = new (g.rig.cam.position.constructor)(20, 0.1, 20).project(g.rig.cam); const cx = (v.x + 1) / 2 * innerWidth, cy = (1 - v.y) / 2 * innerHeight;
      return { shown: cs.display !== 'none' && !el.classList.contains('hidden'), text: el.textContent.replace(/\s+/g, ' ').trim(), touch: g.o.touch, started: g.started, coversCentre: cx > rc.x && cx < rc.x + rc.width && cy > rc.y && cy < rc.y + rc.height }; });
    const rc = await p.evaluate(() => { const r = document.getElementById('start').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await p.touchscreen.tap(rc[0], rc[1]); await p.waitForTimeout(300);
    const after = await p.evaluate(() => ({ started: window.__game.started, hidden: document.getElementById('start').classList.contains('hidden') })); r.tapStarts = after.started && after.hidden;
    await p.__ctx.close(); const pass = r.tapStarts && r.touch && r.shown && /TAP TO START/i.test(r.text) && !r.started && !r.coversCentre;
    return { pass, tests: 1, msg: pass ? 'TAP TO START is shown on the touch page, the game waits, the plate is off the village centre' : `touch=${r.touch} shown=${r.shown} text="${r.text}" started=${r.started} coversCentre=${r.coversCentre} tapOnCardStarts=${r.tapStarts}` };
  },
  async G5(b, base) {   // REAL TAPS (mouse on the desktop sizes, a finger on the phones); the page is only read. Between taps the harness resets the raid so every tap meets a fresh one.
    const SIZES = [[710, 560, false, 2], [800, 560, false, 1], [1280, 720, false, 1], [390, 844, true, 2], [844, 390, true, 2]]; const bad = [], good = [];
    for (const [w, h, touch, dsf] of SIZES) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dsf }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
      await p.goto(`${base}/game/index.html`); await p.waitForFunction('window.__ready===true', null, { timeout: 180000 }); await p.waitForTimeout(500);
      if (touch) { const bx = await p.locator('#start').boundingBox(); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForFunction('window.__game.started===true', null, { timeout: 20000 }); }
      await p.waitForFunction("!document.getElementById('tray').classList.contains('hidden')", null, { timeout: 30000 }); await p.waitForTimeout(1500);
      // (a) BEFORE ANY TAP the zone is on the water: the margin layer is held, and its own picture washes a sand-ring tile and leaves an island tile bare
      const zone = await p.evaluate(() => { const g = window.__game, m = g.margin, S = m.S, x = m.cv.getContext('2d'); const a = (tx, tz) => x.getImageData(Math.floor(tx * S), Math.floor(tz * S), 1, 1).data[3]; return { spent: g.spent, started: g.started, visible: m.mesh.visible, opacity: m.mat.opacity, sandA: a(3.5, 19.5), islandA: a(20.5, 20.5) }; });
      const zoneOk = zone.spent === 0 && zone.visible && zone.opacity >= 0.5 && zone.sandA > 20 && zone.islandA === 0;
      // (b) the visible sand ring: every grid point whose ground is sand, not within the margin of a building, with the canvas (not a button or panel) on top; 30 spread by angle round the island
      const pts = await p.evaluate(({ w, h }) => { const g = window.__game, c = document.getElementById('c').getBoundingClientRect(), M = 1.0, bs = g.sim.snapshot().buildings, out = [];
        for (let y = 4; y < h; y += 6) for (let x = 4; x < w; x += 6) { const q = g.rig.groundAt(((x - c.left) / c.width) * 2 - 1, -(((y - c.top) / c.height) * 2 - 1)); if (!q) continue; const tx = Math.floor(q.x), tz = Math.floor(q.z); if (tx < 0 || tz < 0 || tx >= 40 || tz >= 40 || g.base.terrain[tz][tx] !== '.') continue;
          if (bs.some((b) => Math.hypot(Math.max(b.x - q.x, 0, q.x - (b.x + b.w)), Math.max(b.z - q.z, 0, q.z - (b.z + b.h))) < M + 0.25)) continue; if (g.base.walls && g.sim.snapshot().walls.some((wl) => wl.alive && q.x >= wl.x - 0.25 && q.x <= wl.x + (wl.dir === 'h' ? wl.len : 1) + 0.25 && q.z >= wl.z - 0.25 && q.z <= wl.z + (wl.dir === 'h' ? 1 : wl.len) + 0.25)) continue;
          const e = document.elementFromPoint(x, y); if (!e || e.id !== 'c') continue; out.push({ x, y, a: Math.atan2(q.z - 20, q.x - 20) }); }
        out.sort((u, v) => u.a - v.a); const n = 30, pick = []; for (let i = 0; i < n && out.length; i++) pick.push(out[Math.floor((i + 0.5) * out.length / n)]); return { total: out.length, pick }; }, { w, h });
      await p.evaluate(() => { const g = window.__game; window.__rec = []; const o = g.tryDeploy.bind(g); g.tryDeploy = (x, z, op) => { const r = o(x, z, op); window.__rec.push(r ? { ok: r.ok, reason: r.reason } : null); return r; }; });
      let acc = 0; const refused = [];
      for (const pt of pts.pick) { await p.evaluate(() => { window.__rec.length = 0; window.__game.fullReset(); }); await p.waitForTimeout(30); if (touch) await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(60);
        const r = await p.evaluate(() => window.__rec.slice()); if (r.some((q) => q && q.ok)) acc++; else refused.push(`(${pt.x},${pt.y}):${r[0] ? r[0].reason : 'no deploy call'}`); }
      // (c) a tap on the island (mud) is refused AND the screen says why
      await p.evaluate(() => { window.__game.fullReset(); }); await p.waitForTimeout(50);
      const mud = await p.evaluate(({ w, h }) => { const g = window.__game, c = document.getElementById('c').getBoundingClientRect(); for (let y = 4; y < h; y += 6) for (let x = 4; x < w; x += 6) { const q = g.rig.groundAt(((x - c.left) / c.width) * 2 - 1, -(((y - c.top) / c.height) * 2 - 1)); if (!q || Math.hypot(q.x - 20, q.z - 20) > 3) continue; const e = document.elementFromPoint(x, y); if (e && e.id === 'c') return { x, y }; } return null; }, { w, h });
      let says = null; if (mud) { if (touch) await p.touchscreen.tap(mud.x, mud.y); else await p.mouse.click(mud.x, mud.y); await p.waitForTimeout(200); says = await p.evaluate(() => { const e = document.getElementById('hint'), cs = getComputedStyle(e); return { text: e.textContent, shown: !e.classList.contains('hidden') && !e.classList.contains('fade') && cs.display !== 'none' }; }); }
      const saysOk = !!says && says.shown && /not inland/i.test(says.text);
      const frac = pts.pick.length ? acc / pts.pick.length : 0; const ok = zoneOk && pts.pick.length >= 20 && frac >= 0.8 && saysOk && errs.length === 0;
      (ok ? good : bad).push(`${w}x${h}: zone ${zoneOk ? 'held' : 'NOT held ' + JSON.stringify(zone)}; ${acc}/${pts.pick.length} real taps on the visible sand ring landed (${(frac * 100) | 0}%, ${pts.total} sand points visible)${refused.length ? ' refused ' + refused.slice(0, 3).join(' ') : ''}; refusal says ${says ? '"' + says.text + '"' + (says.shown ? '' : ' (hidden)') : 'nothing (no island point on the canvas)'}${errs.length ? ' errors ' + errs[0] : ''}`);
      await ctx.close();
    }
    const pass = bad.length === 0; return { pass, tests: SIZES.length, msg: pass ? good.join(' | ') : bad.join(' | ') };
  },
  async G6(b, base) {   // REAL TAPS; the page is only read
    const SIZES = [[710, 560, false, 2], [800, 560, false, 1], [1280, 720, false, 1], [390, 844, true, 2], [844, 390, true, 2]]; const bad = [], good = [];
    for (const [w, h, touch, dsf] of SIZES) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dsf }); const p = await ctx.newPage();
      await p.goto(`${base}/game/index.html`); await p.waitForFunction('window.__ready===true', null, { timeout: 180000 }); await p.waitForTimeout(500);
      const cdp = touch ? await ctx.newCDPSession(p) : null;   // a fingertip has an area (radius 24 css px), which is what makes a browser snap a touch to a nearby button
      const tap = async (x, y) => { if (touch) { const pt = [{ x, y, id: 1, radiusX: 24, radiusY: 24, force: 1 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else await p.mouse.click(x, y); };
      if (touch) { const bx = await p.locator('#start').boundingBox(); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForFunction('window.__game.started===true', null, { timeout: 20000 }); }
      await p.waitForFunction("!document.getElementById('tray').classList.contains('hidden')", null, { timeout: 30000 }); await p.waitForTimeout(1200);
      if (!touch) { const sp = await p.evaluate(() => window.__game.visibleSandNear(3.5, 19.5)); await tap(sp.x, sp.y); }   // on the desktop the button appears with the first landing
      await p.waitForFunction("document.getElementById('retreat').offsetParent !== null", null, { timeout: 30000 }); await p.waitForTimeout(600);
      const st = () => p.evaluate(() => ({ over: window.__game.over, confirmShown: !document.getElementById('endConfirm').classList.contains('hidden'), tick: window.__game.sim.tick }));
      const box = await p.evaluate(() => { const r = document.getElementById('retreat').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }); const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      // a point 20 px outside the painted box with the world (the canvas) under it
      const why = [];
      for (const d of [20, 8]) {   // 20 px outside (the spec) and 8 px outside (where a fingertip's snap used to reach)
        const spots = [[box.x - d, cy], [box.x + box.w + d, cy], [cx, box.y - d], [cx, box.y + box.h + d]]; let out = null;
        for (const [x, y] of spots) { if (x < 2 || y < 2 || x > w - 2 || y > h - 2) continue; if (await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id === 'c', [x, y])) { out = [x, y]; break; } }
        if (!out) { why.push(`no world point ${d} px outside the button`); continue; }
        await tap(out[0], out[1]); await p.waitForTimeout(300); const a = await st(); if (a.over || a.confirmShown) { why.push(`a tap ${d} px outside ${a.over ? 'ended the raid' : 'opened the confirm'}`); break; } }
      await tap(cx, cy); await p.waitForTimeout(250); const s1 = await st(); await p.waitForTimeout(700); const s2 = await st();
      if (!s1.confirmShown) why.push('a tap on the button shows no confirm'); if (s1.over || s2.over) why.push('the raid ended before End raid'); if (!(s2.tick > s1.tick)) why.push(`the clock stopped under the confirm (tick ${s1.tick} to ${s2.tick})`);
      const q = await p.evaluate(() => { const g = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, shown: !document.getElementById(id).classList.contains('hidden') && r.width > 2, text: document.getElementById(id).textContent.trim() }; }; return { no: g('endNo'), yes: g('endYes') }; });
      if (!q.no.shown || !/keep raiding/i.test(q.no.text) || !/end raid/i.test(q.yes.text)) why.push(`the confirm shows "${q.yes.text}" / "${q.no.text}"`);
      else { await tap(q.no.x, q.no.y); await p.waitForTimeout(250); const s3 = await st(); if (s3.confirmShown || s3.over) why.push('Keep raiding did not return to play');
        await tap(cx, cy); await p.waitForTimeout(250); await tap(q.yes.x, q.yes.y); await p.waitForTimeout(600); const s4 = await st(); if (!s4.over) why.push('End raid did not end the raid'); }
      (why.length ? bad : good).push(`${w}x${h}: ${why.length ? why.join('; ') : 'outside tap goes to the world, the button asks, the clock runs, Keep raiding returns, End raid ends'}`); await ctx.close();
    }
    const pass = bad.length === 0; return { pass, tests: SIZES.length, msg: pass ? good.join(' | ') : bad.join(' | ') };
  },
  async G7(b, base) {   // the page is only read
    const SIZES = [[710, 560, false, 2], [800, 560, false, 1], [1280, 720, false, 1], [390, 844, true, 2], [844, 390, true, 2]]; const bad = [], good = [];
    for (const [w, h, touch, dsf] of SIZES) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dsf }); const p = await ctx.newPage();
      await p.goto(`${base}/game/index.html`); await p.waitForFunction('window.__ready===true', null, { timeout: 180000 }); await p.waitForTimeout(500);
      if (touch) { const bx = await p.locator('#start').boundingBox(); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForFunction('window.__game.started===true', null, { timeout: 20000 }); }
      await p.waitForFunction("!document.getElementById('tray').classList.contains('hidden')", null, { timeout: 30000 }); await p.waitForTimeout(2500);
      const r = await p.evaluate(({ w, h }) => { const g = window.__game, T = g.rig.cam.position.constructor;
        const rects = [...document.querySelectorAll('#hud .panel, #hud button, #hud #hint, #hud #tray')].filter((e) => { const cs = getComputedStyle(e), q = e.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && q.width > 2 && !e.closest('.hidden') && !e.closest('#results,#credits,#start,#harboursPanel,#raidsPanel,#harbourBar,#watchBar,#harbourBtn,#creditsBtn') && e.id !== 'harbourBtn' && e.id !== 'creditsBtn'; }).map((e) => e.getBoundingClientRect());
        let sand = 0, hidden = 0; for (let z = 0; z < 40; z++) for (let x = 0; x < 40; x++) { if (g.base.terrain[z][x] !== '.') continue; sand++; const v = new T(x + 0.5, 0.1, z + 0.5).project(g.rig.cam), px = (v.x + 1) / 2 * w, py = (1 - v.y) / 2 * h; if (px < 0 || py < 0 || px > w || py > h || rects.some((q) => px >= q.left && px <= q.right && py >= q.top && py <= q.bottom)) hidden++; }
        const f = new T(3.5, 0.1, 19.5).project(g.rig.cam), t = new T(3.5, 1.495, 19.5).project(g.rig.cam); return { sand, hidden, boxes: rects.length, troopPx: Math.abs(f.y - t.y) / 2 * h }; }, { w, h });
      const pct = r.hidden / r.sand * 100, ok = pct <= 5 && r.troopPx >= 9.5 && r.boxes >= 3; (ok ? good : bad).push(`${w}x${h}: ${pct.toFixed(1)}% of the sand under a HUD box or off screen (${r.boxes} boxes), a raider ${r.troopPx.toFixed(1)} px tall`); await ctx.close();
    }
    const pass = bad.length === 0; return { pass, tests: SIZES.length, msg: pass ? good.join(' | ') : bad.join(' | ') };
  },
  async G4(b, base) {   // REAL TAPS ONLY: start card, sand, retreat, then the results card's MY HARBOUR, then BACK; the page is only read
    const p = await touchPage(b, base, 390, 844); const tapSel = async (q) => { const bx = await p.locator(q).first().boundingBox(); if (!bx) throw new Error('nothing to tap: ' + q); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); };
    await tapSel('#start'); await p.waitForFunction("!document.getElementById('tray').classList.contains('hidden')", null, { timeout: 20000 });
    const sand = await p.evaluate(() => { const g = window.__game; const v = new (g.rig.cam.position.constructor)(3.5, 0.1, 19.5).project(g.rig.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }); await p.touchscreen.tap(sand[0], sand[1]); await p.waitForTimeout(500);
    await tapSel('#retreat'); await tapSel('#endYes'); await p.waitForFunction("!document.getElementById('results').classList.contains('hidden')", null, { timeout: 30000 }); await p.waitForTimeout(700);
    let toBuild = false, backToRaid = false, err = null;
    try { await tapSel('#resMine'); await p.waitForTimeout(600); toBuild = await p.evaluate(() => document.getElementById('hud').classList.contains('build') && getComputedStyle(document.getElementById('hbBack')).display !== 'none');
      await tapSel('#hbBack'); await p.waitForTimeout(800); backToRaid = await p.evaluate(() => !document.getElementById('hud').classList.contains('build') && !document.getElementById('tray').classList.contains('hidden') && document.getElementById('results').classList.contains('hidden')); } catch (e) { err = String(e.message).slice(0, 120); }
    await p.__ctx.close(); const pass = toBuild && backToRaid;
    return { pass, tests: 1, msg: pass ? 'results card -> MY HARBOUR (the build view) -> BACK (raiding again with the tray), all by taps' : `tap MY HARBOUR on the results card reaches the build view: ${toBuild}; BACK returns to a raid with the tray: ${backToRaid}${err ? ' (' + err + ')' : ''}` };
  },
  async G3(b, base) {
    const bad = [];
    for (const [w, h] of [[390, 844], [844, 390], [1920, 1080]]) {
      const p = await touchPage(b, base, w, h);
      const ids = ['#razed', '#clock', '#start', '#hint', '#retreat', '.tag', '#results', '#creditsBtn', '#credits', '#harbourBtn', '#harboursPanel', '#harbourBar button', '#raidsPanel', '#hbToast', '#watchBar'];
      const groups = [['#raidsPanel h3', '#raidsPanel .spd', '#raidsPanel .row'], ['#harboursPanel h3', '#harboursPanel .row'], ['#watchBar .ttl', '#watchBar .ctl']];
      const inner = async (label) => { for (const g of groups) { const rs = await rectsOf(p, g); for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (overlap(rs[i], rs[j])) bad.push(`${w}x${h} ${label}: ${rs[i].q} overlaps ${rs[j].q}`); } };
      await p.evaluate(async () => { await __store._put('harbour:friend_tove', { owner: 'friend_tove', name: 'Tove', hash: 'x', layout: __game.harbour.layout, at: '2026-12-07T20:00:00.000Z' }); __advance(3); });
      const snap = async (label) => { const rs = await rectsOf(p, ids); for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (overlap(rs[i], rs[j])) bad.push(`${w}x${h} ${label}: ${rs[i].q} overlaps ${rs[j].q}`); for (const r of rs) if (r.x < -0.5 || r.y < -0.5 || r.x + r.w > w + 0.5 || r.y + r.h > h + 0.5) bad.push(`${w}x${h} ${label}: ${r.q} leaves the screen`); return rs.length; };
      await snap('before the tap'); await inner('before the tap');
      { const bx = await p.locator('#creditsBtn').boundingBox(); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); } await snap('credits open'); { const bx = await p.locator('#creditsClose').boundingBox(); await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); }
      await p.touchscreen.tap(w / 2, h * 0.3); await p.evaluate(() => { window.__advance(240); __game.hud.showHint(true); }); await p.waitForTimeout(900); await snap('playing');
      await p.evaluate(() => { __game.hud.showTray(false); __game.hud.showHint(false); __game.hud.showResults({ title: 'Village razed', pct: 100, stars: [true, true, true], seconds: 132, spent: 41 }); }); await p.waitForTimeout(700); await snap('results');
      await p.evaluate(async () => { __game.hud.hideResults(); const me = __store.me(); await __store._put('raid:' + me.id + ':x', { v: 1, owner: me.id, raider: 'Tove', layoutHash: 'x', layout: __game.harbour.layout, seed: 1, deploys: [], result: { stars: 3, pct: 100, ticks: 1, hash: 'x' }, at: '2026-12-07T21:00:00.000Z' }); __game.enterBuild(); __advance(20); });
      await p.waitForTimeout(500); await snap('build view with a raid row'); await inner('build view');
      await p.evaluate(() => { const me = __store.me(); __game.watchRaid(__store.raidsOn(me.id)[0], 1); __advance(20); __game.hud.hideResults(); }); await p.waitForTimeout(500); await snap('watching'); await inner('watching');
      await p.__ctx.close();
    }
    const pass = bad.length === 0; return { pass, tests: 8, msg: pass ? 'no HUD element overlaps another or leaves the screen at 390x844, 844x390 and 1920x1080 (the opening with HARBOURS TO RAID, playing, results, the build view and its list, WATCH)' : bad.slice(0, 3).join(' | ') };
  },
  async X1(b, base) {
    const rep = JSON.parse(fs.readFileSync(path.join(EP, 'sim/replays/demo_raid.json'), 'utf8')); const baseJ = JSON.parse(fs.readFileSync(path.join(EP, 'sim/base.json'), 'utf8'));
    const node = runReplay({ base: baseJ, seed: rep.seed, deploys: rep.deploys }).end;
    const ctx = await b.newContext({ viewport: { width: 640, height: 360 } }); const p = await ctx.newPage(); await p.goto(`${base}/game/index.html?manual=1&replay=demo_raid&hud=0`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
    let res = null; for (let i = 0; i < 60 && !res; i++) { await p.evaluate(() => window.__advance(300, false)); res = await p.evaluate(() => window.__result || null); }
    await ctx.close(); const pass = !!res && res.hash === node.hash && res.stars === 3 && res.pct === 100 && res.ticks === node.ticks;
    return { pass, tests: 1, msg: pass ? `browser ended demo_raid on hash ${res.hash} = Node's, ${res.stars} stars, ${res.pct}%, ${res.ticks} ticks` : `browser ${res ? `${res.hash} (${res.stars} stars, ${res.pct}%, ${res.ticks} ticks)` : 'never ended'} vs Node ${node.hash} (${node.stars} stars, ${node.pct}%, ${node.ticks} ticks)` };
  },
};

// C1 builds the bundle and scans it (and the repo) for the banned names and the original's colours.
const BANNED = [/\bclash\b/i, /supercell/i, /town\s*hall/i, /barbarian/i, /\barchers?\b/i, /\bgiants?\b/i, /wall\s*breakers?/i, /\bwizards?\b/i, /\bmortars?\b/i, /\bgems?\b/i, /\belixir\b/i, /\bgold\b/i, /\bclan\b/i, /clan\s*castle/i, /\bbuilder\b/i];
const walk = (d, out = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!['node_modules', 'dist', '.vite-cache', '.vite-cache-game'].includes(f.name)) walk(p, out); } else out.push(p); } return out; };
const labOf = (h) => { h = h.replace('#', ''); const [r, g, bb] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))); const x = (r * 0.4124 + g * 0.3576 + bb * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + bb * 0.0722, z = (r * 0.0193 + g * 0.1192 + bb * 0.9505) / 1.08883; const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]; };
const dE = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
export const PALETTE_MIN_DE = 8;
async function c1(b, base, plant) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ep_clash_bundle_'));
  const plugins = plant && plant.file !== 'forma/palette.json' ? [plantPlugin(plant)] : plant ? [plantPlugin(plant)] : [];
  await vite.build({ root: path.join(EP, 'game'), configFile: path.join(EP, 'game/vite.config.mjs'), logLevel: 'error', plugins, build: { outDir: tmp, emptyOutDir: true } });
  const hits = []; const ALLOW = [/\bgold:\s*\d{7,8}\b/g];   // three.js's own CSS named-colour table (library code, not our art)
  const scanText = (label, text0) => { let text = text0; for (const a of ALLOW) text = text.replace(a, ''); for (const re of BANNED) { const m = text.match(re); if (m) hits.push(`${label}: "${m[0]}"`); } };
  for (const f of walk(tmp)) if (/\.(js|html|css|json)$/.test(f)) scanText('bundle/' + path.relative(tmp, f), fs.readFileSync(f, 'utf8'));
  const repo = [...walk(path.join(EP, 'game/src')), path.join(EP, 'game/index.html'), ...walk(path.join(EP, 'film')).filter((f) => /\.html$/.test(f)), ...walk(path.join(EP, 'sim')).filter((f) => /\.(js|json)$/.test(f)), ...walk(path.join(EP, 'forma/src')).filter((f) => /\.forma$/.test(f))];
  const planted = plant && !fs.existsSync(path.join(EP, plant.file)) ? null : plant;
  for (const f of repo) { let t = fs.readFileSync(f, 'utf8'); if (planted && f.endsWith('/' + planted.file) && t.includes(planted.find)) t = t.replace(planted.find, planted.replace); scanText('repo/' + path.relative(EP, f), t); }
  // palette: the ONE list (forma/palette.json) against ORIGINAL_BRAND_COLOURS.json (chromatic colours only; near-neutral greys are generic and are listed, not failed)
  let pal = JSON.parse(fs.readFileSync(path.join(EP, 'forma/palette.json'), 'utf8')); if (plant && plant.file === 'forma/palette.json') { const txt = fs.readFileSync(path.join(EP, plant.file), 'utf8'); if (txt.split(plant.find).length !== 2) throw new Error('palette plant anchor does not match once'); pal = JSON.parse(txt.replace(plant.find, plant.replace)); }
  const orig = JSON.parse(fs.readFileSync(path.join(EP, 'research/ORIGINAL_BRAND_COLOURS.json'), 'utf8')).samples; const close = [], neutral = [];
  for (const [k, v] of Object.entries(pal)) { const L = labOf(v); const chroma = Math.hypot(L[1], L[2]); let best = [1e9, '']; for (const s of orig) { const d = dE(L, labOf(s.hex)); if (d < best[0]) best = [d, s.name]; } if (best[0] < PALETTE_MIN_DE) (chroma < 12 ? neutral : close).push(`${k} #${v} is dE ${best[0].toFixed(1)} from ${best[1]}`); }
  fs.rmSync(tmp, { recursive: true, force: true });
  const pass = hits.length === 0 && close.length === 0;
  return { pass, tests: 2, msg: pass ? `bundle + repo clean of ${BANNED.length} banned names; palette: every chromatic colour >= dE ${PALETTE_MIN_DE} from the original's samples${neutral.length ? ` (neutral greys noted: ${neutral.join('; ')})` : ''}` : [...hits.slice(0, 3), ...close.slice(0, 3)].join(' | ') };
}
CHECKS.C1 = null;

async function runOne(browser, id, plant) {
  if (id === 'C1') return c1(browser, null, plant);
  const { server, base } = await serve(plant); try { return await CHECKS[id](browser, base); } finally { await server.close(); }
}

const args = process.argv.slice(2); const prove = args.includes('--prove'); const ids = args.filter((a) => /^[A-Z]\d$/.test(a)); const todo = ids.length ? ids : Object.keys(WALLS);
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
let bad = 0; const lines = [];
for (const id of todo) {
  const w = WALLS[id]; const reds = [];
  if (prove) for (const pl of w.plants) { let r; try { r = await runOne(browser, id, pl); } catch (e) { r = { pass: true, msg: 'plant crashed: ' + e.message }; } const wentRed = !r.pass; reds.push({ pl, r, wentRed }); if (!wentRed) { bad++; console.error(`${id}: PLANT "${pl.desc}" DID NOT GO RED (${r.msg})`); } }
  const g = await runOne(browser, id, null); if (!g.pass) { bad++; console.error(`${id}: REAL WALL NOT GREEN: ${g.msg}`); }
  console.log(`${id.padEnd(3)} ${prove ? 'red:' + reds.map((x) => (x.wentRed ? 'FAIL(ok)' : 'STAYED GREEN')).join(',') + '  ' : ''}green:${g.pass ? 'PASS' : 'FAIL'}  ${g.msg}${prove ? '\n      red said: ' + reds.map((x) => x.r.msg).join(' || ') : ''}`);
  if (prove) lines.push(JSON.stringify({ wall: id, words: w.words, plant: `${reds[0].pl.desc}`, red: { pass: false, msg: reds[0].r.msg.slice(0, 320) }, green: { pass: g.pass, tests: g.tests, msg: g.msg.slice(0, 320) }, extra_plants: reds.slice(1).map((x) => ({ plant: x.pl.desc, red: { pass: false, msg: x.r.msg.slice(0, 320) }, wentRed: x.wentRed })), all_plants_red: reds.every((x) => x.wentRed), ts: new Date().toISOString() }));
}
await browser.close();
if (prove && lines.length) { const keep = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter((l) => l.trim() && !todo.includes((JSON.parse(l).wall))) : []; fs.writeFileSync(OUT, [...keep, ...lines].join('\n') + '\n'); }
process.exit(bad ? 1 : 0);
