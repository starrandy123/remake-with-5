// F1 - THE FEEL WALL. the creator's line: "Of course I've Claude analyzed real raid footage so the hits and crumbles land frame by frame" / "turned raid footage into tests that it must pass".
// Every row MEASURES THE RUNNING GAME on the manual clock (1/60 s a frame) from a stored replay: how many frames each beat is DRAWN (a live quarks particle with alpha >= 0.1, a ring mesh visible with
// alpha >= 0.1, an instanced wall stone not scaled to zero, a house's root/rubble visibility, the HUD's own text and star slot), converted to 30 fps, held against the reference read
// (research/REFERENCE_READ.md, V1 beat table) within +-2 frames at 30 fps. feel.js's constants are never read here: a constant that is not what is drawn goes red.
//   node tools/f1_feel.mjs --run [F1a ...]      the real tree only
//   node tools/f1_feel.mjs --prove              every row: PLANT (a real source edit) -> RED, then the real tree -> GREEN; one JSON line per row merged into reel/capture/C6_prove.jsonl
import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vite = await import(path.join(EP, 'node_modules/vite/dist/node/index.js')); const pw = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR + "/" : process.cwd() + "/")('playwright');
const OUT = path.join(EP, 'reel/capture/C6_prove.jsonl'); const BAND = 2;

// the reference (REFERENCE_READ.md beat table, 30 fps frames). Typed here from the READ, never imported from feel.js.
const REF = { ring: 2, puff: 11, glow: 3, muzzle: 3, keg: 3, wallsGone: 1, rubble: 1, pct: 1, starAfter: 1, dustMin: 7 };

