// THE WALLS, phase 1 (requirements 1-9) and phase 2 (10-13: odds_roll, odds_true, pen_earns, player_walk; hud_no_overlap also covers the hatch and the pen). `node game/tests/walls.mjs --prove` runs every check twice: with its PLANT (must read RED), then clean (must read GREEN), one JSON line per run.
import os from 'node:os';
// The player is real: a touch on the painted TOSS pill, on the painted meter, the mouse held on the painted TRAIN button. The wall READS window.__egg (read-only) and may HOLD THE CLOCK
// (?clock=held, advanced by __clock.advance: time is not the player; the tap is always a real input and lands where the page's own painted box is).
//   node game/tests/walls.mjs [--prove] [--only name] [--plant name]     (no --prove: the clean runs only)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
import { roll, table, hatchSeed } from '../src/odds.js'; import { mulberry32 } from '../src/rng.js';
import { pw, serve } from '../tools/_env.mjs'; import { tone } from '../tools/tone.mjs'; import { trailWidth } from '../tools/trailw.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2), PROVE = argv.includes('--prove'), ONLY = argv.includes('--only') ? argv[argv.indexOf('--only') + 1] : null, ONEPLANT = argv.includes('--plant') ? argv[argv.indexOf('--plant') + 1] : null;
const { server, url } = await serve(ROOT);
const browser = await pw.chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const F = 1000 / 60;

