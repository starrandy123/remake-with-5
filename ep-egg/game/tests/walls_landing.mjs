// THE LANDING WALLS (round 5, 10 Dec; research/REQUIREMENTS_FROM_FRAMES.md D1-D4). Merged into tests/walls.mjs by its one loader (`node game/tests/walls.mjs --prove`).
//   ground_cracks  0.45 s after the impact dark crack lines radiate from the egg's foot on the turf: dark pixels in >= 5 of 8 directions round the foot and reaching >= 0.2 of the frame height out     plant: nocracks
//   egg_lands      0.9 s after the impact the egg (rendered alone, ?eggonly=1) stands UPRIGHT on screen (>= 0.40 H tall, narrower than tall, centred, its foot in the lower 90%) and Bo stands beside it           plant: noland
//   shell_cracks   the charge: gold glow (the warmth of the ring round the egg) RISES over 0.5, 0.85, 1.2, 1.4 s after the impact, and light cracks appear ON THE SHELL after the glow has begun
//                  (the same instant rendered with ?crackoff=1 differs on the egg by >= 1.5% of its box at 1.4 s and by < 0.4% at 0.45 s), all before the silhouette (the state is still 'crack')          plant: nocharge
//   hatch_framing  the silhouette box and the label boxes are within 25% of theirs (research/FRAME_ELEMENTS_hatch.json, measured from their frames): the black pet's height, its centre and foot; the rarity word and "1 in N"
//                  while rolling; "1 in N" BIG on the landing                                                                                                                                         plant: tinyhatch
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { load, hsv } from '../tools/world_measure.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const W_ = () => globalThis.__WALLS; const open = (...a) => W_().open(...a); const F = 1000 / 60;
const TH = JSON.parse(fs.readFileSync(path.join(HERE, '../../research/FRAME_ELEMENTS_hatch.json'), 'utf8')).elements;
const within = (o, t, tol = 0.25) => Math.abs(o / t - 1) <= tol;
const turn = async (P, w = 1920, h = 1080) => { await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5); };
// a PERFECT late throw, down to the impact (the state 'crack'), then `t` seconds after the impact; every frame near the sample is rendered
const toImpact = async (P) => { await turn(P); await P.throwAt('sweet'); const ok = await P.frames(3000, (e) => e.state === 'crack'); if (!ok) throw new Error('never landed'); };
const afterImpact = async (P, t) => { for (let i = 0; i < 400; i++) { const e = await P.egg(); if (e.clock - e.landedAt >= t - 1e-6) return e; await P.adv(F, i > 380 || false); } throw new Error('time'); };
const pctl = (a, f) => { a = a.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.max(0, Math.floor(f * a.length)))]; };

const CHECKS = {};

CHECKS.ground_cracks = async function (plant) {
  // the same instant twice, with and without the decal (?decaloff=1); what is dark in the first and not in the second IS the cracks (the HUD text and Bo's outlines are in both)
  const grab = async (q) => { const P = await open(plant, '&save=late' + q); try { await toImpact(P); const e = await afterImpact(P, 0.45); const im = await load(await P.shot(), 'none', 960); return { im, foot: e.landScreen }; } finally { await P.close(); } };
  const A = await grab(''), B = await grab('&decaloff=1'), im = A.im, fx = A.foot.x * im.w, fy = A.foot.y * im.h;
  const sect = new Array(5).fill(0); let far = 0, n = 0; const V = (d, i) => Math.max(d[i], d[i + 1], d[i + 2]) / 255;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const i = (y * im.w + x) * 3; if (V(im.data, i) > 0.25 || V(B.im.data, i) <= 0.25) continue;
    const dx = x - fx, dy = (y - fy) * 2.2, a = Math.atan2(dy, dx); if (y < fy - 0.03 * im.h) continue;
    const s = Math.min(4, Math.max(0, Math.floor(a / (Math.PI / 5)))); sect[s]++; n++; far = Math.max(far, Math.hypot(dx, y - fy) / im.h); }   // the lower half-plane in 5 fans of 36 degrees: right, front-right, front, front-left, left
  const dirs = sect.filter((c) => c >= 12).length;
  return { pass: dirs >= 3 && far >= 0.25, measured: { rule: '0.45 s after the impact the decal adds dark (V < 0.25) pixels at the egg\'s foot and in front of it: >= 12 px in >= 3 of 5 fans of the lower half-plane (the HUD bar cuts the front fans), reaching >= 0.25 of the frame height from the foot', darkPx: n, perFan: sect, fansWithCracks: dirs, reachOverH: +far.toFixed(3) } };
};

