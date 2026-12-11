// THE HUD WALLS (14:07 THE WHOLE FRAME): merged into tests/walls.mjs by its one loader (`node game/tests/walls.mjs --prove` runs every check planted, then clean).
//   hud_boxes        each HUD element's box in our turned 1920x1080 frame, at the same moment after release, is within 25% of theirs (research/FRAME_ELEMENTS_hud.json)   plant: tinyhud
//   controls_work    by REAL TAPS: the booster counts down and the next throw is x100 luck; TRIPLE TOSS gives three hatches; CANCEL returns to the ground with nothing spent; DETAILS opens and closes   plants: deadbooster, deadtriple, deadcancel
//   best_line        with ?best=<m> the red line and the best tile show, and the counter turns red-orange near it (white far from it)                                                              plants: nobest, earlyred
//   zone_title_punch on entering a zone the title is >= 35% of the frame wide and settles under 20% inside 1 s                                                                                         plant: flattitle
//   hud_clear        no HUD box over another (the whole-frame set, upright and turned, ground / meter / flight)                                                                                       plant: hudpile
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const W_ = () => globalThis.__WALLS; const open = (...a) => W_().open(...a); const F = 1000 / 60;
const THEIRS = JSON.parse(fs.readFileSync(path.join(HERE, '../../research/FRAME_ELEMENTS_hud.json'), 'utf8'));
const turn = async (P, w = 1920, h = 1080) => { await P.page.setViewportSize({ width: w, height: h }); await P.adv(F * 5); };
// the painted box of an element (or of its text only), as fractions of the viewport; null when it is not on the screen
const boxOf = (P, sel, text) => P.page.evaluate(([s, tx]) => { const els = [...document.querySelectorAll(s)]; const W = innerWidth, H = innerHeight;
  for (const e of els) { let p = e, hid = false; while (p && p !== document.body) { const c = getComputedStyle(p); if (c.display === 'none' || +c.opacity < 0.05 || c.visibility === 'hidden') { hid = true; break; } p = p.parentElement; } if (hid) continue;
    let r; if (tx) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); } else r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    return { x: r.left / W, y: r.top / H, w: r.width / W, h: r.height / H }; } return null; }, [sel, !!text]);
const judge = (th, ours, check) => { const bad = []; const [tx, ty, tw, tH] = th; const tolX = Math.max(0.25 * tw, 0.02), tolY = Math.max(0.25 * tH, 0.02);
  for (const c of check) { if (c === 'w' && Math.abs(ours.w / tw - 1) > 0.25) bad.push(`w ${ours.w.toFixed(3)} vs ${tw}`); if (c === 'h' && Math.abs(ours.h / tH - 1) > 0.25) bad.push(`h ${ours.h.toFixed(3)} vs ${tH}`);
    if (c === 'x' && Math.abs(ours.x + ours.w / 2 - (tx + tw / 2)) > tolX) bad.push(`cx ${(ours.x + ours.w / 2).toFixed(3)} vs ${(tx + tw / 2).toFixed(3)}`); if (c === 'y' && Math.abs(ours.y + ours.h / 2 - (ty + tH / 2)) > tolY) bad.push(`cy ${(ours.y + ours.h / 2).toFixed(3)} vs ${(ty + tH / 2).toFixed(3)}`); }
  return bad; };

