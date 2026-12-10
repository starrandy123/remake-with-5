import * as THREE from 'three';
import { clamp, lerp, easeOutBack } from './util.js';
import { Debris, shardOf } from './debris.js';

// ---- the trail below the egg: magenta (at the egg) to cyan (the tail), additive, wobbling, fading. Bloom does the glow.
export const TRAIL_LEN = 3.2;
export function makeTrail() {
  const geo = new THREE.PlaneGeometry(1, 1, 1, 40); geo.translate(0, -0.5, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, toneMapped: false, fog: false,
    uniforms: { t: { value: 0 }, len: { value: TRAIL_LEN }, amp: { value: 1 }, w: { value: 0.3 } },
    vertexShader: 'varying vec2 vU; uniform float t; uniform float len; uniform float amp; uniform float w; void main(){ vU = uv; float v = 1.0 - uv.y; vec3 p = position; p.x *= mix(w, 0.07, pow(v, 0.8)); p.x += sin(v*11.0 - t*9.0) * 0.07 * v * amp; p.y *= len; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t; void main(){ float v = 1.0 - vU.y; vec3 magenta = vec3(1.0,0.24,0.8), violet = vec3(0.55,0.3,1.0), cyan = vec3(0.2,0.9,1.0); vec3 c = mix(magenta, violet, smoothstep(0.0,0.45,v)); c = mix(c, cyan, smoothstep(0.4,0.95,v)); float edge = 1.0 - pow(abs(vU.x-0.5)*2.0, 3.5); float stripe = 0.85 + 0.15*sin(v*40.0 - t*18.0); float a = pow(1.0 - v, 0.7) * edge * stripe; gl_FragColor = vec4(c*0.92, clamp(a*1.6,0.,1.)); }' });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 5; m.name = 'trail'; m.position.set(0, -0.1, -0.05);
  // a soft halo round the egg
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vU; void main(){ float d = length(vU-0.5)*2.; float a = pow(max(0.,1.-d),2.2); gl_FragColor = vec4(vec3(1.0,0.45,0.9)*a*1.1, a*0.8); }' }));
  halo.position.set(0, 0.45, -0.1); halo.renderOrder = 4; m.add(halo); return m;
}

