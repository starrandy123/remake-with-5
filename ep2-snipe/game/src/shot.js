// the shot: a white-blue crescent slash on the camera, a tapered streak from the muzzle to the target, a camera kick, letterbox bars.
// Effects only (drawn at runtime, additive); driven by the clock the caller passes to update(now).
import * as THREE from 'three';
import { clamp01, easeOutCubic } from './debris.js';

const BAR = 0.08;                 // each bar: 8% of the frame height
let bars = null;
function ensureBars() {
  if (bars) return bars;
  const mk = (top) => { const d = document.createElement('div'); d.style.cssText = `position:fixed;left:0;right:0;${top ? 'top' : 'bottom'}:0;height:${BAR * 100}vh;background:#000;z-index:4;pointer-events:none;transform:translateY(${top ? '-100%' : '100%'});`; document.body.appendChild(d); return d; };
  bars = { top: mk(true), bot: mk(false), inAt: null, outAt: null };
  return bars;
}
export function barsIn(now) { const b = ensureBars(); b.inAt = now; b.outAt = null; }
export function barsOut(now) { const b = ensureBars(); if (b.outAt == null) b.outAt = now; }
export function updateBars(now) {
  if (!bars || bars.inAt == null) return;
  // no bars on a phone held upright; 4% on a phone turned; 8% elsewhere (the buttons are always above them)
  const h = innerWidth < innerHeight ? 0 : innerHeight < 500 ? 0.04 : BAR; bars.top.style.height = bars.bot.style.height = `${h * 100}vh`;
  let f = clamp01((now - bars.inAt) / 0.15);
  if (bars.outAt != null) f = Math.min(f, 1 - clamp01((now - bars.outAt) / 0.15));
  f = easeOutCubic(f);
  bars.top.style.transform = `translateY(${-(1 - f) * 100}%)`; bars.bot.style.transform = `translateY(${(1 - f) * 100}%)`;
}

// one full-screen additive pass: the beam from the muzzle side (lower right) to the target, and the crescent slash on the beam just beside the target
const SHOT_FRAG = `
precision highp float; varying vec2 vUv; uniform float uAge; uniform float uAsp; uniform vec2 uM; uniform vec2 uTg;
float hash(float n){ return fract(sin(n*91.7)*43758.5453); }
void main(){
  vec2 p = (vUv - 0.5) * vec2(uAsp, 1.0) * 2.0;           // y in -1..1 = 1080 px at 1080p: 1 px = 0.00185
  float fade = 1.0 - smoothstep(0.06, 0.3, uAge);
  float head = clamp(uAge / 0.07, 0.0, 1.0);
  vec2 axis = uM - uTg; float L = length(axis); vec2 dir = axis / L; vec2 nrm = vec2(-dir.y, dir.x);
  // beam: from the target out past the screen edge, 6 px white core, cyan glow around it
  vec2 d = p - uTg; float s = dot(d, dir); float perp = abs(dot(d, nrm));
  float reach = L * 1.25 * head;
  float inb = step(0.0, s) * (1.0 - smoothstep(reach * 0.96, reach, s));
  float ramp = smoothstep(0.0, 0.25, s) * (0.7 + 0.3 * smoothstep(0.0, 1.0, s / L));
  float core = (1.0 - smoothstep(0.0115, 0.0145, perp)) * inb * ramp;
  float hot = (1.0 - smoothstep(0.002, 0.0075, perp)) * inb * ramp;
  float glow = exp(-perp / 0.03) * inb * ramp * 1.0;
  float flare = exp(-perp / 0.075) * inb * smoothstep(0.35, 0.0, s) * 0.55;
  // slash: crescent bulging toward the target, centred on the beam a little beside it
  vec2 S = uTg + dir * 0.34; vec2 e = p - S; vec2 q = vec2(dot(e, dir), dot(e, nrm));
  float grow = 0.6 + 0.4 * (1.0 - pow(1.0 - clamp(uAge / 0.12, 0.0, 1.0), 3.0));
  float R = 0.5 * grow;
  float d1 = length(q) - R;
  float d2 = length(q - vec2(0.17 * grow, 0.0)) - R;
  float m = max(d1, -d2);
  float body = 1.0 - smoothstep(-0.004, 0.012, m);
  float scr = smoothstep(0.012, 0.07, -m);
  float sglow = exp(-max(m, 0.0) * 11.0) * 0.5;
  float ang = atan(q.y, q.x); float r = length(q); float idx = floor(ang * 5.0);
  float spike = pow(abs(sin(ang * 26.0 + hash(idx) * 6.0)), 28.0) * (1.0 - smoothstep(R, R * (1.12 + 0.35 * hash(idx + 3.0)), r)) * step(R * 0.96, r) * step(q.x, 0.2);
  vec3 cyan = vec3(0.50, 0.91, 1.0), white = vec3(1.0);
  vec3 col = cyan * (glow + flare + body * 0.9 + sglow + core * 1.2) + white * (hot * 1.2 + scr * 1.6 + spike * 1.1);
  gl_FragColor = vec4(col * fade, 1.0);
}`;

const additive = (extra) => new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, ...extra });

// fireShot(scene, camera, from, to, t0): from = muzzle world point (null: camera-space right .35, down .3, forward .6), to = target world point.
// Returns { update(now), kick, hitAt, done }. The beam is drawn in screen space from the muzzle's side to the target's projection.
export function fireShot(scene, camera, from, to, t0, opts = {}) {
  const useQuad = opts.quad !== false;      // quad:false = the bars, the kick and the clock only (the blast draws the shot)
  const muzzle = from ? from.clone() : camera.localToWorld(new THREE.Vector3(0.35, -0.3, -0.6));
  const target = to.clone();
  const mat = additive({ uniforms: { uAge: { value: 0 }, uAsp: { value: camera.aspect }, uM: { value: new THREE.Vector2() }, uTg: { value: new THREE.Vector2() } }, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`, fragmentShader: SHOT_FRAG });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); quad.frustumCulled = false; quad.renderOrder = 100; if (useQuad) scene.add(quad);
  const nd = new THREE.Vector3();
  const fx = {
    kick: 0, done: false, t0, hitAt: t0 + 0.3,
    update(now) {
      const age = now - t0;
      if (age < 0) return;
      if (age > 0.5) { if (!fx.done) { fx.done = true; if (useQuad) scene.remove(quad); mat.dispose(); } fx.kick = 0; return; }
      const asp = camera.aspect;
      if (useQuad) { nd.copy(target).project(camera); mat.uniforms.uTg.value.set(nd.x * asp, nd.y);
      // the muzzle side: right edge of the frame, below the middle (the muzzle itself is off-screen when zoomed)
      mat.uniforms.uM.value.set(asp * 1.0, -0.52);
      mat.uniforms.uAge.value = age; mat.uniforms.uAsp.value = asp; }
      fx.kick = THREE.MathUtils.degToRad(1.5) * (age < 0.03 ? age / 0.03 : Math.pow(1 - clamp01((age - 0.03) / 0.25), 2));
    },
  };
  barsIn(t0);
  fx.update(t0);
  return fx;
}