const CHECKS = {};
CHECKS.hud_boxes = async function (plant) {
  const P = await open(plant, '&save=late&best=3000'); try {
    await turn(P); const els = THEIRS.elements, rows = []; let ok = true;
    const read = async (moment) => { for (const [name, d] of Object.entries(els)) { if (d.moment !== moment || name === 'pickup_badge' || name === 'best_line') continue; const o = await boxOf(P, d.ours, d.text);
      if (!o) { rows.push({ name, moment, missing: true }); ok = false; continue; } const bad = judge(d.box, o, d.check); rows.push({ name, moment, ours: [o.x, o.y, o.w, o.h].map((v) => +v.toFixed(3)), theirs: d.box, bad }); if (bad.length) ok = false; } };
    await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await read('meter');
    await P.tap('#bar'); let e = await P.egg(), pick = null, line = null;
    const upTo = async (t, each) => { for (let i = 0; i < 2400; i++) { e = await P.egg(); if (e.relT != null && e.relT >= t) return; await P.adv(F, true); if (each) await each(); } };
    await upTo(0, null);
    await upTo(0.33, null);
    await P.adv(0, true); await read('climb');
    const lb = await boxOf(P, '#bestline'), dl = await boxOf(P, '#distline'); line = lb && dl ? { x0: lb.x, x1: lb.x + lb.w, off: lb.y - dl.y } : null;
    await upTo(5.0); await P.adv(0, true); { const b = await boxOf(P, '.pb'); pick = b; }
    await upTo(8.43); await P.adv(0, true); await read('peak');
    if (!pick) { rows.push({ name: 'pickup_badge', missing: true }); ok = false; } else { const d = els.pickup_badge, bad = judge(d.box, pick, d.check); const cx = pick.x + pick.w / 2; if (cx < d.xrange[0] || cx > d.xrange[1]) bad.push(`cx ${cx.toFixed(3)} outside ${d.xrange}`); rows.push({ name: 'pickup_badge', ours: [pick.x, pick.y, pick.w, pick.h].map((v) => +v.toFixed(3)), theirs: d.box, bad }); if (bad.length) ok = false; }
    const bl = THEIRS.elements.best_line; const lineOk = line && line.x0 <= 0.12 && line.x1 >= 0.9 && line.off <= -0.09 && line.off >= -0.17; rows.push({ name: 'best_line', ours: line, need: 'x0 <= 0.12, x1 >= 0.9, 0.09..0.17 of the height above the counter line (theirs 0.132)' }); if (!lineOk) ok = false;
    return { pass: ok && rows.length >= 14, measured: { rule: 'every element within 25% of theirs at the same moment after release (FRAME_ELEMENTS_hud.json)', elements: rows.length, off: rows.filter((r) => r.missing || (r.bad && r.bad.length) || r.name === 'best_line' && !lineOk).map((r) => r.name + (r.missing ? ' MISSING' : ' ' + JSON.stringify(r.bad || r.ours))), rows } };
  } finally { await P.close(); } };

CHECKS.controls_work = async function (plant) {
  const P = await open(plant); try {
    const log = {}; let ok = true; const need = (k, cond, got) => { log[k] = { ok: !!cond, got }; if (!cond) ok = false; };
    let e = await P.egg(); const h0 = e.hud; need('start', h0.stock === 3 && !h0.armed && !h0.triple, { stock: h0.stock });
    // BOOSTER: a real tap on the card, the count goes down once, the next throw is x100
    await P.tap('#bcard'); e = await P.egg(); need('booster_count_down', e.hud.stock === 2 && e.hud.armed, { stock: e.hud.stock, armed: e.hud.armed });
    await P.tap('#bcard'); e = await P.egg(); need('booster_taps_do_not_double_spend', e.hud.stock === 2, { stock: e.hud.stock });
    const hatches0 = e.hud.hatches; await P.throwAt('sweet'); e = await P.egg(); await P.frames(600, (x) => x.state === 'up'); e = await P.egg();
    need('booster_throw_x100', e.state === 'up' && e.luckMult / Math.pow(2, e.pickups) === 100, { luckMult: e.luckMult, luck: e.luck, base: e.luckBase });
    need('booster_luck_shown', /\(100x\)/.test(await P.page.evaluate(() => { const l = document.getElementById('l100'); return getComputedStyle(l).display === 'none' ? '' : l.textContent; })), {});
    await P.untilGround(4000); e = await P.egg(); need('one_hatch_when_triple_off', e.hud.hatches - hatches0 === 1, { hatches: e.hud.hatches - hatches0 }); need('booster_spent_after_the_throw', !e.hud.armed && !e.hud.boosted && e.hud.stock === 2, { stock: e.hud.stock });
    // TRIPLE TOSS: a real tap on the toggle, the landing rolls three hatches
    await P.tap('#triple'); await P.adv(F * 2); e = await P.egg(); need('triple_toggles', e.hud.triple === true && (await P.page.evaluate(() => document.getElementById('triple').getAttribute('aria-pressed'))) === 'true', { triple: e.hud.triple });
    const h1 = e.hud.hatches; await P.throwAt('sweet'); const ground = await P.untilGround(6000); e = await P.egg(); need('triple_gives_three_hatches', ground && e.hud.hatches - h1 === 3, { hatches: e.hud.hatches - h1 });
    await P.tap('#triple'); e = await P.egg(); need('triple_toggles_back', e.hud.triple === false, {});
    // CANCEL: the meter stops, back on the ground, nothing spent
    e = await P.egg(); const t0 = e.throws, s0 = e.hud.stock, hc = e.hud.hatches; await P.tap('#toss'); e = await P.egg(); need('cancel_needs_a_meter', e.state === 'meter', { state: e.state });
    await P.frames(30, null); await P.tap('#cancel'); e = await P.egg(); need('cancel_returns_to_ground', e.state === 'ground' && e.throws === t0 && e.hud.stock === s0 && e.hud.hatches === hc, { state: e.state, throws: e.throws - t0, stock: e.hud.stock });
    await P.frames(40, null); e = await P.egg(); need('cancel_stays_on_ground', e.state === 'ground', { state: e.state });
    // DETAILS: opens, and closes (the close button, and a tap on the dimmed screen)
    const isOpen = () => P.page.evaluate(() => { const d = document.getElementById('details'); const r = d.getBoundingClientRect(); return getComputedStyle(d).display !== 'none' && r.width > 10; });
    await P.tap('#bdetails'); const o1 = await isOpen(); e = await P.egg(); await P.tap('#dclose'); const c1 = !(await isOpen());
    await P.tap('#tdetails'); const o2 = await isOpen(); await P.page.touchscreen.tap(8, 8); const c2 = !(await isOpen());
    need('details_open_close', o1 && c1 && o2 && c2, { boosterOpened: o1, closeButton: c1, barOpened: o2, tapOutside: c2 });
    return { pass: ok, measured: { rule: 'each control works by a real tap', checks: log } };
  } finally { await P.close(); } };

