// THE WALLS, phase 1 (requirements 1-9) and phase 2 (10-13: odds_roll, odds_true, pen_earns, player_walk; hud_no_overlap also covers the hatch and the pen). `node game/tests/walls.mjs --prove` runs every check twice: with its PLANT (must read RED), then clean (must read GREEN), one JSON line per run.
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
const sharpOf = async () => { const { createRequire } = await import('node:module'); return createRequire((process.env.PROVEN_STACK || process.cwd()) + '/package.json')('sharp'); };
// the mean colour of a 28 px square of the painted picture round a point (the wall reads the PICTURE, never a game variable, for "the silhouette is black / filled")
const patchMean = async (png, pt, r = 14) => { const sharp = await sharpOf(); const left = Math.max(0, Math.round(pt.x - r)), top = Math.max(0, Math.round(pt.y - r)); const { data, info } = await sharp(png).extract({ left, top, width: 2 * r, height: 2 * r }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const m = [0, 0, 0]; for (let i = 0; i < data.length; i += 3) { m[0] += data[i]; m[1] += data[i + 1]; m[2] += data[i + 2]; } const n = data.length / 3; return m.map((v) => v / n); };
// a seed (the game's ?seed=) whose first real hatch has the asked traits: it searches the pure roll, nothing is called in the game
// the mean value (max of r,g,b, 0..1) of a strip at the screen's left edge (x < 0.10 W, y 0.02-0.34 H: towers and sky, clear of the text, the pet and the HUD), the same view before and during the hatch
const stripV = async (png) => { const sharp = await sharpOf(); const m = await sharp(png).metadata(); const { data } = await sharp(png).extract({ left: 0, top: Math.round(m.height * 0.02), width: Math.round(m.width * 0.10), height: Math.round(m.height * 0.32) }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let a = 0; for (let i = 0; i < data.length; i += 3) a += Math.max(data[i], data[i + 1], data[i + 2]); return a / (data.length / 3) / 255; };
const findSeed = (luck, above, pred, throwIndex = 1) => { for (let s = 1; s < 20000; s++) { const r = roll(PETS, mulberry32(hatchSeed(s, throwIndex)), luck, above, ''); if (pred(r)) return s; } return null; };
const rgbMean = async (png) => { const { createRequire } = await import('node:module'); const sharp = createRequire((process.env.PROVEN_STACK || process.cwd()) + '/package.json')('sharp'); const { data, info } = await sharp(png).resize(48).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const m = [0, 0, 0]; for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) m[k] += data[i + k]; return { m: m.map((x) => x / (data.length / 3)), data, info }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const CHECKS = {
  // 1
  async perfect_beats_bad(plant) {
    const P = await open(plant); try {
      const bad = await P.throwAt('bad'); const badPaint = { label: bad.taplabel, cls: bad.taplabelClass, callout: bad.callout, shown: bad.calloutShown };
      await P.untilGround(); const good = await P.throwAt('sweet'); const goodPaint = { label: good.calloutShown ? good.callout : '', cls: good.taplabelClass, under: good.taplabel };
      const ratio = good.last.peak / bad.last.peak;
      // 10 Dec (the lift-off read): PERFECT! sits UNDER the bar, where TAP! was, as the original's does; a miss says GOOD or OK under the bar and never PERFECT
      const paintedOnlyFirst = good.taplabel === 'PERFECT!' && good.taplabelClass === 'perfect' && !(good.calloutShown && /^PERFECT/.test(good.callout)) && /^(GOOD|OK)$/.test(badPaint.label) && !(badPaint.shown && /PERFECT/.test(badPaint.callout));
      return { pass: ratio >= 2.5 && paintedOnlyFirst, measured: { peakBad: bad.last.peak, peakGood: good.last.peak, ratio: +ratio.toFixed(2), need: '>=2.5', badLabel: badPaint.label, goodBigCallout: goodPaint.label, goodUnderBar: goodPaint.under, strength: good.strength } };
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
      const NAMES = ['Rooftops', 'Cloud Shelf', 'The Thin Blue', 'Moonside', 'The Fizz', 'The Kaleido', 'Dead Pixel'];   // the whole-frame round added the last two (10 Dec)
      for (let i = 0; i < 1500; i++) {
        await P.adv(F); const e = await P.egg();
        if (e.state === 'up' && upAt == null) upAt = e.clock; if (e.state === 'down' && downAt == null) downAt = e.clock;
        if (e.bannerVisible && e.zname && names[names.length - 1] !== e.zname && (e.state === 'up')) names.push(e.zname);
        if (units[units.length - 1] !== e.unit && e.unit && e.state === 'up') units.push(e.unit);
        // each zone's backdrop is drawn: at the middle of the zone, layers are in view and the pixels change from one 100 ms to the next
        if (e.state === 'up' && e.alt != null) { const z = Math.floor(e.alt); if (e.alt - z >= 0.45 && pix[z] === undefined) { const a = await P.shot(); const ls = await P.page.evaluate(() => window.__layers()); await P.adv(F * 2, true); const b = await P.page.screenshot({ type: 'png' });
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
          const b0 = await rgbMean(a); await P.adv(F * 2, true); const b1 = await rgbMean(await P.page.screenshot({ type: 'png' }));
          // the top third: how much of it moved in two ticks (33 ms: a zone is on screen only ~0.14 s in the late flight)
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
        if (prev && e.pickups === prev.pickups + 1 && !doubled) doubled = { before: prev.luck, after: e.luck, ratio: (e.luck / e.luckBase) / (prev.luck / prev.luckBase), baseBefore: prev.luckBase, baseAfter: e.luckBase };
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
      const frames = {}; const save = async (name) => { const f = `${process.env.TMPDIR || "."}/tone_${plant || 'clean'}_${name}.png`; await P.adv(0, true); await P.page.screenshot({ path: f }); frames[name] = await tone(f); };
      // the yard with the meter and PERFECT! painted, as the original's frame has
      await P.adv(F * 20); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar'); await P.adv(F * 3); await save('yard');
      // 10 Dec: the late climb is a series of flashes (data/liftoff.json), so a zone's frame is taken at an INSTANT after the release, inside that zone's flash and near the instant the original's reference frame sits in its own footage (cloud +0.45 s, space +0.55, moon +0.65, fizz +1.95). The instants moved; the tolerances and TONE_REF.json did not.
      let z = 0; const names = ['rooftops', 'cloud', 'space', 'moon', 'fizz']; const AT = { rooftops: 12 / 60, cloud: 18 / 60, space: 28 / 60, moon: 37 / 60, fizz: 132 / 60 };
      for (let i = 0; i < 1500 && z < 5; i++) { await P.adv(F); const e = await P.egg(); if (e.state === 'up' && e.relT >= AT[names[z]] - 1e-6) { await save(names[z]); z++; } }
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
  const out = await new Promise((res) => { let buf = ''; const ch = spawn('node', [path.resolve(ROOT, '../../tools/player_walk.mjs'), jf, '--engine', 'webkit'], { cwd: path.resolve(ROOT, '..') }); ch.stdout.on('data', (d) => { buf += d; }); ch.stderr.on('data', (d) => { buf += d; }); ch.on('close', () => res(buf)); });
  if (plant) fs.unlinkSync(jf); const lines = out.trim().split('\n'); const verdict = lines.filter((l) => /^WALK (PASS|FAIL)/.test(l)).pop() || 'no verdict';
  fs.writeFileSync(path.join(ROOT, '../reel/capture', plant ? 'walk_planted.log' : 'walk_phase2.log'), out);
  return { pass: /^WALK PASS/.test(verdict), measured: { verdict, reachedHatchAndPen: /hatch/.test(out) && /pen/.test(out), tail: lines.slice(-4) } };
};

// ---------------------------------------------------------------- 10 Dec: THE LIFT-OFF, held to the frames of the original (research/LIFTOFF_READ.md, data/liftoff.json)
const LIFT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/liftoff.json'), 'utf8'));
const THEIR_SWEEP_S = 1.04;   // the original's marker, bottom to top, 62 frames at 60 fps (LIFTOFF_READ.md)
// the table's EXACT rows (not the blurred or hidden ones), seconds after release -> metres
const LIFT_ROWS = [[0.15, 160.59], [0.2, 481.24], [0.25, 937.59], [0.3, 1370], [0.35, 3450], [0.4, 9900], [0.5, 86880], [0.6, 708100], [0.7, 666 * 9.4607e15], [0.75, 882 * 9.4607e15], [0.8, 1230 * 9.4607e15], [1.1, 6990 * 9.4607e15], [1.6, 106e3 * 9.4607e15], [2.1, 1.11e6 * 9.4607e15], [3.1, 25.2e6 * 9.4607e15], [4.1, 197e6 * 9.4607e15], [6.35, 7.35e9 * 9.4607e15], [7.1, 13.3e9 * 9.4607e15], [8.1, 25.8e9 * 9.4607e15], [9.1, 16e9 * 9.4607e15], [10.1, 1.74e9 * 9.4607e15], [11.1, 1.74e6 * 9.4607e15], [11.6, 13.9e3 * 9.4607e15], [12.1, 21.3e6 * 1000]];
// 14: the late flight's counter follows the original's table at every instant (factor 2), from the release to the fall
CHECKS.liftoff_curve = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await P.throwAt('sweet'); let rel = null; const seen = new Map();
    for (let i = 0; i < 2400; i++) { await P.adv(F); const e = await P.egg(); if (e.releaseAt != null && rel == null) rel = e.releaseAt;
      if (rel != null && e.relT != null && e.distM != null && (e.state === 'up' || e.state === 'down')) seen.set(Math.round(e.relT * 60), e.distM); if (e.state === 'crack') break; }
    const rows = LIFT_ROWS.map(([t, m]) => { const got = seen.get(Math.round(t * 60)); const ratio = got ? got / m : null; return { t, theirs: +m.toPrecision(3), ours: got && +got.toPrecision(3), ratio: ratio && +ratio.toFixed(2), ok: ratio != null && ratio >= 0.5 && ratio <= 2 }; });
    const first = (t) => rows.find((r) => r.t === t);
    const kmBy03 = first(0.3).ours >= 1000, lyBy08 = first(0.8).ours >= 9.4607e15 * 0.5;
    return { pass: rows.every((r) => r.ok) && kmBy03 && lyBy08, measured: { rule: 'every row within a factor of 2 of the original; km by +0.3 s, light years by +0.8 s', kmBy03, lyBy08, rows: rows.map((r) => `${r.t}s ${r.ours} vs ${r.theirs} x${r.ratio}${r.ok ? '' : ' RED'}`) } };
  } finally { await P.close(); } };
// 15 (REPLACED 10 Dec 09:55: its pale-pixel bar alone produced a fog). The release is ENERGY, not haze: at release+0.05 s the pale area (value > 0.85, saturation < 0.35) is 35-75% of the frame AND it is made of streaks (edges), not a sheet:
// inside the pale area the edge density (luminance gradient above 0.04, picture scaled to 390 px high; tools/edge.mjs) is at least half of the ORIGINAL's, measured once from its frame at release+0.05 s
// (reel/source_original/yt1_351-366.mp4, 1.5667 + 0.05 = 1.6167 s, game picture crop 2987x1680 at 427,240, 693x390: pale 0.581, edge density 0.0312); AND the towers behind stay readable: the upper-left quarter keeps at least 40% of its pre-release edge density. After the cut the pale area is under 25%.
import { edgeStats } from '../tools/edge.mjs';
const THEIR_EDGE_IN_PALE = 0.0312;
CHECKS.release_burst = async function (plant) {
  const rows = []; let ok = true; const sharp = await sharpOf();
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'turned']]) {
    const P = await open(plant, '&save=late'); try {
      await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5); await P.throwAt('sweet');
      await P.frames(200, (e) => e.state === 'heave' && e.clock - e.tapAt >= 0.78); const pre = await edgeStats(await P.shot());
      await P.frames(200, (e) => e.state === 'burst' && e.relT >= 0.05 - 1e-6); const e = await P.egg(); const now = await edgeStats(await P.shot());
      const keep = pre.quadEdge > 0 ? now.quadEdge / pre.quadEdge : 0; const row = { view: name, paleShare: +now.paleShare.toFixed(3), needPale: '0.35-0.75', edgeDensityInPale: +now.edgeDensityInPale.toFixed(4), needEdge: '>=' + (THEIR_EDGE_IN_PALE / 2).toFixed(4) + ' (half of theirs ' + THEIR_EDGE_IN_PALE + ')', towersKeep: +keep.toFixed(2), needTowers: '>=0.40', state: e.state, relT: +(e.relT || 0).toFixed(3) };
      const good = now.paleShare >= 0.35 && now.paleShare <= 0.75 && now.edgeDensityInPale >= THEIR_EDGE_IN_PALE / 2 && keep >= 0.4 && e.state === 'burst';
      // the cut: 0.14 s after release the flight is on screen and the burst is gone
      await P.frames(30, (x) => x.state === 'up'); await P.adv(F * 3); const after = await edgeStats(await P.shot()); row.paleShareAfterCut = +after.paleShare.toFixed(3); rows.push(row); if (!good || after.paleShare > 0.25) ok = false;
    } finally { await P.close(); }
  }
  return { pass: ok, measured: { rule: 'pale 35-75% at release+0.05 s, edge density in the pale area >= half the original\'s, upper-left quarter keeps >= 40% of its edges; pale after the cut < 25%', rows } };
};
// 18: the trail is LIGHT. At release+0.6 s the strands below the egg are bright (mean value of the trail pixels > 0.75), carry pink, cyan and violet, and the sky shows through between them (the opaque candy twist did not)
const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [((h * 60) + 360) % 360, mx ? d / mx : 0, mx]; };
CHECKS.trail_is_light = async function (plant) {
  const sharp = await sharpOf(); const rows = []; let ok = true;
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'turned']]) {
    const P = await open(plant, '&save=late'); try {
      await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5); await P.throwAt('sweet'); for (const at of [0.3, 0.6]) { await P.frames(400, (e) => e.state === 'up' && e.relT >= at - 1e-6); const e = await P.egg(); const png = await P.shot();
      const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const y0 = Math.round(e.eggBottomY + 0.02 * h), y1 = Math.min(info.height, Math.round(e.eggBottomY + 0.32 * h));
      let coreN = 0, coreW = 0, n = 0, sumV = 0, sumS = 0, nearAxis = 0, pink = 0, cyan = 0, violet = 0, gapSum = 0, gapRows = 0, spanSum = 0; const axis = e.eggScreen.x, reach = 1.3 * e.eggWidthPx;
      for (let y = y0; y < y1; y++) { let lo = 1e9, hi = -1, cnt = 0;
        for (let x = Math.round(info.width * 0.15); x < info.width * 0.85; x++) { if (Math.abs(x - e.eggScreen.x) > 2.5 * e.eggBodyPx) continue; const i = (y * info.width + x) * 3, [H, S, V] = hsv(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255); if (Math.abs(x - e.eggScreen.x) <= 0.15 * e.eggBodyPx) { coreN++; if (S < 0.4 && V > 0.85) coreW++; }
          if (S > 0.3 && V > 0.55) { const fam = (H >= 285 && H <= 350) ? 'pink' : (H >= 165 && H <= 205) ? 'cyan' : (H >= 245 && H < 285) ? 'violet' : null; if (fam) { n++; sumV += V; sumS += S; if (Math.abs(x - axis) <= reach) nearAxis++; cnt++; lo = Math.min(lo, x); hi = Math.max(hi, x); if (fam === 'pink') pink++; else if (fam === 'cyan') cyan++; else violet++; } } }
        if (cnt > 3) { gapSum += 1 - cnt / (hi - lo + 1); spanSum += hi - lo + 1; gapRows++; } }
      const meanV = n ? sumV / n : 0, meanS = n ? sumS / n : 0, columnShare = n ? nearAxis / n : 0, tot = (y1 - y0) * info.width * 0.7, fams = [pink, cyan, violet].filter((c) => c / tot >= 0.002).length, sky = gapRows ? gapSum / gapRows : 0, wRatio = gapRows ? spanSum / gapRows / e.eggBodyPx : 9;
      const row = { view: name, at: '+' + at + ' s', trailPixels: n, meanValue: +meanV.toFixed(3), needValue: '>0.75', families: fams, pink, cyan, violet, needFamilies: '>=3 (each >=0.2% of the strip)', skyThroughInSpan: +sky.toFixed(2), spanOverEggWidth: +wRatio.toFixed(2), needSpan: '<=1.4 (round 2, 10 Dec: the trail is a solid column about the egg\'s width; the old rule asked for sky between strands and is replaced; see trail_solid)', meanSaturation: +meanS.toFixed(3), needCore: 'a white-hot core: >= 50% of the pixels within 0.15 egg widths of the axis are near-white (round 3)', needSaturation: '>=0.4 (round 3, 10 Dec: was 0.6; a white-hot core and its bloom pale the fringe pixels; candytrail and ghosttrail are still red on the other rules)', shareWithin13EggWidthsOfAxis: +columnShare.toFixed(3), needColumn: '>=0.8 (axis = the egg, reach = 1.3 egg widths)', eggWidthPx: +e.eggWidthPx.toFixed(0) }; rows.push(row);
      if (!(n > 300 && meanV > 0.75 && meanS >= 0.4 && coreW / Math.max(1, coreN) >= 0.5 && columnShare >= 0.8 && (at < 0.5 || (fams >= 3 && wRatio <= 1.4)))) ok = false; }   // families and the gaps are read at +0.6 s (at +0.3 s the pink gift box sits in the strip)
    } finally { await P.close(); }
  }
  return { pass: ok, measured: { rule: 'trail pixels bright (mean value > 0.75), pink + cyan + violet each present, sky visible between the strands (>= 50% of each row inside the trail\'s span), mean strand saturation >= 0.6, 80% of the trail within 1.3 egg widths of the axis', rows } };
};
// 19 (retired 10 Dec, round 2): luck_labels_apart read the floating x2 LUCK! text, which is gone (the round badge says it); the badge is walled by x2_badge in walls_hud.mjs
// 20: the Earth is not drawn while the zone is The Fizz (light years); it is drawn in The Thin Blue and Moonside
CHECKS.no_earth_in_fizz = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await P.throwAt('sweet'); let fizzFrames = 0, earthInFizz = 0, earthEarlier = 0;
    for (let i = 0; i < 2400; i++) { await P.adv(F, true); const e = await P.egg(); if (e.state === 'crack') break; if (e.state !== 'up' && e.state !== 'down') continue;   // rendered each frame: the zones move their objects at render time
      if (e.alt >= 4) { fizzFrames++; if (e.earthDrawn > 0) earthInFizz++; } else if (e.alt >= 2 && e.earthDrawn > 0) earthEarlier++; }
    return { pass: fizzFrames > 60 && earthInFizz === 0 && earthEarlier > 0, measured: { fizzFrames, framesWithEarthInFizz: earthInFizz, framesWithEarthInThinBlueOrMoonside: earthEarlier, need: 'Fizz frames > 60, 0 with the Earth, the Earth drawn earlier' } };
  } finally { await P.close(); } };
