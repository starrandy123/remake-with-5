#!/usr/bin/env node
// Round 4A: writes src/game/weaponMoves.generated.json (the move tables of every fighter x weapon state, 11 engine rows each) from
//   (1) the fighters' own unarmed rows (fighters/<id>/fighter.json: damage, knockback, hit-stun, hit-pause: the numbers stay where they were), and
//   (2) the art's markers in src/game/packFrames.generated.json (frame counts, active windows, `hits`, per-frame sockets, travel, loops).
// Frame counts, active windows and hits come from the art; the hitboxes FOLLOW the striking socket per frame (the track is a list of offsets by art frame);
// body travel (dash 2.5 H, lunge 1.2 H, slide 2 H, rises, plunges, ...) is the ENGINE's and is written here as the row's `art.travel`.
// Geometry (one rule, also re-derived independently by wall CH2): a socket at cell px (x, y) of art frame a stands at
//   world offset x = (px - 96) * U,  y = -H/2 + (anchor_a - py) * U      (U = 88 / 80 units per art px; anchor_a = the frame's hip anchor on AIR rows, else its sole row)
// usage: node scripts/build_moves.mjs   (import_knockoff_art.mjs calls it last)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const PF = read("src/game/packFrames.generated.json");
const MARK = read("src/game/packArtMarkers.generated.json");
for (const [pk, d] of Object.entries(PF.packs)) for (const [k, sl] of Object.entries(d.slots)) if (MARK[pk]?.[k]) sl.art = MARK[pk][k];
const U = PF.H_engine_units / PF.pxPerH, BODY_H = 88, CELL = PF.cell;
const r1 = (v) => Math.round(v * 10) / 10;

/** The engine's 11 rows -> the art's slots (DESIGN section 13: back-air is the engine's "air light down" row, down-air the ground pound, up-air the recovery). */
export const ART_SLOT = {
  jab: "jab", "forward-tilt": "forward_tilt", "down-tilt": "down_tilt", "up-smash": "up_smash", "forward-smash": "forward_smash", "down-smash": "down_smash",
  "neutral-air": "neutral_air", "forward-air": "forward_air", "back-air": "down_air", "up-air": "up_special", "down-air": "down_special",
};
const AIR_ROWS = new Set(["neutral-air", "forward-air", "back-air", "up-air", "down-air"]);
/** Sim frames per art frame (60 Hz / 12 fps = 5 is the art's own clock; the game plays the clips faster, the mallet slower, Hob a little slower than Wren). */
export const SIM_PER_ART = { wren: { unarmed: 3.0, cleaver: 3.0, mallet: 3.6 }, hob: { unarmed: 3.4, cleaver: 3.4, mallet: 4.2 } };
/** Hit-circle radius (units) of the striking socket: a limb, a blade tip, a hammer head. */
const RADIUS = { unarmed: 24, cleaver: 28, mallet: 38 };
const WEAPON_PROFILE = {
  cleaver: { dmg: 1.3, base: 1.1, grow: 1.1, hs: 0, stun: 0 },
  mallet: { dmg: 1.9, base: 1.3, grow: 1.5, hs: 2, stun: 2 },
};
const LABEL = { cleaver: "Cleaver", mallet: "Mallet" };
const SIG_RADIUS_BONUS = 4;
/** Plunge speed (units per frame) of the ground pound, from the art's table y (H) over the loop's frames. */

const socketFor = (slotData, art, name, a) => {
  const arr = name === "handR" ? slotData.socketR : name === "tip" ? art.tip : art[name];
  return arr?.[a] ?? null;
};
const fixedPoint = (pt, anchor) => (pt ? [r1((pt[0] - CELL / 2) * U), r1(-BODY_H / 2 + (anchor - pt[1]) * U)] : null);