async function open(plant, q = '') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(`${url}index.html?clock=held&maxdpr=1${plant ? '&plant=' + plant : ''}${q}`); await page.waitForFunction('window.__ready', null, { timeout: 60000 });
  const P = {
    ctx, page, errs,
    adv: (ms = F, render = false) => page.evaluate(([m, r]) => window.__clock.advance(m, r), [ms, render]),
    egg: () => page.evaluate(() => window.__egg),
    box: (sel) => page.evaluate((s) => window.__bounds(s), sel),
    async tap(sel) { const b = await P.box(sel); await page.touchscreen.tap(b.x + b.w / 2, b.y + b.h / 2); },
    async frames(n, stopWhen) { for (let i = 0; i < n; i++) { await P.adv(F); if (stopWhen && (await stopWhen(await P.egg()))) return true; } return false; },
    shot: async () => { await P.adv(0, true); return page.screenshot({ type: 'png' }); },
    close: () => ctx.close(),
    // press TOSS (a real touch on the painted pill), wait for the meter, then touch the painted bar when the marker reaches the asked place
    async throwAt(kind) {
      let e = await P.egg(); if (e.state !== 'ground') throw new Error('not on the ground: ' + e.state);
      await P.tap('#toss'); e = await P.egg(); if (e.state !== 'meter') throw new Error('TOSS did not start the meter: ' + e.state);
      const cond = {
        bad: (x) => x.meterT >= 0 && x.marker < 0.2,
        sweet: (x) => x.meterT >= 0 && x.meterT < 1.2 && x.marker >= 0.89,                 // sweet zone, 120-130 ms before the very top
        frame: (x) => { const d = Math.abs(((x.meterT % 2.4) + 2.4) % 2.4 - 1.2); return x.meterT > 1 && d <= 0.0085; },   // within a frame of the very top
        auto: () => false,
      }[kind];
      const ok = await P.frames(400, (x) => cond(x)); if (!ok) throw new Error('marker never reached ' + kind);
      await P.tap('#bar'); return P.egg();
    },
    async untilGround(max = 1800) { return P.frames(max, (x) => x.state === 'ground'); },
  };
  return P;
}
const pct = (a, b) => (a - b) / b;
const PETS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/pets.json'), 'utf8')); const PET = Object.fromEntries(PETS.pets.map((p) => [p.id, p]));
const sharpOf = async () => { const { createRequire } = await import('node:module'); return createRequire((process.env.PROVEN_STACK || (os.homedir() + '/Documents/proven-stack')) + '/package.json')('sharp'); };
// the mean colour of a 28 px square of the painted picture round a point (the wall reads the PICTURE, never a game variable, for "the silhouette is black / filled")
const patchMean = async (png, pt, r = 14) => { const sharp = await sharpOf(); const left = Math.max(0, Math.round(pt.x - r)), top = Math.max(0, Math.round(pt.y - r)); const { data, info } = await sharp(png).extract({ left, top, width: 2 * r, height: 2 * r }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const m = [0, 0, 0]; for (let i = 0; i < data.length; i += 3) { m[0] += data[i]; m[1] += data[i + 1]; m[2] += data[i + 2]; } const n = data.length / 3; return m.map((v) => v / n); };
// a seed (the game's ?seed=) whose first real hatch has the asked traits: it searches the pure roll, nothing is called in the game
// the mean value (max of r,g,b, 0..1) of a strip at the screen's left edge (x < 0.10 W, y 0.02-0.34 H: towers and sky, clear of the text, the pet and the HUD), the same view before and during the hatch
const stripV = async (png) => { const sharp = await sharpOf(); const m = await sharp(png).metadata(); const { data } = await sharp(png).extract({ left: 0, top: Math.round(m.height * 0.02), width: Math.round(m.width * 0.10), height: Math.round(m.height * 0.32) }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let a = 0; for (let i = 0; i < data.length; i += 3) a += Math.max(data[i], data[i + 1], data[i + 2]); return a / (data.length / 3) / 255; };
const findSeed = (luck, above, pred, throwIndex = 1) => { for (let s = 1; s < 20000; s++) { const r = roll(PETS, mulberry32(hatchSeed(s, throwIndex)), luck, above, ''); if (pred(r)) return s; } return null; };
const rgbMean = async (png) => { const { createRequire } = await import('node:module'); const sharp = createRequire((process.env.PROVEN_STACK || (os.homedir() + '/Documents/proven-stack')) + '/package.json')('sharp'); const { data, info } = await sharp(png).resize(48).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const m = [0, 0, 0]; for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) m[k] += data[i + k]; return { m: m.map((x) => x / (data.length / 3)), data, info }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const CHECKS = {
  // 1
  async perfect_beats_bad(plant) {
    const P = await open(plant); try {
      const bad = await P.throwAt('bad'); const badPaint = { label: bad.taplabel, cls: bad.taplabelClass, callout: bad.callout, shown: bad.calloutShown };
      await P.untilGround(); const good = await P.throwAt('sweet'); const goodPaint = { label: good.calloutShown ? good.callout : '', cls: good.taplabelClass, under: good.taplabel };
      const ratio = good.last.peak / bad.last.peak;
      // PERFECT! is painted once (the big callout), never under the bar; a miss says GOOD or OK under the bar
      const paintedOnlyFirst = /PERFECT/.test(goodPaint.label) && !/PERFECT/.test(goodPaint.under) && !/PERFECT/.test(badPaint.label) && /^(GOOD|OK)$/.test(badPaint.label) && !(badPaint.shown && /PERFECT/.test(badPaint.callout));
      return { pass: ratio >= 2.5 && paintedOnlyFirst, measured: { peakBad: bad.last.peak, peakGood: good.last.peak, ratio: +ratio.toFixed(2), need: '>=2.5', badLabel: badPaint.label, goodLabel: goodPaint.label, goodUnderBar: goodPaint.under, strength: good.strength } };
    } finally { await P.close(); } },
  // 2
  async frame_perfect(plant) {
    const P = await open(plant); try {
      const sweet = await P.throwAt('sweet'); await P.untilGround(); const fr = await P.throwAt('frame');
      const ratio = fr.last.peak / sweet.last.peak; const painted = /FRAME PERFECT/.test(fr.callout) && fr.calloutShown;
      return { pass: Math.abs(ratio - 1.2) <= 0.02 && painted && !/FRAME/.test(sweet.callout), measured: { peakSweet: sweet.last.peak, peakFrame: fr.last.peak, ratio: +ratio.toFixed(3), need: '1.20 +- 0.02', frameLabel: fr.callout, sweetLabel: sweet.callout } };
    } finally { await P.close(); } },
  // 3
  async zones_in_order(plant) {
    const P = await open(plant, '&save=late'); try {
      await P.throwAt('sweet'); const names = [], units = []; let upAt = null, downAt = null, minLayers = 9, pix = {};
      const NAMES = ['Rooftops', 'Cloud Shelf', 'The Thin Blue', 'Moonside', 'The Fizz'];
      for (let i = 0; i < 1500; i++) {
        await P.adv(F); const e = await P.egg();
        if (e.state === 'up' && upAt == null) upAt = e.clock; if (e.state === 'down' && downAt == null) downAt = e.clock;
        if (e.bannerVisible && e.zname && names[names.length - 1] !== e.zname && (e.state === 'up')) names.push(e.zname);
        if (units[units.length - 1] !== e.unit && e.unit && e.state === 'up') units.push(e.unit);
        // each zone's backdrop is drawn: at the middle of the zone, layers are in view and the pixels change from one 100 ms to the next
        if (e.state === 'up' && e.alt != null) { const z = Math.floor(e.alt); if (e.alt - z >= 0.45 && pix[z] === undefined) { const a = await P.shot(); const ls = await P.page.evaluate(() => window.__layers()); await P.adv(100, true); const b = await P.page.screenshot({ type: 'png' });
          const A = await rgbMean(a), B = await rgbMean(b); let ch = 0; for (let k = 0; k < A.data.length; k += 3) if (Math.abs(A.data[k] - B.data[k]) + Math.abs(A.data[k + 1] - B.data[k + 1]) + Math.abs(A.data[k + 2] - B.data[k + 2]) > 24) ch++;
          pix[z] = { layers: ls.filter((x) => x.startsWith(z + ':')).length, changed: +(ch / (A.data.length / 3)).toFixed(3) }; } }
        if (e.state !== 'up' && e.state !== 'heave' && e.state !== 'meter' && upAt != null) break;
      }
      const climb = downAt && upAt ? downAt - upAt : null; const drawn = [0, 1, 2, 3, 4].every((z) => pix[z] && pix[z].layers >= 1 && pix[z].changed > 0.01);
      const okOrder = JSON.stringify(names) === JSON.stringify(NAMES); const okUnits = JSON.stringify(units) === JSON.stringify(['m', 'km', 'ly']);
      return { pass: okOrder && okUnits && climb >= 8 && climb <= 12 && drawn, measured: { banner: names, units, climbS: climb && +climb.toFixed(2), need: 'order, m>km>ly, 8-12 s, layers drawn', zoneBackdrops: pix } };
    } finally { await P.close(); } },
  // 4
  async zones_differ(plant) {
    const P = await open(plant, '&save=late'); try {
      await P.throwAt('sweet'); const means = [], tops = []; let z = 0;
      for (let i = 0; i < 1500 && z < 5; i++) {
        await P.adv(F); const e = await P.egg(); if (e.state !== 'up') continue;
        if (e.alt >= z + 0.5) { const a = await P.shot(); const ls = (await P.page.evaluate(() => window.__layers())).filter((x) => x.startsWith(z + ':'));
          const b0 = await rgbMean(a); await P.adv(100, true); const b1 = await rgbMean(await P.page.screenshot({ type: 'png' }));
          // the top third: how much of it moved in 100 ms
          const w = b0.info.width, h = b0.info.height, n3 = Math.floor(h / 3) * w; let ch = 0; for (let k = 0; k < n3 * 3; k += 3) if (Math.abs(b0.data[k] - b1.data[k]) + Math.abs(b0.data[k + 1] - b1.data[k + 1]) + Math.abs(b0.data[k + 2] - b1.data[k + 2]) > 24) ch++;
          means.push(b0.m); tops.push({ layers: ls.length, topMoved: +(ch / n3).toFixed(3) }); z++; }
      }
      const pairs = []; let minD = 1e9; for (let i = 0; i < means.length; i++) for (let j = i + 1; j < means.length; j++) { const d = dist(means[i], means[j]); pairs.push(+d.toFixed(0)); minD = Math.min(minD, d); }
      const layersOk = tops.length === 5 && tops.every((t) => t.layers >= 2 && t.topMoved > 0.01);
      return { pass: means.length === 5 && minD >= 25 && layersOk, measured: { zonesCaptured: means.length, minPairDistance: +minD.toFixed(0), need: '>=25 each pair', means: means.map((m) => m.map(Math.round)), tops } };
    } finally { await P.close(); } },
  // 5
  async egg_centred(plant) {
    const P = await open(plant, '&save=late'); let centred;
    try {
      await P.throwAt('sweet'); let maxOff = 0, minTrail = 9, n = 0, tailBelow = true;
      for (let i = 0; i < 1500; i++) { await P.adv(F); const e = await P.egg(); if (e.state === 'down' || e.state === 'crack') break; if (e.state !== 'up' || !e.eggScreen) continue; n++;
        const offX = Math.abs(e.eggScreen.x / e.vw - 0.5), offY = Math.abs(e.eggScreen.y / e.vh - 0.5); maxOff = Math.max(maxOff, offX, offY); minTrail = Math.min(minTrail, e.trailLenFrac); if (!(e.tailScreen.y > e.eggScreen.y)) tailBelow = false; }
      centred = { samples: n, maxOffFromCentre: +maxOff.toFixed(3), need: '<=0.05', minTrailLenFracOfHeight: +minTrail.toFixed(3), needTrail: '>=0.25', tailBelowEgg: tailBelow, ok: n > 300 && maxOff <= 0.05 && minTrail >= 0.25 && tailBelow };
    } finally { await P.close(); }
    // the trail's WIDTH, measured in the picture: columns of magenta/violet/cyan pixels on the row 0.05 H below the egg's bottom; upright >= 0.06 W, turned >= 0.06 of the SHORT side
    const widths = []; let wideOk = true;
    for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'turned']]) {
      const Q = await open(plant, '&save=late'); try { await Q.page.setViewportSize({ width: w, height: h }); await Q.adv(F * 5); await Q.throwAt('sweet');
        for (const al of [1.5, 2.6]) { await Q.frames(1500, (e) => e.state === 'up' && e.alt >= al); await Q.adv(0, true); const e = await Q.egg(); const t = await trailWidth(await Q.page.screenshot({ type: 'png' }), e.eggBottomY, w, h); const frac = t[0.05] * w / Math.min(w, h); widths.push({ view: name, alt: al, widthOfShortSide: +frac.toFixed(3) }); if (frac < 0.06) wideOk = false; } } finally { await Q.close(); }
    }
    return { pass: centred.ok && wideOk, measured: { ...centred, trailWidthRow005H: widths, needWidth: '>=0.06 of the short side (W upright, H turned)' } };
  },
  // 6
  async luck_by_height(plant) {
    const P = await open(plant, '&save=late'); try {
      await P.throwAt('sweet'); const mids = []; let z = 0, prev = null, doubled = null, textOk = true;
      for (let i = 0; i < 1500; i++) { await P.adv(F); const e = await P.egg(); if (e.state !== 'up') continue;
        if (prev && e.pickups === prev.pickups + 1 && !doubled) doubled = { before: prev.luck, after: e.luck, ratio: e.luck / prev.luck, baseBefore: prev.luckBase, baseAfter: e.luckBase };
        if (e.alt >= z + 0.5 && z < 5) { mids.push(+e.luckBase.toFixed(3)); if (Math.abs(parseFloat(e.luckText) - e.luck) > (e.luck >= 10 ? 0.51 : 0.011)) textOk = false; z++; } prev = e; }
      const rising = mids.length === 5 && mids.every((v, i) => i === 0 || v > mids[i - 1]);
      const dbl = doubled && Math.abs(doubled.ratio - 2) < 0.1;
      return { pass: rising && !!dbl && textOk, measured: { luckAtZoneMid: mids, need: 'strictly rising', pickupRatio: doubled && +doubled.ratio.toFixed(3), needRatio: '2.0 +- 0.1', panelTextMatches: textOk } };
    } finally { await P.close(); } },
  // 7
  async always_cracks(plant) {
    const P = await open(plant, '&save=late'); try {
      await P.tap('#auto'); const rows = []; let last = { cracks: 0, flashes: 0, shells: 0 }; let worst = 0, bad = null, throws = 0, t0 = 0;
      for (let f = 0; f < 60 * 60 * 12 && (rows.length < 30 || rows[29].enabledIn == null); f++) {
        await P.adv(F * 6); const e = await P.egg();
        if (e.cracks > last.cracks) { const landed = e.landedAt; // flash, decal, shell all painted at the landing
          rows.push({ crackVisible: e.crackVisible, flashes: e.flashes - last.flashes, shells: e.shells - last.shells, landedAt: landed, throwPeakAlt: e.plan && +e.plan.peakAlt.toFixed(2) }); last = { cracks: e.cracks, flashes: e.flashes, shells: e.shells }; }
        // the next TOSS is enabled within 6 s of the landing
        if (e.state === 'ground' && rows.length && rows[rows.length - 1].enabledIn == null) rows[rows.length - 1].enabledIn = +(e.tossEnabledAt - rows[rows.length - 1].landedAt).toFixed(2);
        if (e.state === 'down' && e.clock - (P.lastDown = P.lastDown ?? e.clock) > 40) { bad = 'a fall lasted over 40 s of game time'; break; } if (e.state !== 'down') P.lastDown = undefined;
        if (e.clock > 2200) { bad = 'only ' + rows.length + ' throws landed in 2200 s'; break; } }
      const ok = !bad && rows.length >= 30 && rows.every((r) => r.crackVisible && r.flashes === 1 && r.shells === 1 && r.enabledIn != null && r.enabledIn <= 6);
      return { pass: ok, measured: { landed: rows.length, need: 30, problem: bad, slowestToNextTossS: Math.max(0, ...rows.map((r) => r.enabledIn || 0)), allPainted: rows.every((r) => r.crackVisible && r.flashes === 1 && r.shells === 1), deepest: Math.max(0, ...rows.map((r) => r.throwPeakAlt || 0)) } };
    } finally { await P.close(); } },
  // 8
  async strength_matters(plant) {
    const P = await open(plant); try {
      const before = await P.throwAt('sweet'); await P.untilGround();
      // hold the painted TRAIN button with a real pointer until a level comes
      const b = await P.box('#train'); const lvl0 = (await P.egg()).level; await P.page.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await P.page.mouse.down();
      let sawFloater = false, e; for (let i = 0; i < 1200; i++) { await P.adv(F); e = await P.egg(); if (e.floaters > 0) sawFloater = true; if (e.level > lvl0) break; }
      const trainState = e.state; await P.page.mouse.up(); await P.adv(F * 2); e = await P.egg();
      if (e.state !== 'ground') await P.untilGround(); const after = await P.throwAt('sweet');
      return { pass: after.last.peak > before.last.peak * 1.5 && sawFloater && e.level > lvl0 && trainState === 'train', measured: { levelBefore: lvl0, levelAfter: e.level, strengthBefore: before.last.strength, strengthAfter: after.last.strength, peakBefore: before.last.peak, peakAfter: after.last.peak, xpFloatersPainted: sawFloater, heldState: trainState } };
    } finally { await P.close(); } },
  // 9
  async tone_match(plant) {
    const refFile = path.resolve(ROOT, '../research/TONE_REF.json');
    if (!fs.existsSync(refFile)) return { pass: false, measured: { problem: 'no reference yet: research/TONE_REF.json is missing' } };
    const REF = Object.fromEntries(JSON.parse(fs.readFileSync(refFile, 'utf8')).frames.map((f) => [f.name, f]));
    const P = await open(plant, '&save=late'); try {
      const frames = {}; const save = async (name) => { const f = `/tmp/ep-egg-scratch/tone_${plant || 'clean'}_${name}.png`; await P.adv(0, true); await P.page.screenshot({ path: f }); frames[name] = await tone(f); };
      // the yard with the meter and PERFECT! painted, as the original's frame has
      await P.adv(F * 20); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar'); await P.adv(F * 3); await save('yard');
      let z = 0; const names = ['rooftops', 'cloud', 'space', 'moon', 'fizz'];
      for (let i = 0; i < 1500 && z < 5; i++) { await P.adv(F); const e = await P.egg(); if (e.state === 'up' && e.alt >= z + 0.5) { await save(names[z]); z++; } }
      const rows = {}; let allOk = z === 5 && Object.keys(frames).length === 6;
      for (const [k, v] of Object.entries(frames)) { const r = REF[k]; const ds = pct(v.sat, r.sat_mean), dv = pct(v.val, r.val_mean); const ok = Math.abs(ds) <= 0.12 && Math.abs(dv) <= 0.10; rows[k] = { sat: v.sat, ref: r.sat_mean, dSat: +ds.toFixed(3), val: v.val, refVal: r.val_mean, dVal: +dv.toFixed(3), ok }; if (!ok) allOk = false; }
      return { pass: allOk, measured: { rule: 'sat +-12%, val +-10% (relative to the original frame)', frames: rows } };
    } finally { await P.close(); } },
};
CHECKS.hud_no_overlap = async function (plant) {
  // no HUD box over another HUD box, upright and turned, on the ground, at the meter with PERFECT! up, and in flight in every zone
  const SEL = ['#banner', '#luck', '#strength', '#bar', '#taplabel', '#train', '#toss', '#auto', '#dist', '#callout', '#lucky', '#rword', '#rodds', '#pname', '#cash', '#toast'];
  const read = (P) => P.page.evaluate((sels) => { const out = []; for (const s of sels) { const e = document.querySelector(s); if (!e) continue; let p = e, hid = false; while (p && p !== document.body) { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity < 0.05 || c.visibility === 'hidden') { hid = true; break; } p = p.parentElement; } if (hid) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; out.push({ s, x: r.left, y: r.top, w: r.width, h: r.height }); } return out; }, SEL);
  const clash = (b) => { const hits = []; for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const a = b[i], c = b[j]; if (a.x < c.x + c.w - 1 && c.x < a.x + a.w - 1 && a.y < c.y + c.h - 1 && c.y < a.y + a.h - 1) hits.push(a.s + ' x ' + c.s); } return hits; };
  const rows = []; let all = true, inView = true;
  const LUCKY_GOLD = findSeed(292.6, true, (r) => r.n >= 100 && r.gold);   // a hatch that shows LUCKY! and GOLD! at the late save's luck
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'turned']]) {
    const P = await open(plant, '&save=late&seed=' + LUCKY_GOLD); try {
      await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5);
      const check = async (label) => { const b = await read(P); const hits = clash(b); const off = b.filter((x) => x.x < -1 || x.y < -1 || x.x + x.w > w + 1 || x.y + x.h > h + 1).map((x) => x.s); rows.push({ view: name, at: label, boxes: b.length, clashes: hits, offscreen: off, ...(hits.length ? { where: b.filter((x) => hits.join(' ').includes(x.s)).map((x) => `${x.s}@${Math.round(x.x)},${Math.round(x.y)} ${Math.round(x.w)}x${Math.round(x.h)}`) } : {}) }); if (hits.length || off.length) all = false; };
      await check('ground');
      await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await check('meter'); await P.tap('#bar'); await P.adv(F * 3); await check('perfect');
      let z = 0; for (let i = 0; i < 1500 && z < 5; i++) { await P.adv(F); const e = await P.egg(); if (e.state === 'up' && e.alt >= z + 0.75) { await P.adv(F * 20); await check('zone' + z); z++; } }
      if (z < 5) inView = false;
      // the hatch screen and the pen HUD: the roll (rarity word, 1 in N, LUCKY!), the name with GOLD!, and the pen's cash back on the ground
      let hs = false; for (let i = 0; i < 2400 && !hs; i++) { await P.adv(F); hs = (await P.egg()).state === 'hatch'; }
      if (!hs) inView = false; else {
        await P.frames(240, (e) => e.hatch && e.hatch.luckyShown && e.hatch.k >= 11); await P.adv(F * 12); await check('hatch-roll+LUCKY');
        await P.frames(240, (e) => e.hatch && e.hatch.filled); await P.adv(F * 30); await check('hatch-name+GOLD');
        await P.frames(600, (e) => e.state === 'ground'); await P.adv(F * 20); await check('pen-cash'); }
    } finally { await P.close(); }
  }
  return { pass: all && inView, measured: { checkedStates: rows.length, rows: rows.filter((r) => r.clashes.length || r.offscreen.length).slice(0, 6), views: ['390x844', '844x390'], boxesSeen: Math.max(...rows.map((r) => r.boxes)) } };
};

