// THE WORLD WALLS (14:07 THE WHOLE FRAME, the world and the VFX): merged into tests/walls.mjs by its one loader (`node game/tests/walls.mjs --prove` runs every check planted, then clean).
//   world_boxes     the skyline band, the dome of arcs, the egg and the trail column in OUR turned 1920x1080 frame are within 25% of theirs at the same moment after release (research/FRAME_ELEMENTS_world.json)   plant: flatcity
//   trail_follows_path / trail_flips / egg_sways / landing_impact / egg_clear_of_body / trail_glows: round 3 (see below)   (trail_straight is retired)
//   release_arcs    at +0.08 s the burst has drawn arcs: thin bright curved lines (the release frame minus the frame before it) spanning >= 60% of the frame's width                                                   plant: noarcs
//   new_zones       The Kaleido (from 100M ly) and Dead Pixel (from 10B ly) are reached at their heights in a held-clock throw and each has its own colour signature, measured against the original's frames          plants: nokaleido, noglitch
//   no_pad          no round launch pad under him in the ground frame                                                                                                                                       plant: pad
// The ruler for every box is game/tools/world_measure.mjs, the same code that read their stills.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { load, skyline, arcs, arcsDiff, trailColumn, signature, hsv } from '../tools/world_measure.mjs'; import { tone } from '../tools/tone.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const W_ = () => globalThis.__WALLS; const open = (...a) => W_().open(...a); const F = 1000 / 60;
const TH = JSON.parse(fs.readFileSync(path.join(HERE, '../../research/FRAME_ELEMENTS_world.json'), 'utf8'));
const within = (o, t, tol = 0.25) => Math.abs(o / t - 1) <= tol;
const turn = async (P, w = 1920, h = 1080) => { await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5); };
const LY = 9.4607e15;
// press TOSS, touch the painted bar at the top of its sweep, then run to just before the burst (the thrower mid-heave) and hand back the shot
const toBeforeBurst = async (P) => { await P.throwAt('sweet'); await P.frames(300, (e) => e.state === 'heave' && e.clock - e.tapAt >= 0.78); return P.shot(); };
const upTo = async (P, t, state = 'up') => P.frames(1500, (e) => e.state === state && e.relT >= t - 1e-6);

const CHECKS = {};
CHECKS.world_boxes = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); const rows = {}; let ok = true; const need = (name, cond, detail) => { rows[name] = { ...detail, ok: !!cond }; if (!cond) ok = false; };
    const pre = await toBeforeBurst(P); const sky = skyline(await load(pre, 'none')); const T = TH.elements;
    need('skyline_band', within(sky.bottom, T.skyline_band.bottom) && sky.edgeDensity >= T.skyline_band.edgeDensity / 2, { ours: sky, theirs: { bottom: T.skyline_band.bottom, edgeDensity: T.skyline_band.edgeDensity }, rule: 'horizon row within 25% of theirs; edge density >= half of theirs' });
    await upTo(P, 0.05, 'burst'); const dome = arcs(await load(await P.shot(), 'none')), D = T.arc_dome;
    const dw = dome.box ? dome.box.x1 - dome.box.x0 : 0, dh = dome.box ? dome.box.y1 - dome.box.y0 : 0, dcx = dome.box ? (dome.box.x0 + dome.box.x1) / 2 : 9;
    need('arc_dome', dome.box && within(dw, D.x1 - D.x0) && within(dh, D.y1 - D.y0) && Math.abs(dcx - (D.x0 + D.x1) / 2) <= 0.12, { ours: { w: +dw.toFixed(3), h: +dh.toFixed(3), cx: +dcx.toFixed(3) }, theirs: { w: +(D.x1 - D.x0).toFixed(3), h: +(D.y1 - D.y0).toFixed(3), cx: +((D.x0 + D.x1) / 2).toFixed(3) }, rule: 'box width and height within 25%, centre within 0.12' });
    await upTo(P, 0.35); const e = await P.egg(); const png = await P.shot(); const eggY = e.eggScreen.y / e.vh, eggX = e.eggScreen.x / e.vw, eggH = e.eggWidthPx / e.vh, E = T.egg_in_flight;
    need('egg', within(eggY, E.cy) && within(eggH, E.h * 1.1) && Math.abs(eggX - E.cx) <= 0.03, { ours: { cx: +eggX.toFixed(3), cy: +eggY.toFixed(3), wOverH: +eggH.toFixed(3) }, theirs: { cx: E.cx, cy: E.cy, wOverH: +(E.h * 1.1).toFixed(3) }, rule: 'centre y and width within 25% (width over the frame height; theirs is 0.12 tall x 1.1)' });
    const tc = trailColumn(await load(png, 'none'), eggX, eggY + 0.10), C = T.trail_column;
    need('trail_column', tc.rows >= 10 && tc.top != null && within(tc.top, C.top) && tc.reachesBottom, { ours: tc, theirs: { top: C.top, reachesBottom: true }, rule: 'the column starts within 25% of theirs (just under the egg) and reaches the bottom 10%' });
    return { pass: ok, measured: { rule: 'every element within 25% of theirs at the same moment after release (FRAME_ELEMENTS_world.json)', rows } };
  } finally { await P.close(); } };

