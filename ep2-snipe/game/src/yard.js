import * as THREE from 'three';
import P from '../palette.json';
const col = (k) => new THREE.Color(P.colors[k]);

// the back yard: studded floor from the canyon mouth (z = 6) back to z = 24, dirt cliffs with a grass lip on three sides
export function buildYard(scene, A) {
  const g = new THREE.Group(); const M = (x, y, z, sc) => { const o = new THREE.Object3D(); o.position.set(x, y, z); o.scale.setScalar(sc); o.updateMatrix(); return o.matrix.clone(); };
  const tl = A.tile_floor, Tl = 0.6, fa = col('floor_a'), fb = col('floor_b');
  const mats = [], cols = [];
  for (let j = 0; j < 31; j++) for (let i = -10; i < 10; i++) { mats.push(M(i * Tl + Tl / 2, -tl.size.y * (Tl / tl.size.x), 6 + Tl / 2 + j * Tl, Tl / tl.size.x)); cols.push((i + j) & 1 ? fb : fa); }
  const mk = (asset, ms, cs) => asset.parts.map((p) => { const im = new THREE.InstancedMesh(p.geometry, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }), ms.length); const c = new THREE.Color(); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.copy(cs[i])); }); im.receiveShadow = true; im.castShadow = true; im.frustumCulled = false; return im; });
  mk(tl, mats, cols).forEach((im) => { im.castShadow = false; g.add(im); });
  const w = A.block_wall.parts[0]; w.geometry.computeBoundingBox(); const bb = w.geometry.boundingBox, bs = 1.2 / (bb.max.x - bb.min.x), yc = (bb.min.y + bb.max.y) / 2;
  const dirt = [col('dirt_a'), col('dirt_b')], lip = [col('grass_lip'), col('grass_lip_dark')], wm = [], wc = [], rows = 5;
  const run = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.2); for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) { const f = (i + 0.5) / n; wm.push(M(x0 + (x1 - x0) * f, r * 1.2 + 0.6 - yc * bs, z0 + (z1 - z0) * f, bs)); wc.push(r === rows - 1 ? lip[i & 1] : dirt[(i + r) & 1]); } };
  run(6.6, 6, 6.6, 25.2); run(-6.6, 6, -6.6, 25.2); run(-6.6, 25.2, 6.6, 25.2);
  mk(A.block_wall, wm, wc).forEach((im) => g.add(im)); scene.add(g);
}

