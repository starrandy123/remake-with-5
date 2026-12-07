#!/usr/bin/env node
// Round 4B: writes the signature timelines, their effects, the new event rows, the smoke trail's tiers, the KO burst and the swoosh styles into src/game/vfx.json.
// vfx.json stays the ONE source the game reads (this script only writes it, idempotently); the table below is the readable form of DESIGN sections 12 and 13.
// usage: node scripts/build_vfx_r4.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(root, "src/game/vfx.json");
const d = JSON.parse(readFileSync(FILE, "utf8"));
d._doc = "Knockoff Isle VFX as DATA (DESIGN sections 3, 12, 13). Sizes are in H (88 units) unless said; times in SIM FRAMES (60 per second); colours are palette names or #hex. 'victim' resolves to that fighter's main colour; 'damage' to the damage-ramp colour. Round 4B wrote the signatures, the smoke trail, the crescent swoosh and the KO burst through scripts/build_vfx_r4.mjs; vfx.ts does not change per move.";

// ---- the four fixes ----------------------------------------------------------------------------------------------------------------------------
delete d.effects.launch_trail; delete d.effects.launch_trail_red;
d.trails = { minSpeedHPerFrame: 0.3, lifeFrames: 18, widthH: 0.35, alpha: 0.9,
  tiers: [{ minPercent: 0, color: "CREAM", edge: "NAVY" }, { minPercent: 50, color: "SUN", edge: "RUST" }, { minPercent: 100, color: "RUST", edge: "INK" }, { minPercent: 150, color: "PLUM", edge: "INK" }, { minPercent: 250, color: "NAVY", edge: "INK" }] };
d.swoosh = { fadeFrames: 6, fadeInFrames: 4, tipExtension: 2.1, width: 0.28,
  weapons: { cleaver: { color: "CREAM", edge: "INK" }, mallet: { color: "RUST", edge: "INK" } },
  unarmed: { color: "CREAM", edge: "INK", widthH: 0.12, fadeFrames: 4, tipExtension: 1.0 } };
// shake only on GROUNDBREAKER and SUNBURST
d.effects.spark_heavy.parts = d.effects.spark_heavy.parts.filter((p) => p.shape !== "shake");
// the KO burst: at the blast line the fighter crossed (clamped inside the picture), the fighter's colour, a ring + rays into the stage, ~30 f, a 2 f flash
d.effects.ko_burst = { parts: [
  { shape: "flash", life: 2, color: "WHITE", size: [1.5, 1.5], alpha: [1, 1], screenEdge: true },
  { shape: "ring", life: 30, color: "victim", edge: "INK", size: [0.3, 3.4], width: 9, alpha: [1, 0], atBody: true, screenEdge: true },
  { shape: "ring", life: 22, delay: 2, color: "WHITE", size: [0.2, 2.2], width: 4, alpha: [1, 0], atBody: true, screenEdge: true },
  { shape: "rays", life: 30, count: 11, color: "victim", edge: "INK", length: [1.2, 5.5], from: 0.5, width: 8, spreadDeg: 130, alpha: [1, 0], screenEdge: true },
  { shape: "rays", life: 24, count: 7, color: "WHITE", length: [1.0, 4.2], from: 0.6, width: 3, spreadDeg: 100, alpha: [1, 0], screenEdge: true }] };
d.screen = { impactFrame: { dim: 0.3, frames: 2, minPercent: 150 } };
d.effects.impact_frame = { parts: [{ shape: "dim", life: 2, dim: 0.3 }] };

// ---- effect library ----------------------------------------------------------------------------------------------------------------------------
const E = d.effects;
E.glint_sun = { parts: [
  { shape: "star", life: 8, points: 4, inner: 0.18, color: "SUN", edge: "INK", size: [0.12, 0.55], alpha: [1, 0] },
  { shape: "streaks", life: 8, count: 4, color: "CREAM", edge: "INK", length: [0.35, 0.5], from: 0.5, width: 3, spreadDeg: 150, inward: true, alpha: [1, 0] }] };