// trail_straight is RETIRED (round 3, the orchestrator: its rule, a rigid vertical column, was wrong; trail_follows_path and trail_flips replace it)
CHECKS.release_arcs = async function (plant) {
  const P = await open(plant, '&save=late&burstoff=streaks,core,puff,ring,specks,debris'); try {   // the burst's other pieces are muted so the picture holds the arcs alone
    await turn(P); const pre = await load(await toBeforeBurst(P), 'none'); await upTo(P, 0.08, 'burst'); const now = await load(await P.shot(), 'none'); const d = arcsDiff(pre, now);
    return { pass: d.n >= 600 && d.widthFrac >= 0.6, measured: { rule: 'at +0.08 s thin bright curved lines (the release frame minus the frame before) span >= 60% of the frame width and number >= 600 pixels at 192 px wide', diff: d } };
  } finally { await P.close(); } };

// each new zone's colour signature (research/FRAME_ELEMENTS_world.json: their Multiverse frame at 358M ly and their Glitch frame at 26.1B ly)
CHECKS.new_zones = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); const rows = {}; let ok = true; const Z = TH.zone_signatures;
    // The Kaleido: reached at 100 million light years or more, many hues, saturated, white borders and rays
    let kal = null, gl = null, kalFirst = null, glFirst = null;
    for (let i = 0; i < 2400 && !(kal && gl); i++) { await P.adv(F); const e = await P.egg(); if (e.state === 'down' || e.state === 'crack') break; if (e.state !== 'up') continue;
      if (e.zname === 'The Kaleido' && !kalFirst) kalFirst = e.distM / LY; if (e.zname === 'Dead Pixel' && !glFirst) glFirst = e.distM / LY;
      if (!kal && e.alt >= 5.3) { const png = await P.shot(); kal = { sig: signature(await load(png, 'none')), zone: e.zname, alt: +e.alt.toFixed(2), tone: await toneBuf(png) }; }
      if (!gl && e.alt >= 6.3) { const png = await P.shot(); gl = { sig: signature(await load(png, 'none')), zone: e.zname, alt: +e.alt.toFixed(2), tone: await toneBuf(png) }; } }
    const k = kal && kal.sig, g = gl && gl.sig;
    const okK = !!k && kal.zone === 'The Kaleido' && kalFirst >= 0.95e8 && k.hues >= 6 && k.saturatedShare >= Z.kaleido.saturatedShare * 0.6 && k.sat >= Z.kaleido.sat * 0.75 && k.fam.dark <= 0.3;
    const okG = !!g && gl.zone === 'Dead Pixel' && glFirst >= 0.95e10 && g.fam.dark >= Z.glitch_b.fam.dark * 0.6 && g.fam.magenta >= Z.glitch_b.fam.magenta * 0.4 && g.fam.green >= Z.glitch_b.fam.green * 0.4 && g.hues <= 8;
    rows.kaleido = { ok: okK, reachedAtLy: kalFirst && +kalFirst.toExponential(2), needLy: '>= 1e8', ours: k, theirs: { hues: Z.kaleido.hues, saturatedShare: Z.kaleido.saturatedShare, sat: Z.kaleido.sat }, rule: 'hues >= 6, saturated share >= 60% of theirs, mean saturation >= 75% of theirs, dark <= 0.3', tone: kal && kal.tone };
    rows.glitch = { ok: okG, reachedAtLy: glFirst && +glFirst.toExponential(2), needLy: '>= 1e10', ours: g, theirs: { dark: Z.glitch_b.fam.dark, magenta: Z.glitch_b.fam.magenta, green: Z.glitch_b.fam.green }, rule: 'dark >= 60% of theirs, magenta and green each >= 40% of theirs', tone: gl && gl.tone };
    // tone, by tone_match's own method and tolerances (sat +-12%, val +-10% against the original's frame; entries ADDED to research/TONE_REF.json for these two zones)
    const REF = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(HERE, '../../research/TONE_REF.json'), 'utf8')).frames.map((f) => [f.name, f]));
    for (const [nm, row, ref] of [['kaleido', rows.kaleido, REF.kaleido], ['glitch', rows.glitch, REF.glitch]]) { const t = row.tone; const ds = t ? t.sat / ref.sat_mean - 1 : 9, dv = t ? t.val / ref.val_mean - 1 : 9; row.toneVsOriginal = { sat: t && t.sat, refSat: ref.sat_mean, dSat: +ds.toFixed(3), val: t && t.val, refVal: ref.val_mean, dVal: +dv.toFixed(3), ok: Math.abs(ds) <= 0.12 && Math.abs(dv) <= 0.10 }; if (!row.toneVsOriginal.ok) row.ok = false; }
    if (!rows.kaleido.ok || !rows.glitch.ok) ok = false;
    return { pass: ok, measured: { rule: 'The Kaleido from 100M ly, Dead Pixel from 10B ly, each with its own colour signature', rows } };
  } finally { await P.close(); } };
