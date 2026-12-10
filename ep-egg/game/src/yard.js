// Egg Town: bright green checker with soft rounded bumps, the launch pad, the pen, the TRAIN pad. All the tiles and bumps are ours.
import * as THREE from 'three';
import { A, whole } from './assets.js';
import { mulberry32 } from './util.js';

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
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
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
  const pad = whole('pad'); pad.name = 'pad'; g.add(pad);
  const PQ = (new URLSearchParams(location.search).get('pen') || '0,-4.3,0.78,0').split(',').map(Number); const pen = whole('pen'); pen.scale.setScalar(PQ[2]); pen.position.set(PQ[0], 0, PQ[1]); pen.rotation.y = PQ[3]; pen.name = 'pen'; g.add(pen);
  const train = whole('train_pad'); train.scale.setScalar(0.7); train.position.set(1.25, 0, -1.7); train.name = 'train_pad'; g.add(train);
  // props: round bushes, and a striped-awning kiosk (ours, primitives)
  const hotm = (c, e = 0.25) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.7 });
  for (const [x, z, r] of [[-1.7, -1.1, 0.34], [-1.45, -1.3, 0.26], [1.95, -2.6, 0.38], [2.25, -2.4, 0.28], [-2.6, -3.0, 0.45], [2.8, -4.4, 0.5]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), hotm(0x22c93a, 0.35)); b.scale.y = 0.85; b.position.set(x, r * 0.8, z); b.castShadow = true; g.add(b); }
  const kiosk = new THREE.Group(); kiosk.position.set(2.7, 0, -6.2);
  { const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 0.9), hotm(0xfff3d6, 0.3)); body.position.y = 0.5; const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 0.05), hotm(0x6fd0ff, 0.5)); win.position.set(0, 0.6, 0.46);
    kiosk.add(body, win); for (let i = 0; i < 6; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.7), hotm(i % 2 ? 0xffffff : 0x1e7bff, 0.4)); st.position.set(-0.65 + i * 0.26, 1.08 - 0.0, 0.62); st.rotation.x = 0.35; kiosk.add(st); } kiosk.traverse((o) => { if (o.isMesh) o.castShadow = true; }); }
  g.add(kiosk);
  return { group: g, ground, pad, pen, train };
}
// the dark crack decal on the ground: a jagged star made of thin dark wedges, painted at the landing spot
export function makeCrack() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = mulberry32(7);
  g.translate(128, 128); g.fillStyle = '#1b1020';
  // 6 wedge-shaped cracks radiating, wide at the centre (about 0.07 of the decal) and tapering to a point, each with one kink
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + (r() - 0.5) * 0.35, w0 = 0.2 + r() * 0.06, len = 112 + r() * 14, kink = (r() - 0.5) * 0.5;
    const pt = (rad, da, wid) => [Math.cos(a + da) * rad - Math.sin(a + da) * wid, Math.sin(a + da) * rad + Math.cos(a + da) * wid];
    g.beginPath(); const L = [pt(18, 0, 20 * w0 * 2.4), pt(62, kink * 0.5, 9), pt(len, kink, 0)], R = [pt(18, 0, -20 * w0 * 2.4), pt(62, kink * 0.5, -9)];
    g.moveTo(...L[0]); g.lineTo(...L[1]); g.lineTo(...L[2]); g.lineTo(...R[1]); g.lineTo(...R[0]); g.closePath(); g.fill(); }
  // the dent: a dark pit with a lighter rim shading
  const d = g.createRadialGradient(0, 0, 6, 0, 0, 34); d.addColorStop(0, '#0b0510'); d.addColorStop(0.75, '#2a1830'); d.addColorStop(1, 'rgba(60,40,70,0)'); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 2; m.name = 'crack'; return m;
}