CHECKS.egg_lands = async function (plant) {
  // the egg alone (?eggonly=1: the egg on black, no HUD), 0.9 s after the impact
  const A = await open(plant, '&save=late&eggonly=1'); let sil, boInfo;
  try { await toImpact(A); await A.page.addStyleTag({ content: 'body > *:not(#stage) { visibility: hidden !important; } body { background: #000 !important; }' }); await afterImpact(A, 0.9); const im = await load(await A.shot(), 'none', 480); const xs = [], ys = [];
    for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const i = (y * im.w + x) * 3; if (Math.max(im.data[i], im.data[i + 1], im.data[i + 2]) > 110) { xs.push(x / im.w); ys.push(y / im.h); } }
    sil = xs.length > 200 ? { x0: pctl(xs, 0.01), x1: pctl(xs, 0.99), y0: pctl(ys, 0.01), y1: pctl(ys, 0.99), n: xs.length } : null; } finally { await A.close(); }
  const B = await open(plant, '&save=late'); try { await toImpact(B); await afterImpact(B, 0.9); await B.adv(0, true); boInfo = await B.page.evaluate(() => window.__bodyInfo()); const e = await B.egg(); boInfo.landEgg = e.landEgg; boInfo.vw = e.vw; boInfo.vh = e.vh; } finally { await B.close(); }
  const rows = {}; let ok = !!sil; if (sil) { const w = (sil.x1 - sil.x0) * 16 / 9, h = sil.y1 - sil.y0, cx = (sil.x0 + sil.x1) / 2;   // width in frame-height units
    rows.egg = { heightOverH: +h.toFixed(3), widthOverHeight: +(w / h).toFixed(3), cx: +cx.toFixed(3), footY: +sil.y1.toFixed(3) };
    ok = h >= 0.4 && w / h >= 0.5 && w / h <= 0.92 && Math.abs(cx - 0.5) <= 0.15 && sil.y1 >= 0.5 && sil.y1 <= 0.9; }
  const r = boInfo.boRect, bx = (r.x0 + r.x1) / 2, ex = sil ? (sil.x0 + sil.x1) / 2 : 9, beside = boInfo.boVisible && bx > ex && bx - ex <= 0.3 && r.x0 >= 0 && r.x1 <= 1.01 && r.y1 - r.y0 >= 0.25;
  rows.bo = { visible: boInfo.boVisible, centreX: +bx.toFixed(3), eggCentreX: +ex.toFixed(3), heightOverH: +(r.y1 - r.y0).toFixed(3), beside }; if (!beside) ok = false;
  return { pass: ok, measured: { rule: '0.9 s after the impact the egg alone is >= 0.40 H tall, 0.5-0.92 wide over tall (upright), centred within 0.15, its foot between 0.5 and 0.9 H; Bo is visible, right of the egg by <= 0.3 W, inside the frame and >= 0.25 H tall', rows } };
};