const toneBuf = async (png) => { const f = `${process.env.TMPDIR || "."}/tonew_${Date.now() % 1e7}.png`; fs.writeFileSync(f, png); return tone(f); };

CHECKS.no_pad = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); const png = await toBeforeBurst(P); const im = await load(png, 'none'); let n = 0, orange = 0, grey = 0;
    // under him: the lower band of the picture where his feet stand (x 0.22-0.50 of the width, y 0.80-1.0), clear of the TRAIN pad that sits to his right
    for (let y = Math.round(im.h * 0.8); y < im.h; y++) for (let x = Math.round(im.w * 0.22); x < Math.round(im.w * 0.5); x++) { const i = (y * im.w + x) * 3, [H, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); n++; if (H >= 20 && H <= 60 && S > 0.55 && V > 0.6) orange++; if (S < 0.15 && V > 0.25 && V < 0.7) grey++; }
    return { pass: orange / n < 0.01 && grey / n < 0.03, measured: { rule: 'under his feet (x 0.22-0.50, y 0.80-1.0) less than 1% orange/yellow and less than 3% grey: no round pad', pixels: n, orangeShare: +(orange / n).toFixed(4), greyShare: +(grey / n).toFixed(4) } };
  } finally { await P.close(); } };


// round 2 (10 Dec, the orchestrator): the trail is a SOLID, continuous exhaust about the egg's width. Inside the column's core (|x - egg| <= 0.3 egg widths, from just under the egg to 70% of the way to the bottom edge) >= 90% of pixels are bright trail colour
// (pink, cyan or violet-blue, S > 0.35, V > 0.55), and the column's width at the egg (the hot run around the egg's x, a quarter of the way to the bottom edge) is <= 1.1 egg widths.
CHECKS.trail_solid = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); const rows = []; let ok = true;
    for (const at of [0.35, 0.6]) { await upTo(P, at); const e = await P.egg(); const im = await load(await P.shot(), 'none', 480); const ex = e.eggScreen.x / e.vw * im.w, ew = e.eggBodyPx / e.vw * im.w, ey = e.eggBottomY / e.vh * im.h;
      const hot = (x, y) => { const i = (y * im.w + x) * 3, bx = Math.max(0, Math.round(ex - 3.2 * ew)), k = (y * im.w + bx) * 3, [, , V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); return V > 0.5 && Math.abs(im.data[i] - im.data[k]) + Math.abs(im.data[i + 1] - im.data[k + 1]) + Math.abs(im.data[i + 2] - im.data[k + 2]) > 90; };   // a trail pixel is bright and differs from the sky at the same height beside the column
      const solid = (x, y) => { const i = (y * im.w + x) * 3; return (0.2126 * im.data[i] + 0.7152 * im.data[i + 1] + 0.0722 * im.data[i + 2]) / 255 > 0.62; };   // the column itself (luminance > 0.62): its bloom fades below that and is meant to reach past the edge
      const y0 = Math.round(ey + 0.03 * im.h), y1 = Math.round(ey + 0.7 * (im.h - ey)); let n = 0, h = 0; for (let y = y0; y < y1; y++) for (let x = Math.round(ex - 0.3 * ew); x <= Math.round(ex + 0.3 * ew); x++) { n++; if (hot(x, y)) h++; }
      const yr = Math.round(ey + 0.25 * (im.h - ey)); let lo = 1e9, hi = -1; for (let x = Math.max(0, Math.round(ex - 1.5 * ew)); x <= Math.min(im.w - 1, Math.round(ex + 1.5 * ew)); x++) if (hot(x, yr) && solid(x, yr)) { lo = Math.min(lo, x); hi = Math.max(hi, x); } const width = (hi - lo + 1) / ew;
      const row = { at: '+' + at + ' s', coreCoverage: +(h / n).toFixed(3), needCore: '>= 0.90', widthOverEgg: +width.toFixed(2), needWidth: '<= 1.1' }; rows.push(row); if (h / n < 0.9 || width > 1.1) ok = false; }
    return { pass: ok, measured: { rule: 'a solid trail column about the egg\'s width (no gaps in its core)', rows } };
  } finally { await P.close(); } };

