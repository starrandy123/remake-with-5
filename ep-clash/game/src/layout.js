// A harbour layout: the pure half (no three.js, no DOM, no clock, no Math.random), so Node walls and the browser run the same code.
// A layout is {v:1, buildings:[{id,type,x,z,rot}]}: base.json's schema with only the positions. The palisade comes from base.json untouched.
// The sim stays the one source of rules: a layout is applied by building a base object the sim is handed, never by changing the sim.
// Pathing check: the SAME EasyStar build the sim uses (vendor/easystarjs, sync mode) over the SAME grid the sim builds (water and buildings
// blocked, palisade a costly tile) with the sim's own pathing rules from RULES; the Hearth's tiles are opened as the goal the way the sim's
// makePath does it. The sim does not export its instance, so this file builds the identical one; wall S-L2 plants the check away.
import EasyStar from '../../vendor/easystarjs/easystar.mjs';
import { RULES } from '../../sim/rules.js';

const T_FREE = 0, T_BLOCK = 1, T_WALL = 2, T_TARGET = 3;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export const layoutOf = (base) => ({ v: 1, buildings: base.buildings.map((b) => ({ id: b.id, type: b.model, x: b.x, z: b.z, rot: 0 })) });

function fnv(s) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0; h2 = Math.imul(h2 + c + 0x9e3779b9, 0x85ebca6b) >>> 0; h2 ^= h2 >>> 13; }
  return h1.toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}
const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
export const hashLayout = (L) => fnv('L1;' + [...L.buildings].sort(byId).map((b) => `${b.id}|${b.type}|${b.x}|${b.z}|${b.rot}`).join(';'));
export const hashBase = (B) => fnv('B1;' + [...B.buildings].sort(byId).map((b) => `${b.id}|${b.model}|${b.x}|${b.z}|${b.w}|${b.h}|${b.rot}`).join(';') + '#' + B.walls.map((w) => `${w.id}|${w.x}|${w.z}|${w.len}|${w.dir}`).join(';'));

// base object for the sim: base.json's walls and terrain, the layout's building positions. Throws on a layout that is not this village's.
export function applyLayout(base, layout) {
  if (!layout || layout.v !== 1 || !Array.isArray(layout.buildings)) throw new Error('layout: not a v1 layout');
  const pos = new Map(layout.buildings.map((b) => [b.id, b]));
  const buildings = base.buildings.map((b) => {
    const p = pos.get(b.id); if (!p) return { ...b };
    if (p.type !== b.model) throw new Error(`layout: ${b.id} is a ${b.model}, not a ${p.type}`);
    if (!Number.isInteger(p.x) || !Number.isInteger(p.z)) throw new Error(`layout: ${b.id} has no whole-tile position`);
    return { ...b, x: p.x, z: p.z, rot: p.rot };
  });
  return { ...base, buildings };
}

// tiles a footprint may sit on: 'build' = the mud island plus where the authored village already stands; 'land' = any dry tile
export function zoneOf(base, zone = 'build') {
  const N = base.size, ok = new Set();
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const c = base.terrain[z][x]; if (zone === 'land' ? c !== '~' : c === ',') ok.add(z * N + x); }
  if (zone !== 'land') for (const b of base.buildings) for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) if (base.terrain[z][x] !== '~') ok.add(z * N + x);
  return ok;
}