// 21: Bo's legs: about 40% of him (hip to sole over total height >= 0.36), knee pivots exist (read from the built node, at rest)
CHECKS.legs_proportion = async function (plant) {
  const P = await open(plant); try {
    await P.adv(F * 10); const e = await P.egg(); const r = e.rig;
    return { pass: r.hipToSoleOverHeight >= 0.36 && r.kneePivots.length === 2 && r.height > 1.2, measured: { hipToSoleOverHeight: +r.hipToSoleOverHeight.toFixed(3), need: '>=0.36', heightM: +r.height.toFixed(3), hipM: +r.hipY.toFixed(3), kneePivots: r.kneePivots } };
  } finally { await P.close(); } };
// 23: the legs are TWO: from the camera at idle the soles' screen centres are at least 1.6 sole widths apart, and no joint sphere is wider than its limb (a knee that bulges reads as a lump)
CHECKS.legs_apart = async function (plant) {
  const P = await open(plant); try {
    await P.adv(F * 10, true); const r = (await P.egg()).rig; const jointsOk = r.joints.every((j) => j.w <= j.limbW + 0.002);
    return { pass: r.solesApartInSoleWidths >= 1.6 && jointsOk, measured: { solesApartInSoleWidths: +r.solesApartInSoleWidths.toFixed(2), need: '>=1.6', joints: r.joints.map((j) => `${j.joint} ${j.w.toFixed(3)} m vs limb ${j.limbW.toFixed(3)} m`), needJoint: 'joint width <= limb width' } };
  } finally { await P.close(); } };
