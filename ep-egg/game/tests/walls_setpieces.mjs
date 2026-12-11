// THE SET-PIECE WALLS (10 Dec, round 4; research/REQUIREMENTS_FROM_FRAMES.md B4, B5, B7, B8, B9, B10). Merged into tests/walls.mjs by its one loader (`node game/tests/walls.mjs --prove`).
// Each is sampled in a held-clock throw (?save=late, a PERFECT toss) at the COUNTER the original shows the piece (the counter is ours and matches theirs: data/liftoff.json), in the turned 1920x1080 frame,
// and measured on the picture (hue masks, connected components, the ruler of tools/world_measure.mjs); the fly-through is also read off the scene graph (window.__setpieces), because a sphere's growing is a size over time.
//   black_hole     at 10.4K ly (up): a dark core (V < 0.14, >= 3% of the frame) ringed by a white-hot-to-orange ring, the orange spanning >= 25% of the frame's width                                           plant: noblackhole
//   plasma_sphere  at 1.37M ly (up): a disc >= 40% of the frame height, blue-violet with high-frequency bright filaments, an orange rim arc >= 40% of the width                        plant: noplasma
//   orb_field      at 15M ly (up): >= 15 separate glowing orbs of >= 3 hues (and the scene graph agrees)                                                                               plants: noorbs, pastelorbs
//   fly_through    The Kaleido's sphere, frame by frame: it starts small (< 50% of the frame), then covers >= 90% of it, then shrinks below 30% of the frame's height, in that order       plant: kaleidobehind (today's: it only shrinks)
//   checker_sphere at the entry of Dead Pixel (up): a magenta-black checker sphere, its magenta covering a box >= 40% of the frame with a real checker pattern                         plant: nochecker
//   sun_zone       on the way DOWN at 3.4M km: a large orange-yellow block mass >= 20% of the frame, on the left, a red sky                                                            plant: nosun
import { load, hsv } from '../tools/world_measure.mjs';
const W_ = () => globalThis.__WALLS; const open = (...a) => W_().open(...a); const F = 1000 / 60; const LY = 9.4607e15, LOGLY = Math.log10(LY);
const turn = async (P, w = 1920, h = 1080) => { await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5); };
const sp = (P) => P.page.evaluate(() => window.__setpieces && window.__setpieces());
// run the held clock to the counter's value (log10 of metres), going `dir`; the last second of the way is RENDERED (the zones move at render time and read which way the egg goes by the frames before)
async function toCounter(P, dir, lgM) {
  for (let i = 0; i < 2600; i++) { const e = await P.egg(); if (e.state === 'crack') return null;
    if (e.state === dir) { const l = Math.log10(Math.max(1, e.distM)); if (dir === 'up' ? l >= lgM : l <= lgM) return e; await P.adv(F, Math.abs(l - lgM) < 1.2 || dir === 'down' && l < lgM + 3); } else await P.adv(F); }
  return null; }
const masks = (im, pred) => { const m = new Uint8Array(im.w * im.h); for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const i = (y * im.w + x) * 3, [H, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); m[y * im.w + x] = pred(H, S, V, x / im.w, y / im.h) ? 1 : 0; } return m; };
const share = (m, f = (x) => x) => { let n = 0; for (let i = 0; i < m.length; i++) n += m[i] ? 1 : 0; return n / m.length; };
function comps(m, w, h) {   // 4-connected components of a mask: area and bbox
  const seen = new Uint8Array(m.length), out = [], st = [];
  for (let s = 0; s < m.length; s++) { if (!m[s] || seen[s]) continue; let a = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const pix = []; st.push(s); seen[s] = 1;
    while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0; a++; pix.push(p); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= m.length || seen[q] || !m[q]) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === w - 1)) continue; seen[q] = 1; st.push(q); } }
    out.push({ area: a, x0, x1, y0, y1, pix }); }
  return out; }
const colSpan = (m, w, h, minRows) => { let c = 0; for (let x = 0; x < w; x++) { let n = 0; for (let y = 0; y < h; y++) n += m[y * w + x]; if (n >= minRows) c++; } return c / w; };
const ORANGE = (H, S, V) => H >= 12 && H <= 50 && S > 0.55 && V > 0.55;
const GLOW = (H, S, V) => H >= 8 && H <= 65 && S > 0.15 && V > 0.7;   // white-hot to orange: what a photon ring and its halo are made of