export function makeNav(base) {
  const N = base.size, nav = [];
  for (let z = 0; z < N; z++) { nav.push([]); for (let x = 0; x < N; x++) nav[z].push(base.terrain[z][x] === '~' ? T_BLOCK : T_FREE); }
  for (const w of base.walls) for (let i = 0; i < w.len; i++) { const x = w.x + (w.dir === 'h' ? i : 0), z = w.z + (w.dir === 'v' ? i : 0); nav[z][x] = T_WALL; }
  for (const b of base.buildings) for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) nav[z][x] = T_BLOCK;
  return nav;
}
// where a raider may land: the first sand tile walking in from each side's middle
export function landingStarts(base) {
  const N = base.size, m = [Math.floor(N / 2) - 1, Math.floor(N / 2)], out = [];
  for (const c of m) {
    for (const [dx, dz, sx, sz] of [[1, 0, 0, c], [-1, 0, N - 1, c], [0, 1, c, 0], [0, -1, c, N - 1]]) { let x = sx, z = sz; while (x >= 0 && z >= 0 && x < N && z < N && base.terrain[z][x] !== '.') { x += dx; z += dz; } if (x >= 0 && z >= 0 && x < N && z < N) out.push([x, z]); }
  }
  return out;
}
// is there still a way from the landing flats to the Hearth (palisade tiles count as passable, at the sim's wall cost: raiders breach)?
export function hearthReachable(base) {
  const nav = makeNav(base), hearth = base.buildings.find((b) => b.model === RULES.hearthModel); if (!hearth) return true;
  for (let z = hearth.z; z < hearth.z + hearth.h; z++) for (let x = hearth.x; x < hearth.x + hearth.w; x++) nav[z][x] = T_TARGET;
  const easy = new EasyStar.js(); easy.enableSync(); if (RULES.pathing.diagonals) easy.enableDiagonals(); if (!RULES.pathing.cornerCutting) easy.disableCornerCutting();
  easy.setGrid(nav); easy.setAcceptableTiles([T_FREE, T_WALL, T_TARGET]); easy.setTileCost(T_FREE, 1); easy.setTileCost(T_BLOCK, 1); easy.setTileCost(T_WALL, RULES.pathing.wallCost); easy.setTileCost(T_TARGET, 1); easy.setIterationsPerCalculation(Number.MAX_VALUE);
  for (const [sx, sz] of landingStarts(base)) {
    if (nav[sz][sx] === T_BLOCK) continue;
    const gx = clamp(sx, hearth.x, hearth.x + hearth.w - 1), gz = clamp(sz, hearth.z, hearth.z + hearth.h - 1); let found = null;
    easy.findPath(sx, sz, gx, gz, (p) => { found = p; }); easy.calculate(); if (found) return true;
  }
  return false;
}

// the drop's verdict: {ok:true} or {ok:false, reason: bounds | off_island | overlap | palisade | sealed}
export function validateDrop(base, layout, id, nx, nz, opts = {}) {
  const N = base.size, def = base.buildings.find((b) => b.id === id); if (!def) return { ok: false, reason: 'unknown' };
  const w = def.w, h = def.h;
  if (nx < 0 || nz < 0 || nx + w > N || nz + h > N) return { ok: false, reason: 'bounds' };
  const zone = zoneOf(base, opts.zone || 'build');
  for (let z = nz; z < nz + h; z++) for (let x = nx; x < nx + w; x++) if (!zone.has(z * N + x)) return { ok: false, reason: 'off_island' };
  const trial = applyLayout(base, { ...layout, buildings: layout.buildings.map((b) => (b.id === id ? { ...b, x: nx, z: nz } : b)) });
  for (const o of trial.buildings) { if (o.id === id) continue; if (nx < o.x + o.w && o.x < nx + w && nz < o.z + o.h && o.z < nz + h) return { ok: false, reason: 'overlap' }; }
  const wallT = new Set(); for (const wl of base.walls) for (let i = 0; i < wl.len; i++) wallT.add((wl.z + (wl.dir === 'v' ? i : 0)) * N + wl.x + (wl.dir === 'h' ? i : 0));
  for (let z = nz; z < nz + h; z++) for (let x = nx; x < nx + w; x++) if (wallT.has(z * N + x)) return { ok: false, reason: 'palisade' };
  if (!hearthReachable(trial)) return { ok: false, reason: 'sealed' };
  return { ok: true };
}
export const REFUSAL_WORDS = { bounds: 'Off the map', off_island: 'Only on the island', overlap: 'Something stands there', palisade: 'The palisade stays', sealed: 'The Hearth must stay reachable', unknown: 'Not part of this harbour' };