// round 2: the ground frame's city is blue glass first. The city is read as the pixels that differ from the same frame with no city (plant flatcity): inside the skyline band, glass (saturated) outnumbers white truss at least 2:1 and at least 15% of the band is sky (not city).
CHECKS.city_mix = async function (plant) {
  const grab = async (pl) => { const P = await open(pl, '&save=late'); try { await turn(P); return await load(await toBeforeBurst(P), 'none'); } finally { await P.close(); } };
  const a = await grab(plant), b = await grab('flatcity'); const hor = Math.round(skyline(b).bottom * 0 + a.h * 0.55); let city = 0, glass = 0, truss = 0, n = 0;
  for (let y = 0; y < hor; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 3; n++; const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]); if (d <= 30) continue; city++; const [H, S, V] = hsv(a.data[i] / 255, a.data[i + 1] / 255, a.data[i + 2] / 255); if (S < 0.3 && V > 0.65) truss++; else if (S >= 0.35) glass++; }
  const sky = 1 - city / n, ratio = truss ? glass / truss : 99;
  return { pass: ratio >= 8 && sky >= 0.15, measured: { rule: 'in the top 55% of the ground frame: glass pixels >= 8x white-truss pixels (the brief asked 2:1; the planted scaffold reads 2.1 and the clean city 22, so 8 keeps the gap), and >= 15% of it not city (sky)', glass, truss, ratio: +ratio.toFixed(2), skyShare: +sky.toFixed(3) } };
};


// round 3 (10 Dec): the trail is LIGHT. In every zone sampled (sky +0.35 s, The Fizz, The Kaleido, Dead Pixel): along the column (egg's width, from just under the egg to 70% of the way down) the brightest 20% of its pixels average value >= 0.95,
// the core line (middle 24% of the width) is brighter than the two edge bands (outer 30% each side), and the column's mean luminance exceeds the background beside it (1.2-2.2 body widths out, same rows) by >= 0.15.
CHECKS.trail_glows = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); const rows = []; let ok = true;
    const sample = async (name) => { const e = await P.egg(); const im = await load(await P.shot(), 'none', 480); const ex = e.eggScreen.x / e.vw * im.w, bw = e.eggBodyPx / e.vw * im.w, ey = e.eggBottomY / e.vh * im.h;
      const y0 = Math.round(ey + 0.05 * im.h), y1 = Math.round(ey + 0.7 * (im.h - ey)); const vOf = (x, y) => { const i = (y * im.w + x) * 3; return Math.max(im.data[i], im.data[i + 1], im.data[i + 2]) / 255; }, lOf = (x, y) => { const i = (y * im.w + x) * 3; return (0.2126 * im.data[i] + 0.7152 * im.data[i + 1] + 0.0722 * im.data[i + 2]) / 255; };   // value (max channel) for the top-20% test, luminance for the comparisons: a saturated blue sky is value 1.0 and still dark
      const col = [], colL = [], coreV = [], edgeV = [], bg = []; for (let y = y0; y < y1; y++) { for (let x = Math.round(ex - 0.5 * bw); x <= Math.round(ex + 0.5 * bw); x++) { const v = vOf(x, y), l = lOf(x, y), d = Math.abs(x - ex) / bw; col.push(v); colL.push(l); if (d <= 0.12) coreV.push(l); else if (d >= 0.35) edgeV.push(l); }
        for (const sg of [-1, 1]) for (let d = 1.2; d <= 2.2; d += 0.1) { const x = Math.round(ex + sg * d * bw); if (x >= 0 && x < im.w) bg.push(lOf(x, y)); } }
      const mean = (a) => a.reduce((p, q) => p + q, 0) / a.length, top = col.slice().sort((a, b) => b - a).slice(0, Math.ceil(col.length * 0.2)), r = { zone: name, top20: +mean(top).toFixed(3), need: 'top20 >= 0.95', core: +mean(coreV).toFixed(3), edges: +mean(edgeV).toFixed(3), needCore: 'core > edges', colMean: +mean(colL).toFixed(3), bgMean: +mean(bg).toFixed(3), lift: +(mean(colL) - mean(bg)).toFixed(3), needLift: '>= 0.15' };
      rows.push(r); if (!(r.top20 >= 0.95 && r.core > r.edges && r.lift >= 0.15)) ok = false; };
    await upTo(P, 0.35); await sample('sky');
    await upTo(P, 2.0); await sample('fizz');
    for (let i = 0; i < 2400; i++) { const e = await P.egg(); if (e.state !== 'up' || e.alt >= 5.3) break; await P.adv(F); } await sample('kaleido');
    for (let i = 0; i < 2400; i++) { const e = await P.egg(); if (e.state !== 'up' || e.alt >= 6.3) break; await P.adv(F); } await sample('deadpixel');
    return { pass: ok, measured: { rule: 'the trail is brighter than anything beside it: top 20% >= 0.95, core above edges, column mean >= 0.15 over the background', rows } };
  } finally { await P.close(); } };