E.gale_wind = { parts: [{ shape: "speedlines", life: 10, count: 4, color: "CREAM", edge: "SUN", length: [0.7, 1.5], width: 3, ahead: true, follow: true, dx: 0.5 }] };
E.gale_scarf = { parts: [{ shape: "speedlines", life: 10, count: 3, color: "SUN", edge: "INK", length: [0.5, 1.1], width: 4, follow: true, dy: 0.25 }] };
E.gale_hit = { parts: [
  { shape: "cross", life: 8, color: "CREAM", edge: "INK", size: [0.35, 0.95], width: 3, alpha: [1, 0.2] },
  { shape: "streaks", life: 8, count: 8, color: "SUN", edge: "INK", length: [0.3, 0.8], from: 0.2, width: 3, spreadDeg: 170 }] };
E.sunburst_impact = { parts: [
  { shape: "ring", life: 12, color: "SUN", edge: "INK", size: [0.1, 2.5], width: 7, alpha: [1, 0], atBody: true },
  { shape: "ring", life: 10, delay: 2, color: "CREAM", size: [0.1, 1.7], width: 3, alpha: [0.9, 0], atBody: true },
  { shape: "puff", life: 16, count: 8, color: "CREAM", edge: "INK", size: [0.1, 0.26], alpha: [0.8, 0], speed: [0.012, 0.03], spreadDeg: 180, flatSpread: true, rise: 0.004 },
  { shape: "chunk", life: 22, count: 4, color: "RUST", edge: "INK", size: [0.07, 0.14], speed: [0.03, 0.07], gravity: 0.004, alpha: [1, 0.2], width: 2 },
  { shape: "shake", life: 10, px: 4 }] };
E.rust_embers = { parts: [{ shape: "puff", life: 20, count: 6, color: "SUN", edge: "RUST", size: [0.07, 0.02], alpha: [1, 0], speed: [0.004, 0.012], rise: 0.01, jitter: 0.3 }] };
E.rust_hit = { parts: [
  { shape: "star", life: 9, points: 8, inner: 0.4, color: "INK", edge: "RUST", size: [0.4, 1.15], alpha: [1, 0.2], width: 4 },
  { shape: "streaks", life: 8, count: 7, color: "RUST", edge: "INK", length: [0.4, 0.9], from: 0.25, width: 4, spreadDeg: 170 }] };
E.gb_impact = { parts: [
  { shape: "decal", life: 60, color: "RUST", size: [2.6, 2.6], width: 5, hold: 0.55, alpha: [1, 1] },
  { shape: "shock", life: 16, color: "CREAM", edge: "INK", length: [0.3, 3.0], size: [0, 1.2], height: 0.22, width: 3, alpha: [1, 0] },
  { shape: "chunk", life: 30, count: 6, color: "RUST", edge: "INK", size: [0.1, 0.2], speed: [0.04, 0.09], gravity: 0.004, alpha: [1, 0.2], width: 2 },
  { shape: "puff", life: 18, count: 8, color: "CREAM", size: [0.12, 0.3], alpha: [0.8, 0], speed: [0.012, 0.03], spreadDeg: 180, flatSpread: true, rise: 0.004 },
  { shape: "flash", life: 3, color: "WHITE", size: [0.7, 1.5], alpha: [1, 0] },
  { shape: "shake", life: 10, px: 6 }] };
E.shock_rust = { parts: [
  { shape: "shock", life: 14, color: "RUST", edge: "INK", length: [0.3, 2.6], size: [0, 1.1], height: 0.2, width: 3, alpha: [1, 0] },
  { shape: "puff", life: 14, count: 6, color: "CREAM", size: [0.1, 0.24], alpha: [0.8, 0], speed: [0.012, 0.03], spreadDeg: 180, flatSpread: true, rise: 0.003 },
  { shape: "chunk", life: 20, count: 4, color: "RUST", edge: "INK", size: [0.07, 0.13], speed: [0.03, 0.06], gravity: 0.004, alpha: [1, 0.2], width: 2 }] };