const CHECKS = {};
CHECKS.black_hole = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); const e = await toCounter(P, 'up', LOGLY + 4.017); if (!e) return { pass: false, measured: { problem: 'the counter never reached 10.4K light years' } };
    const im = await load(await P.shot(), 'none', 384), w = im.w, h = im.h, orange = masks(im, ORANGE), glow = masks(im, GLOW), span = colSpan(orange, w, h, Math.ceil(0.03 * h));
    // every dark blob of >= 1.5% of the frame is a candidate core (the empty sky is dark too); the core is the one an orange ring stands round: the share of its rim with white-hot-to-orange pixels right beside it
    let best = { ringFrac: 0, coreFrac: 0 }; const cand = [];
    for (const dark of comps(masks(im, (H, S, V) => V < 0.14), w, h).filter((c) => c.area >= 0.015 * w * h).sort((a, b) => b.area - a.area).slice(0, 6)) {
      // the rim of the blob (its pixels that touch a non-dark pixel inside the frame): the share of them with a white-hot-to-orange pixel within 12% of the frame height
      const inDark = new Uint8Array(w * h), R6 = Math.round(0.12 * h); for (const p of dark.pix) inDark[p] = 1;
      let ringN = 0, ringOrange = 0;
      for (const p of dark.pix) { const x = p % w, y = (p / w) | 0; if (x < 2 || y < 2 || x > w - 3 || y > h - 3) continue; if (inDark[p - 1] && inDark[p + 1] && inDark[p - w] && inDark[p + w]) continue; ringN++;
        let hit = 0; for (let dy = -R6; dy <= R6 && !hit; dy += 2) for (let dx = -R6; dx <= R6; dx += 2) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < w && yy >= 0 && yy < h && glow[yy * w + xx]) { hit = 1; break; } } ringOrange += hit; }
      const rf = ringN ? ringOrange / ringN : 0; cand.push([+(dark.area / (w * h)).toFixed(3), +rf.toFixed(3), ringN]); if (rf >= 0.25 && dark.area / (w * h) > best.coreFrac || (best.coreFrac === 0 && rf > best.ringFrac)) best = { ringFrac: rf, coreFrac: dark.area / (w * h) }; }   // the biggest dark blob an orange ring stands round
    const coreFrac = best.coreFrac;
    const ringFrac = best.ringFrac; const s = await sp(P);
    return { pass: coreFrac >= 0.03 && span >= 0.25 && ringFrac >= 0.25, measured: { counterLy: +(Math.pow(10, Math.log10(e.distM) - LOGLY)).toExponential(2), darkCoreShareOfFrame: +coreFrac.toFixed(3), needCore: '>= 0.03', orangeWidthShare: +span.toFixed(3), needWidth: '>= 0.25', orangeShareOfTheCoreRing: +ringFrac.toFixed(3), candidates: cand, needRing: '>= 0.25', blackhole: s && s.blackhole } };
  } finally { await P.close(); } };
CHECKS.plasma_sphere = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); const e = await toCounter(P, 'up', LOGLY + 6.137); if (!e) return { pass: false, measured: { problem: 'the counter never reached 1.37M light years' } };
    const im = await load(await P.shot(), 'none', 640), w = im.w, h = im.h, s = await sp(P);
    const inReg = (x, y) => x < 0.72 && y > 0.12 && y < 0.97;   // clear of the luck card (top right) and the banner
    const violet = masks(im, (H, S, V, x, y) => inReg(x, y) && H >= 235 && H <= 295 && S > 0.4 && V > 0.2), orange = masks(im, (H, S, V, x, y) => inReg(x, y) && ORANGE(H, S, V));
    const vShare = share(violet) / (0.72 * 0.85), oShare = share(orange) / (0.72 * 0.85), oSpan = colSpan(orange, w, h, Math.ceil(0.02 * h)) / 0.72;
    // filaments: bright thin lines inside the violet (a pixel much brighter than its neighbours 4 px each side, horizontally and vertically)
    let fil = 0, vn = 0; const V_ = (x, y) => { const i = (y * w + x) * 3; return Math.max(im.data[i], im.data[i + 1], im.data[i + 2]) / 255; };
    for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) { if (!violet[y * w + x]) continue; vn++; const v = V_(x, y); if (v > 0.7 && (v - (V_(x - 4, y) + V_(x + 4, y)) / 2 > 0.25 || v - (V_(x, y - 4) + V_(x, y + 4)) / 2 > 0.25)) fil++; }
    const filFrac = vn ? fil / vn : 0, discH = s && s.plasma ? 2 * s.plasma.R : 0;
    return { pass: discH >= 0.4 && s.plasma.k >= 0.9 && vShare >= 0.25 && filFrac >= 0.02 && oShare >= 0.012 && oSpan >= 0.4, measured: { counterLy: +(Math.pow(10, Math.log10(e.distM) - LOGLY)).toExponential(2), discHeightInFrameHeights: +discH.toFixed(2), needDisc: '>= 0.40', violetShare: +vShare.toFixed(3), needViolet: '>= 0.25', filamentShareOfViolet: +filFrac.toFixed(3), needFilaments: '>= 0.02', orangeRimShare: +oShare.toFixed(3), needRim: '>= 0.012', orangeRimWidth: +oSpan.toFixed(3), needRimWidth: '>= 0.40', plasma: s && s.plasma } };
  } finally { await P.close(); } };