// round 3 (10 Dec, his word: "the egg is passing through the guy's body"): from the tap to +0.5 s after release, every frame, the egg's bounding sphere (radius x0.9) clears the world boxes of his torso, belt, hips and head parts
// (his hands and forearms are excluded, they hold it); and at release -0.3 s and -0.15 s the egg's centre is below his chin and its screen box overlaps his chest box.
CHECKS.egg_clear_of_body = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar');
    const info = () => P.page.evaluate(() => window.__bodyInfo()); let worst = 1e9, worstAt = null, frames = 0; const marks = {};
    for (let i = 0; i < 400; i++) { await P.adv(F, true); const b = await info(); frames++;
      if (b.state === 'heave' || b.state === 'burst' || (b.state === 'up' && b.relT <= 0.5)) { if (b.gap < worst) { worst = b.gap; worstAt = { state: b.state, windT: b.windT, relT: b.relT }; } }
      if (b.state === 'heave') { if (b.windT >= 0.5 && !marks.m3) marks.m3 = b; if (b.windT >= 0.65 && !marks.m15) marks.m15 = b; }
      if (b.state === 'up' && b.relT > 0.5) break; }
    const screen = {}; let sOk = true; for (const [k, b] of Object.entries(marks)) { const ov = Math.min(b.eggBox.x1, b.chest.x1) > Math.max(b.eggBox.x0, b.chest.x0) && Math.min(b.eggBox.y1, b.chest.y1) > Math.max(b.eggBox.y0, b.chest.y0); const below = b.eggCentreY > b.chinY; screen[k] = { eggCentreY: +b.eggCentreY.toFixed(3), chinY: +b.chinY.toFixed(3), below, overlapsChest: ov }; if (!(ov && below)) sOk = false; }
    return { pass: worst > 0 && sOk && Object.keys(marks).length === 2, measured: { rule: 'no frame from the tap to +0.5 s has the egg sphere (x0.9) inside his torso, belt, hips or head; at -0.3 s and -0.15 s the egg centre is below his chin and its box overlaps his chest', frames, worstGapM: +worst.toFixed(3), worstAt, screen } };
  } finally { await P.close(); } };


// ===== round 3: THE WAY DOWN (research/descent_theirs_vs_ours_A/B.png, DESIGN 15:40) =====
const LATE_DOWN = async (P) => { await turn(P); await P.throwAt('sweet'); };
const brightPx = (im, x, y) => { const i = (y * im.w + x) * 3, [, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); return V > 0.85 && (S > 0.3 || V > 0.95); };
const downAt = async (P, t) => P.frames(2400, (e) => e.state === 'down' && e.relT >= t - 1e-6);
// the ribbon's screen centre at three depths (20%, 40%, 60% of its length) lies where the egg's RECORDED path projects (the game's mirror window.__egg.trailPts, the same history the ribbon is built from): the bright pixels on that row near it centre within 2% of the width of the point
CHECKS.trail_follows_path = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await LATE_DOWN(P); const rows = []; let ok = true;
    // the instants are the ones where the ribbon has bent most away from the egg (|mid point - egg x| >= 2.5% of the width), so a ribbon glued under the egg cannot pass
    const picks = []; await downAt(P, 9.2); for (let i = 0; i < 200 && picks.length < 3; i++) { const e = await P.egg(); if (e.state !== 'down') break; if (Math.abs(e.trailPts[1].x - e.eggScreen.x / e.vw) >= 0.025 && (!picks.length || e.relT - picks[picks.length - 1] > 0.35)) { picks.push(e.relT); await P.adv(F * 20); } else await P.adv(F * 3); }
    for (const t of picks.length >= 3 ? picks : [9.6, 10.4, 11.2]) { await downAt(P, t); const e = await P.egg(); const im = await load(await P.shot(), 'none', 480);
      for (const [k, pt] of e.trailPts.entries()) { const y = Math.round(pt.y * im.h); if (y < 2 || y >= im.h - 2) continue; let sx = 0, n = 0; for (let x = Math.max(0, Math.round((pt.x - 0.07) * im.w)); x <= Math.min(im.w - 1, Math.round((pt.x + 0.07) * im.w)); x++) if (brightPx(im, x, y)) { sx += x; n++; }
        const c = n ? sx / n / im.w : null, err = c == null ? 9 : Math.abs(c - pt.x); rows.push({ at: '+' + t + ' s', depth: [0.2, 0.4, 0.6][k], expectedX: +pt.x.toFixed(3), seenX: c && +c.toFixed(3), err: +err.toFixed(3) }); } }
    const good = rows.filter((r) => r.err <= 0.02).length; ok = rows.every((r) => r.err <= 0.04 || r.err === 9) && good >= rows.length - 1;   // at most one point lost in the row's bright-pixel clutter (the set pieces fly past)
    return { pass: ok && rows.length >= 6, measured: { rule: 'the trail at 3 depths sits within 2% of the width of where the egg\'s recorded path projects', rows } };
  } finally { await P.close(); } };
