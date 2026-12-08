// LOW decor the sim ignores: boardwalks, crates, barrels, lantern posts, drying racks, the south dock, rocks, kelp, driftwood.
// Everything static is merged into ONE vertex-coloured geometry (one draw call). Placement is seeded and avoids footprints and walls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { models } from './assets.js';

const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const C = (h) => new THREE.Color(h);
const PAL = { wood: C(0x8C6B4D), drift: C(0xA39A8A), tar: C(0x3A2A21), rust: C(0xB4532A), ochre: C(0xD9A23E), kelp: C(0x4F6B3A), stone: C(0x8E8A80), slate: C(0x5C5F66), bone: C(0xE6DCC6), sail: C(0xEFE6D2), verd: C(0x5D9C8A) };

class Bag {
  constructor() { this.list = []; }
  add(geom, matrix, color, jitter = 0, rnd = Math.random, ao = true) {
    let g = geom.index ? geom.toNonIndexed() : geom.clone();
    g.deleteAttribute('uv'); g.applyMatrix4(matrix);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), j = 1 + (rnd() - 0.5) * jitter;
    for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i); const f = ao ? 0.78 + 0.22 * Math.min(1, Math.max(0, y / 0.8)) : 1; col[i * 3] = color.r * j * f; col[i * 3 + 1] = color.g * j * f; col[i * 3 + 2] = color.b * j * f; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('emis', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('wave', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.list.push(g);
  }
  addModel(name, matrix, jitter, rnd) {            // a Forma model's parts, merged, keeping its colours and emissives
    const m = models[name]; if (!m) return;
    for (const p of m.parts) { const g = p.geom.clone(); g.applyMatrix4(matrix); if (jitter) { const col = g.attributes.color; const j = 1 + (rnd() - 0.5) * jitter; for (let i = 0; i < col.count; i++) col.setXYZ(i, col.getX(i) * j, col.getY(i) * j, col.getZ(i) * j); } this.list.push(g); }
  }
  build() { const g = mergeGeometries(this.list, false); g.computeBoundingSphere(); return g; }
}
const mat4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6), ICO = new THREE.IcosahedronGeometry(1, 0);
const CONE = new THREE.ConeGeometry(1, 1, 5);
const BARREL = (() => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.5 * (0.82 + 0.28 * Math.sin(Math.PI * t)), t - 0.5)); } return new THREE.LatheGeometry(pts, 12); })();
const TORUS = new THREE.TorusGeometry(1, 0.28, 5, 12);