CHECKS.orb_field = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet');
    await P.frames(2400, (e) => e.state === 'up' && e.relT >= 1.95); const fizz = await load(await P.shot(), 'none', 640);   // the Fizz frame (the tone wall's own instant): the bright purple web
    const e = await toCounter(P, 'up', LOGLY + 7.176); if (!e) return { pass: false, measured: { problem: 'the counter never reached 15M light years' } };
    const im = await load(await P.shot(), 'none', 640), w = im.w, h = im.h, s = await sp(P);
    const CL = { red: (H) => H < 14 || H > 346, orange: (H) => H >= 16 && H <= 46, green: (H) => H >= 90 && H <= 165, blue: (H) => H >= 205 && H <= 250 }; const per = {}; let total = 0, hues = 0; const boxes = [];
    for (const [k, f] of Object.entries(CL)) { const m = masks(im, (H, S, V) => f(H) && S > 0.55 && V > 0.62); const orbs = comps(m, w, h).filter((c) => c.area >= 12 && c.area <= 6000 && (c.x1 - c.x0 + 1) / (c.y1 - c.y0 + 1) > 0.55 && (c.x1 - c.x0 + 1) / (c.y1 - c.y0 + 1) < 1.8 && c.x1 - c.x0 >= 5); per[k] = orbs.length; total += orbs.length; if (orbs.length >= 2) hues++; for (const c of orbs) boxes.push(c); }
    const on = s && s.orbs ? s.orbs.onScreen : 0;
    // round 5 (B8): theirs are DARK-cored lightning balls with glowing saturated rims on a dark teal-navy space. Each blob's CORE (mean value, max channel, of the disc inside 0.5 of its radius) is read against its RIM (the mean of the brightest 40% of the ring 0.8-1.15 of its radius); the median over the blobs 16 px wide or more
    const Vof = (i) => Math.max(im.data[i], im.data[i + 1], im.data[i + 2]) / 255; const gaps = [], cores = [], rims = [];
    for (const c of boxes) { const R = (c.x1 - c.x0 + 1) / 2; if (R < 8) continue; const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2; let cs = 0, cn = 0; const ring = [];
      for (let y = Math.max(0, Math.floor(cy - 1.2 * R)); y <= Math.min(h - 1, Math.ceil(cy + 1.2 * R)); y++) for (let x = Math.max(0, Math.floor(cx - 1.2 * R)); x <= Math.min(w - 1, Math.ceil(cx + 1.2 * R)); x++) { const d = Math.hypot(x - cx, y - cy) / R, v = Vof((y * w + x) * 3); if (d <= 0.5) { cs += v; cn++; } else if (d >= 0.8 && d <= 1.15) ring.push(v); }
      if (cn && ring.length > 8) { ring.sort((p, q) => q - p); const top = ring.slice(0, Math.ceil(ring.length * 0.4)); const rim = top.reduce((p, q) => p + q, 0) / top.length, core = cs / cn; gaps.push(rim - core); cores.push(core); rims.push(rim); } }
    gaps.sort((p, q) => p - q); const medGap = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 0;
    // the space behind them: the mean value of the pixels outside every blob's box, against the Fizz frame's (blobs excluded there too, none in it)
    const inBox = new Uint8Array(w * h); for (const c of boxes) for (let y = c.y0 - 2; y <= c.y1 + 2; y++) for (let x = c.x0 - 2; x <= c.x1 + 2; x++) if (x >= 0 && x < w && y >= 0 && y < h) inBox[y * w + x] = 1;
    const meanV = (img, skip) => { let s2 = 0, n = 0; for (let y = Math.round(h * 0.12); y < Math.round(h * 0.88); y++) for (let x = 0; x < w; x++) { if (skip && skip[y * w + x]) continue; s2 += Math.max(img.data[(y * w + x) * 3], img.data[(y * w + x) * 3 + 1], img.data[(y * w + x) * 3 + 2]) / 255; n++; } return s2 / Math.max(1, n); };
    const bgOrb = meanV(im, inBox), bgFizz = meanV(fizz, null);
    return { pass: total >= 25 && hues >= 3 && on >= 15 && gaps.length >= 8 && medGap >= 0.3 && bgOrb <= 0.8 * bgFizz, measured: { counterLy: +(Math.pow(10, Math.log10(e.distM) - LOGLY)).toExponential(2), orbLikeBlobsInThePicture: total, perHue: per, hueFamiliesWithTwoOrMore: hues, needPicture: '>= 25 blobs (the empty sky and the HUD give ~16) in >= 3 hues', orbsOnScreenInTheSceneGraph: on, needScene: '>= 15', blobsMeasured: gaps.length, needBlobs: '>= 8', medianRimMinusCoreValue: +medGap.toFixed(3), medianCore: +cores.sort((p, q) => p - q)[Math.floor(cores.length / 2)]?.toFixed(3), medianRim: +rims.sort((p, q) => p - q)[Math.floor(rims.length / 2)]?.toFixed(3), needGap: '>= 0.30 (dark core, bright rim)', backgroundValue: +bgOrb.toFixed(3), fizzFrameValue: +bgFizz.toFixed(3), needBackground: '<= 0.8 x the Fizz frame\'s' } };
  } finally { await P.close(); } };