// 10: every egg hatches a pet and the odds roll first (the player throws by real taps; the wall reads the painted "1 in N" every frame and the picture round the silhouette)
CHECKS.odds_roll = async function (plant) {
  const P = await open(plant, '&seed=5'); try {
    await P.throwAt('sweet'); const seen = []; let before = null, after = null, last = null, info = null, vCrack = null, vRoll = null, vReveal = null, vLate = null;
    for (let i = 0; i < 2400; i++) {
      await P.adv(F); const e = await P.egg();
      if (e.state === 'crack' && vCrack == null && e.clock - e.landedAt >= 0.45) { await P.adv(0, true); vCrack = await stripV(await P.page.screenshot({ type: 'png' })); }   // the same view, before the hatch
      if (e.state === 'hatch' && e.hatch && e.hatch.k === 6 && vRoll == null) { await P.adv(0, true); vRoll = await stripV(await P.page.screenshot({ type: 'png' })); }
      if (e.state === 'hatch' && e.hatch && e.hatch.filled && vReveal == null && e.clock - e.hatch.filledAt >= 0.4) { await P.adv(0, true); vReveal = await stripV(await P.page.screenshot({ type: 'png' })); }
      if (e.state === 'hatch' && e.hatchPhase === 'reveal' && e.hatch && e.hatch.filled && vLate == null && e.clock - e.hatch.filledAt >= 0.62) { await P.adv(0, true); vLate = await stripV(await P.page.screenshot({ type: 'png' })); }
      if (e.state !== 'hatch' || !e.hatch) { if (after) break; continue; }
      info = e.hatch; last = e; if (e.hatch.text && seen[seen.length - 1]?.t !== e.hatch.text) seen.push({ t: e.hatch.text, at: e.clock });
      if (e.hatch.landedAt != null && !e.hatch.filled && !before && e.hatch.text) { await P.adv(0, true); before = await patchMean(await P.page.screenshot({ type: 'png' }), e.silScreen); }
      if (e.hatch.filled && !after && e.clock - e.hatch.filledAt > 0.12) { await P.adv(0, true); after = await patchMean(await P.page.screenshot({ type: 'png' }), e.silScreen); }
      if (vLate != null) break;
    }
    const distinct = new Set(seen.map((x) => x.t)).size, spanS = seen.length > 1 ? seen[seen.length - 1].at - seen[0].at : 0;
    const exp = last && table(PETS, last.luck, last.plan.peakAlt >= 4, '').find((r) => r.id === info.id); const want = exp ? '1 in ' + exp.n.toLocaleString('en-US') : null, got = seen.length ? seen[seen.length - 1].t : null;
    const drop = (v) => (vCrack && v != null ? 1 - v / vCrack : null), dRoll = drop(vRoll), dReveal = drop(vReveal), dLate = drop(vLate);
    const dimOk = dRoll != null && dRoll >= 0.40 && dRoll <= 0.52 && dReveal != null && dReveal >= 0.52 && dReveal <= 0.65 && dLate != null && dLate >= 0.5;   // value down 40-50% at the roll, 52-65% at the reveal, still dim until the hop
    const dark = before && Math.max(...before) <= 20, filled = after && (after[0] + after[1] + after[2]) / 3 >= 45;
    return { pass: distinct >= 8 && spanS >= 1.5 && spanS <= 2.2 && got === want && !!dark && !!filled && dimOk, measured: { dimDropAtRoll: dRoll && +dRoll.toFixed(3), needRoll: '0.40-0.52', dimDropAtReveal: dReveal && +dReveal.toFixed(3), needReveal: '0.52-0.65', dimDropJustBeforeHop: dLate && +dLate.toFixed(3), valueBeforeHatch: vCrack && +vCrack.toFixed(3), distinctValuesSeen: distinct, need: '>=8', rollSpanS: +spanS.toFixed(2), needSpan: '1.5-2.2', lastShown: got, realOdds: want, pet: info && info.id, silhouetteBeforeFillRGB: before && before.map(Math.round), silhouetteAfterFillRGB: after && after.map(Math.round), values: seen.map((x) => x.t) } };
  } finally { await P.close(); } };