// ---- gift boxes: "x2 LUCK", floating into the egg's path and popping when collected
function labelTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.font = '700 74px Fredoka, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = '#1b1450'; g.strokeText('x2', 128, 76); g.fillStyle = '#fff'; g.fillText('x2', 128, 76); g.font = '700 38px Fredoka, sans-serif'; g.lineWidth = 10; g.strokeText('LUCK', 128, 118); g.fillStyle = '#7dff6a'; g.fillText('LUCK', 128, 118);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makePickup(yb, side) {
  const g = new THREE.Group(); g.userData = { yb, side, collected: false, pop: -1 };
  const em = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.4 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 1.0), em(0xff3dcb, 0.35));
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.94, 0.18), em(0xffe14a, 0.4)); const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.94, 1.04), rib1.material);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.22, 1.14), em(0xff7ee0, 0.35)); lid.position.y = 0.55;
  // the green clover on the front
  const clover = new THREE.Group(); const gm = em(0x3fdc4a, 0.6);
  for (const [x, y] of [[-0.13, 0.13], [0.13, 0.13], [-0.13, -0.13], [0.13, -0.13]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), gm); l.scale.z = 0.35; l.position.set(x, y, 0); clover.add(l); }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), gm); stem.position.set(0.04, -0.3, 0); stem.rotation.z = 0.35; clover.add(stem); clover.position.set(0, 0.08, 0.53); clover.scale.setScalar(1.1);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: labelTex(), transparent: true, toneMapped: false })); lab.position.set(0, -0.3, 0.52);
  // glowing rays behind it
  const rays = new THREE.Mesh(new THREE.CircleGeometry(2.0, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float t; void main(){ vec2 p = vU-0.5; float d = length(p)*2.; float a = atan(p.y,p.x); float r = 0.5+0.5*sin(a*10.0+t*1.5); float fall = pow(max(0.,1.-d),1.5); gl_FragColor = vec4(vec3(1.0,0.75,0.95)*(0.35+0.9*r)*fall, fall*(0.3+0.7*r)); }' })); rays.position.z = -0.5;
  g.add(rays, box, rib1, rib2, lid, clover, lab); g.userData.parts = { box, lab, glow: rays, rays }; return g;
}

// ---- bursts: white puffs when the egg punches a cloud layer, gold stars for PERFECT, shell on the crack
export class Puffs {
  constructor(scene) { this.scene = scene; this.list = []; this.geo = new THREE.SphereGeometry(0.5, 12, 9); this.mat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xaad0ff, emissiveIntensity: 0.6, roughness: 1, transparent: true }); this.count = 0; }
  burst(pos, n = 18, spread = 6) {
    this.count++;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(this.geo, this.mat.clone()); const a = (i / n) * 6.283 + Math.random() * 0.3; const s = 0.4 + Math.random() * 0.8;
      m.position.copy(pos); m.scale.setScalar(s); m.userData = { v: new THREE.Vector3(Math.cos(a) * spread * (0.5 + Math.random()), Math.sin(a) * spread * (0.5 + Math.random()) * 0.8, 0.5 + Math.random() * 2), life: 0, s }; this.scene.add(m); this.list.push(m); }
  }
  update(dt) { this.list = this.list.filter((m) => { const u = m.userData; u.life += dt; m.position.addScaledVector(u.v, dt); u.v.multiplyScalar(1 - 2.2 * dt); const k = u.life / 0.9; m.scale.setScalar(u.s * (1 + k * 1.6)); m.material.opacity = clamp(1 - k); if (k >= 1) { this.scene.remove(m); m.material.dispose(); return false; } return true; }); }
}
export function shellBurst(scene, pos, rand) {
  const items = [];
  // the shards go UP and SIDEWAYS, never toward the camera (phase 1 nit: they covered Bo's face): x carries the spread, z is a small push AWAY from the camera
  for (let i = 0; i < 12; i++) { const a = rand() * 6.283, sp = 1.4 + rand() * 1.8; items.push({ p: pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.25, 0.15, -Math.abs(Math.sin(a)) * 0.2)), v: new THREE.Vector3(Math.cos(a) * sp * 1.7, 5.4 + rand() * 2.6, -Math.abs(Math.sin(a)) * sp * 0.5), w: new THREE.Vector3(rand() * 12 - 6, rand() * 12 - 6, rand() * 12 - 6), s: 0.16 + rand() * 0.18, c: 0xffffff, fadeAt: 1.8, life: 2.4 }); }
  return new Debris(scene, shardOf(), items, { gravity: 14, bounce: 0.3, floorY: 0.1 });
}

// ---- radial speed lines on a 2D canvas over the picture
export function makeSpeedLines(canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, dpr = 1;
  const rr = []; let s = 12345; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = 0; i < 34; i++) rr.push({ a: rnd() * 6.283, r0: 0.16 + rnd() * 0.3, l: 0.25 + rnd() * 0.45, w: 1.2 + rnd() * 3.2, ph: rnd() });
  return {
    resize(w, h, d) { dpr = d; W = canvas.width = Math.round(w * d); H = canvas.height = Math.round(h * d); },
    draw(on, strength, t) {
      g.clearRect(0, 0, W, H); if (!on || strength <= 0.02) return; const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2;
      g.lineCap = 'round';
      for (const l of rr) { const k = (t * 1.6 + l.ph) % 1; const r0 = R * (l.r0 + k * 0.35), r1 = r0 + R * l.l * strength; const a = l.a; g.strokeStyle = `rgba(255,255,255,${0.38 * strength * (1 - k * 0.5)})`; g.lineWidth = l.w * dpr * (0.5 + strength);
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
    },
  };
}