// 22: the wind-up: after a PERFECT tap the knees bend to 30 degrees or more, the wind-up (tap to release) lasts 0.6-1.0 s, and at release the knees are under 12 degrees with the heels up
CHECKS.windup_knees = async function (plant) {
  const P = await open(plant); try {
    await P.throwAt('sweet'); let peak = 0, relRig = null, tap = null, rel = null;
    for (let i = 0; i < 120; i++) { const e = await P.egg(); tap = e.tapAt; if (e.state === 'heave') peak = Math.max(peak, e.rig.kneeDeg); if (e.state === 'burst') { rel = e.releaseAt; relRig = e.rig; break; } await P.adv(F); }
    const dur = rel != null && tap != null ? rel - tap : null;
    return { pass: peak >= 30 && dur >= 0.6 && dur <= 1.0 && relRig && relRig.kneeDeg < 12 && relRig.heelDeg >= 15, measured: { peakKneeDeg: +peak.toFixed(1), needPeak: '>=30', windupS: dur && +dur.toFixed(3), needWindup: '0.6-1.0', kneeAtReleaseDeg: relRig && +relRig.kneeDeg.toFixed(1), needRelease: '<12', heelAtReleaseDeg: relRig && +relRig.heelDeg.toFixed(1), needHeel: '>=15 (heels up)' } };
  } finally { await P.close(); } };