CHECKS.fly_through = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); if (!(await P.frames(2400, (e) => e.state === 'up' && e.alt >= 4.8))) return { pass: false, measured: { problem: 'never reached the Kaleido\'s approach (alt 4.8)' } };
    const seq = []; let fullShot = null;
    for (let i = 0; i < 500; i++) { await P.adv(F, true); const e = await P.egg(); if (e.state !== 'up' || e.alt > 6.1) break; const k = (await sp(P)).kaleido; if (!k.visible) continue; seq.push({ alt: +e.alt.toFixed(3), cover: +k.cover.toFixed(2), diam: +Math.min(k.diam, 9).toFixed(2), inside: k.inside }); if (!fullShot && k.cover >= 0.9) fullShot = await P.shot(); }
    const iFull = seq.findIndex((r) => r.cover >= 0.9), smallBefore = iFull > 0 && seq.slice(0, iFull).some((r) => r.cover < 0.5), iSmall = iFull < 0 ? -1 : seq.findIndex((r, i) => i > iFull && r.diam < 0.3), insideSeen = seq.some((r) => r.inside);
    let sat = null; if (fullShot) { const im = await load(fullShot, 'none', 192); let n = 0; const bins = new Array(12).fill(0); for (let i = 0; i < im.data.length; i += 3) { const [H, S, V] = hsv(im.data[i] / 255, im.data[i + 1] / 255, im.data[i + 2] / 255); if (S > 0.5 && V > 0.35) { n++; bins[Math.floor(H / 30) % 12]++; } } sat = { saturatedShare: +(n / (im.data.length / 3)).toFixed(3), hues: bins.filter((b) => b / (im.data.length / 3) >= 0.02).length }; }
    return { pass: iFull >= 0 && smallBefore && iSmall > iFull && insideSeen && sat && sat.hues >= 6, measured: { samples: seq.length, startsSmall: smallBefore, firstSample: seq[0], firstFullAtAlt: seq[iFull] && seq[iFull].alt, shrinksBelow30PctAtAlt: seq[iSmall] && seq[iSmall].alt, cameraInsideTheSphereSeen: insideSeen, rainbowAtFull: sat, order: 'small (< 50%), covers >= 90%, then diameter < 30% of the frame height', trace: seq.filter((_, i) => i % 6 === 0).map((r) => `${r.alt}:${r.cover}/${r.diam}`).slice(0, 40) } };
  } finally { await P.close(); } };