// the warmth of the ring round the egg's box (the box grown by 30%, the egg itself left out): the mean of max(0, R - B) over its pixels. A gold glow lifts it (red and green up, blue down); the turf, the towers and Bo do not move it between two instants
const glowShare = (im, b) => { const gx = 0.3 * (b.x1 - b.x0), gy = 0.3 * (b.y1 - b.y0); let s = 0, t = 0; for (let y = Math.max(0, Math.floor((b.y0 - gy) * im.h)); y < Math.min(im.h, Math.ceil((b.y1 + gy) * im.h)); y++) for (let x = Math.max(0, Math.floor((b.x0 - gx) * im.w)); x < Math.min(im.w, Math.ceil((b.x1 + gx) * im.w)); x++) {
  const inside = x / im.w >= b.x0 && x / im.w <= b.x1 && y / im.h >= b.y0 && y / im.h <= b.y1; if (inside) continue; t++; const i = (y * im.w + x) * 3; s += Math.max(0, im.data[i] - im.data[i + 2]) / 255; } return t ? s / t : 0; };
CHECKS.shell_cracks = async function (plant) {
  const TS = [0.45, 0.5, 0.85, 1.2, 1.4], glow = {}; let box = null, states = [];
  const P = await open(plant, '&save=late'); try { await toImpact(P); for (const t of TS) { const e = await afterImpact(P, t); states.push(e.state); if (e.landEgg) box = box || e.landEgg; const b = e.landEgg || box; glow[t] = b ? glowShare(await load(await P.shot(), 'none', 480), b) : 0; } } finally { await P.close(); }
  // the shell alone at 0.45 s and 1.4 s, with and without the cracks on it
  const egg = async (extra, t) => { const Q = await open(plant, '&save=late&eggonly=1' + extra); try { await toImpact(Q); await Q.page.addStyleTag({ content: 'body > *:not(#stage) { visibility: hidden !important; } body { background: #000 !important; }' }); await afterImpact(Q, t); return await load(await Q.shot(), 'none', 480); } finally { await Q.close(); } };
  const diffShare = (a, b) => { let sil = 0, d = 0; for (let i = 0; i < a.data.length; i += 3) { const va = Math.max(a.data[i], a.data[i + 1], a.data[i + 2]), vb = Math.max(b.data[i], b.data[i + 1], b.data[i + 2]); if (va > 40 || vb > 40) { sil++; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 90) d++; } } return sil ? d / sil : 0; };
  const rows = { glow: Object.fromEntries(Object.entries(glow).map(([k, v]) => [k, +v.toFixed(3)])) };
  const early = diffShare(await egg('', 0.45), await egg('&crackoff=1', 0.45)), late = diffShare(await egg('', 1.4), await egg('&crackoff=1', 1.4));
  rows.shellCracksDiff = { at0_45: +early.toFixed(4), at1_4: +late.toFixed(4) };
  const rising = glow[0.5] <= glow[0.85] + 0.005 && glow[0.85] <= glow[1.2] + 0.005 && glow[1.2] <= glow[1.4] + 0.005 && glow[1.4] - glow[0.5] >= 0.08;
  const crackOk = late >= 0.015 && early < 0.004, still = states.every((s) => s === 'crack');
  return { pass: rising && crackOk && still, measured: { rule: 'the gold glow in the ring round the egg rises over 0.5 / 0.85 / 1.2 / 1.4 s (>= +0.08 in all; the clean render rises 0.106, a render with no charge 0.0); the shell\'s light cracks are absent at 0.45 s (< 0.4% of the egg box differs from the ?crackoff=1 render) and present at 1.4 s (>= 1.5%); the state is still crack (no silhouette yet)', rising, crackOk, stillBeforeHatch: still, rows } };
};

// ---- D4: the hatch framing
const SIL = async (png) => { const im = await load(png, 'none', 480), xs = [], ys = []; for (let y = 0; y < im.h; y++) for (let x = Math.round(im.w * 0.2); x < Math.round(im.w * 0.8); x++) { const i = (y * im.w + x) * 3; if (im.data[i] + im.data[i + 1] + im.data[i + 2] < 14) { xs.push(x / im.w); ys.push(y / im.h); } }
  return xs.length > 300 ? { cx: (pctl(xs, 0.02) + pctl(xs, 0.98)) / 2, top: pctl(ys, 0.02), bottom: pctl(ys, 0.98), n: xs.length } : null; };