E.stomp_shock = { parts: [
  { shape: "shock", life: 18, color: "CREAM", edge: "INK", length: [0.4, 4.4], size: [0, 1.5], height: 0.3, width: 4, alpha: [1, 0] },
  { shape: "ring", life: 16, color: "SUN", edge: "INK", size: [0.2, 2.8], width: 6, alpha: [1, 0], flat: 0.25 },
  { shape: "puff", life: 20, count: 10, color: "CREAM", edge: "INK", size: [0.12, 0.32], alpha: [0.8, 0], speed: [0.012, 0.035], spreadDeg: 180, flatSpread: true, rise: 0.004 },
  { shape: "chunk", life: 24, count: 5, color: "RUST", edge: "INK", size: [0.08, 0.16], speed: [0.03, 0.07], gravity: 0.004, alpha: [1, 0.2], width: 2 }] };
E.tumble_slam = { parts: [
  { shape: "shock", life: 12, color: "RUST", edge: "INK", length: [0.3, 1.8], size: [0, 0.9], height: 0.17, width: 3, alpha: [1, 0] },
  { shape: "puff", life: 14, count: 6, color: "CREAM", size: [0.1, 0.24], alpha: [0.8, 0], speed: [0.012, 0.03], spreadDeg: 180, flatSpread: true, rise: 0.003 }] };
E.whirl_ring = { parts: [{ shape: "ring", life: 12, color: "CREAM", edge: "INK", size: [0.2, 1.6], width: 4, alpha: [1, 0], flat: 0.28 }] };
E.updraft_lines = { parts: [{ shape: "speedlines", life: 10, count: 4, color: "CREAM", edge: "SUN", length: [0.6, 1.2], width: 3, vertical: true, follow: true }] };
E.sky_streaks = { parts: [{ shape: "speedlines", life: 12, count: 5, color: "RUST", edge: "INK", length: [0.8, 1.6], width: 4, vertical: true, follow: true }] };
E.punch_wave = { parts: [
  { shape: "ring", life: 9, color: "CREAM", edge: "INK", size: [0.1, 1.1], width: 5, alpha: [1, 0], atBody: true },
  { shape: "speedlines", life: 9, count: 4, color: "CREAM", edge: "INK", length: [0.5, 1.0], width: 3, follow: true }] };
E.charge_lines = { parts: [{ shape: "speedlines", life: 12, count: 6, color: "CREAM", edge: "INK", length: [0.7, 1.5], width: 3, follow: true }] };
E.charge_dust = { parts: [{ shape: "puff", life: 16, count: 5, color: "CREAM", edge: "INK", size: [0.12, 0.3], alpha: [0.85, 0], speed: [0.008, 0.024], spreadDeg: 180, flatSpread: true, rise: 0.004 }] };
E.cream_slash = { parts: [
  { shape: "cross", life: 8, color: "CREAM", edge: "INK", size: [0.3, 0.8], width: 3, alpha: [1, 0.2] }] };
E.sun_pop = { parts: [
  { shape: "star", life: 8, points: 6, inner: 0.45, color: "SUN", edge: "INK", size: [0.3, 0.9], alpha: [1, 0.2], width: 3 },
  { shape: "ring", life: 9, color: "CREAM", size: [0.1, 0.9], width: 3, alpha: [1, 0], atBody: true }] };
E.rise_lines = { parts: [{ shape: "speedlines", life: 10, count: 4, color: "CREAM", edge: "INK", length: [0.6, 1.3], width: 3, vertical: true, follow: true }] };
E.pound_lines = { parts: [{ shape: "speedlines", life: 8, count: 4, color: "CREAM", edge: "INK", length: [0.7, 1.4], width: 3, vertical: true, follow: true }] };
E.pound_dust = { parts: [
  { shape: "ring", life: 16, color: "CREAM", edge: "INK", size: [0.2, 1.7], width: 5, alpha: [1, 0], flat: 0.25 },
  { shape: "puff", life: 16, count: 6, color: "CREAM", size: [0.1, 0.26], alpha: [0.8, 0], speed: [0.01, 0.028], spreadDeg: 180, flatSpread: true, rise: 0.004 }] };