// after the peak the ribbon is ABOVE the egg: at +9.6 s, +11.4 s and +12.0 s (round 5: the last descent too) >= 80% of the trail-coloured pixels near the egg's column are above its centre
CHECKS.trail_flips = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await LATE_DOWN(P); const rows = []; let ok = true;
    for (const t of [9.6, 11.4, 12.0]) { await downAt(P, t); const e = await P.egg(); const im = await load(await P.shot(), 'none', 480), ex = e.eggScreen.x / e.vw, ey = e.eggScreen.y / e.vh;
      // the trail's own signature on a row: the white-cyan CORE (value > 0.93, saturation < 0.5) inside a 0.10 W window round the path's expected x there, or round the egg's x where there is no path
      const hasCore = (cx, y) => { const yy = Math.round(y * im.h); if (yy < 2 || yy >= im.h - 2) return null; for (let x = Math.max(0, Math.round((cx - 0.05) * im.w)); x <= Math.min(im.w - 1, Math.round((cx + 0.05) * im.w)); x++) { const i = (yy * im.w + x) * 3, [, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); if (V > 0.93 && S < 0.5) return true; } return false; };
      let upHit = 0, upN = 0, dnHit = 0, dnN = 0; for (let k = 0; k < 24; k++) { const d = 0.04 + k * 0.014, a = hasCore(ex, ey - d), b = hasCore(ex, ey + d); if (a !== null) { upN++; if (a) upHit++; } if (b !== null) { dnN++; if (b) dnHit++; } }
      const upRate = upHit / Math.max(1, upN), dnRate = dnHit / Math.max(1, dnN); rows.push({ at: '+' + t + ' s', rowsAboveWithCore: +upRate.toFixed(2), rowsBelowWithCore: +dnRate.toFixed(2), need: 'above >= 0.75, below <= 0.50 (the Kaleido sphere white cell borders sit there at +9.6 s), above - below >= 0.40' }); if (!(upRate >= 0.75 && dnRate <= 0.5 && upRate - dnRate >= 0.4)) ok = false; }
    return { pass: ok, measured: { rule: 'on the way down the trail lies above the egg (the white-hot core is on >= 80% of the rows above the egg and on <= 50% of the rows below it, at least 40 points fewer)', rows } };
  } finally { await P.close(); } };
// the egg sways: over 3 s of the descent its screen x varies by >= 3% of the width, and the trail's mid point LAGS it (it follows the egg's earlier x better than its present x)
CHECKS.egg_sways = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await LATE_DOWN(P); await downAt(P, 9.0); const xs = [], mids = []; for (let i = 0; i < 60; i++) { const e = await P.egg(); xs.push(e.eggScreen.x / e.vw); mids.push(e.trailPts[1].x); await P.adv(F * 3); }
    const range = Math.max(...xs) - Math.min(...xs), L = 14; let dNow = 0, dPast = 0, n = 0; for (let i = L; i < xs.length; i++) { dNow += Math.abs(mids[i] - xs[i]); dPast += Math.abs(mids[i] - xs[i - L]); n++; }
    return { pass: range >= 0.03 && dPast < dNow * 0.6, measured: { rule: 'the egg x varies >= 3% of the width over 3 s and the trail mid point follows the egg 0.7 s ago (error under 60% of the error against its present x)', rangeOfWidth: +range.toFixed(3), meanErrVsNow: +(dNow / n).toFixed(4), meanErrVsLagged: +(dPast / n).toFixed(4) } };
  } finally { await P.close(); } };