CHECKS.best_line = async function (plant) {
  const P = await open(plant, '&save=late&best=5000'); try {
    await turn(P); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar');
    let far = null, near = null, tile = null, line = null, e;
    for (let i = 0; i < 400; i++) { await P.adv(F, true); e = await P.egg(); if (e.state !== 'up' && e.state !== 'down') continue; if (e.relT > 2.2) break;
      const L = Math.log10(Math.max(1, e.distM)), ratio = L / Math.log10(5000);
      const info = await P.page.evaluate(() => { const c = getComputedStyle(document.getElementById('dist')).color.match(/\d+/g).map(Number); const t = document.getElementById('besttile').getBoundingClientRect(), l = document.getElementById('bestline').getBoundingClientRect(); return { c, tileW: getComputedStyle(document.getElementById('besttile')).display === 'none' ? 0 : t.width, lineW: getComputedStyle(document.getElementById('bestwrap')).display === 'none' ? 0 : l.width, txt: document.getElementById('bestv').textContent }; });
      if (ratio <= 0.7 && !far) far = { distM: e.distM, color: info.c }; if (ratio >= 0.98 && !near) near = { distM: e.distM, color: info.c }; if (info.tileW > 100 && !tile) tile = info.txt; if (info.lineW > 800 && !line) line = info.lineW; }
    const farOk = far && far.color[1] >= 235 && far.color[2] >= 235, nearOk = near && near.color[0] >= 235 && near.color[1] <= 150 && near.color[2] <= 100;
    // round 5: a LATE throw against a best of 2.03e23 m: the counter is white at +2 s (it is nowhere near the best: theirs stays white until it is within a factor of about 3), and red-orange once it is within that factor of the best (log10 of the best minus 0.48)
    const Q2 = await open(plant, '&save=late&best=2.03e23'); let early = null, close = null; try {
      await turn(Q2); await Q2.tap('#toss'); await Q2.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await Q2.tap('#bar'); const Lb2 = Math.log10(2.03e23);
      for (let i = 0; i < 3000; i++) { await Q2.adv(F, true); const x = await Q2.egg(); if (x.state !== 'up' && x.state !== 'down') continue; const Lx = Math.log10(Math.max(1, x.distM));
        const c = () => Q2.page.evaluate(() => getComputedStyle(document.getElementById('dist')).color.match(/\d+/g).map(Number));
        if (!early && x.state === 'up' && x.relT >= 2.0) early = { relT: +x.relT.toFixed(2), log10M: +Lx.toFixed(1), color: await c() }; if (!close && Lx >= Lb2 - 0.3) { close = { log10M: +Lx.toFixed(2), bestLog10M: +Lb2.toFixed(2), color: await c() }; break; } }
    } finally { await Q2.close(); }
    const earlyOk = early && early.color[1] >= 235 && early.color[2] >= 235, closeOk = close && close.color[0] >= 235 && close.color[1] <= 150 && close.color[2] <= 100;
    return { pass: !!(tile && line && farOk && nearOk && earlyOk && closeOk), measured: { rule: 'with ?best=5000 the best tile and the red line show; the counter is white far from it and red-orange near it; in a late throw against a best of 2.03e23 it is still WHITE at +2 s and red-orange within a factor of 3 of the best', tile, lineWidthPx: line, far, near, farOk, nearOk, early, earlyOk, close, closeOk } };
  } finally { await P.close(); } };