E.pound_shock = { parts: [{ shape: "shock", life: 12, color: "RUST", edge: "INK", length: [0.3, 1.9], size: [0, 0.9], height: 0.17, width: 3, alpha: [1, 0] }] };
E.chase_ring = { parts: [{ shape: "ring", life: 9, color: "CREAM", edge: "INK", size: [0.25, 0.95], width: 4, alpha: [1, 0], flat: 0.5 }] };
E.granted_ring = { parts: [
  { shape: "ring", life: 10, color: "SUN", edge: "INK", size: [0.1, 0.6], width: 4, alpha: [1, 0], flat: 0.3 },
  { shape: "star", life: 8, points: 4, inner: 0.2, color: "SUN", edge: "INK", size: [0.1, 0.4], alpha: [1, 0] }] };
E.dash_jump_dust = { parts: [
  { shape: "puff", life: 12, count: 5, color: "CREAM", edge: "INK", size: [0.1, 0.24], alpha: [0.8, 0], speed: [0.01, 0.026], spreadDeg: 180, flatSpread: true, rise: 0.003 },
  { shape: "speedlines", life: 8, count: 3, color: "CREAM", edge: "INK", length: [0.5, 0.9], width: 3 }] };
E.recovery_launch = { parts: [
  { shape: "ring", life: 12, color: "CREAM", edge: "INK", size: [0.15, 1.0], width: 4, alpha: [1, 0], flat: 0.3 },
  { shape: "speedlines", life: 10, count: 4, color: "CREAM", edge: "INK", length: [0.5, 1.1], width: 3, vertical: true, follow: true }] };
E.recovery_puff = { parts: [{ shape: "puff", life: 12, count: 3, color: "CREAM", size: [0.08, 0.18], alpha: [0.7, 0], speed: [0.006, 0.014], rise: 0.003 }] };

