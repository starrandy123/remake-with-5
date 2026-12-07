import * as THREE from 'three';
import P from '../palette.json';
import { CANYON as C } from './config.js';
import { plastic, part } from './assets.js';

const col = (k) => new THREE.Color(P.colors[k]);
const mix = (a, b, t) => a.clone().lerp(b, t);

// one InstancedMesh per part of an asset; mats = Matrix4[], colors = Color[] | null
function instances(asset, mats, colors, { cast = false, receive = true, only } = {}) {
  const out = [];
  for (const p of (only ? part(asset, only) : asset.parts)) {
    const im = new THREE.InstancedMesh(p.geometry, plastic(0xffffff), mats.length);
    mats.forEach((m, i) => { im.setMatrixAt(i, m); if (colors) im.setColorAt(i, colors[i]); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = cast; im.receiveShadow = receive; im.frustumCulled = false;
    out.push(im);
  }
  return out;
}
const M = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rz = 0) => {
  const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix(); return o.matrix.clone();
};
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const zoneOf = (d) => (d < C.zone2 ? 1 : d < C.zone3 ? 2 : 3);
const centre = (asset) => { for (const p of asset.parts) if (!p.centred) { p.geometry.translate(0, -asset.size.y / 2, 0); p.centred = true; } };

export function buildWorld(A, rng) {
  const g = new THREE.Group();
  const hw = C.halfWidth, T = C.tile, W = C.wall;
  const z0 = C.mouth, z1 = -C.length;
  const treeCol = (zn) => (zn === 1 ? (rng() < 0.5 ? col('tree_green') : col('tree_green_dark')) : zn === 2 ? col('pink_tree') : mix(col('pink_tree'), col('haze'), 0.6));

  // ---- floor: two-tone checker, the studded tile near, its flat twin past lodDist; the last metres before the gate are coloured bands
  const floorCols = { 1: [col('floor_a'), col('floor_b')], 2: [col('zone_a'), col('zone_b')], 3: [mix(col('zone_a'), col('haze'), 0.55), mix(col('zone_b'), col('haze'), 0.55)] };
  const bands = [col('end_wall'), col('band_d'), col('band_b'), col('band_c'), col('band_d')];     // lilac, pale blue, peach, indigo, blue: the reference's rainbow stairs
  const bandOf = (d) => { const i = Math.floor((d - (C.length - 22)) / 4); return i >= 0 && i < bands.length ? bands[i] : null; };
  for (const [key, near] of [['tile_floor', true], ['tile_floor_flat', false]]) {
    const asset = A[key]; if (!asset) continue;
    const sx = T / asset.size.x, sz = T / asset.size.z, sy = sx, mats = [], cols = [];
    const nRows = Math.round((z0 - z1) / T);
    for (let j = 0; j < nRows; j++) {
      const z = z0 - T / 2 - j * T, d = -z;
      if (near ? d >= C.lodDist : d < C.lodDist) continue;
      for (let i = -Math.round(hw / T); i < Math.round(hw / T); i++) {
        mats.push(M(i * T + T / 2, -asset.size.y * sy, z, 0, sx, sy, sz));
        cols.push(bandOf(d) || floorCols[zoneOf(Math.max(d, 0))][(i + j) & 1 ? 1 : 0]);
      }
    }
    for (const im of instances(asset, mats, cols)) g.add(im);
  }

  // ---- walls: a near-vertical brick cliff (bricks turned so the studs face the canyon, patches stepped back one brick by seeded noise)
  // topped by a grass cap: layers of green blocks that climb up and away like a hilltop, each column jagged by 0-2 bricks of overhang or notch.
  const capM = 2.0, cliffM = (s) => (s < 0 ? W.cliffLeft : W.cliffRight);
  const cliffCol = (zn, a) => (zn === 1 ? [col('dirt_a'), col('dirt_b')][a] : zn === 2 ? col('wall_far').clone().multiplyScalar(0.88 + 0.24 * a) : mix(col('wall_far'), col('gate_pillar'), 0.35).multiplyScalar(0.9 + 0.2 * a));
  const capCol = (zn, a) => (zn === 1 ? [col('grass_lip'), col('grass_lip_dark')][a] : zn === 2 ? [col('zone_a'), col('zone_b')][a] : mix(col('zone_a'), col('gate_pillar'), 0.35));
  for (const [key, near] of [['block_wall', true], ['block_wall_flat', false]]) {
    const asset = A[key]; if (!asset) continue;
    centre(asset);
    const b = near ? W.brickNear : W.brick;                       // bigger bricks in the first 30 m so the studs read at 1080p
    const nCols = Math.round((z0 - z1) / b), treadN = Math.round(1.0 / b) + 1;
    const sx = b / asset.size.x, sy = b / asset.size.y, sz = b / asset.size.z, mats = [], cols = [];
    const push = (x, y, z, s, face, c) => { mats.push(M(x, y, z, 0, sx, sy, sz, face ? (s < 0 ? -Math.PI / 2 : Math.PI / 2) : 0)); cols.push(c); };
    for (let k = 0; k < nCols; k++) {
      const z = z0 - b / 2 - k * b, d = -z;
      if (near ? d >= W.lod : d < W.lod) continue;
      const zn = zoneOf(Math.max(d, 0));
      for (const s of [-1, 1]) {
        const rows = Math.round(cliffM(s) / b);
        for (let r = 0; r < rows; r++) {
          const back = hash(Math.floor(k / 3) * 5 + (s > 0 ? 1 : 0), Math.floor(r / 2) + 31) < 0.2 ? b : 0;      // a patch stepped back one brick
          const c = cliffCol(zn, hash(k, r + (s > 0 ? 500 : 0)) < 0.5 ? 0 : 1);
          push(s * (hw + back + b / 2), r * b + b / 2 - 0.3, z, s, true, c);
          if (back) push(s * (hw + b + b / 2 + b), r * b + b / 2 - 0.3, z, s, true, c);   // what the patch shows behind it
        }
        // the grass cap: the near right one rises as a big stepped mass and leans over the canyon; the left one steps down toward the vanishing point
        const nearR = s > 0 && d < 15, jag = Math.floor(hash(k, 91 + (s > 0 ? 7 : 0)) * 4) - 1;    // -1 notch .. +2 overhang, in bricks
        const capH = s < 0 ? Math.max(0.5, capM - Math.floor(d / 14) * 0.5) : capM + (nearR ? 4.5 * (1 - d / 15) : 0);
        const layers = Math.max(1, Math.round(capH / b)), lean = nearR ? W.lean : 0, step = nearR ? b : 1.0;
        for (let l = 0; l < layers; l++) {
          const xin = hw - jag * b - lean + l * step;
          const y = (rows + l) * b + b / 2 - 0.3, cc = capCol(zn, hash(k + l, 77) < 0.5 ? 0 : 1);
          push(s * (xin + b / 2), y, z, s, true, cc);
          for (let q = 1; q < treadN + 1; q++) push(s * (xin + b / 2 + q * b), y, z, s, false, cc);
        }
      }
    }
    for (const im of instances(asset, mats, cols, { cast: true })) g.add(im);
  }
  const wallTop = (s) => cliffM(s) - 0.3 + capM, wallX = () => hw + 4;

  // ---- cave arches at the wall foot, faces toward the canyon: two big ones near (bottom-right and left in the reference), then alternating
  if (A.cave_arch) {
    const a = A.cave_arch, mats = [];
    const list = [[1, -2.6, 0.56], [-1, -12, 0.34]];
    for (let n = 0, z = -18; z > z1 + 12; n++, z -= 13) list.push([n % 2 ? 1 : -1, z, 0.42]);
    for (const [s, z, k] of list) mats.push(M(s * (hw - a.size.z * k / 2), -0.1, z, s < 0 ? Math.PI / 2 : -Math.PI / 2, k, k, k));
    for (const p of a.parts) {
      const rim = /rim/i.test(p.name), hole = /hole/i.test(p.name);
      if (hole && !p.grown) { const bb = p.geometry.boundingBox, cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2; p.geometry.translate(-cx, -cy, 0).scale(1.0 + 0.0, 1, 1).scale(1.28, 1.1, 1).translate(cx, cy, 0.78); p.grown = true; }   // the black face grows and comes forward over the rim's inner steps: a thin stepped rim
      const im = new THREE.InstancedMesh(p.geometry, plastic(rim ? col('cave_rim') : hole ? col('cave_black') : 0xffffff, hole ? { roughness: 1 } : {}), mats.length);
      mats.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = true; im.frustumCulled = false;
      g.add(im);
    }
  }

  // ---- trees: two placed to the reference (near-left, right of centre), then along the wall feet, and some on the wall's top step
  if (A.tree_block) {
    const a = A.tree_block, mats = [], cols = [];
    const put = (x, y, z, sc, c) => { mats.push(M(x, y, z, rng() * Math.PI * 2, sc, sc, sc)); cols.push(c); };
    put(-4.3, 0, -10, 0.34, col('tree_green')); put(4.0, 0, -9.5, 0.28, col('tree_green_dark'));
    for (let z = -4; z > z1 + 8; z -= 4) for (const s of [-1, 1]) {
      if (rng() < 0.25) continue;
      const zz = z - rng() * 4, zn = zoneOf(-zz);
      if (-zz > 14) put(s * (hw - 0.9 - rng() * 1.0), 0, zz, 0.36 + rng() * 0.18, treeCol(zn));
      if (rng() < 0.9 && !(s > 0 && -zz < 16)) { const z2 = zz - rng() * 3; put(s * (hw + 2.6 + rng() * 1.2), wallTop(s), z2, 0.5 + rng() * 0.35, treeCol(zoneOf(-z2))); }
    }
    for (const p of a.parts) {
      const canopy = /canopy|leaf|crown/i.test(p.name);
      const im = new THREE.InstancedMesh(p.geometry, plastic(canopy ? 0xffffff : p.material.color.clone()), mats.length);
      mats.forEach((m, i) => { im.setMatrixAt(i, m); if (canopy) im.setColorAt(i, cols[i]); });
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      g.add(im);
    }
  }

  // ---- small block "rocks" on the floor: a yellow stack and two light-blue ones (the reference scatters them), and the white fence
  if (A.block_wall) {
    const a = A.block_wall; centre(a);
    const mats = [], cols = [], k = 0.45 / a.size.x;
    const rock = (x, z, c, n, sc = 1) => { for (let i = 0; i < n; i++) { mats.push(M(x, 0.225 * sc + i * 0.45 * sc, z, 0.4, k * sc, k * sc, k * sc)); cols.push(c); } };
    rock(3.7, -5.4, col('zone_b'), 1, 1.2); rock(3.2, -5.0, col('tree_green'), 1, 0.7); rock(4.1, -4.9, col('tree_green_dark'), 1, 0.6); rock(-2.5, -9.5, col('cave_rim'), 1, 0.8); rock(5.4, -4.0, col('cave_rim'), 1, 0.7);
    for (const im of instances(a, mats, cols, { cast: true })) g.add(im);
  }
  if (A.fence) {
    const mats = [M(-3.3, 0, -6.7, 0.45, 0.22, 0.22, 0.22)];
    for (const im of instances(A.fence, mats, null, { cast: true })) g.add(im);
  }

  // ---- clouds drift slowly in +x, wrapping
  const clouds = [];
  if (A.cloud) {
    const spots = [[-38, 26, -62], [10, 34, -52], [44, 22, -95], [-70, 30, -120], [80, 38, -45], [-15, 18, -130], [30, 44, -30], [-55, 40, -30]];
    for (const [x, y, z] of spots) {
      const grp = new THREE.Group(); grp.position.set(x, y, z);
      const sc = 0.8 + rng() * 0.7; grp.scale.set(sc, sc, sc);
      for (const p of A.cloud.parts) grp.add(new THREE.Mesh(p.geometry, plastic(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 1 })));
      g.add(grp); clouds.push(grp);
    }
  }

  // ---- the range marker, floating and bobbing
  let marker = null;
  const RM = C.rangeMarker;
  if (A.range_marker) {
    marker = new THREE.Group(); marker.position.set(RM.x, RM.y, RM.z); marker.scale.setScalar(RM.size / A.range_marker.size.x);
    for (const p of A.range_marker.parts) {
      const m = new THREE.Mesh(p.geometry, plastic(col('marker_red'), { emissive: col('marker_red'), emissiveIntensity: 0.5 }));
      m.position.y = -A.range_marker.size.y / 2; marker.add(m);
    }
    g.add(marker);
  }

  // ---- the far end: a stepped purple gate of block_wall bricks (three layers, each wider and taller, its own tints) before a lilac backdrop
  const bk = A.block_wall_flat; 
  if (bk) {
    centre(bk);
    const u = 1.4, k = u / bk.size.x, mats = [], cols = [];
    for (let l = 0; l < 3; l++) {
      const halfW = 3 + l * 2, height = 5 + l * 2;            // cells
      for (let cx = -halfW; cx < halfW; cx++) for (let cy = 0; cy < height; cy++) {
        const open = cx >= -1 && cx < 1 && cy < 4 + (l ? 0 : 0);
        if (open) continue;
        mats.push(M((cx + 0.5) * u, cy * u + u / 2 - 0.3, z1 - 0.5 - l * u, 0, k, k, k));
        cols.push(cx < -halfW + 1 || cx >= halfW - 1 ? col('gate_pillar') : mix(col('gate_purple'), col('end_wall'), l * 0.25));
      }
    }
    for (const im of instances(bk, mats, cols)) g.add(im);
  }
  const cap = new THREE.Mesh(new THREE.PlaneGeometry(2 * (wallX() + 6), 14), new THREE.MeshStandardMaterial({ color: col('end_wall'), roughness: 1 }));
  cap.position.set(0, 6, z1 - 6); g.add(cap);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshBasicMaterial({ color: col('haze') }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.8, -700); g.add(ground);

  return {
    group: g,
    update(t, dt, camera) {
      for (const c of clouds) { c.position.x += 0.8 * dt; if (c.position.x > 100) c.position.x = -100; }
      if (marker) { marker.position.y = RM.y + Math.sin(t * 2) * 0.15; marker.lookAt(camera.position.x, marker.position.y, camera.position.z); }
    },
    marker,
  };
}
