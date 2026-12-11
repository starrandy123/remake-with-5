// THE VARIATION WALL (10 Dec, his word on the hatch: "The variation needs to be there too"). Merged into tests/walls.mjs by its one loader.
//   roll_variation  during the hatch roll the silhouette is a DIFFERENT pet at each rolled value (theirs cycles a beast, a chicken, a cat...): the pet shown (window.__egg.hatch.petShown) takes >= 4 distinct pets over the roll,
//                   never the same twice in a row, the last is the rolled pet; and the PICTURE agrees: the black mask at each value differs from the one before it (IoU < 0.97) and the box stays framed (foot within 0.09 of the first)   plant: samesil
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { load } from '../tools/world_measure.mjs';
const W_ = () => globalThis.__WALLS; const open = (...a) => W_().open(...a); const F = 1000 / 60;
const mask = async (png) => { const im = await load(png, 'none', 240), m = new Uint8Array(im.w * im.h); let top = 1, bot = 0, n = 0; for (let y = 0; y < im.h; y++) for (let x = Math.round(im.w * 0.2); x < Math.round(im.w * 0.8); x++) { const i = (y * im.w + x) * 3; if (im.data[i] + im.data[i + 1] + im.data[i + 2] < 14) { m[y * im.w + x] = 1; n++; top = Math.min(top, y / im.h); bot = Math.max(bot, y / im.h); } } return { m, n, bot }; };
const iou = (a, b) => { let i = 0, u = 0; for (let k = 0; k < a.m.length; k++) { const p = a.m[k], q = b.m[k]; if (p && q) i++; if (p || q) u++; } return u ? i / u : 1; };
const CHECKS = {};
CHECKS.roll_variation = async function (plant) {
  const P = await open(plant, '&save=late&seed=11'); try {
    await P.page.setViewportSize({ width: 1920, height: 1080 }); await P.adv(F * 5); await P.throwAt('sweet'); if (!(await P.frames(3000, (e) => e.state === 'crack'))) throw new Error('never landed');
    const seen = [], masks = []; let lastK = -1, final = null, res = null;
    for (let i = 0; i < 2400; i++) { await P.adv(F); const e = await P.egg(); const h = e.hatch; if (!h) { if (seen.length) break; continue; } res = h.id;
      if (h.k !== lastK && h.k >= 0 && h.petShown) { lastK = h.k; const e2 = await P.egg(); seen.push(e2.hatch.petShown); masks.push(await mask(await P.shot())); if (h.k === 11 || h.k >= 11) { final = e2.hatch.petShown; break; } } }
    const distinct = new Set(seen).size, consec = seen.filter((p, i) => i > 0 && p === seen[i - 1]).length, mdiff = masks.filter((m, i) => i > 0 && iou(m, masks[i - 1]) >= 0.97).length;
    const feet = masks.map((m) => m.bot), footOk = feet.every((f) => Math.abs(f - feet[0]) <= 0.09), allSeen = masks.every((m) => m.n > 200);
    return { pass: seen.length >= 10 && distinct >= 4 && consec === 0 && mdiff === 0 && final === res && footOk && allSeen, measured: { rule: 'over the roll the silhouette shows >= 4 distinct pets, none twice in a row, each mask differs from the one before (IoU < 0.97), the last is the rolled pet, the foot stays within 0.09', values: seen.length, distinct, shown: seen, sameInARow: consec, masksTooAlike: mdiff, last: final, rolled: res, footOk, allBlack: allSeen } };
  } finally { await P.close(); } };
const PLANTS = { roll_variation: 'samesil' };
export { CHECKS, PLANTS };