export function buildDecor(base, T) {
  const bag = new Bag(), R = rng(42), r = () => R();
  const N = base.size, blocked = new Uint8Array(N * N);
  const mark = (x0, z0, w, h, pad) => { for (let z = Math.floor(z0 - pad); z < Math.ceil(z0 + h + pad); z++) for (let x = Math.floor(x0 - pad); x < Math.ceil(x0 + w + pad); x++) if (x >= 0 && z >= 0 && x < N && z < N) blocked[z * N + x] = 1; };
  for (const b of base.buildings) mark(b.x, b.z, b.w, b.h, 0.2);
  const wallTile = new Uint8Array(N * N);
  for (const w of base.walls) { const dx = w.dir === 'h' ? 1 : 0, dz = w.dir === 'h' ? 0 : 1; for (let i = 0; i < w.len; i++) wallTile[(w.z + dz * i) * N + w.x + dx * i] = 1; }
  const isBlocked = (x, z, pad = 0) => { for (let dz = -pad; dz <= pad; dz++) for (let dx = -pad; dx <= pad; dx++) { const tx = Math.floor(x) + dx, tz = Math.floor(z) + dz; if (tx < 0 || tz < 0 || tx >= N || tz >= N) return true; if (blocked[tz * N + tx] || wallTile[tz * N + tx]) return true; } return false; };
  const gh = (x, z) => T.groundH(x, z);
  const wet = (x, z) => T.sdAt(x, z) < 0.15;
  const used = []; const free = (x, z, rad) => !used.some((u) => Math.hypot(u[0] - x, u[1] - z) < u[2] + rad);
  const take = (x, z, rad) => used.push([x, z, rad]);

  // ---- boardwalks: lanes of planks (centre line a->b, width) --------------------------------------------------
  const lanes = [
    [14.6, 14.5, 25.6, 14.5, 1.0], [14.6, 25.5, 25.6, 25.5, 1.0], [14.5, 14.5, 14.5, 25.5, 0.9], [25.5, 14.5, 25.5, 25.5, 0.9],
    [25.0, 6.2, 25.0, 14.5, 1.7], [12.2, 10.55, 31.5, 10.55, 0.9], [9.5, 12.5, 9.5, 27.5, 0.8], [30.5, 13.5, 30.5, 27.5, 0.8],
    [12.0, 29.55, 28.5, 29.55, 0.9], [18.5, 29.55, 18.5, 41.2, 1.5], [24.5, 29.55, 24.5, 34.5, 0.8], [16.2, 17.5, 23.8, 17.5, 0.7], [16.2, 22.6, 23.8, 22.6, 0.7],
  ];
  const planks = [];
  for (const [ax, az, bx, bz, wd] of lanes) {
    const len = Math.hypot(bx - ax, bz - az), horiz = Math.abs(bz - az) < 1e-6, steps = Math.floor(len / 0.3);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      if (isBlocked(x, z, 0) && !(x > 23.8 && x < 26.2 && z > 10.5 && z < 12.2)) continue;
      const y = Math.max(gh(x, z), 0.11) + 0.05 + (r() - 0.5) * 0.01;
      const col = PAL.wood.clone().lerp(PAL.drift, r() * 0.55);
      const w = wd * (0.94 + r() * 0.08);
      planks.push([x, y, z, horiz, w, col, (r() - 0.5) * 0.04]);
    }
  }
  for (const [x, y, z, horiz, w, col, rot] of planks) {
    if (horiz) bag.add(BOX, mat4(x + (r() - 0.5) * 0.02, y, z, rot, 0.27, 0.07, w), col, 0.18, r);
    else bag.add(BOX, mat4(x, y, z + (r() - 0.5) * 0.02, rot + 0, w, 0.07, 0.27), col, 0.18, r);
  }
  // stringers and low piles under the planks where the lane crosses wet ground
  for (const [ax, az, bx, bz, wd] of lanes) { const len = Math.hypot(bx - ax, bz - az), n = Math.floor(len / 2.2);
    for (let i = 0; i <= n; i++) { const t = n ? i / n : 0, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (isBlocked(x, z, 0) && !(x > 23.8 && x < 26.2 && z > 10.5 && z < 12.2)) continue;
      const hz = Math.abs(bz - az) < 1e-6; for (const s of [-1, 1]) { const px = hz ? x : x + s * wd * 0.46, pz = hz ? z + s * wd * 0.46 : z; const g0 = gh(px, pz);
        if (g0 < 0.12) bag.add(CYL6, mat4(px, (g0 - 0.3 + 0.1) / 2 + 0.05, pz, 0, 0.07, 0.7 + (0.1 - g0), 0.07), PAL.tar, 0.2, r, false); } } }

  // ---- the south dock -----------------------------------------------------------------------------------------
  const dockRings = [];
  for (let z = 34.4; z <= 41.0; z += 2.2) for (const s of [-1, 1]) { const x = 18.5 + s * 0.78; bag.add(CYL6, mat4(x, 0.3, z, 0, 0.1, 1.5, 0.1), PAL.tar, 0.2, r, false); bag.add(CYL6, mat4(x, 0.98, z, 0, 0.13, 0.08, 0.13), PAL.drift, 0.1, r, false); if (z > 38) dockRings.push([x, z, 0.12]); }
  for (let z = 39.6; z <= 41.4; z += 0.3) bag.add(BOX, mat4(18.5, 0.99, z, 0, 2.9, 0.07, 0.27), PAL.wood.clone().lerp(PAL.drift, r() * 0.5), 0.18, r);
  for (const x of [17.2, 19.8]) { bag.add(CYL6, mat4(x, 0.7, 41.4, 0, 0.12, 1.5, 0.12), PAL.tar, 0.2, r, false); dockRings.push([x, 41.4, 0.12]); }
  bag.add(TORUS, mat4(19.9, 1.0, 40.4, 0, 0.2, 0.2, 0.2).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)), PAL.bone, 0.1, r);
  for (const [x, z] of [[17.1, 40.2], [19.9, 41.2], [17.2, 36.0]]) bag.add(CYL6, mat4(x, 1.12, z, 0, 0.10, 0.36, 0.10), PAL.tar, 0.2, r, false);
  const docksEnd = { x: 18.5, z: 41 };

  // ---- props ----------------------------------------------------------------------------------------------------
  const spot = (x, z, rad, pad = 0) => !isBlocked(x, z, pad) && free(x, z, rad) && !wet(x, z);
  function crates(x, z) { const n = 1 + Math.floor(r() * 3); const y0 = gh(x, z); for (let i = 0; i < n; i++) { const dx = (i % 2) * 0.46 + (r() - 0.5) * 0.06, dz = Math.floor(i / 2) * 0.1; bag.addModel('crate', mat4(x + dx, y0 + (i === 2 ? 0.4 : 0), z + dz, r() * 0.8), 0.15, r); } take(x, z, 0.6); }
  function barrels(x, z) { const n = 1 + Math.floor(r() * 3), y0 = gh(x, z); for (let i = 0; i < n; i++) { const bx = x + (i % 2) * 0.5 + (r() - 0.5) * 0.08, bz = z + Math.floor(i / 2) * 0.5; bag.add(BARREL, mat4(bx, y0 + 0.28, bz, 0, 0.62, 0.56, 0.62), PAL.wood.clone().lerp(PAL.rust, 0.18 * r()), 0.2, r);
      for (const dy of [-0.14, 0.14]) bag.add(CYL, mat4(bx, y0 + 0.28 + dy, bz, 0, 0.318, 0.04, 0.318), PAL.tar, 0.1, r, false); bag.add(CYL, mat4(bx, y0 + 0.565, bz, 0, 0.25, 0.012, 0.25), PAL.drift, 0.1, r, false); } take(x, z, 0.7); }
  function lantern(x, z) { const y0 = gh(x, z); bag.add(CYL6, mat4(x, y0 + 0.55, z, 0, 0.05, 1.1, 0.05), PAL.tar, 0.2, r, false); bag.add(BOX, mat4(x + 0.12, y0 + 1.0, z, 0, 0.3, 0.04, 0.04), PAL.tar, 0.1, r, false); bag.addModel('lantern', mat4(x + 0.24, y0 + 0.62, z, 0), 0, r); take(x, z, 0.4); }
  function rack(x, z, ry) { const y0 = gh(x, z); const M = mat4(x, y0, z, ry);
    const add = (g, lx, ly, lz, sx, sy, sz, col, j = 0.2) => { const l = new THREE.Matrix4().compose(new THREE.Vector3(lx, ly, lz), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)); bag.add(g, M.clone().multiply(l), col, j, r, true); };
    for (const s of [-1, 1]) add(CYL6, s * 0.7, 0.55, 0, 0.05, 1.1, 0.05, PAL.wood);
    add(CYL6, 0, 1.05, 0, 0.04, 1.5, 0.04, PAL.drift, 0.1); bag.list[bag.list.length - 1].applyMatrix4(new THREE.Matrix4()); // bar (rotated below)
    bag.list.pop(); const bar = new THREE.Matrix4().compose(new THREE.Vector3(0, 1.05, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2), new THREE.Vector3(0.04, 1.5, 0.04)); bag.add(CYL6, M.clone().multiply(bar), PAL.drift, 0.1, r);
    for (let i = 0; i < 5; i++) add(BOX, -0.55 + i * 0.27, 0.78, 0, 0.07, 0.36, 0.03, i % 2 ? PAL.slate.clone().lerp(PAL.bone, 0.45) : PAL.ochre.clone().lerp(PAL.bone, 0.3), 0.3);
    take(x, z, 0.9); }
  function rope(x, z) { const y0 = gh(x, z); bag.add(TORUS, mat4(x, y0 + 0.06, z, r() * 3).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(0.22, 0.22, 0.6)), PAL.bone.clone().lerp(PAL.drift, 0.3), 0.2, r, false); }
  function stack(fn, zones, count) { let n = 0, tries = 0; while (n < count && tries++ < 300) { const [x0, z0, x1, z1] = zones[Math.floor(r() * zones.length)]; const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!spot(x, z, 0.6, 0)) continue; fn(x, z); n++; } }
  // inner compound, the courtyard between the rings, the outside lanes
  stack(crates, [[15.4, 16.2, 24, 17.1], [15.4, 22.3, 24, 22.9]], 3); stack(barrels, [[16.2, 22.3, 23.5, 22.9], [15.4, 16.3, 23.5, 16.9]], 2);
  stack(crates, [[15.2, 12.6, 24.8, 13.8], [15.2, 26.2, 25, 27.8], [26, 15.2, 28.6, 24.5], [12.2, 15.5, 14.2, 24]], 8);
  stack(barrels, [[15.2, 12.6, 24.8, 13.8], [15.2, 26.2, 25, 27.8], [26, 15.5, 28.6, 24.5]], 7);
  stack(crates, [[10.5, 7.5, 12.5, 10], [20, 6.5, 27, 9.5], [2.0, 11, 4.5, 26], [31, 29, 34, 33], [15.2, 33.5, 16.5, 35]], 5);
  stack(barrels, [[20, 6.5, 27, 9.5], [10, 29.8, 16, 30.8], [20, 29.8, 24, 30.8], [34, 14.5, 35, 24]], 5);
  rack(27.2, 22.2, 0); rack(27.6, 28.7, 0.1); rack(22.2, 33.6, 0); rack(28.9, 34.0, 0.1); rack(12.6, 18.2, Math.PI / 2); rack(34.6, 21.3, 0);
  for (const [x, z] of [[15.0, 14.0], [25.2, 14.0], [15.0, 26.1], [25.2, 26.1], [24.0, 9.9], [26.2, 9.9], [9.2, 20.4], [30.3, 21.6], [18.5, 29.1], [24.5, 29.1], [13.4, 29.1], [27.8, 29.1], [17.7, 33.6], [19.3, 33.6], [20.4, 17.2], [16.6, 22.2]]) if (!isBlocked(x, z, 0)) lantern(x, z);
  for (let i = 0; i < 14; i++) { const x = 6 + r() * 28, z = 8 + r() * 26; if (spot(x, z, 0.4, 0)) rope(x, z); }
  // rocks, kelp, driftwood out on the flats and along the tide line
  let rocks = 0, kelp = 0, logs = 0, tries = 0;
  while ((rocks < 44 || kelp < 40 || logs < 9) && tries++ < 4000) {
    const x = -2 + r() * 44, z = -2 + r() * 44, s = T.sdAt(x, z), m = T.mudAt(x, z);
    if (s < 0.5 || s > 6 || m > 0.2 || isBlocked(x, z, 1)) continue;
    const y0 = gh(x, z), k = r();
    if (k < 0.34 && rocks < 44) { const sc = 0.14 + r() * 0.2; bag.add(ICO, mat4(x, y0 + sc * 0.35, z, r() * 6, sc * (1 + r() * 0.5), sc * 0.7, sc * (1 + r() * 0.5)), r() < 0.5 ? PAL.stone : PAL.slate, 0.3, r); rocks++; }
    else if (k < 0.7 && kelp < 40 && s < 3) { const n = 3 + Math.floor(r() * 3); for (let i = 0; i < n; i++) bag.add(CONE, mat4(x + (r() - 0.5) * 0.4, y0 + 0.2, z + (r() - 0.5) * 0.4, 0, 0.05, 0.42 + r() * 0.3, 0.05), PAL.kelp.clone().lerp(PAL.verd, r() * 0.5), 0.3, r); kelp++; }
    else if (logs < 9) { const L = 0.8 + r() * 0.8; bag.add(CYL6, mat4(x, y0 + 0.07, z, r() * 3.14).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(0.07, L, 0.07)), PAL.drift, 0.3, r); logs++; }
  }
  return { geometry: bag.build(), dockRings, smokeSpots: [], dockEnd: docksEnd };
}
