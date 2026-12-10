// The eight pets in three.js: built from the forma GLBs (every face is geometry: eye spheres + catch-light spheres + a mouth shape), each with an idle bob and ONE personal move keyed to named parts.
// forma coords (x,y,z) -> glb (x, z, -y); a moving part is re-pivoted at its joint (the pivots are the ones written at the top of each forma/assets/pet_*.forma).
import * as THREE from 'three';
import { A } from './assets.js';

const P = (x, y, z) => [x, z, -y];   // forma point -> three point
// the parts that move, per pet: part names (one group), the pivot, and the move
const SPEC = {
  pip:    { move: [{ parts: ['tuft'], pivot: P(0, 0.02, 0.5), kind: 'sway' }, { parts: ['wing_l'], pivot: P(0.23, 0, 0.3), kind: 'flapL' }, { parts: ['wing_r'], pivot: P(-0.23, 0, 0.3), kind: 'flapR' }], hop: true },
  ribbit: { move: [{ parts: ['throat'], pivot: P(0, -0.2, 0.2), kind: 'puff' }] },
  dash:   { move: [{ parts: ['tail', 'tailtip'], pivot: P(0.1, 0.2, 0.2), kind: 'swish' }] },
  wad:    { move: [{ parts: ['flipper_l'], pivot: P(0.22, 0, 0.33), kind: 'flapL' }, { parts: ['flipper_r'], pivot: P(-0.22, 0, 0.33), kind: 'flapR' }], waddle: true },
  lune:   { move: [{ parts: ['ear_l', 'innerear'], pivot: P(0.1, 0, 0.46), kind: 'earL' }, { parts: ['ear_r'], pivot: P(-0.1, 0, 0.46), kind: 'earR' }] },
  orbit:  { move: [{ parts: ['ring'], pivot: P(0, 0, 0.3), kind: 'spin' }] },
  comet:  { move: [{ parts: ['flame', 'flame2'], pivot: P(0, 0.45, 0.18), kind: 'flicker' }, { parts: ['wing_l'], pivot: P(0.15, 0.05, 0.4), kind: 'flapL' }, { parts: ['wing_r'], pivot: P(-0.15, 0.05, 0.4), kind: 'flapR' }] },
  fizzle: { move: ['bub1', 'bub2', 'bub3', 'bub4', 'bub5', 'bub6'].map((b, i) => ({ parts: [b], pivot: [0, 0, 0], kind: 'rise', i })) },
};
const FACE = /^(eye|eyes|shine|shines|mouth|pupils|irises|nostrils|nose|cheeks|innerear|beak)$/;   // never turned gold
let GOLD = null, BLACK = null, ENV = null;
export function initPets(renderer) {
  // a tiny gradient room for the gold's reflections (no download: a lit sphere put through PMREM)
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene();
  const g = new THREE.SphereGeometry(10, 24, 16), c = new Float32Array(g.attributes.position.count * 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = (y + 1) / 2; const col = new THREE.Color().setRGB(0.1 + 2.4 * k * k * k, 0.08 + 2.0 * k * k * k, 0.05 + 1.2 * k * k); c.set([col.r, col.g, col.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  ENV = pm.fromScene(s, 0.04).texture; pm.dispose();
  GOLD = new THREE.MeshStandardMaterial({ color: 0xffbd2e, metalness: 0.9, roughness: 0.26, emissive: 0x8a4a00, emissiveIntensity: 0.28, envMap: ENV, envMapIntensity: 1.5 });
  BLACK = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
}
export const goldMaterial = () => GOLD;
// the pet's world height in metres for its pen/hatch size
export const authoredH = (id, size) => 0.5 * size;

export function makePet(id, gold, size) {
  const src = A['pet_' + id], spec = SPEC[id], root = new THREE.Group(), inner = new THREE.Group(); root.add(inner); root.name = 'pet_' + id;
  const used = new Set(), movers = [];
  for (const m of spec.move) {
    const g = new THREE.Group(); const piv = m.pivot; g.position.set(...piv);
    for (const n of m.parts) { const mesh = src[n].clone(); mesh.position.set(-piv[0], -piv[1], -piv[2]); g.add(mesh); used.add(n); }
    inner.add(g); movers.push({ g, kind: m.kind, i: m.i || 0, base: g.position.clone() });
  }
  // an unmoving part is added as it is; the ring of Orbit is tilted by its own group
  for (const [n, m] of Object.entries(src)) if (!used.has(n)) inner.add(m.clone());
  const ringMover = movers.find((m) => m.kind === 'spin'); if (ringMover) { const tilt = new THREE.Group(); tilt.position.copy(ringMover.g.position); inner.add(tilt); tilt.rotation.set(0.38, 0, 0.26); inner.remove(ringMover.g); tilt.add(ringMover.g); ringMover.g.position.set(0, 0, 0); ringMover.g.children.forEach((c) => c.position.set(0, -0.3, 0)); ringMover.base = ringMover.g.position.clone(); }
  const mats = new Map();
  inner.traverse((o) => { if (!o.isMesh) return; o.userData.orig = o.material = o.material.clone(); o.castShadow = true; const m = o.material;
    if (m.emissive && m.type === 'MeshStandardMaterial' && !(m.emissiveIntensity > 0.2 && m.emissive.getHex() !== 0)) m.emissive.copy(m.color).multiplyScalar(0.2);
    if (m.alpha !== undefined || m.transparent) o.renderOrder = 3;
    if (gold && !FACE.test(o.name)) { o.material = GOLD; o.userData.orig = GOLD; } });
  root.scale.setScalar(size);
  const box = new THREE.Box3().setFromObject(root); const dims = box.getSize(new THREE.Vector3());
  const pet = { id, gold, size, root, inner, height: dims.y, width: Math.max(dims.x, dims.z), silhouette(on) { inner.traverse((o) => { if (o.isMesh) o.material = on ? BLACK : o.userData.orig; }); }, seed: Math.random() * 9 };
  // idle bob + the personal move; t in seconds (game clock), k = how lively (1 on the ground in the pen, 1.6 in the reveal)
  pet.update = (t, k = 1) => {
    const ph = t + pet.seed; inner.position.y = 0.012 * k * Math.abs(Math.sin(ph * 3.0)); inner.scale.set(1 + 0.012 * Math.sin(ph * 6), 1 - 0.012 * Math.sin(ph * 6), 1 + 0.012 * Math.sin(ph * 6));
    inner.rotation.set(0, 0, 0);
    if (spec.hop) { const u = (ph * 0.5) % 1; inner.position.y += u < 0.22 ? 0.2 * Math.sin(u / 0.22 * Math.PI) * k : 0; }
    if (spec.waddle) { inner.rotation.z = 0.14 * Math.sin(ph * 5); inner.position.x = 0.02 * Math.sin(ph * 5); }
    for (const m of movers) { const g = m.g; switch (m.kind) {
      case 'sway': g.rotation.z = 0.35 * Math.sin(ph * 4); break;
      case 'flapL': g.rotation.z = -0.3 - 0.35 * Math.sin(ph * (id === 'comet' ? 6 : 5)); break;
      case 'flapR': g.rotation.z = 0.3 + 0.35 * Math.sin(ph * (id === 'comet' ? 6 : 5)); break;
      case 'puff': { const s = 1 + 0.75 * Math.max(0, Math.sin(ph * 2.6)) ** 2; g.scale.set(s, s, s); break; }
      case 'swish': g.rotation.y = 0.55 * Math.sin(ph * 3.2); break;
      case 'earL': g.rotation.set(0.25 * Math.sin(ph * 2.2), 0, -0.2 - 0.3 * Math.max(0, Math.sin(ph * 1.7))); break;
      case 'earR': g.rotation.set(0.25 * Math.sin(ph * 2.2 + 1), 0, 0.2 + 0.3 * Math.max(0, Math.sin(ph * 1.7 + 1))); break;
      case 'spin': g.rotation.y = ph * 2.4; break;
      case 'flicker': { const f = 1 + 0.22 * Math.sin(ph * 17) + 0.12 * Math.sin(ph * 29); g.scale.set(1 + 0.1 * Math.sin(ph * 23), f, 1 + 0.1 * Math.sin(ph * 19)); g.rotation.x = 0.1 * Math.sin(ph * 13); break; }
      case 'rise': { const u = ((ph * 0.35) + m.i / 6) % 1; g.position.y = 0.34 * u; g.position.x = 0.03 * Math.sin(ph * 2 + m.i); g.scale.setScalar(Math.max(0.01, 1 - 0.8 * u * u)); break; }
    } }
  };
  pet.update(0, 1);
  return pet;
}
