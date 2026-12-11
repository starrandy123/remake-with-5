// THE LANDING (round 5, D1-D3): after the impact flash the egg SITS upright on the cracked turf, light cracks crackle round it, a yellow-gold glow CHARGES for about a second, light cracks spread over the shell,
// then the shell breaks into chunks as the silhouette stands where it was. Everything here is drawn by the game clock (a held clock, a film and a player see the same frames).
// SOURCES (research/ROUND5_SOURCES.md): the three.js Sprite + additive blending, CanvasTexture and the ShaderMaterial pattern (three r1xx, MIT, game/vendor/three); the radial-ray wedge canvas and the Debris class are ours (ep2_snipe reveal.js, debris.js).
// The look comes from the original's frames (research/sheet2fps_yt2_11-20.png, row 2): a pale blue-white block egg standing on dark cracks, white-cyan sparks, then a yellow glow with light cracks.
import * as THREE from 'three';
import { Debris } from './debris.js';
import { clamp, lerp, smooth, easeOutCubic } from './util.js';

const sRGB = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const cvOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function glowTex() { const c = cvOf(256, 256), g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.7)'); r.addColorStop(0.6, 'rgba(255,255,255,0.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return sRGB(c); }
function raysTex() { const c = cvOf(512, 512), g = c.getContext('2d'); g.translate(256, 256); const gr = g.createRadialGradient(0, 0, 20, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; const N = 16; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, w = (Math.PI * 2 / N) * 0.22; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a - w, a + w); g.closePath(); g.fill(); } return sRGB(c); }
// a jagged lightning bolt, top to bottom, white core with a soft halo (the colour is the sprite's)
function boltTex(rand) { const c = cvOf(128, 256), g = c.getContext('2d'); const pts = []; let x = 64; for (let y = 8; y <= 248; y += 20 + rand() * 14) { x = clamp(x + (rand() - 0.5) * 44, 22, 106); pts.push([x, y]); }
  const path = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }; g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 15; path(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 7; path(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; path(); g.stroke();
  const b = pts[Math.floor(pts.length / 2)]; g.lineWidth = 2.5; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + (rand() < 0.5 ? -1 : 1) * (22 + rand() * 20), b[1] + 26 + rand() * 20); g.stroke(); return sRGB(c); }
function sparkTex() { const c = cvOf(64, 64), g = c.getContext('2d'); g.translate(32, 32); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); return sRGB(c); }
// the light cracks on the SHELL: an equirect canvas for an ellipsoid; jagged bright lines spreading from the front-centre (u 0.25, v 0.5)
function shellCrackTex(rand) { const c = cvOf(1024, 512), g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  const line = (x, y, ang, len, w, depth) => { const pts = [[x, y]]; let a = ang; for (let s = 0; s < len; s += 12 + rand() * 10) { a += (rand() - 0.5) * 1.1; x += Math.cos(a) * 14; y += Math.sin(a) * 14; pts.push([x, y]); if (depth < 2 && rand() < 0.16) line(x, y, a + (rand() < 0.5 ? -1 : 1) * (0.6 + rand() * 0.7), len * 0.45, w * 0.6, depth + 1); }
    const path = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); };
    g.strokeStyle = 'rgba(255,200,40,0.55)'; g.lineWidth = w * 3.2; path(); g.stroke(); g.strokeStyle = 'rgba(255,240,150,0.95)'; g.lineWidth = w * 1.5; path(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = w * 0.6; path(); g.stroke(); };
  for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + (rand() - 0.5) * 0.4; line(256 + Math.cos(a) * 30, 256 + Math.sin(a) * 30, a, 190 + rand() * 140, 6, 0); }
  for (let k = 0; k < 3; k++) line(768, 256, rand() * 6.28, 160, 5, 1);   // the back, so the turning egg keeps a few
  return sRGB(c); }

