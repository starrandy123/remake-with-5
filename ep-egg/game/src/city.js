// THE CITY BEHIND HIM (whole-frame round, 10 Dec): tall glass towers with framed WINDOW GRIDS (some panes lit warm), stone towers with blue windows, and WHITE STEEL TRUSS lattice towers (X-braced), packed in six depth rows so
// they fill the upper ~60% of a turned frame. Every tower is OURS (primitives + a canvas-drawn window sheet); the kinds are what the original's frame shows (research/FRAME_ELEMENTS_world.json), never its pictures.
// Weight: all glass towers merge into ONE mesh and all stone towers into ONE, all trusses into ONE (3 draw calls, two 128x256 textures = 0.26 MB): the phone limit is not touched.
// Method: three's BufferGeometryUtils.mergeGeometries (MIT, in three/addons) over BoxGeometry parts with their UVs set per face so a pane is about 1.6 m wide whatever the tower's size.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from './util.js';

const PANE = 1.6;   // metres a window pane is wide and tall on the sheet (4 x 8 panes a sheet)
function windowSheet(kind, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); const r = mulberry32(seed);
  const wall = kind === 'stone' ? '#d8c9a6' : '#8fb8ff', glass0 = kind === 'stone' ? '#3f9bff' : '#2a8cff', glass1 = kind === 'stone' ? '#1558d8' : '#0a52d4';
  g.fillStyle = wall; g.fillRect(0, 0, 128, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
    const x = i * 32, y = j * 32, m = kind === 'stone' ? 6 : 3;                       // the frame (stone has a thick wall margin, glass a thin mullion)
    const lit = r() < 0.15;
    const gr = g.createLinearGradient(x, y, x + 32, y + 32); gr.addColorStop(0, lit ? '#ffe39a' : glass0); gr.addColorStop(1, lit ? '#ffb84a' : glass1);
    g.fillStyle = gr; g.fillRect(x + m, y + m, 32 - 2 * m, 32 - 2 * m);
    if (!lit) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x + m, y + 32 - m); g.lineTo(x + m + 10, y + m); g.lineTo(x + m + 16, y + m); g.lineTo(x + m + 6, y + 32 - m); g.fill(); }   // a diagonal glint
    g.strokeStyle = 'rgba(30,60,120,0.55)'; g.lineWidth = 1; g.strokeRect(x + m + 0.5, y + m + 0.5, 32 - 2 * m - 1, 32 - 2 * m - 1);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// a box with a pane grid on its four sides and a plain roof; (x, z) is its footprint centre, y0 its base
function tower(w, h, d, x, y0, z, tint) {
  const geo = new THREE.BoxGeometry(w, h, d); const uv = geo.attributes.uv;
  // face order: +x, -x, +y, -y, +z, -z, four vertices each
  const dims = [[d, h], [d, h], null, null, [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; if (!dims[f]) { uv.setXY(i, 0.03, 0.03); continue; } const [fw, fh] = dims[f]; uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(fw / (4 * PANE))) , uv.getY(i) * Math.max(1, Math.round(fh / (8 * PANE)))); }
  geo.translate(x, y0 + h / 2, z); const col = new Float32Array(geo.attributes.position.count * 3); for (let i = 0; i < col.length; i += 3) { col[i] = tint[0]; col[i + 1] = tint[1]; col[i + 2] = tint[2]; } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