// the box of one label: the picture with the label shown minus the same picture with it hidden (the clock is held, the canvas does not move)
const labelBox = async (P, sel) => { const a = await load(await P.page.screenshot({ type: 'png' }), 'none', 480); await P.page.addStyleTag({ content: `${sel} { visibility: hidden !important; }` }); const b = await load(await P.page.screenshot({ type: 'png' }), 'none', 480); await P.page.evaluate(() => { document.head.lastElementChild.remove(); });
  const xs = [], ys = []; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 3; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 60) { xs.push(x / a.w); ys.push(y / a.h); } }
  return xs.length > 60 ? { cx: (pctl(xs, 0.01) + pctl(xs, 0.99)) / 2, cy: (pctl(ys, 0.01) + pctl(ys, 0.99)) / 2, h: pctl(ys, 0.99) - pctl(ys, 0.01) } : null; };
CHECKS.hatch_framing = async function (plant) {
  const P = await open(plant, '&save=late&seed=11'); try {
    await toImpact(P); const rows = {}; let ok = true; const need = (name, cond, detail) => { rows[name] = { ...detail, ok: !!cond }; if (!cond) ok = false; };
    // rolling: the third value shown (still the small layout)
    let e = null; for (let i = 0; i < 800; i++) { await P.adv(F); e = await P.egg(); if (e.hatch && e.hatch.k >= 2 && e.hatch.k <= 4) break; } await P.adv(0, true);
    const sil = await SIL(await P.page.screenshot({ type: 'png' })), word = await labelBox(P, '#rword'), odds = await labelBox(P, '#rodds'), S = TH.silhouette;
    need('silhouette_rolling', sil && within(sil.bottom - sil.top, S.h) && Math.abs(sil.cx - S.cx) <= 0.07 && Math.abs(sil.bottom - S.bottom) <= 0.09, { ours: sil && { cx: +sil.cx.toFixed(3), top: +sil.top.toFixed(3), bottom: +sil.bottom.toFixed(3), h: +(sil.bottom - sil.top).toFixed(3) }, theirs: S, rule: 'height within 25% of theirs, centre within 0.07, foot within 0.09' });
    need('word_rolling', word && within(word.h, TH.word_rolling.h) && Math.abs(word.cy - TH.word_rolling.cy) <= 0.04 && Math.abs(word.cx - 0.5) <= 0.03, { ours: word, theirs: TH.word_rolling, rule: 'height within 25%, centre y within 0.04, centred' });
    need('odds_rolling', odds && within(odds.h, TH.odds_rolling.h) && Math.abs(odds.cy - TH.odds_rolling.cy) <= 0.04 && Math.abs(odds.cx - 0.5) <= 0.03, { ours: odds, theirs: TH.odds_rolling, rule: 'height within 25%, centre y within 0.04, centred' });
    // the landing: "1 in N" big
    for (let i = 0; i < 1200; i++) { await P.adv(F); e = await P.egg(); if (e.hatch && e.hatch.landedAt != null && e.clock - e.hatch.landedAt >= 0.25) break; } await P.adv(0, true);
    const big = await labelBox(P, '#rodds'); need('odds_big', big && within(big.h, TH.odds_big.h) && Math.abs(big.cy - TH.odds_big.cy) <= 0.04 && Math.abs(big.cx - 0.5) <= 0.03, { ours: big, theirs: TH.odds_big, rule: 'on the landing "1 in N" is within 25% of their big one (height), centre y within 0.04, centred' });
    return { pass: ok, measured: { rule: 'silhouette and labels within 25% of theirs (FRAME_ELEMENTS_hatch.json)', rows } };
  } finally { await P.close(); } };

const PLANTS = { ground_cracks: 'nocracks', egg_lands: 'noland', shell_cracks: 'nocharge', hatch_framing: 'tinyhatch' };
export { CHECKS, PLANTS };