CHECKS.checker_sphere = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); let e = null; for (let i = 0; i < 2600; i++) { e = await P.egg(); if (e.state === 'crack') { e = null; break; } if (e.state === 'up' && e.alt >= 6.06) break; await P.adv(F, e.state === 'up' && e.alt > 5.7); }
    if (!e || e.zname !== 'Dead Pixel') return { pass: false, measured: { problem: 'never in Dead Pixel at alt 6.06', zone: e && e.zname } };
    const im = await load(await P.shot(), 'none', 384), w = im.w, h = im.h, mag = masks(im, (H, S, V) => H >= 295 && H <= 335 && S > 0.55 && V > 0.55), dk = masks(im, (H, S, V) => V < 0.2);
    const xs = [], ys = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mag[y * w + x]) { xs.push(x); ys.push(y); } const q = (a, f) => a.sort((p, r) => p - r)[Math.min(a.length - 1, Math.max(0, Math.floor(f * a.length)))];
    const box = xs.length > 50 ? { x0: q(xs, 0.02), x1: q(xs, 0.98), y0: q(ys, 0.02), y1: q(ys, 0.98) } : null; const boxArea = box ? ((box.x1 - box.x0) * (box.y1 - box.y0)) / (w * h) : 0;
    let trans = 0, rows = 0, darkIn = 0, boxN = 0; if (box) for (let r = 0; r < 14; r++) { const y = Math.round(box.y0 + (r + 0.5) / 14 * (box.y1 - box.y0)); let prev = null, run = 0, t = 0; for (let x = box.x0; x <= box.x1; x++) { const v = mag[y * w + x]; if (v === prev) run++; else { if (prev !== null && run >= 2) t++; prev = v; run = 1; } } trans += t; rows++; }
    if (box) for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) { boxN++; darkIn += dk[y * w + x]; }
    const magShare = share(mag), tPerRow = rows ? trans / rows : 0, darkShare = boxN ? darkIn / boxN : 0; const s = await sp(P);
    return { pass: boxArea >= 0.4 && magShare >= 0.15 && tPerRow >= 4 && darkShare >= 0.2, measured: { alt: +e.alt.toFixed(2), zone: e.zname, magentaBoxShareOfFrame: +boxArea.toFixed(3), needBox: '>= 0.40', magentaShare: +magShare.toFixed(3), needMagenta: '>= 0.15', magentaBlackChangesPerRow: +tPerRow.toFixed(1), needChecker: '>= 4', darkShareInBox: +darkShare.toFixed(3), needDark: '>= 0.20', checker: s && s.checker } };
  } finally { await P.close(); } };
CHECKS.sun_zone = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.throwAt('sweet'); const e = await toCounter(P, 'down', 9.53); if (!e) return { pass: false, measured: { problem: 'the counter never fell to 3.4M km on the way down' } };
    const im = await load(await P.shot(), 'none', 384), w = im.w, h = im.h, sun = masks(im, (H, S, V) => H >= 15 && H <= 65 && S > 0.6 && V > 0.55), sky = masks(im, (H, S, V) => (H < 14 || H > 340) && S > 0.55 && V > 0.12 && V < 0.6);
    let sx = 0, sn = 0, left = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (sun[y * w + x]) { sn++; sx += x / w; if (x < w / 2) left++; }
    const sunShare = sn / (w * h), cx = sn ? sx / sn : 1, leftShare = sn ? left / sn : 0, skyShare = share(sky); const s = await sp(P);
    return { pass: sunShare >= 0.2 && cx < 0.4 && leftShare >= 0.8 && skyShare >= 0.08, measured: { counterKm: +(Math.pow(10, Math.log10(e.distM) - 3)).toExponential(2), direction: e.state, orangeYellowShareOfFrame: +sunShare.toFixed(3), needSun: '>= 0.20', centroidX: +cx.toFixed(3), needCentroid: '< 0.40 (the left)', shareOnTheLeftHalf: +leftShare.toFixed(3), needLeft: '>= 0.80', redSkyShare: +skyShare.toFixed(3), needSky: '>= 0.08', sun: s && s.sun } };
  } finally { await P.close(); } };
const PLANTS = { black_hole: 'noblackhole', plasma_sphere: 'noplasma', orb_field: ['noorbs', 'pastelorbs'], fly_through: 'kaleidobehind', checker_sphere: 'nochecker', sun_zone: 'nosun' };
export { CHECKS, PLANTS };