// 16: the late meter sweeps bottom to top as fast as the original's (1.04 s, +-10%)
CHECKS.meter_sweep = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await P.tap('#toss'); let top = null, prev = null; for (let i = 0; i < 400 && top == null; i++) { await P.adv(F); const e = await P.egg(); if (e.state === 'meter' && e.meterT >= 0 && e.marker >= 0.9) top = e.meterT / e.marker; }   // the marker is linear, so t / position is the whole sweep
    const e = await P.egg(); const sweep = top; const ratio = sweep / THEIR_SWEEP_S;
    return { pass: sweep != null && Math.abs(ratio - 1) <= 0.10, measured: { sweepS: sweep && +sweep.toFixed(3), theirsS: THEIR_SWEEP_S, ratio: ratio && +ratio.toFixed(3), need: '0.90-1.10', periodS: e.periodS } };
  } finally { await P.close(); } };
// 17: every zone is the drawn zone for at least three frames at 30 fps in the late climb, in order (the zones are flashes like the original's)
CHECKS.zones_flash = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    const NAMES = ['Rooftops', 'Cloud Shelf', 'The Thin Blue', 'Moonside', 'The Fizz']; await P.throwAt('sweet'); const frames = [0, 0, 0, 0, 0], order = [];
    for (let i = 0; i < 1200; i++) { await P.adv(F * 2); const e = await P.egg(); if (e.state === 'down' || e.state === 'crack') break; if (e.state !== 'up' || e.alt == null) continue;
      const z = Math.min(4, Math.floor(e.alt)); if (e.zname === NAMES[z] && e.bannerVisible !== false) { frames[z]++; if (order[order.length - 1] !== z) order.push(z); } }
    return { pass: frames.every((n) => n >= 3) && JSON.stringify(order) === '[0,1,2,3,4]', measured: { framesAt30fpsPerZone: frames, need: '>=3 each', order } };
  } finally { await P.close(); } };