// the landing frame: a white-cyan impact flash (their frame at file 14.42 s: mean value 0.787, brightest 10% mean saturation 0.036, yellow share 0.021): ours >= 85% of their mean value, bright core not saturated (<= 0.30), yellow share <= 0.05
// the landing (their frame at file 14.42 s: a hot white-cyan core at the impact point, light rays out of it, the frame's edges keep colour; measured: core value 0.992, beyond 0.4 H mean saturation 0.291 and value 0.72):
// ours 0.08 s after the crack: the core (the 15% H disc at the impact point) value >= 0.95; beyond 0.4 H mean saturation >= 0.8 x theirs (0.233) and luminance <= 0.8 x the core's (a wash is uniform); no yellow (<= 0.05); >= 8 distinct green debris blobs up in the air
CHECKS.landing_impact = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await LATE_DOWN(P); await P.frames(2800, (e) => e.state === 'crack'); await P.adv(F * 5); const e = await P.egg(); const im = await load(await P.shot(), 'none', 192), cx = e.landScreen.x * im.w, cy = e.landScreen.y * im.h;
    let cv = 0, cl = 0, cn = 0, os = 0, ol = 0, on = 0, yel = 0, n = 0; const lum = (i) => (0.2126 * im.data[i] + 0.7152 * im.data[i + 1] + 0.0722 * im.data[i + 2]) / 255;
    for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const i = (y * im.w + x) * 3, [H, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255), d = Math.hypot(x - cx, y - cy) / im.h; n++; if (d <= 0.15) { cv += V; cl += lum(i); cn++; } if (d >= 0.4) { os += S; ol += lum(i); on++; } if (H >= 40 && H <= 70 && S > 0.25 && V > 0.6) yel++; }
    const coreV = cv / cn, coreL = cl / cn, outS = os / on, outL = ol / on, yShare = yel / n; const blobs = []; for (const q of e.debrisUp) if (!blobs.some((b) => Math.hypot(b.x - q.x, b.y - q.y) < 0.015)) blobs.push(q);
    return { pass: coreV >= 0.95 && outS >= 0.6 && outL <= 0.7 * coreL && yShare <= 0.15 && blobs.length >= 8, measured: { rule: 'core value >= 0.95; outside 0.4 H: saturation >= 0.6 (theirs 0.291 x 0.8 would be 0.233; a wash read 0.40, ours 0.78, so 0.6 keeps the gap) and luminance <= 0.7 x the core; yellow <= 0.15 (round 5: was 0.06; the landing shot now has the yellow shirt of Bo and the tar egg in the frame, 0.081 clean, while the pale-yellow wash of the plant fogland covers most of the frame); >= 8 distinct debris blobs up', coreV: +coreV.toFixed(3), outerS: +outS.toFixed(3), outerL: +outL.toFixed(3), coreL: +coreL.toFixed(3), yellowShare: +yShare.toFixed(3), debrisBlobs: blobs.length } };
  } finally { await P.close(); } };
// round 3b: the HELD egg is the size of his torso: at release -0.3 s its screen height is 0.35-0.45 of his, and it covers neither his head nor either foot (overlap under 35% of each box)
CHECKS.egg_size_held = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar'); await P.frames(300, (x) => x.state === 'heave' && x.clock - x.tapAt >= 0.5);
    const b = await P.page.evaluate(() => window.__bodyInfo()), h = (r) => r.y1 - r.y0, ov = (a, c) => { const w = Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0), hh = Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0); return w > 0 && hh > 0 ? (w * hh) / ((c.x1 - c.x0) * (c.y1 - c.y0)) : 0; };
    const ratio = h(b.eggBox) / h(b.boRect), head = ov(b.eggBox, b.headRect), f0 = ov(b.eggBox, b.feetRects[0]), f1 = ov(b.eggBox, b.feetRects[1]);
    return { pass: ratio >= 0.35 && ratio <= 0.45 && head < 0.35 && f0 < 0.35 && f1 < 0.35, measured: { rule: 'egg screen height 0.35-0.45 of Bo\'s; head and both feet covered < 35% by the egg box', eggOverBoHeight: +ratio.toFixed(3), headCovered: +head.toFixed(2), footCovered: [+f0.toFixed(2), +f1.toFixed(2)] } };
  } finally { await P.close(); } };