// ---- the signatures: pack:slot -> {name, swoosh style, hit effect}, and the timeline rows that spawn their effects ------------------------------
const GLINT = { on: "start", effect: "glint_sun", at: "tip" };
const row = (on, effect, at, extra = {}) => ({ on, effect, at, ...extra });
const SIG = {
  "wren-cleaver:up_smash": ["UPDRAFT", { widthH: 0.3, fade: 8, edge: "SUN" }, "cream_slash", [GLINT, row("startup", "updraft_lines", "feet", { offset: -2, every: 2, until: 8 })]],
  "wren-cleaver:forward_smash": ["GALE CUT", { widthH: 0.33, fade: 8, edge: "SUN" }, "gale_hit", [GLINT, row("startup", "gale_wind", "front", { offset: -1 }), row("startup", "gale_scarf", "body", { offset: -1, every: 2, until: 7 })]],
  "wren-cleaver:down_smash": ["WHIRL", { widthH: 0.36, fade: 10, edge: "SUN" }, "cream_slash", [GLINT, row("startup", "whirl_ring", "feet")]],
  "hob-cleaver:up_smash": ["OVERHEAD CHOP", { widthH: 0.33, fade: 9, color: "RUST", edge: "INK", inner: "CREAM" }, "rust_hit", [GLINT, row("startup", "rust_embers", "tip")]],
  "hob-cleaver:forward_smash": ["RUST CLEAVE", { widthH: 0.36, fade: 9, color: "RUST", edge: "INK", inner: "CREAM" }, "rust_hit", [GLINT, row("startup", "rust_embers", "tip", { every: 2, until: 6 })]],
  "hob-cleaver:down_smash": ["RIFT", { widthH: 0.3, fade: 9, color: "RUST", edge: "INK", inner: "CREAM" }, "rust_hit", [GLINT, row("startup", "shock_rust", "ground-tip")]],
  "wren-mallet:up_smash": ["PINWHEEL", { widthH: 0.3, fade: 10, edge: "SUN" }, "sun_pop", [GLINT]],
  "wren-mallet:forward_smash": ["SUNBURST", { widthH: 0.3, fade: 9, edge: "SUN" }, "sun_pop", [GLINT, row("startup", "sunburst_impact", "ground-tip")]],
  "wren-mallet:down_smash": ["TUMBLE SMASH", { widthH: 0.3, fade: 10, edge: "SUN" }, "sun_pop", [GLINT, row("end", "tumble_slam", "ground-tip")]],
  "hob-mallet:up_smash": ["SKYBREAKER", { widthH: 0.39, fade: 10, inner: "CREAM" }, "rust_hit", [GLINT, row("startup", "sky_streaks", "feet", { offset: -1 })]],
  "hob-mallet:forward_smash": ["GROUNDBREAKER", { widthH: 0.39, fade: 10, inner: "CREAM" }, "rust_hit", [GLINT, row("startup", "gb_impact", "ground-tip")]],
  "hob-mallet:down_smash": ["QUAKE SPIN", { widthH: 0.36, fade: 10, inner: "CREAM" }, "rust_hit", [GLINT, row("startup", "shock_rust", "feet")]],
  "wren:up_smash": ["BACKFLIP KICK", { widthH: 0.3, fade: 7, fan: [-12, -24] }, "cream_slash", [GLINT]],
  "wren:forward_smash": ["SPINNING HOOK KICK", { widthH: 0.3, fade: 7, fan: [-12, -24] }, "cream_slash", [GLINT]],
  "wren:down_smash": ["BREAKDANCE SPIN", { widthH: 0.28, fade: 8, fan: [14, 28] }, "cream_slash", [GLINT, row("startup", "whirl_ring", "feet")]],
  "hob:up_smash": ["RISING UPPERCUT", { widthH: 0.34, fade: 7 }, "sun_pop", [GLINT, row("startup", "punch_wave", "tip")]],
  "hob:forward_smash": ["SHOULDER CHARGE", { widthH: 0.34, fade: 8 }, "sun_pop", [GLINT, row("startup", "charge_lines", "body", { offset: -4, every: 3, until: 9 }), row("startup", "charge_dust", "feet", { offset: -4, every: 3, until: 9 })]],
  "hob:down_smash": ["STOMP", { widthH: 0.3, fade: 7 }, "sun_pop", [GLINT, row("startup", "stomp_shock", "feet")]],
};
// the recovery and the ground pound of every pack
for (const pack of ["wren", "wren-cleaver", "wren-mallet", "hob", "hob-cleaver", "hob-mallet"]) {
  const mallet = pack.endsWith("mallet"), cleaver = pack.endsWith("cleaver");
  SIG[`${pack}:up_special`] = ["RECOVERY", { widthH: cleaver ? 0.34 : mallet ? 0.36 : 0.26, fade: 8, ...(cleaver ? { edge: "SUN" } : {}) }, null, [row("start", "rise_lines", "body", { offset: 3, every: 3, until: 30 })]];
  SIG[`${pack}:down_special`] = ["GROUND POUND", { widthH: cleaver ? 0.3 : mallet ? 0.34 : 0.22, fade: 8 }, null, [row("start", "pound_lines", "body", { offset: 2, every: 3, until: 40 })]];
}
d.signatures = {}; d.timelines = {};
for (const [key, [name, swoosh, hit, rows]] of Object.entries(SIG)) {
  d.signatures[key] = { name, swoosh, ...(hit ? { hit } : { impact: false }) };
  d.timelines[key] = rows;
}

// ---- event rows ---------------------------------------------------------------------------------------------------------------------------------
const keep = d.events.filter((r) => !["pound-land", "chase-dodge", "air-jump-granted", "dash-jump", "recovery"].includes(r.type));
d.events = [...keep,
  { type: "pound-land", effect: "pound_dust", at: "feet" },
  { type: "pound-land", when: { weapon: ["mallet"] }, effect: "pound_shock", at: "feet" },
  { type: "chase-dodge", effect: "chase_ring", at: "feet" },
  { type: "air-jump-granted", effect: "granted_ring", at: "feet" },
  { type: "dash-jump", effect: "dash_jump_dust", at: "feet" },
  { type: "recovery", when: { spent: false }, effect: "recovery_launch", at: "feet" },
  { type: "recovery", when: { spent: true }, effect: "recovery_puff", at: "feet" }];
writeFileSync(FILE, `${JSON.stringify(d, null, 1)}\n`);
console.log(`vfx.json: ${Object.keys(d.effects).length} effects, ${Object.keys(d.timelines).length} timelines, ${d.events.length} event rows`);