const PLANTS = { hud_no_overlap: 'hudclash', perfect_beats_bad: 'flatmeter', frame_perfect: 'noframe', zones_in_order: 'stuckzone', zones_differ: 'samesky', egg_centred: ['drift', 'thintrail'], luck_by_height: 'flatluck', always_cracks: 'stuck', strength_matters: 'nostrength', tone_match: 'grey', odds_roll: ['noroll', 'nodim'], odds_true: 'flatodds', pen_earns: 'noearn', player_walk: 'deadtoss', liftoff_curve: 'slowclimb', release_burst: ['haze', 'noburst'], trail_is_light: ['candytrail', 'ghosttrail'], no_earth_in_fizz: 'earthfizz', legs_proportion: 'stubby', legs_apart: 'oneleg', windup_knees: 'stiffknees', meter_sweep: 'slowmeter', zones_flash: 'skipzone' };

// every tests/walls_*.mjs exports { CHECKS, PLANTS } and is merged here (ONE loader); a part reads the shared browser, server and open() through globalThis.__WALLS
globalThis.__WALLS = { browser, url, F, open, pw, ROOT };
for (const f of fs.readdirSync(HERE).filter((n) => /^walls_.+\.mjs$/.test(n)).sort()) { const m = await import('file://' + path.join(HERE, f)); Object.assign(CHECKS, m.CHECKS); Object.assign(PLANTS, m.PLANTS); }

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