export function makeLanding({ scene, eggG, eggBox, rand, plant, noCracks }) {
  const root = new THREE.Group(); root.visible = false; root.name = 'landing'; scene.add(root);
  const glowT = glowTex(), raysT = raysTex(), sparkT = sparkTex(), bolts = [0, 1, 2, 3].map(() => boltTex(rand));
  const spr = (map, order) => { const m = new THREE.SpriteMaterial({ map, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false, toneMapped: false, opacity: 0 }); const s = new THREE.Sprite(m); s.renderOrder = order; s.frustumCulled = false; root.add(s); return s; };
  const glow = spr(glowT, 8), rays = spr(raysT, 7), ground = spr(glowT, 6);
  const BOLTS = [...Array(12)].map((_, i) => ({ s: spr(bolts[i % 4], 12), born: -9, seed: i }));
  const SPARKS = [...Array(16)].map((_, i) => ({ s: spr(sparkT, 12), a: rand() * 6.283, r: 0.35 + rand() * 0.6, ph: rand() * 9, sz: 0.1 + rand() * 0.16 }));
  // the shell's light cracks: an ellipsoid just outside the egg, child of the egg so it stands, rocks and turns with it
  const size = eggBox.getSize(new THREE.Vector3()), ctr = eggBox.getCenter(new THREE.Vector3());
  const shellMat = new THREE.ShaderMaterial({ uniforms: { map: { value: shellCrackTex(rand) }, k: { value: 0 }, gain: { value: 1.1 } }, transparent: true, depthWrite: false, depthTest: true, side: THREE.FrontSide, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D map; uniform float k; uniform float gain; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); float d = length((vUv - vec2(0.25, 0.5)) * vec2(2.0, 1.0)); float a = c.a * (1.0 - smoothstep(k * 1.3 - 0.15, k * 1.3, d)); gl_FragColor = vec4(c.rgb * gain, 1.0) * a; }' });
  const shellCracks = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 28), shellMat); shellCracks.renderOrder = 11; shellCracks.visible = false; shellCracks.name = 'shell_cracks';
  // NOT a child of the egg (Box3.setFromObject(eggG), which the body and width walls use, counts invisible children): it is kept on the egg's matrix by hand
  const local = new THREE.Matrix4().compose(ctr, new THREE.Quaternion(), new THREE.Vector3(size.x * 1.07, size.y * 1.05, size.z * 1.07)); shellCracks.scale.set(1, 1, 1); shellCracks.position.set(0, 0, 0); shellCracks.matrixAutoUpdate = false; scene.add(shellCracks);
  const followEgg = () => { eggG.updateMatrixWorld(true); shellCracks.matrix.copy(eggG.matrixWorld).multiply(local); shellCracks.matrixWorldNeedsUpdate = true; };
  let chunks = null; const tmp = new THREE.Vector3();
  const api = {
    root, shellCracks,
    // t: seconds since the impact; pos: the egg's centre (world); eh: the egg's world height; cam: the camera (billboards face it by themselves)
    update(t, pos, eh, clock) {
      if (plant === 'nocharge' || plant === 'noland') { root.visible = false; shellCracks.visible = false; return; }
      root.visible = true; const charge = smooth(0.45, 1.45, t), warm = new THREE.Color().setRGB(1.0, 0.82, 0.16), cool = new THREE.Color().setRGB(0.72, 0.97, 1.0);
      glow.position.copy(pos); glow.scale.setScalar(eh * lerp(1.2, 1.9, charge)); glow.material.color.copy(warm); glow.material.opacity = 0.08 + 0.5 * charge;
      rays.position.copy(pos); rays.scale.setScalar(eh * lerp(1.6, 3.6, charge)); rays.material.rotation = clock * 0.4; rays.material.color.copy(warm); rays.material.opacity = 0.34 * charge;
      ground.position.set(pos.x, 0.05, pos.z + 0.05); ground.scale.set(eh * 2.6, eh * 0.9, 1); ground.material.color.copy(warm); ground.material.opacity = 0.4 * charge;
      // the crackle: a bolt lives about 0.07 s and is then thrown again somewhere round the egg (white-cyan at the impact, gold as the charge builds)
      const col = cool.clone().lerp(warm, smooth(0.35, 0.9, t)), live = t < 0.45 ? 1 : 0.38;
      for (const b of BOLTS) { const age = clock - b.born; if (age > 0.07 + (b.seed % 3) * 0.02) { b.born = clock; const a = rand() * 6.283, rr = 0.18 + rand() * 0.55; b.x = Math.cos(a) * rr * eh * 0.8; b.y = (0.08 + rand() * 0.85) * eh; b.z = Math.sin(a) * 0.3 * eh + 0.35 * eh; b.rot = (rand() - 0.5) * 1.6; b.sz = eh * (0.25 + rand() * 0.4); b.on = rand() < live; }
        b.s.visible = b.on && t < 1.55; b.s.position.set(pos.x + b.x, b.y, pos.z + b.z); b.s.scale.set(b.sz * 0.5, b.sz, 1); b.s.material.rotation = b.rot; b.s.material.color.copy(col); b.s.material.opacity = t < 0.45 ? 0.95 : 0.8; }
      for (const s of SPARKS) { const ph = (clock * 1.3 + s.ph) % 1; s.s.position.set(pos.x + Math.cos(s.a + ph) * s.r * eh * 0.85, eh * (0.05 + ph * 1.0), pos.z + Math.sin(s.a + ph) * 0.25 * eh + 0.3 * eh); s.s.scale.setScalar(s.sz * eh * 0.8 * (1 - 0.6 * ph)); s.s.material.color.copy(col); s.s.material.opacity = 0.9 * (1 - ph) * (t < 0.2 ? t / 0.2 : 1); }
      // the shell's cracks: only after the glow has been rising for a moment
      const kc = clamp((charge - 0.35) / 0.65); shellMat.uniforms.k.value = kc; shellCracks.visible = kc > 0.001 && !noCracks; if (shellCracks.visible) followEgg();
    },
    // the shell breaks: big pale chunks fall round the egg's place and stay for a while
    breakShell(pos, eh, colors) {
      if (chunks) { scene.remove(chunks.mesh); chunks = null; }
      const geo = new THREE.BoxGeometry(1, 0.9, 0.8), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, emissive: 0x7a8899, emissiveIntensity: 0.55 }), items = [];
      for (let i = 0; i < 16; i++) { const a = rand() * 6.283, sp = 1.4 + rand() * 2.4, s = eh * (0.1 + rand() * 0.15); items.push({ p: pos.clone().add(tmp.set(Math.cos(a) * 0.35 * eh, (0.1 + rand() * 0.8) * eh * 0.8, Math.sin(a) * 0.2 * eh).clone()), v: new THREE.Vector3(Math.cos(a) * sp, 2.2 + rand() * 3.2, Math.sin(a) * sp * 0.4), w: new THREE.Vector3(rand() * 9 - 4.5, rand() * 9 - 4.5, rand() * 9 - 4.5), s, c: colors[i % colors.length], fadeAt: 1.6, life: 2.4 }); }
      chunks = new Debris(scene, { geo, mat, unit: 1 }, items, { gravity: 13, bounce: 0.25, floorY: 0 });
    },
    tick(dt) { if (chunks) { chunks.update(dt); if (chunks.done) chunks = null; } },
    hide() { root.visible = false; shellCracks.visible = false; shellMat.uniforms.k.value = 0; },
    info() { return { glow: root.visible ? +glow.material.opacity.toFixed(3) : 0, cracks: shellMat.uniforms.k.value }; },
  };
  return api;
}