export const ROWS = {
  F1a: { words: 'A landing flashes a pale ring on the sand for two frames, like the real raid.', ref: `${REF.ring} +-${BAND}`, plants: [{ desc: 'the landing ring held 12 frames (feel.js landing.ringFrames 2 -> 12)', file: 'game/src/feel.js', find: 'ringFrames: 2, ringSize', replace: 'ringFrames: 12, ringSize' }] },
  F1b: { words: 'A landing puff hangs eleven frames over the spot, then the raider steps out, like the real raid.', ref: `${REF.puff} +-${BAND}`, plants: [{ desc: 'the landing puff held 30 frames (feel.js landing.puffFrames 11 -> 30)', file: 'game/src/feel.js', find: 'puffFrames: 11, puffSize', replace: 'puffFrames: 30, puffSize' }] },
  F1c: { words: 'A defence shot lights the ground under it for three frames, like the real raid.', ref: `${REF.glow} +-${BAND}`, plants: [{ desc: 'the shot glow held 30 frames (feel.js shot.glowFrames 3 -> 30)', file: 'game/src/feel.js', find: 'glowFrames: 3, glowSize', replace: 'glowFrames: 30, glowSize' }] },
  F1d: { words: 'A defence shot puffs white at the muzzle for three frames, then smoke hangs on for at least fourteen.', ref: `${REF.muzzle} +-${BAND}; smoke >= 14-${BAND}`, plants: [{ desc: 'the muzzle puff held 30 frames (feel.js shot.muzzleFrames 3 -> 30)', file: 'game/src/feel.js', find: 'muzzleFrames: 3, muzzleStar', replace: 'muzzleFrames: 30, muzzleStar' }] },
  F1e: { words: 'A powder keg blows with a white flash of three frames, like the real raid.', ref: `${REF.keg} +-${BAND}`, plants: [{ desc: 'the keg flash held 30 frames (feel.js keg.flashFrames 3 -> 30)', file: 'game/src/feel.js', find: 'keg: { flashFrames: 3,', replace: 'keg: { flashFrames: 30,' }] },
  F1f: { words: 'The palisade stones a keg blows are gone in one frame, never fading out.', ref: `${REF.wallsGone} +-${BAND}`, plants: [{ desc: 'the blown wall stones vanish one every 10 frames (game/src/buildings.js Walls.down staggered)', file: 'game/src/buildings.js',
    find: "for (const i of it.ids) { this.seg.im.setMatrixAt(i, this.zero); this.brk.im.setMatrixAt(i, this.xf[i]); }\n    this.seg.im.instanceMatrix.needsUpdate = this.brk.im.instanceMatrix.needsUpdate = true; this.shadowDirty = true;",
    replace: "this._pend = (this._pend || []).concat(it.ids.map((i, k) => ({ i, at: (this._fc || 0) + k * 10 }))); this.shadowDirty = true;" },
    { desc: 'companion of the stagger: the pending stones are applied by Walls.update', file: 'game/src/buildings.js', find: '  update(dt) {\n    for (const [, it] of this.items) { if (it.flash > 0', replace: '  update(dt) {\n    this._fc = (this._fc || 0) + 1; if (this._pend) { for (const q of this._pend.filter((x) => x.at <= this._fc)) { this.seg.im.setMatrixAt(q.i, this.zero); this.brk.im.setMatrixAt(q.i, this.xf[q.i]); } this._pend = this._pend.filter((x) => x.at > this._fc); this.seg.im.instanceMatrix.needsUpdate = this.brk.im.instanceMatrix.needsUpdate = true; }\n    for (const [, it] of this.items) { if (it.flash > 0', companion: true }] },
  F1g: { words: 'A house falls to rubble in one frame, like the real raid.', ref: `${REF.rubble} +-${BAND}`, plants: [{ desc: 'the house tumbles for 20 frames before the rubble shows (game/src/buildings.js fall())', file: 'game/src/buildings.js', find: 'o.root.visible = false; o.rubble.visible = true; o.rubble.scale.setScalar(1);', replace: 'o.late = 20; o.rubble.visible = false; o.rubble.scale.setScalar(1);' },
    { desc: 'companion: the late swap', file: 'game/src/buildings.js', find: '  reset() { for (const o of this.list) { o.alive = true;', replace: '  lateSwap() { for (const o of this.list) if (o.late > 0 && --o.late === 0) { o.root.visible = false; o.rubble.visible = true; } }\n  reset() { for (const o of this.list) { o.alive = true;', companion: true },
    { desc: 'companion: lateSwap called every frame', file: 'game/src/game.js', find: 'this.damageFx(); if (this.harbour)', replace: 'this.buildings.lateSwap(); this.damageFx(); if (this.harbour)', companion: true }] },
  F1h: { words: 'The razed percentage jumps in one frame when a house falls, never counting up.', ref: `${REF.pct} +-${BAND}`, plants: [{ desc: 'the percentage counts up over 15 frames (game/src/hud.js setPct)', file: 'game/src/hud.js', find: "setPct(p) { this.$('pctN').textContent = String(p);", replace: "setPct(p) { const was = +this.$('pctN').textContent; if (p > was && !this._cnt) { this._cnt = { was, to: p, k: 0 }; } this.$('pctN').textContent = String(this._cnt ? Math.round(this._cnt.was) : p);" },
    { desc: 'companion: the count ticks each HUD update', file: 'game/src/hud.js', find: '  update(dt) {\n    for (let i = 0; i < 3; i++) { const p = this.pops[i];', replace: "  update(dt) {\n    if (this._cnt) { const c = this._cnt; c.k++; const v = Math.round(c.was + (c.to - c.was) * Math.min(1, c.k / 15)); this.$('pctN').textContent = String(v); if (c.k >= 15) this._cnt = null; }\n    for (let i = 0; i < 3; i++) { const p = this.pops[i];", companion: true }] },
  F1i: { words: 'The star lights one frame after the percentage jumps, never before or together.', ref: `${REF.starAfter} frame after, within +-${BAND}`, plants: [{ desc: 'the star on the same frame as the % (feel.js star.delayFrames 1 -> 0)', file: 'game/src/feel.js', find: 'star: { delayFrames: 1,', replace: 'star: { delayFrames: 0,' },
    { desc: 'the star a second later (feel.js star.delayFrames 1 -> 40)', file: 'game/src/feel.js', find: 'star: { delayFrames: 1,', replace: 'star: { delayFrames: 40,' }] },
  F1j: { words: 'When a house falls the dust hangs for at least seven frames.', ref: `>= ${REF.dustMin}`, plants: [{ desc: 'the crumble dust lasts 0.1 s (game/src/fx.js volumePuff life 1.2 -> 0.1)', file: 'game/src/fx.js', find: 'const s = o.size ?? 2, life = o.life ?? 1.2;', replace: 'const s = o.size ?? 2, life = 0.1;' }] },
};