// a steel lattice tower: four legs, a ring and an X of braces on each face at every bay (about 8 boxes a bay face)
function truss(w, h, x, z, bay = null, thin = 1) {
  const parts = [], t = Math.max(0.12, w * 0.045 * thin), n = Math.max(3, Math.round(h / (bay || w * 1.15))), bh = h / n; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  const box = (sx, sy, sz, px, py, pz, rz = 0, ry = 0) => { const g = new THREE.BoxGeometry(sx, sy, sz); q.setFromEuler(new THREE.Euler(0, ry, rz)); m4.compose(p.set(x + px, py, z + pz), q, s); g.applyMatrix4(m4); parts.push(g); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(t * 1.6, h, t * 1.6, sx * w / 2, h / 2, sz * w / 2);
  for (let i = 0; i <= n; i++) { const y = i * bh; for (const sz of [-1, 1]) box(w, t, t, 0, y, sz * w / 2); for (const sx of [-1, 1]) box(t, t, w, sx * w / 2, y, 0); }
  const brace = (L, qx, px, py, pz) => { const g = new THREE.BoxGeometry(L, t * 0.8, t * 0.8); m4.compose(p.set(x + px, py, z + pz), qx, s); g.applyMatrix4(m4); parts.push(g); };
  for (let i = 0; i < n; i++) { const yc = (i + 0.5) * bh, L = Math.hypot(w, bh), a = Math.atan2(bh, w);
    for (const sz of [-1, 1]) for (const sg of [-1, 1]) brace(L, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, sg * a)), 0, yc, sz * w / 2);                                   // the X on the front and back faces
    for (const sx of [-1, 1]) for (const sg of [-1, 1]) brace(L, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, sg * a))), sx * w / 2, yc, 0);   // and on the two sides
  }
  return mergeGeometries(parts);
}
export function makeCity(seed = 41, scaffold = false) {   // scaffold = plant `scaffold`: the 15:00 build, trusses in the foreground of every row (a white scaffold wall)
  const r = mulberry32(seed), group = new THREE.Group(); group.name = 'city';
  const glass = [], stone = [], steel = [];
  // depth rows: z, spread of x (half-width), tower width range, height range, trusses per row
  const rows = [[-10.5, 12, [3.5, 5.5], scaffold ? [8, 15] : [5, 9], scaffold ? 4 : 0], [-17, 17, [4, 7], scaffold ? [10, 20] : [6, 12], scaffold ? 3 : 1], [-26, 24, [5, 8], scaffold ? [12, 26] : [8, 15], scaffold ? 3 : 1], [-38, 34, [6, 10], scaffold ? [14, 30] : [9, 19], scaffold ? 2 : 1], [-56, 50, [8, 13], scaffold ? [18, 38] : [12, 24], scaffold ? 2 : 1], [-85, 75, [10, 16], scaffold ? [22, 46] : [14, 30], scaffold ? 1 : 0]];
  rows.forEach(([z, hx, wr, hr, nTruss], ri) => {
    const step = (wr[0] + wr[1]) / 2 + (scaffold ? 0.6 : 3.2), n = Math.floor(hx * 2 / step);
    for (let k = 0; k < n; k++) {
      const x = -hx + (k + 0.5) * step + (r() - 0.5) * 1.2, w = wr[0] + r() * (wr[1] - wr[0]), h = hr[0] + r() * (hr[1] - hr[0]), d = w * (0.8 + r() * 0.5);
      if (!scaffold && r() < 0.22) continue; if (ri === 0 && Math.abs(x) < 2.4) continue;                                  // keep a gap behind the thrower so the sky and the far towers read
      const stoneT = r() < 0.15, tint = stoneT ? [1, 0.96, 0.88] : [0.86 + r() * 0.14, 0.9 + r() * 0.1, 1]; const base = stoneT ? stone : glass;
      base.push(tower(w, h, d, x, 0, z, tint));
      if (r() < 0.55) { const w2 = w * 0.62, h2 = 2.5 + r() * 4; base.push(tower(w2, h2, d * 0.62, x + (r() - 0.5) * w * 0.2, h, z, tint)); }   // a setback crown
    }
    for (let k = 0; k < nTruss; k++) { const w = wr[0] * (0.9 + r() * 0.5), h = hr[1] * (1.0 + r() * 0.5), x = -hx * 0.9 + (k + r() * 0.6) / Math.max(1, nTruss) * hx * 1.8; if (ri === 0 && Math.abs(x) < 2.4) continue; steel.push(truss(w, h, x, scaffold ? z + 1.2 + r() : z - 2.5 - r(), null, scaffold ? 1 : 0.55)); }
  });
  const mat = (kind, seed2) => { const t = windowSheet(kind, seed2); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.62, roughness: 0.55, vertexColors: true }); };
  const gm = new THREE.Mesh(mergeGeometries(glass), mat('glass', 5)); gm.name = 'city_glass'; const sm = new THREE.Mesh(mergeGeometries(stone), mat('stone', 9)); sm.name = 'city_stone';
  const tm = new THREE.Mesh(mergeGeometries(steel), new THREE.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0xdfeaff, emissiveIntensity: 0.55, roughness: 0.6 })); tm.name = 'city_truss';
  for (const m of [gm, sm, tm]) { m.frustumCulled = false; m.userData.skip = 1; group.add(m); }   // userData.skip: main.js's hot-plastic pass leaves them alone (their emissive is the window sheet)
  group.userData.counts = { glass: glass.length, stone: stone.length, truss: steel.length, tris: [gm, sm, tm].reduce((a, m) => a + m.geometry.index.count / 3, 0) };
  return group;
}