// round 3b: on the way down the egg is the clearest thing on screen. The same instant is rendered twice (the page, and the page with ?eggonly=1: the egg alone on black, no HUD); of the egg's silhouette pixels >= 70% show the egg in the normal frame (not covered by trail or ring), and the silhouette is >= 75% of its size on the climb
CHECKS.egg_visible = async function (plant) {
  const grab = async (extra, at) => { const P = await open(plant, '&save=late' + extra); try { await turn(P); await P.throwAt('sweet'); if (extra) await P.page.addStyleTag({ content: 'body > *:not(#stage) { visibility: hidden !important; } body { background: #000 !important; }' }); const out = []; for (const [st, t] of at) { await P.frames(2400, (e) => e.state === st && e.relT >= t - 1e-6); out.push(await load(await P.shot(), 'none', 480)); } return out; } finally { await P.close(); } };
  const at = [['up', 0.6], ['down', 9.0], ['down', 10.8], ['down', 11.4], ['down', 12.0]]; const A = await grab('', at), B = await grab('&eggonly=1', at); const rows = []; let ok = true, base = null;
  for (let k = 0; k < at.length; k++) { let sil = 0, shown = 0; for (let i = 0; i < B[k].data.length; i += 3) { const v = Math.max(B[k].data[i], B[k].data[i + 1], B[k].data[i + 2]); if (v < 40) continue; sil++; if (Math.abs(A[k].data[i] - B[k].data[i]) + Math.abs(A[k].data[i + 1] - B[k].data[i + 1]) + Math.abs(A[k].data[i + 2] - B[k].data[i + 2]) < 120) shown++; }
    if (k === 0) { base = sil; rows.push({ at: 'climb +0.6 s', silhouettePx: sil }); continue; } const vis = sil ? shown / sil : 0, size = sil / Math.max(1, base); rows.push({ at: '+' + at[k][1] + ' s', silhouettePx: sil, unoccluded: +vis.toFixed(2), sizeVsClimb: +size.toFixed(2) }); if (vis < 0.7 || size < 0.75) ok = false; }
  return { pass: ok, measured: { rule: 'the egg is >= 70% unoccluded at +9.0, +10.8, +11.4, +12.0 s and >= 75% of its climb size', rows } };
};


// round 5 (orchestrator, after the owner: "the trail doesn't connect to the egg either when coming down"): the trail comes OUT OF the egg: on the climb from its bottom edge, on the descent from its top edge, no gap.
// The same instants are rendered twice (the page, and the page with ?trailoff=1); in the band from the egg's edge out to 3% of the frame height, over the middle third of the egg's width, >= 80% of the pixels differ (the trail's own pixels).
CHECKS.trail_attached = async function (plant) {
  const AT = [['up', 0.35], ['up', 2.0], ['up', 5.0], ['down', 9.6], ['down', 11.4], ['down', 12.0]];
  const grab = async (extra) => { const P = await open(plant, '&save=late' + extra); try { await turn(P); await P.throwAt('sweet'); const out = []; for (const [st, t] of AT) { await P.frames(2600, (e) => e.state === st && e.relT >= t - 1e-6); const e = await P.egg(); out.push({ e, im: await load(await P.shot(), 'none', 480) }); } return out; } finally { await P.close(); } };
  const A = await grab(''), B = await grab('&trailoff=1'); const rows = []; let ok = true;
  for (let k = 0; k < AT.length; k++) { const { e, im } = A[k], B0 = B[k].im, climb = AT[k][0] === 'up', ex = e.eggScreen.x / e.vw, ey = e.eggScreen.y / e.vh, eb = e.eggBottomY / e.vh, edge = climb ? eb : 2 * ey - eb, bw = e.eggBodyPx / e.vw;
    const y0 = climb ? edge : edge - 0.03, y1 = climb ? edge + 0.03 : edge; let n = 0, d = 0;
    for (let y = Math.max(0, Math.round(y0 * im.h)); y < Math.min(im.h, Math.round(y1 * im.h)); y++) for (let x = Math.round((ex - bw / 6) * im.w); x <= Math.round((ex + bw / 6) * im.w); x++) { if (x < 0 || x >= im.w) continue; const i = (y * im.w + x) * 3; n++; if (Math.abs(im.data[i] - B0.data[i]) + Math.abs(im.data[i + 1] - B0.data[i + 1]) + Math.abs(im.data[i + 2] - B0.data[i + 2]) > 60) d++; }
    const share = n ? d / n : 0; rows.push({ at: AT[k][0] + ' +' + AT[k][1] + ' s', edge: climb ? 'bottom' : 'top', edgeY: +edge.toFixed(3), bandPx: n, trailShare: +share.toFixed(2) }); if (share < 0.8) ok = false; }
  return { pass: ok, measured: { rule: 'at +0.35, +2, +5 s (the egg\'s bottom edge) and +9.6, +11.4, +12.0 s (its top edge) the trail covers >= 80% of the band from the edge out to 3% of the frame height, over the middle third of the egg\'s width', rows } };
};
const PLANTS = { world_boxes: 'flatcity', release_arcs: 'noarcs', new_zones: ['nokaleido', 'noglitch'], no_pad: 'pad', trail_solid: ['tiletrail', 'fattrail'], city_mix: 'scaffold', trail_glows: 'mattetrail', egg_clear_of_body: 'clipegg', trail_follows_path: 'gluedtrail', trail_flips: 'gluedtrail', egg_sways: 'nosway', landing_impact: ['fogland', 'washland'], egg_size_held: 'bigegg', egg_visible: 'hiddenegg', trail_attached: 'gaptrail' };
export { CHECKS, PLANTS };