// 11: rare pets are rare, and luck helps (the PURE roll over 20,000 seeded eggs; this one is data and code, not the player: walk-exception below)
CHECKS.odds_true = async function (plant) {
  const N = 20000, rows = {}; let ok = true; const rarOf = (id) => PET[id].rarity;
  const rates = (luck, above) => { const rng = mulberry32(12345 + luck), c = {}, g = { gold: 0 }; for (let i = 0; i < N; i++) { const r = roll(PETS, rng, luck, above, plant); c[r.rarity] = (c[r.rarity] || 0) + 1; if (r.gold) g.gold++; } return { c, gold: g.gold }; };
  const rarProb = (luck, above) => { const p = {}; for (const r of table(PETS, luck, above, '')) p[r.rarity] = (p[r.rarity] || 0) + r.p; return p; };
  const within = (rate, p) => Math.abs(rate - p) <= Math.max(0.10 * p, 4 * Math.sqrt(p * (1 - p) / N));   // 10% of the table, or 4 standard errors where 10% is under the noise of 20,000 eggs
  const rareShare = {};
  for (const [luck, above] of [[1, true], [25, true]]) {
    const { c, gold } = rates(luck, above), P = rarProb(luck, above), row = {};
    for (const k of Object.keys(PETS.rarities)) { const rate = (c[k] || 0) / N, okk = within(rate, P[k] || 0); if (!okk) ok = false; row[k] = { rate: +rate.toFixed(4), table: +(P[k] || 0).toFixed(4), ok: okk }; }
    const gr = gold / N, gok = within(gr, PETS.gold.p); if (!gok) ok = false; row.gold = { rate: +gr.toFixed(4), table: PETS.gold.p, ok: gok };
    rareShare[luck] = ['rare', 'epic', 'legendary', 'mythic'].reduce((a, k) => a + (c[k] || 0), 0) / N; rows['luck' + luck] = row;
  }
  const ratio = rareShare[25] / Math.max(1e-9, rareShare[1]);
  return { pass: ok && ratio >= 5, measured: { eggs: N, perRarity: rows, rarePlusAtLuck1: +rareShare[1].toFixed(4), rarePlusAtLuck25: +rareShare[25].toFixed(4), ratio: +ratio.toFixed(2), need: 'ratio >= 5, each rate within 10% of the table (or 4 standard errors)' } };
};
// 12: the pet goes to the pen and earns (real taps; the wall reads the cash, the rate, the pen, the toast)
CHECKS.pen_earns = async function (plant) {
  const goldSeed = findSeed(1.348, false, (r) => r.gold), plainSeed = findSeed(1.348, false, (r) => !r.gold && r.id === 'dash');
  const one = async (seed) => { const P = await open(plant, '&seed=' + seed); try {
    await P.throwAt('sweet'); let e = null, fill = null; for (let i = 0; i < 3000; i++) { await P.adv(F); e = await P.egg(); if (e.hatch && e.hatch.filled && fill == null) fill = e.clock; if (e.penCount >= 1) break; }
    const inPenIn = fill != null && e.penCount >= 1 ? e.landedPenAt - fill : null, c0 = e.cash; await P.adv(2000); const e2 = await P.egg(); return { inPenIn, rate: e.rate, earn: e.lastPet && e.lastPet.earn, gold: e.lastPet && e.lastPet.gold, gain2s: e2.cash - c0, sign: e2.signText, cashText: e2.cashText };
  } finally { await P.close(); } };
  const g = await one(goldSeed), pl = await one(plainSeed);
  const earns = (r) => r.inPenIn != null && r.inPenIn <= 3 && r.earn > 0 && r.gain2s >= 0.9 * r.rate * 2 && r.gain2s > 0 && Math.abs(r.gain2s - r.rate * 2) <= 0.1 * r.rate * 2 + 0.01;
  const goldX2 = g.gold === true && Math.abs(g.rate - 2 * g.earn) < 1e-6 && pl.gold === false && Math.abs(pl.rate - pl.earn) < 1e-6;
  // a full pen: AUTO throws until 7 stand, then the eighth replaces the weakest and a toast says so
  const P = await open(plant, '&seed=3'); let full = null, namesBeforeOut = null, weakestOut = null;
  try {
    await P.tap('#auto'); let prev = null, toastSeen = null, weakestBefore = null, namesBefore = null;
    for (let f = 0; f < 60 * 60 * 9; f++) { await P.adv(F * 6); const e = await P.egg();
      if (e.penCount === 7 && !namesBefore) { namesBefore = e.penNames.map((n, i) => ({ n, gold: e.penGold[i], id: e.penIds[i], born: e.penBorn[i] })); const sc = (x) => PET[x.id].earn * (x.gold ? 2 : 1); weakestBefore = Math.min(...namesBefore.map(sc)); }
      if (namesBefore && e.toastShown && /replaced/.test(e.toastText) && !toastSeen) { toastSeen = e.toastText; await P.adv(F * 3); namesBeforeOut = namesBefore; weakestOut = weakestBefore; const ea = await P.egg(); full = { toast: toastSeen, countAfter: ea.penCount, after: ea.penNames, afterBorn: ea.penBorn, before: namesBefore.map((x) => x.n) }; break; }
      if (e.clock > 1500) break; prev = e; }
  } finally { await P.close(); }
  let removedIsWeakest = false; if (full && namesBeforeOut) { const gone = namesBeforeOut.filter((x) => !full.afterBorn.includes(x.born)); removedIsWeakest = gone.length === 1 && PET[gone[0].id].earn * (gone[0].gold ? 2 : 1) === weakestOut; full.replaced = gone.map((x) => x.n + (x.gold ? ' (gold)' : '')); full.weakestBefore = weakestOut; }
  const swapped = !!full && full.countAfter === 7 && /replaced/.test(full.toast) && removedIsWeakest;
  return { pass: earns(g) && earns(pl) && goldX2 && !!swapped, measured: { gold: g, plain: pl, goldEarnsX2: goldX2, needInPen: '<=3 s after the reveal, cash +rate x2 s', fullPen: full } };
};
// 13: played by taps on a phone: the whole journey in WebKit (toss, meter, climb, crack, hatch, pen, TRAIN, TOSS again), upright and turned
CHECKS.player_walk = async function (plant) {
  const jf = path.join(HERE, plant ? `journey_${plant}.tmp.json` : 'journey.json'); if (plant) { const j = JSON.parse(fs.readFileSync(path.join(HERE, 'journey.json'), 'utf8')); j.entry = 'index.html?plant=' + plant; fs.writeFileSync(jf, JSON.stringify(j)); }
  const out = await new Promise((res) => { let buf = ''; const ch = spawn('node', [path.resolve(ROOT, '../tools/player_walk.mjs'), jf, '--engine', 'webkit'], { cwd: path.resolve(ROOT, '..') }); ch.stdout.on('data', (d) => { buf += d; }); ch.stderr.on('data', (d) => { buf += d; }); ch.on('close', () => res(buf)); });
  if (plant) fs.unlinkSync(jf); const lines = out.trim().split('\n'); const verdict = lines.filter((l) => /^WALK (PASS|FAIL)/.test(l)).pop() || 'no verdict';
  fs.mkdirSync(path.join(ROOT, '../proof'), { recursive: true }); fs.writeFileSync(path.join(ROOT, '../proof', plant ? 'walk_planted.log' : 'walk_phase2.log'), out);
  return { pass: /^WALK PASS/.test(verdict), measured: { verdict, reachedHatchAndPen: /hatch/.test(out) && /pen/.test(out), tail: lines.slice(-4) } };
};
const PLANTS = { hud_no_overlap: 'hudclash', perfect_beats_bad: 'flatmeter', frame_perfect: 'noframe', zones_in_order: 'stuckzone', zones_differ: 'samesky', egg_centred: ['drift', 'thintrail'], luck_by_height: 'flatluck', always_cracks: 'stuck', strength_matters: 'nostrength', tone_match: 'grey', odds_roll: ['noroll', 'nodim'], odds_true: 'flatodds', pen_earns: 'noearn', player_walk: 'deadtoss' };