// ---------------------------------------------------------------------------------------------------- plants + servers
function plantPlugin(plants) {
  if (!plants || !plants.length) return null;
  const apply = (pl, code) => { const n = code.split(pl.find).length - 1; if (n !== 1) throw new Error(`plant anchor "${pl.desc}" matches ${n} times (must be exactly 1)`); return code.replace(pl.find, () => pl.replace); };
  return { name: 'plant', enforce: 'pre', transform(code, id) { let c = code, hit = false; for (const pl of plants) if (id.split('?')[0].endsWith('/' + pl.file)) { c = apply(pl, c); hit = true; } if (hit) return c; } };
}
async function serve(plants) {
  const server = await vite.createServer({ root: EP, configFile: path.join(EP, 'vite.config.mjs'), logLevel: 'error', plugins: plants && plants.length ? [plantPlugin(plants)] : [], server: { port: 5400 + Math.floor(Math.random() * 400), strictPort: false } });
  await server.listen(); return { server, base: `http://127.0.0.1:${server.config.server.port}` };
}

// ---------------------------------------------------------------------------------------------------- the measurement (runs INSIDE the page on the live game)
// A replay is loaded by ?replay=; the page's clock is manual (1/60 s a frame). Each frame after update() the probe reads what is drawn. A BEAT TAG is put on whatever an effect call creates
// (landing, defenseShot, kegBlast, buildingDown) - a label on the live objects, not a copy of any number.
const PROBE = ({ frames }) => {
  const g = window.__game, fx = g.fx, hud = g.hud; const A = 0.1;
  let tag = null; const tagged = []; const frameNo = () => g.frameNo;
  const wrap = (obj, name, t) => { const o = obj[name].bind(obj); obj[name] = (...a) => { const prev = tag; tag = t; try { return o(...a); } finally { tag = prev; } }; };
  for (const [n, t] of [['landing', 'landing'], ['defenseShot', 'shot'], ['kegBlast', 'keg'], ['buildingDown', 'crumble']]) wrap(fx, n, t);
  const later0 = fx.later.bind(fx); fx.later = (s, fn) => { const t = tag; later0(s, () => { const prev = tag; tag = t; try { fn(); } finally { tag = prev; } }); };
  const sys0 = fx._sys.bind(fx); fx._sys = (a) => { const ps = sys0(a); tagged.push({ kind: 'sys', tag, mat: Object.keys(fx.mat).find((k) => fx.mat[k] === a.material), ps, born: frameNo(), alive: [] }); return ps; };
  const ring0 = fx.ring.bind(fx); fx.ring = (...a) => { ring0(...a); const r = fx.rings.find((q) => q.active && q.t === 0 && !tagged.some((x) => x.r === q && x.open && x.born === frameNo())); for (const x of tagged) if (x.kind === 'ring' && x.r === r) x.open = false; tagged.push({ kind: 'ring', tag, r, born: frameNo(), alive: [], open: true }); };
  const ev = []; const oe = g.onEvent.bind(g); g.onEvent = (e) => { ev.push({ f: frameNo(), type: e.type, id: e.id, pct: e.pct, n: e.n, model: e.model, cause: e.cause }); return oe(e); };
  const scaleOf = (im, i) => { const m = new Float32Array(16); const M = new g.fx.camera.matrix.constructor(); im.getMatrixAt(i, M); M.toArray(m); return Math.hypot(m[0], m[1], m[2]); };
  const stoneOf = (i) => scaleOf(g.walls.seg.im, i) > 1e-6;
  const pctEl = document.getElementById('pctN'), slots = [...document.querySelectorAll('#starSlots .slot')];
  const starOn = (i) => { const t = slots[i].querySelector('.on').style.transform; const m = /scale\(([-\d.e]+)\)/.exec(t); return !!m && +m[1] > 0; };
  const pctSeries = [], starFirst = [null, null, null], wallSeries = new Map(), houseSeries = new Map(); let lastPct = null;
  for (let f = 0; f < frames; f++) {
    g.update(1 / 60); const fn = frameNo();
    for (const t of tagged) {
      if (t.kind === 'sys') { let mx = 0; for (let k = 0; k < t.ps.particleNum; k++) mx = Math.max(mx, t.ps.particles[k].color.w); t.alive.push(mx >= A ? 1 : 0); }
      else if (t.open) { const u = t.r.m.material.uniforms; const a = t.r.m.visible && t.r.t < t.r.dur ? u.uAlpha.value * (1 - u.uT.value * u.uT.value) : 0; t.alive.push(a >= A && t.r.active ? 1 : 0); if (!t.alive[t.alive.length - 1]) t.open = false; }
    }
    const txt = pctEl.textContent; if (txt !== lastPct) { pctSeries.push([fn, +txt]); lastPct = txt; }
    for (let i = 0; i < 3; i++) if (starFirst[i] === null && starOn(i)) starFirst[i] = fn;
    for (const e of ev) if (e.type === 'wall_down' && e.f <= fn && !wallSeries.has(e.id)) wallSeries.set(e.id, { f: e.f, ids: g.walls.items.get(e.id).ids.slice(), gone: g.walls.items.get(e.id).ids.map(() => null), pre: g.walls.items.get(e.id).ids.map(() => null) });
    for (const [id, w] of wallSeries) w.ids.forEach((ti, k) => { const st = stoneOf(ti); if (w.gone[k] === null && !st) w.gone[k] = fn; });
    for (const e of ev) if (e.type === 'building_down' && !houseSeries.has(e.id)) houseSeries.set(e.id, { f: e.f, model: e.model, frames: [] });
    for (const [id, h] of houseSeries) { const o = g.buildings.byId.get(id); h.frames.push([fn, o.root.visible ? 1 : 0, o.rubble.visible ? 1 : 0]); }
    if (g.over && f > 6 && fn > (ev.find((e) => e.type === 'end') || { f: 1e9 }).f + 120) break;
  }
  return { ev, pctSeries, starFirst, tagged: tagged.map((t) => ({ kind: t.kind, tag: t.tag, mat: t.mat, born: t.born, alive: t.alive })), wall: [...wallSeries].map(([id, w]) => ({ id, f: w.f, gone: w.gone })),
    house: [...houseSeries].map(([id, h]) => ({ id, f: h.f, model: h.model, frames: h.frames })), end: frameNo() };
};
async function measure(b, base, replay, frames) {
  const ctx = await b.newContext({ viewport: { width: 640, height: 360 } }); await ctx.addInitScript(() => { let s = 0x9E3779B9; Math.random = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(`${base}/game/index.html?manual=1&replay=${replay}`); await p.waitForFunction('window.__ready===true', null, { timeout: 120000 });
  const r = await p.evaluate(PROBE, { frames }); await ctx.close(); if (errs.length) throw new Error('page error: ' + errs[0]); return r;
}

// ---------------------------------------------------------------------------------------------------- rows from the measurement
const f30 = (n60) => n60 / 2;                                       // 60 fps game frames -> 30 fps reference frames
const sum = (a) => a.reduce((x, y) => x + y, 0);
const inBand = (v, ref) => Math.abs(v - ref) <= BAND + 1e-9;
const fmt = (a) => a.map((x) => +x.toFixed(1)).join('/');
// a tagged live object, tag + material, on the frame range of its event
const by = (m, tag, kind, mat) => m.tagged.filter((t) => t.tag === tag && t.kind === kind && (!mat || t.mat === mat));
const shown = (t) => sum(t.alive);
function rows(open, kegr) {   // open = the opening replay's measurement, kegr = demo_raid's
  const R = {};
  { const rs = by(open, 'landing', 'ring'), v = rs.map((t) => f30(shown(t))); R.F1a = { pass: v.length > 0 && v.every((x) => inBand(x, REF.ring)), msg: v.length ? `${v.length} landing rings, drawn ${fmt(v)} frames at 30 fps (reference ${REF.ring} +-${BAND})` : 'no landing ring was drawn' }; }
  { const ps = by(open, 'landing', 'sys', 'smoke'), v = ps.map((t) => f30(shown(t))); R.F1b = { pass: v.length > 0 && v.every((x) => inBand(x, REF.puff)), msg: v.length ? `${v.length} landing puffs, drawn ${fmt(v)} frames at 30 fps (reference ${REF.puff} +-${BAND})` : 'no landing puff was drawn' }; }
  { const rs = by(open, 'shot', 'ring'), v = rs.map((t) => f30(shown(t))); R.F1c = { pass: v.length > 0 && v.every((x) => inBand(x, REF.glow)), msg: v.length ? `${v.length} shot glows, drawn ${fmt(v)} frames at 30 fps (reference ${REF.glow} +-${BAND})` : 'no shot glow was drawn' }; }
  { const mz = by(open, 'shot', 'sys').filter((t) => t.mat === 'star' || t.mat === 'glow'), sm = by(open, 'shot', 'sys', 'smoke'); const v = mz.map((t) => f30(shown(t))), s = sm.map((t) => f30(shown(t)));
    const ok = v.length > 0 && v.every((x) => inBand(x, REF.muzzle)) && s.length > 0 && s.every((x) => x >= 14 - BAND);
    R.F1d = { pass: ok, msg: v.length && s.length ? `muzzle puffs drawn ${fmt(v)} frames at 30 fps (reference ${REF.muzzle} +-${BAND}); shot smoke drawn ${fmt(s)} (at least ${14 - BAND})` : 'no muzzle puff or shot smoke was drawn' }; }
  { const fl = by(kegr, 'keg', 'sys').filter((t) => t.mat === 'star' || t.mat === 'glow'), v = fl.map((t) => f30(shown(t))); R.F1e = { pass: v.length > 0 && v.every((x) => inBand(x, REF.keg)), msg: v.length ? `${v.length} keg flashes, drawn ${fmt(v)} frames at 30 fps (reference ${REF.keg} +-${BAND})` : 'no keg flash was drawn' }; }
  { const w = kegr.wall.filter((x) => x.gone.every((g) => g !== null)); const sp = w.map((x) => Math.max(...x.gone) - Math.min(...x.gone) + 1), v = sp.map((n) => Math.ceil(n / 2));
    R.F1f = { pass: w.length > 0 && v.every((x) => inBand(x, REF.wallsGone)), msg: w.length ? `${w.length} blown wall runs (${w.map((x) => x.gone.length + ' stones').join(', ')}) all gone within ${fmt(v)} frames at 30 fps (reference ${REF.wallsGone} +-${BAND}; the whole run vanishes on game frame ${w.map((x) => x.gone[0]).join('/')})` : 'no wall stone ever went (the replay blew no wall?)' }; }
  { const hs = kegr.house.filter((h) => h.frames.some((x) => x[1] === 0 && x[2] === 1)); const v = hs.map((h) => { const firstRubble = h.frames.find((x) => x[2] === 1)[0]; let bad = firstRubble - h.f; /* frames from the event to the rubble showing, plus frames that are neither whole nor rubble */ for (const [fn, rt, rb] of h.frames) if (fn >= h.f - 1) { const intact = rt === 1 && rb === 0, rub = rt === 0 && rb === 1; if (!intact && !rub) bad++; } return Math.ceil((bad + 1) / 2); });
    R.F1g = { pass: hs.length > 0 && v.every((x) => inBand(x, REF.rubble)), msg: hs.length ? `${hs.length} houses fell (${hs.map((h) => h.model).join(', ')}): each went intact -> rubble in ${fmt(v)} frames at 30 fps (reference ${REF.rubble} +-${BAND})` : 'no house ever turned to rubble' }; }
  { const ps = kegr.pctSeries; let worst = 0, jumps = 0; for (let i = 1; i < ps.length; i++) if (ps[i][1] > ps[i - 1][1]) { // a rise starts here; steps follow while the value keeps rising within 8 game frames
        let j = i, last = ps[i][0]; while (j + 1 < ps.length && ps[j + 1][1] > ps[j][1] && ps[j + 1][0] - ps[j][0] <= 8) { j++; last = ps[j][0]; } if (j > i) { /* several rises in a row: a count-up */ } const span = last - ps[i][0] + 1; worst = Math.max(worst, Math.ceil(span / 2)); jumps++; i = j; }
    R.F1h = { pass: jumps > 0 && worst <= REF.pct + BAND && ps.length > 2, msg: `the % shown changed ${jumps} times (${ps.slice(0, 8).map((x) => x[1]).join('>')}...); the widest change took ${worst} frames at 30 fps (reference ${REF.pct} +-${BAND}, and a jump is whole)` + (kegr.pctSeries.length > 2 ? '' : ' (too few readings)') }; }
  { const ps = kegr.pctSeries, sf = kegr.starFirst; const out = []; let bad = 0;
    sf.forEach((s, i) => { if (s === null) return; let pf = null; for (let k = ps.length - 1; k >= 0; k--) if (ps[k][0] <= s && ps[k][1] >= (i === 0 ? 1 : 0)) { pf = ps[k][0]; break; } // the latest % change at or before the star
      if (pf === null) { bad++; return; } const d = f30(s - pf); out.push(`star ${i + 1} ${d} frames after the %`); if (!(d >= 0.5 && d <= REF.starAfter + BAND)) bad++; });
    R.F1i = { pass: out.length > 0 && bad === 0, msg: out.length ? `${out.join('; ')} (reference: one frame after, never before or together, within ${REF.starAfter + BAND})` : 'no star ever lit' }; }
  { const cr = kegr.tagged.filter((t) => t.tag === 'crumble' && t.kind === 'sys' && t.mat === 'volume'); const byBorn = new Map(); for (const t of cr) { const a = byBorn.get(t.born) || []; a.push(t); byBorn.set(t.born, a); }
    const v = [...byBorn.values()].map((ts) => { const n = Math.max(...ts.map((t) => t.alive.length)); let c = 0; for (let k = 0; k < n; k++) if (ts.some((t) => t.alive[k])) c++; return f30(c); });
    R.F1j = { pass: v.length > 0 && v.every((x) => x >= REF.dustMin), msg: v.length ? `${v.length} house falls: the dust was drawn ${fmt(v)} frames at 30 fps (at least ${REF.dustMin})` : 'no crumble dust was drawn' }; }
  return R;
}
async function runAll(b, plants) {
  const { server, base } = await serve(plants);
  try { const open = await measure(b, base, 'opening', 150); const kegr = await measure(b, base, 'demo_raid', 4200); return rows(open, kegr); } finally { await server.close(); }
}

const args = process.argv.slice(2); const prove = args.includes('--prove'); const ids = args.filter((a) => /^F1[a-z]$/.test(a)); const todo = ids.length ? ids : Object.keys(ROWS);
const browser = await pw.chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
let bad = 0; const lines = []; const green = await runAll(browser, null);
for (const id of todo) {
  const w = ROWS[id]; const reds = [];
  if (prove) { const main = w.plants.filter((p) => !p.companion), comp = w.plants.filter((p) => p.companion);
    for (const pl of main) { let r; try { r = (await runAll(browser, [pl, ...comp]))[id]; } catch (e) { r = { pass: true, msg: 'plant crashed: ' + e.message }; } const wentRed = !r.pass; reds.push({ pl, r, wentRed }); if (!wentRed) { bad++; console.error(`${id}: PLANT "${pl.desc}" DID NOT GO RED (${r.msg})`); } } }
  const g = green[id]; if (!g.pass) { bad++; console.error(`${id}: REAL ROW NOT GREEN: ${g.msg}`); }
  console.log(`${id} ${prove ? 'red:' + reds.map((x) => (x.wentRed ? 'FAIL(ok)' : 'STAYED GREEN')).join(',') + '  ' : ''}green:${g.pass ? 'PASS' : 'FAIL'}  ${g.msg}${prove ? '\n      red said: ' + reds.map((x) => x.r.msg).join(' || ') : ''}`);
  if (prove) lines.push(JSON.stringify({ wall: id, words: w.words, plant: reds[0].pl.desc, red: { pass: false, msg: reds[0].r.msg.slice(0, 320) }, green: { pass: g.pass, tests: 1, msg: g.msg.slice(0, 320) }, extra_plants: reds.slice(1).map((x) => ({ plant: x.pl.desc, red: { pass: false, msg: x.r.msg.slice(0, 320) }, wentRed: x.wentRed })), all_plants_red: reds.every((x) => x.wentRed), ts: new Date().toISOString() }));
}
await browser.close();
if (prove && lines.length) { const keep = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter((l) => l.trim() && !todo.includes(JSON.parse(l).wall)) : []; fs.writeFileSync(OUT, [...keep, ...lines].join('\n') + '\n'); }
process.exit(bad ? 1 : 0);
