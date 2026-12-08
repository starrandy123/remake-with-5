// Stiltwater model viewer, lit the game's way (DESIGN section 4): warm low sun #FFD9A8 from WSW at ~28 deg, hemisphere #9FD3D0/#7C6448,
// flat shading, thin dark-tar inverted-hull outline #241913, wet-sand ground #B9A27A. Forma GLBs arrive Y-up (Forma z -> glTF y, Forma -y -> glTF +z, +x stays +x).
// Query: ?set=buildings|troops|wall|projectiles  |  ?solo=<model>&view=front|side|top|iso|three  |  &sil=1 (black silhouettes on white)  |  &w=&h=  |  &stage=1..5 (hearth)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const q = new URLSearchParams(location.search);
const W = +(q.get('w') || innerWidth), H = +(q.get('h') || innerHeight);
const sil = q.get('sil') === '1';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = sil ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(sil ? 0xffffff : 0x9FD3D0);
const hemi = new THREE.HemisphereLight(0xB4DCD8, 0xA08764, 1.9); if (!sil) scene.add(hemi);
const sunDir = new THREE.Vector3(-Math.cos(22.5 * Math.PI / 180), 0, Math.sin(22.5 * Math.PI / 180)).multiplyScalar(Math.cos(28 * Math.PI / 180)); sunDir.y = Math.sin(28 * Math.PI / 180);
const sun = new THREE.DirectionalLight(0xFFD9A8, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
if (!sil) scene.add(sun, sun.target);
const GROUND = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: 0xB9A27A })); GROUND.rotation.x = -Math.PI / 2; GROUND.receiveShadow = true; if (!sil) scene.add(GROUND);
const L = new GLTFLoader();
const cache = {};
const load = (n) => cache[n] ||= new Promise((res, rej) => L.load(n.startsWith('/') ? `${n}.glb` : `/forma/out/${n}.glb`, (g) => res(g.scene), undefined, rej));
const OUT = new THREE.Color(0x241913);
function dress(o, outline) {
  const hulls = [];
  o.traverse((m) => {
    if (!m.isMesh) return;
    const mat = m.material;
    if (sil) { m.material = new THREE.MeshBasicMaterial({ color: 0x000000 }); return; }
    m.material = new THREE.MeshLambertMaterial({ color: mat.color.clone(), emissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0), emissiveIntensity: mat.emissiveIntensity ?? 1, flatShading: true });
    m.castShadow = m.receiveShadow = true;
    if (outline) {
      const g = mergeVertices(m.geometry.clone().deleteAttribute('normal').deleteAttribute('uv') || m.geometry.clone(), 1e-4); g.computeVertexNormals();
      const hm = new THREE.MeshBasicMaterial({ color: OUT, side: THREE.BackSide });
      const t = outline;
      hm.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${t.toFixed(4)};`); };
      const h = new THREE.Mesh(g, hm); h.position.copy(m.position); h.quaternion.copy(m.quaternion); h.scale.copy(m.scale); h.userData.hull = true; hulls.push([m, h]);
    }
  });
  for (const [m, h] of hulls) m.parent.add(h);
  return o;
}
const place = async (name, x, z, ry = 0, o = {}) => { const g = (await load(name)).clone(true); dress(g, sil ? 0 : (o.outline ?? 0.022)); g.position.set(x, 0, z); g.rotation.y = ry; if (o.s) g.scale.setScalar(o.s); if (o.hide) g.traverse((m) => { if (o.hide.includes(m.name)) m.visible = false; }); scene.add(g); return g; };
const ISO = { yaw: 45, pitch: 52, fov: 14 };
const R = new THREE.Vector3(1, 0, -1).normalize(), D = new THREE.Vector3(1, 0, 1).normalize();
const at = (u, v) => R.clone().multiplyScalar(u).add(D.clone().multiplyScalar(v));
const solo = q.get('solo'), set = q.get('set');
let cam, target = new THREE.Vector3(), dist = 60;
const view = (yaw, pitch, fov, t, d) => { cam = new THREE.PerspectiveCamera(fov, W / H, 0.1, 600); const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180; cam.position.set(t.x + d * Math.sin(y) * Math.cos(p), t.y + d * Math.sin(p), t.z + d * Math.cos(y) * Math.cos(p)); cam.lookAt(t); };
const stage = +(q.get('stage') || 0);
if (set === 'buildings') {
  // two rows on the camera's own right/depth axes so they read as rows on screen; footprints 4,3,3,3,3 / 3,3,3,2,3 + wall run + rubble
  const rowA = [['hearth', 4], ['bolt_post', 3], ['watch_spire', 3], ['lobber', 3], ['smokehouse', 3]];
  const rowB = [['stilt_cottage', 3], ['net_loft', 3], ['boat_shed', 3], ['cistern', 2], ['salt_pan', 3]];
  let u = -8.8; for (const [n, f] of rowA) { u += f / 2; const p = at(u, -4.6); await place(n, p.x, p.z); u += f / 2 + 1.7; }
  u = -8.8; for (const [n, f] of rowB) { u += f / 2; const p = at(u, 0.4); await place(n, p.x, p.z); u += f / 2 + 1.7; }
  // wall run: 6 segments + posts, one broken; rubble 2,3,4
  for (let i = 0; i < 6; i++) { const p = at(-9 + i, 4.9); await place(i === 3 ? 'wall_broken' : 'wall_segment', p.x, p.z, Math.PI / 4); }
  for (let i = 0; i < 7; i++) { const p = at(-9.5 + i, 4.9); await place('wall_post', p.x, p.z, Math.PI / 4); }
  for (const [n, u2] of [['rubble_2', -1.2], ['rubble_3', 2.2], ['rubble_4', 6.6]]) { const p = at(u2, 4.9); await place(n, p.x, p.z); }
  target.copy(at(0, 0.3)); target.y = 1.0; view(ISO.yaw, ISO.pitch, 15, target, 60);
} else if (set === 'palisade') {
  // a 6-tile run: post, 3 segments, one broken, 2 more, posts at the joints; at the game camera, close
  const seq = ['wall_segment', 'wall_segment', 'wall_segment', 'wall_broken', 'wall_segment', 'wall_segment'];
  for (let i = 0; i < 6; i++) { const p = at(-3 + i + 0.5, 0); await place(seq[i], p.x, p.z, Math.PI / 4); }
  for (let i = 0; i < 7; i++) { if (i === 3 || i === 4) continue; const p = at(-3 + i, 0); await place('wall_post', p.x, p.z, Math.PI / 4); }
  target.copy(at(0, 0)); target.y = 0.6; view(ISO.yaw, ISO.pitch, 7, target, 40); q.set('shadow', '9');
} else if (set === 'troops') {
  const names = ['brute', 'slinger', 'bulwark', 'breacher'];
  const three = q.get('cam') === 'three';
  const sc = 1; let i = 0;
  for (const n of names) { const x = (i - 1.5) * 1.9; await place(n, x, 0, three ? -Math.PI / 2 + 0.75 : -Math.PI / 2, { outline: 0.012 }); i++; }
  target.set(0, 0.55, 0); view(0, three ? 14 : 6, 11, target, 23);
} else if (set === 'sil') {
  // 64 px tall: the tallest raider (the Bulwark) is ~1.34 with its helmet; all at one scale. For each raider: three-quarter, then side profile.
  const names = ['brute', 'slinger', 'bulwark', 'breacher']; let i = 0;
  for (const n of names) { await place(n, (i * 2) * 0.95 - 3.3, 0, -Math.PI / 2 + 0.75); await place(n, (i * 2 + 1) * 0.95 - 3.3, 0, 0); i++; }
  const hh = 1.4; const ww = hh * W / H; cam = new THREE.OrthographicCamera(-ww / 2, ww / 2, 1.38, -0.02, 0.1, 50); cam.position.set(0, 0, 20); cam.lookAt(0, 0, 0); target.set(0, 0, 0);
} else if (solo) {
  const tr = ["brute","slinger","bulwark","breacher"].includes(solo); const g = await place(solo, 0, 0, tr ? -Math.PI / 2 + (+(q.get("ry") || 0.6)) : +(q.get("ry") || 0), { outline: +(q.get("ol") || (tr ? 0.01 : 0.02)) });
  const bb = new THREE.Box3().setFromObject(g); const c = bb.getCenter(new THREE.Vector3()); const sz = bb.getSize(new THREE.Vector3());
  target.copy(c); let r = Math.max(sz.x, sz.y, sz.z); if (q.get('c')) { const [cx, cy, cz, cr] = q.get('c').split(',').map(Number); target.set(cx, cy, cz); r = cr; } const v = q.get('view') || 'iso';
  const d = r * 3.2 / (14 / 20) * 0.9;
  if (q.get('stage')) { /* handled by file name */ }
  if (v === 'front') view(0, 0, 14, target, r * 6); else if (v === 'side') view(90, 0, 14, target, r * 6); else if (v === 'top') view(0, 89.5, 14, target, r * 6);
  else if (v === 'three') view(30, 20, 14, target, r * 6); else if (v === 'turn') view(+(q.get('yaw') || 0), +(q.get('pitch') || 28), 12, target, r * 7); else view(ISO.yaw, ISO.pitch, 14, target, r * 6);
  if (q.get('view') === 'turn') { sun.position.set(0, 0, 0); }
} else if (set === 'projectiles') {
  const names = ['harpoon', 'dart', 'stone_pot', 'sling_stone', 'rowboat', 'crate', 'lantern']; let i = 0;
  for (const n of names) { await place(n, (i - 3) * 1.6, 0, 0); i++; }
  target.set(0, 0.5, 0); view(25, 25, 14, target, 26);
}
if (!sil) { sun.position.copy(target).addScaledVector(sunDir, 60); sun.target.position.copy(target); const s = +(q.get('shadow') || 18); Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix(); }
renderer.render(scene, cam); requestAnimationFrame(() => { renderer.render(scene, cam); window.__READY = true; });