CHECKS.zone_title_punch = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar');
    const width = () => P.page.evaluate(() => document.getElementById('zname').getBoundingClientRect().width / innerWidth);
    const entries = []; let cur = null, e;
    for (let i = 0; i < 2400; i++) { await P.adv(F, true); e = await P.egg(); if (e.state === 'crack' || e.state === 'ground') break; if (e.state !== 'up' && e.state !== 'down') continue;
      if (e.bannerZone >= 0 && (!cur || cur.zone !== e.bannerZone || cur.t !== e.bannerT)) { cur = { zone: e.bannerZone, t: e.bannerT, name: e.zname, atEntry: null, atSettled: null, dwell: 0 }; entries.push(cur); }
      if (cur) { const age = e.clock - cur.t; cur.dwell = age; if (cur.atEntry == null && age >= 0.2) cur.atEntry = +(await width()).toFixed(3); if (cur.atSettled == null && age >= 1.0) cur.atSettled = +(await width()).toFixed(3); } }
    const big = entries.filter((z) => z.atEntry != null), settled = entries.filter((z) => z.atSettled != null);
    const ok = entries.length >= 5 && big.every((z) => z.atEntry >= 0.35) && settled.length >= 1 && settled.every((z) => z.atSettled < 0.20);
    return { pass: ok, measured: { rule: 'the title text is >= 35% of the frame wide 0.2 s after a zone entry and < 20% 1 s after it', entries: entries.map((z) => ({ name: z.name, entry: z.atEntry, settled: z.atSettled, dwellS: +z.dwell.toFixed(2) })) } };
  } finally { await P.close(); } };

CHECKS.hud_clear = async function (plant) {
  const SEL = ['#boost', '#luck', '#strength', '#cash', '#trow', '#cancel', '#bar', '#taplabel', '#zrow', '#pills', '#dist', '#bestnum', '#besttile', '#toss', '#auto', '#train', '.pb'];
  const rows = []; let ok = true;
  for (const [w, h, name] of [[390, 844, 'upright'], [1920, 1080, 'turned']]) {
    const P = await open(plant, '&save=late&best=3000'); try {
      await turn(P, w, h);
      const read = async (label, settle) => { const bs = []; for (const s of SEL) { const b = await boxOf(P, s, s === '#dist' || s === '#bestnum' || s === '#zrow' ? true : false); if (b) bs.push({ s, ...b }); }
        const hits = []; for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) { const a = bs[i], c = bs[j]; if (a.x < c.x + c.w - 0.004 && c.x < a.x + a.w - 0.004 && a.y < c.y + c.h - 0.004 && c.y < a.y + a.h - 0.004) hits.push(a.s + ' x ' + c.s); }
        const off = bs.filter((b) => b.x < -0.003 || b.y < -0.003 || b.x + b.w > 1.003 || b.y + b.h > 1.003).map((b) => b.s); rows.push({ view: name, at: label, boxes: bs.length, clashes: hits, offscreen: off }); if (hits.length || off.length) ok = false; };
      await read('ground'); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await read('meter');
      await P.tap('#bar'); const e1 = await P.frames(1500, (x) => x.relT != null && x.relT >= 6.5 && x.state !== 'ground'); await P.adv(0, true); await read('flight 6.5 s');
    } finally { await P.close(); }
  }
  return { pass: ok, measured: { rule: 'no two top-level HUD boxes intersect, none is off the screen (ground, meter, settled flight; upright and turned)', rows } };
};
CHECKS.x2_badge = async function (plant) {
  const P = await open(plant, '&save=late'); try {
    await turn(P); await P.tap('#toss'); await P.frames(400, (x) => x.meterT >= 0 && x.marker >= 0.93); await P.tap('#bar');
    const seen = []; let floatingText = 0, e;
    for (let i = 0; i < 2400; i++) { await P.adv(F, true); e = await P.egg(); if (e.state === 'crack' || e.state === 'ground') break; if (e.state !== 'up' && e.state !== 'down') continue;
      floatingText += e.luckLabels.length; if (e.pickups >= 1 && e.relT >= 2 && i % 20 === 0) { const b = await boxOf(P, '.pb'); seen.push({ t: +e.relT.toFixed(1), box: b && [b.x, b.y, b.w, b.h].map((v) => +v.toFixed(3)) }); } }
    const all = seen.length >= 6 && seen.every((s) => s.box && s.box[0] + s.box[2] / 2 < 0.4 && s.box[0] > 0);
    return { pass: all && floatingText === 0, measured: { rule: 'once an x2 is collected the round badge stands left of centre in every sampled frame to the landing; no floating x2 text', samples: seen.length, floatingTextFrames: floatingText, seen: seen.slice(0, 6) } };
  } finally { await P.close(); } };
const PLANTS = { hud_boxes: 'tinyhud', controls_work: ['deadbooster', 'deadtriple', 'deadcancel'], best_line: ['nobest', 'earlyred'], zone_title_punch: 'flattitle', hud_clear: 'hudpile', x2_badge: 'nobadge' };
export { CHECKS, PLANTS };