const out = []; let bad = 0; const line = (o) => { console.log(JSON.stringify(o)); out.push(o); };
for (const name of Object.keys(CHECKS)) {
  if (ONLY && ONLY !== name) continue;
  const runs = PROVE ? [...[].concat(PLANTS[name]), ''] : [ONEPLANT || ''];
  for (const plant of runs) {
    const t0 = Date.now(); let r; try { r = await CHECKS[name](plant); } catch (e) { r = { pass: false, measured: { error: String(e.message || e).slice(0, 200) } }; }
    line({ check: name, plant, pass: r.pass, measured: r.measured, ms: Date.now() - t0 });
    if (PROVE) { const want = plant ? false : true; if (r.pass !== want) { bad++; console.log(`  !! ${name}: ${plant ? 'PLANTED run read GREEN (the wall is toothless)' : 'CLEAN run read RED'}`); } else console.log(`  ok ${name}: ${plant ? 'planted ' + plant + ' RED' : 'clean GREEN'}`); }
    else if (!r.pass) bad++;
  }
}
await browser.close(); server.close();
console.log(PROVE ? (bad ? `PROVE FAIL: ${bad} run(s) not as required` : 'PROVE PASS: every check red under its plant and green clean') : (bad ? `WALLS RED: ${bad}` : 'WALLS GREEN'));
process.exit(bad ? 1 : 0);