/** The art markers of a row, with the old (round 3) armed forward_smash given the same shape: its strike frame and 3 active frames, tip = hand socket x 1.9. */
const artOfSlot = (pack, slot) => {
  const sd = PF.packs[pack].slots[slot];
  if (sd.art) return sd.art;
  const a0 = sd.strike ?? 0, a1 = Math.min(sd.frames - 1, a0 + 2);
  const tip = sd.socketR.map((p) => (p ? [r1(CELL / 2 + (p[0] - CELL / 2) * 1.9), p[1]] : null));
  return { kind: "old", fps: 12, active: [a0, a1], hits: [a0], travel_H: { x: 0, y: 0 }, tip };
};

const buildRow = (fighter, weapon, rowName, base, simPerArt = SIM_PER_ART[fighter][weapon]) => {
  const pack = weapon === "unarmed" ? fighter : `${fighter}-${weapon}`;
  const slot = ART_SLOT[rowName];
  const sd = PF.packs[pack].slots[slot];
  const art = artOfSlot(pack, slot);
  const N = sd.frames, S = simPerArt;
  const starts = []; for (let a = 0; a <= N; a += 1) starts.push(Math.max(a === 0 ? 0 : starts[a - 1] + 1, Math.round(a * S)));
  const [a0, a1] = art.active;
  const startup = starts[a0], activeLen = starts[a1 + 1] - starts[a0];
  const total = starts[N];
  const hits = art.hits;
  const hitStart = hits.map((h, k) => (k === 0 ? startup : starts[h]));
  const hitEnd = hits.map((h, k) => (k + 1 < hits.length ? starts[hits[k + 1]] - 1 : startup + activeLen - 1));
  const anchorOf = (a) => (AIR_ROWS.has(rowName) && sd.anchor ? sd.anchor[a] : sd.bottoms[a]);
  // striker socket per active art frame
  const strikerOf = (a) => {
    if (art.kind === "light" && weapon === "unarmed") { let k = 0; for (let i = 0; i < hits.length; i += 1) if (a >= hits[i]) k = i; return art.strikers[String(hits[k])]; }
    if (art.kind === "sig" && weapon === "unarmed") return "ext";
    return "tip";
  };
  const track = new Array(N).fill(null), mid = new Array(N).fill(null), mirror = new Array(N).fill(null);
  for (let a = a0; a <= a1; a += 1) {
    const name = strikerOf(a);
    const sock = name === "handR" ? sd.socketR?.[a] : name === "tip" ? art.tip?.[a] : name === "ext" ? (art.socketStrike ?? art.ext)?.[a] : art[name]?.[a];
    const p = fixedPoint(sock, anchorOf(a));
    if (!p) throw new Error(`${pack}/${slot} frame ${a}: no ${name} socket`);
    track[a] = p;
    if (weapon !== "unarmed") { const hand = fixedPoint(sd.socketR?.[a], anchorOf(a)); mid[a] = hand ? [r1((hand[0] + p[0]) / 2), r1((hand[1] + p[1]) / 2)] : null; }
    if (art.both_sides) mirror[a] = [-p[0], p[1]];
  }
  const radius = RADIUS[weapon] + (art.kind === "sig" ? SIG_RADIUS_BONUS : 0);
  const reachOf = (t) => { let best = null; for (const p of t) if (p && (!best || Math.hypot(p[0], p[1]) > Math.hypot(best[0], best[1]))) best = p; return best; };
  const hitboxes = [{ offset: { x: reachOf(track)[0], y: reachOf(track)[1] }, radius, kind: "sweet", priority: 1, track }];
  if (weapon !== "unarmed" && mid.some(Boolean)) hitboxes.push({ offset: { x: reachOf(mid)[0], y: reachOf(mid)[1] }, radius: Math.round(radius * 0.85), kind: "normal", priority: 2, track: mid });
  if (art.both_sides) hitboxes.push({ offset: { x: reachOf(mirror)[0], y: reachOf(mirror)[1] }, radius, kind: "normal", priority: 2, track: mirror });
  // travel: the engine moves the body; a ground-pound's y is the plunge, a rise is the recovery
  const t = art.travel_H ?? { x: 0, y: 0 };
  const isPound = rowName === "down-air";
  const travel = (t.x || t.y) && !isPound ? { x: t.x * BODY_H, y: t.y * BODY_H, from: startup, to: startup + activeLen } : null;
  const n = hits.length;
  const row = JSON.parse(JSON.stringify(base));
  const prof = weapon === "unarmed" ? null : WEAPON_PROFILE[weapon];
  if (prof) {
    row.label = `${fighter === "wren" ? "Wren" : "Hob"} ${LABEL[weapon]} ${base.label.split(" ", 1).length ? base.label.split(" ").slice(1).join(" ") : base.label}`;
    row.damage = r1(base.damage * prof.dmg);
    row.baseKnockback = r1(base.baseKnockback * prof.base);
    row.knockbackGrowth = r1(base.knockbackGrowth * prof.grow);
    row.hitstop = base.hitstop + prof.hs;
    row.hitstun = base.hitstun + prof.stun;
  }
  // a string / flurry shares one damage number over its hits; its total grows with the hits that land
  row.damage = r1(row.damage * (1 + 0.15 * (n - 1)));
  row.startup = startup; row.active = activeLen;
  row.recovery = Math.max(6, total - startup - activeLen);
  row.hitboxes = hitboxes;
  row.radius = hitboxes[0].radius; row.offset = hitboxes[0].offset;
  delete row.movement; delete row.airMovement;
  if (n > 1) row.multiHit = n; else delete row.multiHit;
  row.art = {
    slot, kind: art.kind, name: art.name ?? null, frames: N, simPerArt: S, starts, active: [a0, a1],
    hits: hits.map((h, k) => ({ art: h, start: hitStart[k], end: hitEnd[k] })),
    ordered: !!art.string, alwaysLive: art.string ? 2 : 0,
    travel, bothSides: !!art.both_sides, anchored: AIR_ROWS.has(rowName) && !!sd.anchor,
    ...(isPound ? { pound: { loop: art.loop_range ?? [a0, a0 + 4], loopStartSim: starts[(art.loop_range ?? [a0])[0]], landStart: art.land_start ?? a1, landStartSim: starts[art.land_start ?? a1],
        plungeUnitsPerFrame: r1(Math.abs(t.y) * BODY_H / (((art.loop_range ?? [a0, a0 + 4])[1] - (art.loop_range ?? [a0, a0 + 4])[0] + 1) * S)) } } : {}),
    ...(rowName === "up-air" ? { recovery: true } : {}),
  };
  if (weapon === "unarmed") {
    // the unarmed table is an OVERLAY on the fighter's own rows (damage profile, knockback, hit-pause stay in fighter.json); only the art-driven fields are here
    const keep = ["startup", "active", "recovery", "damage", "hitboxes", "radius", "offset", "multiHit", "art"];
    const o = Object.fromEntries(keep.filter((k) => row[k] !== undefined).map((k) => [k, row[k]]));
    return { ...o, dropMovement: true };
  }
  row.dropMovement = true;
  return row;
};

const ROWS = Object.keys(ART_SLOT);
const out = {};
for (const fighter of ["wren", "hob"]) {
  const base = read(`fighters/${fighter}/fighter.json`).gameplay.attacks;
  out[fighter] = {};
  for (const weapon of ["unarmed", "cleaver", "mallet"]) {
    out[fighter][weapon] = {};
    for (const row of ROWS) {
      let row_ = buildRow(fighter, weapon, row, base[row]);
      // Wren is the agile one: where the art's markers would make her slower than Hob to the first active frame, her clip plays a little faster (never below 1.5 sim frames per art frame)
      if (fighter === "wren") {
        const hobStart = buildRow("hob", weapon, row, read("fighters/hob/fighter.json").gameplay.attacks[row]).startup;
        for (let S = SIM_PER_ART.wren[weapon]; row_.startup > hobStart && S > 1.5; S = Math.round((S - 0.1) * 10) / 10) row_ = buildRow(fighter, weapon, row, base[row], S);
      }
      out[fighter][weapon][row] = row_;
    }
  }
}
writeFileSync(join(root, "src/game/weaponMoves.generated.json"), `${JSON.stringify(out)}\n`);
console.log(`moves: ${ROWS.length} rows x 3 states x 2 fighters from the art's markers`);
