// Egg Town: bright green checker with soft rounded bumps, the launch pad, the pen, the TRAIN pad. All the tiles and bumps are ours.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { A, whole } from './assets.js';
import { mulberry32 } from './util.js';
import { makeCity } from './city.js';

function checkerTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const cols = ['#58F721', '#22C934'];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const x = i * S / 2, y = j * S / 2, w = S / 2;
    g.fillStyle = cols[(i + j) & 1]; g.fillRect(x, y, w, w);
    // a soft rounded bump (our tile, not a stud): light centre, darker rim
    const gr = g.createRadialGradient(x + w / 2, y + w / 2, w * 0.05, x + w / 2, y + w / 2, w * 0.5);
    gr.addColorStop(0, 'rgba(255,255,160,0.28)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.0)'); gr.addColorStop(1, 'rgba(0,70,0,0.22)');
    g.fillStyle = gr; g.fillRect(x, y, w, w);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(72, 72); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeYard() {
  const g = new THREE.Group(); g.name = 'yard';
  const geo = new THREE.PlaneGeometry(160, 160, 160, 160); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; // soft bumps, flat near the pad
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const d = Math.hypot(x - 2, z); const k = Math.min(1, Math.max(0, (d - 3) / 3));
    p.setY(i, k * 0.07 * (Math.sin(x * 1.7) * Math.cos(z * 1.3) + 0.5 * Math.sin(x * 3.1 + z * 2.3))); }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, (() => { const t = checkerTexture(); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 1 }); })());
  ground.position.set(0, 0, -50); ground.receiveShadow = true; ground.name = 'ground'; g.add(ground);
  const PLANT = new URLSearchParams(location.search).get('plant') || '';
  const pad = PLANT === 'pad' ? whole('pad') : new THREE.Group(); pad.name = 'pad';   // plant `pad`: the old round launch pad under him is back (the no_pad wall reads it red)
  // the launch pad is gone (theirs has none: bare checker turf under him); the empty group stays so the assembly film's step list keeps its shape
  g.add(pad);
  const PQ = (new URLSearchParams(location.search).get('pen') || '0,-4.3,0.78,0').split(',').map(Number); const pen = whole('pen'); pen.scale.setScalar(PQ[2]); pen.position.set(PQ[0], 0, PQ[1]); pen.rotation.y = PQ[3]; pen.name = 'pen'; g.add(pen);
  const train = whole('train_pad'); train.scale.setScalar(0.7); train.position.set(1.25, 0, -1.7); train.name = 'train_pad'; g.add(train);
  // props: round bushes, and a striped-awning kiosk (ours, primitives)
  const hotm = (c, e = 0.25) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.7 });
  for (const [x, z, r] of [[-1.7, -1.1, 0.34], [-1.45, -1.3, 0.26], [1.95, -2.6, 0.38], [2.25, -2.4, 0.28], [-2.6, -3.0, 0.45], [2.8, -4.4, 0.5]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), hotm(0x22c93a, 0.35)); b.scale.y = 0.85; b.position.set(x, r * 0.8, z); b.castShadow = true; g.add(b); }
  // a striped-awning STALL and a wooden FENCE, left of him (the original's frame: the blue-white awning over a wooden stall, a block fence in front of it). Ours, primitives, one merged mesh each.
  const kiosk = new THREE.Group(); kiosk.name = 'kiosk'; kiosk.position.set(-3.5, 0, -3.3); kiosk.rotation.y = 0.35;
  { const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 1.3), hotm(0xc99a5b, 0.35)); body.position.y = 0.75; const win = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.06), hotm(0x6fd0ff, 0.6)); win.position.set(0, 0.95, 0.67);
    kiosk.add(body, win); for (let i = 0; i < 10; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 1.1), hotm(i % 2 ? 0xffffff : 0x1e7bff, 0.5)); st.position.set(-1.26 + i * 0.28, 1.62, 0.78); st.rotation.x = 0.4; kiosk.add(st); } kiosk.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
  g.add(kiosk);
  { const parts = [], m4 = new THREE.Matrix4(), col = [], add = (sx, sy, sz, x, y, z, c) => { const b = new THREE.BoxGeometry(sx, sy, sz); b.translate(x, y, z); const n = b.attributes.position.count, cc = new THREE.Color(c); const arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = cc.r; arr[i * 3 + 1] = cc.g; arr[i * 3 + 2] = cc.b; } b.setAttribute('color', new THREE.BufferAttribute(arr, 3)); parts.push(b); };
    const wood = [0xd9a756, 0xc4903f, 0xe2b968];   // a block fence along x at z = -2.5, then turning back along z: posts and two rails of cubes
    for (let i = 0; i < 12; i++) { const x = -3.2 - i * 0.62; add(0.28, 0.95, 0.28, x, 0.475, -2.5, wood[i % 3]); if (i < 11) { add(0.62, 0.16, 0.12, x - 0.31, 0.7, -2.5, wood[(i + 1) % 3]); add(0.62, 0.16, 0.12, x - 0.31, 0.38, -2.5, wood[(i + 2) % 3]); } }
    for (let i = 0; i < 6; i++) { const z = -2.5 - i * 0.62; add(0.28, 0.95, 0.28, -10.4, 0.475, z, wood[i % 3]); add(0.12, 0.16, 0.62, -10.4, 0.7, z - 0.31, wood[(i + 1) % 3]); add(0.12, 0.16, 0.62, -10.4, 0.38, z - 0.31, wood[(i + 2) % 3]); }
    const fence = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: 0x6b4a1a, emissiveIntensity: 0.45 })); fence.name = 'fence'; fence.castShadow = true; g.add(fence); }
  const city = makeCity(41, PLANT === 'scaffold'); if (PLANT !== 'flatcity') g.add(city);   // plant `flatcity`: the backdrop is bare sky (the world_boxes wall reads it red)
  return { group: g, ground, pad, pen, train, city };
}
// the dark crack decal on the ground (round 5, D1): the turf under the egg CRACKS. Jagged dark lines radiate from the impact with side branches (a random walk that thins as it goes), a dark rim round each line, a dark pit in the middle.
// Drawn once on a canvas and laid flat on the turf as a projected quad (three's DecalGeometry is not in game/vendor; a flat quad is enough on this flat ground).
export function makeCrack() {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const r = mulberry32(7); g.translate(N / 2, N / 2); g.lineCap = g.lineJoin = 'round';
  const walk = (x, y, ang, len, w, depth) => { const pts = [[x, y]]; let a = ang, d = 0; while (d < len) { const st = 22 + r() * 26; a += (r() - 0.5) * 0.9; x += Math.cos(a) * st; y += Math.sin(a) * st; d += st; pts.push([x, y]); if (depth < 3 && r() < 0.28) walk(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.8), (len - d) * 0.7, w * 0.62, depth + 1); }
    const path = (ww) => { g.beginPath(); pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.lineWidth = ww; g.stroke(); };
    g.strokeStyle = 'rgba(8,50,14,0.45)'; path(w * 2.6); g.strokeStyle = '#150a1c'; path(w); };
  const K = 11; for (let k = 0; k < K; k++) walk(0, 0, (k / K) * Math.PI * 2 + (r() - 0.5) * 0.45, 330 + r() * 150, 15 - r() * 4, 0);
  const d = g.createRadialGradient(0, 0, 8, 0, 0, 90); d.addColorStop(0, '#0b0510'); d.addColorStop(0.7, 'rgba(30,18,40,0.9)'); d.addColorStop(1, 'rgba(60,40,70,0)'); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; m.name = 'crack'; return m;
}
