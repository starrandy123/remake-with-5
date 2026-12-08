// Effects. three.quarks (MIT) for smoke, dust, sparks, muzzle stars, glows and fire; our own pools for rings, debris, crumble parts and
// projectiles (real meshes: harpoon, dart, stone pot, sling stone). Every effect is driven by a sim EVENT.
import * as THREE from 'three';
import { BatchedRenderer, ParticleSystem, RenderMode, ConstantValue, IntervalValue, ConstantColor, Gradient, ColorOverLife, SizeOverLife, PiecewiseBezier, Bezier, ApplyForce, SphereEmitter, CircleEmitter, PointEmitter, ConeEmitter, Vector3 as QV3, Vector4 as QV4, RotationOverLife } from 'three.quarks';
import { models, mergeParts, p3 } from './assets.js';
import { litMaterial } from './materials.js';
import { FEEL, fr } from './feel.js';

const GR = (c0, a0, c1, a1) => { const A = new THREE.Color(c0), B = new THREE.Color(c1); return new Gradient([[new QV3(A.r, A.g, A.b), 0], [new QV3(B.r, B.g, B.b), 1]], [[a0, 0], [a0, 0.3], [a1, 1]]); };
const rnd = (a, b) => a + Math.random() * (b - a);
const C4 = (hex, a = 1) => { const c = new THREE.Color(hex); return new QV4(c.r, c.g, c.b, a); };

function canvasTex(draw, size = 128) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); draw(x, size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function makeTextures() {
  const puff = canvasTex((x, s) => { x.clearRect(0, 0, s, s); for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, r = Math.random() * s * 0.2, cx = s / 2 + Math.cos(a) * r, cy = s / 2 + Math.sin(a) * r, rad = s * (0.22 + Math.random() * 0.14); const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); } });
  const dense = canvasTex((x, s) => { x.clearRect(0, 0, s, s); for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, r = Math.random() * s * 0.2, cx = s / 2 + Math.cos(a) * r, cy = s / 2 + Math.sin(a) * r, rad = s * (0.24 + Math.random() * 0.14); const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); } });
  const volume = canvasTex((x, s) => { x.clearRect(0, 0, s, s); for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28, r = Math.random() * s * 0.14, cx = s / 2 + Math.cos(a) * r, cy = s / 2 + Math.sin(a) * r, rad = s * (0.26 + Math.random() * 0.1); const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
    x.globalCompositeOperation = 'source-in'; const lg = x.createLinearGradient(0, s * 0.12, 0, s * 0.88); lg.addColorStop(0, '#F2EAD6'); lg.addColorStop(0.5, '#E6DCC6'); lg.addColorStop(1, '#A59272'); x.fillStyle = lg; x.fillRect(0, 0, s, s); x.globalCompositeOperation = 'source-over'; });
  const glow = canvasTex((x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); });
  const star = canvasTex((x, s) => { x.clearRect(0, 0, s, s); x.translate(s / 2, s / 2); const g = x.createRadialGradient(0, 0, 0, 0, 0, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 0.16 : 0.5) * s * (i % 4 === 0 ? 1 : 0.7); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); });
  const spark = canvasTex((x, s) => { const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.9)'); g.addColorStop(0.55, 'rgba(255,255,255,0.0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }, 32);
  const streak = canvasTex((x, s) => { const g = x.createLinearGradient(0, 0, s, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, s * 0.35, s, s * 0.3); const h = x.createLinearGradient(0, 0, 0, s); h.addColorStop(0, 'rgba(0,0,0,0.0)'); }, 64);
  return { puff, dense, volume, glow, star, spark, streak };
}

const ringVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const ringFS = `uniform float uT; uniform vec3 uColor; uniform float uAlpha; uniform float uFill; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9,78.2))) * 4375.5); }
void main(){ vec2 q = (vUv - 0.5) * 2.0; float r = length(q); float ang = atan(q.y, q.x); float n = 0.5 + 0.5 * sin(ang * 7.0 + uT * 6.0) * 0.5;
  float rr = mix(0.2, 0.96, 1.0 - pow(1.0 - uT, 2.2)); float wd = mix(0.20, 0.04, uT);
  float ring = smoothstep(wd, 0.0, abs(r - rr * (0.95 + 0.05 * n)));
  float fill = uFill * smoothstep(1.0, 0.0, r / max(rr, 0.1)) * (1.0 - uT);
  float a = (ring + fill) * uAlpha * (1.0 - uT * uT) * step(r, 1.0);
  gl_FragColor = vec4(uColor, a);
#include <tonemapping_fragment>
#include <colorspace_fragment> }`;

export class FX {
  constructor(scene, camera, opts = {}) {
    this.scene = scene; this.camera = camera; this.tex = makeTextures(); this.t = 0; this.queue = []; this.groundH = () => 0.1;
    this.br = new BatchedRenderer(); scene.add(this.br);
    const mk = (map, blending, extra = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending, ...extra });
    this.mat = { volume: mk(this.tex.volume, THREE.NormalBlending), glowD: mk(this.tex.glow, THREE.AdditiveBlending), dust: mk(this.tex.dense, THREE.NormalBlending), smoke: mk(this.tex.puff, THREE.NormalBlending), glow: mk(this.tex.glow, THREE.AdditiveBlending, { depthTest: false }), star: mk(this.tex.star, THREE.AdditiveBlending, { depthTest: false }), spark: mk(this.tex.spark, THREE.AdditiveBlending), fire: mk(this.tex.puff, THREE.AdditiveBlending) };
    // rings
    this.rings = []; const rg = new THREE.PlaneGeometry(1, 1); rg.rotateX(-Math.PI / 2);
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(rg, new THREE.ShaderMaterial({ vertexShader: ringVS, fragmentShader: ringFS, transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uColor: { value: new THREE.Color(1, 1, 1) }, uAlpha: { value: 1 }, uFill: { value: 0 } } })); m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); this.rings.push({ m, t: 0, dur: 1, active: false }); }
    // debris (splinters, stakes) - one instanced draw
    const dg = new THREE.BoxGeometry(1, 1, 1); this.debrisCap = 200;
    this.debris = new THREE.InstancedMesh(dg, new THREE.MeshLambertMaterial({ flatShading: true }), this.debrisCap); this.debris.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.debris.count = 0; this.debris.frustumCulled = false; this.debris.castShadow = false;
    this.debris.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(this.debris); this.dlist = [];
    this.chunks = []; this.chunkMat = litMaterial();
    this.trailSys = []; this.damageSys = new Map(); this.chimneys = [];
    this.lingers = [];
    this.proj = null;
  }
  // ------------------------------------------------------------------ quarks one-shots
  _sys(o) {
    const ps = new ParticleSystem({ duration: o.duration ?? 1, looping: o.looping ?? false, autoDestroy: !o.looping, worldSpace: true, startLife: o.life, startSpeed: o.speed ?? new ConstantValue(0), startRotation: o.rot ?? new IntervalValue(0, 6.28),
      startSize: o.size, startColor: o.color, emissionOverTime: o.rate ?? new ConstantValue(0), emissionBursts: o.burst ? [{ time: o.burstTime ?? 0, count: new ConstantValue(o.burst), cycle: 1, interval: 0.01, probability: 1 }] : [],
      shape: o.shape ?? new PointEmitter(), material: o.material, renderMode: o.mode ?? RenderMode.BillBoard, behaviors: o.behaviors ?? [], renderOrder: o.order ?? 4 });
    ps.emitter.position.copy(o.pos); if (o.rotX) ps.emitter.rotation.x = o.rotX;
    this.scene.add(ps.emitter); this.br.addSystem(ps); return ps;
  }
  _grow(a, b, c = null) { return new SizeOverLife(new PiecewiseBezier([[new Bezier(a, (a + b) / 2, b * 0.95, b), 0]])); }
  puff(pos, o = {}) {
    const col = o.color ?? 0xB9B3A6, s = o.size ?? 1.5, life = o.life ?? 0.7;
    return this._sys({ pos, duration: 0.2, life: new IntervalValue(life * 0.7, life), size: new IntervalValue(s * 0.55, s * 0.85), burst: o.count ?? 5, material: o.dense ? this.mat.dust : this.mat.smoke, color: new ConstantColor(C4(col, 0.9)),
      speed: new IntervalValue((o.spread ?? 1.2) * 0.4, o.spread ?? 1.2), shape: new CircleEmitter({ radius: (o.radius ?? 0.4), thickness: 1, arc: Math.PI * 2 }), rotX: -Math.PI / 2,
      behaviors: [new ColorOverLife(GR(col, 1.0, o.fade ?? col, 0)), this._grow(0.55, 1.6), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(o.rise ?? 0.9))] });
  }
  // a lit volume: cream on top shading to mud only underneath, an upright camera-facing billboard (never rotated), growing 1 -> 2.5 as its alpha fades
  volumePuff(pos, o = {}) {
    const s = o.size ?? 2, life = o.life ?? 1.2;
    return this._sys({ pos, duration: 0.25, life: new IntervalValue(life * 0.75, life), size: new IntervalValue(s * 0.55, s * 0.8), burst: o.count ?? 10, material: this.mat.volume, rot: new ConstantValue(0), color: new ConstantColor(C4(0xFFFFFF, 1)),
      speed: new IntervalValue((o.spread ?? 1) * 0.35, o.spread ?? 1), shape: new CircleEmitter({ radius: o.radius ?? 0.4, thickness: 1, arc: Math.PI * 2 }), rotX: -Math.PI / 2,
      behaviors: [new ColorOverLife(GR(0xFFFFFF, 0.92, 0xFFFFFF, 0)), this._grow(1, 2.5), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(o.rise ?? 1.2))], order: 5 });
  }
  sparks(pos, n = 5, col = 0xFFE9B0, speed = 3) {
    return this._sys({ pos, duration: 0.1, life: new IntervalValue(0.12, 0.28), size: new IntervalValue(0.07, 0.13), burst: n, material: this.mat.spark, color: new ConstantColor(C4(col, 1)), speed: new IntervalValue(speed * 0.5, speed), shape: new SphereEmitter({ radius: 0.05, thickness: 1, arc: Math.PI * 2 }),
      behaviors: [new ColorOverLife(GR(col, 1, 0xFF9A3C, 0)), new ApplyForce(new QV3(0, -1, 0), new ConstantValue(9))], order: 6 });
  }
  flashSprite(pos, size, frames, col = 0xFFFFFF, mat = 'glow') {
    return this._sys({ pos, duration: 0.05, life: new ConstantValue(fr(frames)), size: new ConstantValue(size), burst: 1, material: this.mat[mat], color: new ConstantColor(C4(col, 1)), rot: new ConstantValue(0), speed: new ConstantValue(0),
      behaviors: [new ColorOverLife(GR(col, 1, col, 0.0))], order: 7 });
  }
  star(pos, size, frames, col = 0xFFFFFF) { return this.flashSprite(pos, size, frames, col, 'star'); }
  // ------------------------------------------------------------------ rings
  ring(x, z, size, seconds, col = 0xFFFFFF, alpha = 1, fill = 0, y = 0.14) {
    const r = this.rings.find((q) => !q.active) || this.rings[0]; r.active = true; r.t = 0; r.dur = seconds; r.m.visible = true; r.m.position.set(x, y + 0.04, z); r.m.scale.set(size * 2, 1, size * 2);
    const u = r.m.material.uniforms; u.uColor.value.set(col); u.uAlpha.value = alpha; u.uFill.value = fill; u.uT.value = 0;
  }
  // ------------------------------------------------------------------ debris
  spawnDebris(pos, vel, o = {}) {
    if (this.dlist.length >= this.debrisCap) this.dlist.shift();
    this.dlist.push({ p: pos.clone(), v: vel.clone(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6))), w: new THREE.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), s: o.size ?? new THREE.Vector3(0.05, 0.05, 0.3), t: 0, life: o.life ?? 1.0, col: new THREE.Color(o.color ?? 0xA39A8A), groundY: o.groundY ?? 0.12 });
  }
  splinters(pos, n, o = {}) {
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), sp = rnd(1.0, 2.6) * (o.speed ?? 1); this.spawnDebris(pos, new THREE.Vector3(Math.cos(a) * sp, rnd(2.0, 4.4), Math.sin(a) * sp), { size: new THREE.Vector3(0.04, 0.04, rnd(0.18, 0.4)), life: o.life ?? rnd(0.6, 1.0), color: [0x8C6B4D, 0xA39A8A, 0xE6DCC6, 0x3A2A21][Math.floor(rnd(0, 4))] }); }
  }
  stakes(pos, n, tiles = 2) {            // thrown about `tiles` tiles, lasting ~1.5 s
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), t = rnd(0.8, 1.1), sp = tiles * rnd(0.55, 1.0) / t; this.spawnDebris(pos, new THREE.Vector3(Math.cos(a) * sp, rnd(3.0, 4.6), Math.sin(a) * sp), { size: new THREE.Vector3(0.07, 0.07, rnd(0.45, 0.8)), life: FEEL.keg.splinterSeconds, color: [0x3A2A21, 0x8C6B4D, 0xA39A8A][Math.floor(rnd(0, 3))] }); }
  }
  // ------------------------------------------------------------------ crumble: the building's own parts burst out, tumble, sink
  _split(geom, cell) {
    const pos = geom.attributes.position, names = ['position', 'normal', 'color', 'emis', 'wave'].filter((n) => geom.attributes[n]); const MAXE = 0.8;
    const vert = (i) => { const v = {}; for (const n of names) { const a = geom.attributes[n]; v[n] = [a.getX(i), a.getY(i), a.getZ(i)]; } return v; };
    const mid = (a, b) => { const v = {}; for (const n of names) v[n] = [0, 1, 2].map((k) => (a[n][k] + b[n][k]) / 2); return v; };
    const edge = (a, b) => Math.hypot(a.position[0] - b.position[0], a.position[1] - b.position[1], a.position[2] - b.position[2]);
    const tris = []; const sub = (a, b, c, d) => { if (d > 4 || Math.max(edge(a, b), edge(b, c), edge(c, a)) <= MAXE) { tris.push([a, b, c]); return; } const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); sub(a, ab, ca, d + 1); sub(ab, b, bc, d + 1); sub(ca, bc, c, d + 1); sub(ab, bc, ca, d + 1); };
    for (let t = 0; t < pos.count; t += 3) sub(vert(t), vert(t + 1), vert(t + 2), 0);
    const groups = new Map();
    for (const tr of tris) { const c = [0, 1, 2].map((k) => (tr[0].position[k] + tr[1].position[k] + tr[2].position[k]) / 3); const key = `${Math.floor(c[0] / cell)},${Math.floor(c[1] / cell)},${Math.floor(c[2] / cell)}`; let a = groups.get(key); if (!a) groups.set(key, a = []); a.push(tr); }
    const out = [];
    for (const list of groups.values()) { const g = new THREE.BufferGeometry();
      for (const n of names) { const arr = new Float32Array(list.length * 9); let o = 0; for (const tr of list) for (const v of tr) { arr[o++] = v[n][0]; arr[o++] = v[n][1]; arr[o++] = v[n][2]; } g.setAttribute(n, new THREE.BufferAttribute(arr, 3)); }
      g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); out.push({ g, c }); }
    return out;
  }
  crumble(info) {
    const C = FEEL.crumble, cx = info.cx, cz = info.cz; let cell = 0.8, pieces = [];
    for (let tries = 0; tries < 4; tries++) { pieces = []; for (const p of info.parts) for (const q of this._split(p.geom, cell)) pieces.push(q); if (pieces.length <= 110) break; cell *= 1.25; }
    for (const { g, c } of pieces) {
      const m = new THREE.Mesh(g, this.chunkMat); m.castShadow = false;
      const ang = Math.atan2(c.z, c.x) + rnd(-0.7, 0.7), out = rnd(C.burstOut[0], C.burstOut[1]);
      m.position.set(cx + c.x, c.y + 0.05, cz + c.z); m.rotation.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)); this.scene.add(m);
      this.chunks.push({ m, v: new THREE.Vector3(Math.cos(ang) * out, rnd(C.burstUp[0], C.burstUp[1]), Math.sin(ang) * out), w: new THREE.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), t: 0, life: C.debrisSeconds, gy: Math.max(this.groundH(cx + c.x, cz + c.z), 0.1) + 0.05 });
    }
  }
  // ------------------------------------------------------------------ persistent smoke and fire
  chimney(pos, scale = 1) {
    const ps = this._sys({ pos, looping: true, duration: 5, life: new IntervalValue(2.0, 3.2), size: new IntervalValue(0.35 * scale, 0.6 * scale), rate: new ConstantValue(6), material: this.mat.smoke, color: new ConstantColor(C4(0xD9D2C2, 0.55)), speed: new IntervalValue(0.35, 0.7),
      shape: new ConeEmitter({ radius: 0.08, angle: 0.18, thickness: 1, arc: Math.PI * 2 }), rotX: -Math.PI / 2,
      behaviors: [new ColorOverLife(GR(0xE9E2D0, 0.55, 0xB8B2A6, 0)), this._grow(0.5, 2.2), new ApplyForce(new QV3(1, 0.2, 0.3), new ConstantValue(0.35))], order: 5 });
    this.chimneys.push(ps); return ps;
  }
  damageEmitters(id) {
    let d = this.damageSys.get(id); if (d) return d;
    const mkp = (smoke) => { const ps = this._sys({ pos: new THREE.Vector3(0, -50, 0), looping: true, duration: 5, life: smoke ? new IntervalValue(1.2, 2.0) : new IntervalValue(0.25, 0.5), size: smoke ? new IntervalValue(0.3, 0.55) : new IntervalValue(0.28, 0.5), rate: new ConstantValue(0),
        material: smoke ? this.mat.smoke : this.mat.fire, color: new ConstantColor(smoke ? C4(0x77706A, 0.55) : C4(0xFF9A3C, 0.9)), speed: new IntervalValue(0.5, 1.1), shape: new ConeEmitter({ radius: 0.25, angle: 0.3, thickness: 1, arc: Math.PI * 2 }), rotX: -Math.PI / 2,
        behaviors: smoke ? [new ColorOverLife(GR(0x77706A, 0.55, 0x9A928A, 0)), this._grow(0.6, 1.4), new ApplyForce(new QV3(0.6, 1, 0.2), new ConstantValue(0.5))] : [new ColorOverLife(GR(0xFFC05C, 0.9, 0xC8451A, 0)), this._grow(1.0, 0.25), new ApplyForce(new QV3(0, 1, 0), new ConstantValue(2.0))], order: smoke ? 5 : 8 }); return ps; };
    d = { smoke: mkp(true), fire: mkp(false), smokeOn: 0, fireOn: 0 }; this.damageSys.set(id, d); return d;
  }
  setDamage(id, pos, smokeRate, fireRate) {
    const d = this.damageEmitters(id);
    d.smoke.emitter.position.copy(pos); d.fire.emitter.position.copy(pos); d.fire.emitter.position.y -= 0.35;
    if (smokeRate !== d.smokeOn) { d.smoke.emissionOverTime = new ConstantValue(smokeRate); d.smokeOn = smokeRate; }
    if (fireRate !== d.fireOn) { d.fire.emissionOverTime = new ConstantValue(fireRate); d.fireOn = fireRate; }
  }
  // lingering rubble smoke (~3 s), a delayed effect helper
  later(sec, fn) { this.queue.push({ t: this.t + sec, fn }); }
  linger(pos, seconds, size) {
    const ps = this._sys({ pos, looping: true, duration: 5, life: new IntervalValue(1.0, 1.7), size: new IntervalValue(size * 0.45, size * 0.7), rate: new ConstantValue(8), material: this.mat.smoke, color: new ConstantColor(C4(0x8A8174, 0.7)), speed: new IntervalValue(0.3, 0.8),
      shape: new ConeEmitter({ radius: 0.5, angle: 0.4, thickness: 1, arc: Math.PI * 2 }), rotX: -Math.PI / 2, behaviors: [new ColorOverLife(GR(0x938A7C, 0.65, 0x6E665C, 0)), this._grow(0.6, 1.8), new ApplyForce(new QV3(0.5, 1, 0.2), new ConstantValue(0.45))], order: 5 });
    this.later(seconds, () => { ps.emissionOverTime = new ConstantValue(0); this.later(2.2, () => { this.br.deleteSystem?.(ps); this.scene.remove(ps.emitter); ps.dispose?.(); }); });
  }
  // ------------------------------------------------------------------ the beats (read: REFERENCE_READ.md)
  landing(x, z) {
    const L = FEEL.landing, y = this.groundH(x, z);
    this.ring(x, z, L.ringSize, fr(L.ringFrames + 1), 0xF1ECDD, 0.95, 0.25, y);
    // F1b (8 Dec): the puff was DRAWN 13-14 frames at 30 fps (life x1.4, last particle above alpha 0.1) against the read's 11 +-2; x1.1 draws 10-11
    this.puff(new THREE.Vector3(x, y + 0.15, z), { size: L.puffSize * 0.8, count: 9, life: fr(L.puffFrames) * 1.1, spread: 1.1, color: 0xD8D3C6, radius: 0.5, rise: 0.7 });
  }
  defenseShot(o, muzzle, kind) {
    const S = FEEL.shot, gx = o.cx, gz = o.cz, gy = Math.max(this.groundH(gx, gz), 0.1);
    this.ring(gx, gz, S.glowSize * (o.sim.w / 3), fr(S.glowFrames + 1), 0xFFE9A0, 0.9, 0.9, gy);
    this.star(muzzle, S.muzzleStar, S.muzzleFrames, 0xFFFFFF);
    this.flashSprite(muzzle, S.muzzleStar * 1.5, S.muzzleFrames, 0xFFF3C8, 'glow');
    this.later(fr(S.muzzleFrames), () => this.puff(muzzle.clone(), { size: 1.7, count: 6, life: fr(S.smokeFrames) * 1.6, spread: 0.7, color: 0xC4BFB5, radius: 0.15, rise: 0.8 }));
  }
  hitTroop(x, z) { const p = new THREE.Vector3(x, Math.max(this.groundH(x, z), 0.1) + 0.45, z); this.sparks(p, FEEL.hitTroop.sparks, 0xFFF0C8, 2.5); this.flashSprite(p, 0.55, FEEL.hitTroop.flashFrames, 0xFFFFFF, 'glowD'); }
  hitBuilding(o, wpos) { const H = FEEL.hitBuilding, n = Math.round(rnd(H.splinters[0], H.splinters[1] + 0.99)); this.splinters(wpos.clone(), n, { speed: 0.9 }); this.sparks(wpos, 3, 0xFFE0A0, 2); }
  buildingDown(info, buildingsMat, isHearth) {
    const C = FEEL.crumble, y = Math.max(this.groundH(info.cx, info.cz), 0.1), fp = Math.max(info.w, info.h);
    this.flashSprite(new THREE.Vector3(info.cx, y + 1.2, info.cz), fp * 1.4, C.flashFrames, 0xFFF1CF, 'glow');
    this.crumble(info);
    const P = new THREE.Vector3(info.cx, y + 0.35, info.cz);
    this.volumePuff(P.clone(), { size: fp * 0.8, count: 9, life: 1.2, spread: fp * 0.55, radius: fp * 0.18, rise: 5.0 });                        // the short column, first ~0.3 s
    this.volumePuff(P.clone(), { size: fp * 1.05, count: 14, life: 1.35, spread: fp * 1.1, radius: fp * 0.45, rise: 1.5 });                       // the spreading billow
    this.later(0.12, () => this.volumePuff(P.clone(), { size: fp * 0.9, count: 8, life: 1.2, spread: fp * 0.8, radius: fp * 0.35, rise: 2.2 }));
    this.splinters(new THREE.Vector3(info.cx, y + 1.0, info.cz), 10, { speed: 1.6, life: 1.0 });
    this.linger(new THREE.Vector3(info.cx, y + 0.45, info.cz), C.lingerSmoke, fp * 0.55);
  }
  kegBlast(x, z, radius) {
    const K = FEEL.keg, y = Math.max(this.groundH(x, z), 0.1) + 0.5, p = new THREE.Vector3(x, y, z);
    this.flashSprite(p, radius * 3.4, K.flashFrames, 0xFFFFF4, 'glow'); this.star(p, radius * 2.4, K.flashFrames, 0xFFFFFF);
    this.ring(x, z, radius * 1.6, K.ring, 0xFFF1D0, 0.9, 0.4, y - 0.4);
    this.later(fr(K.smokeStart), () => { this.puff(p.clone(), { size: radius * 1.5, count: 22, life: K.smokeSeconds * 0.95, spread: radius * 1.5, color: 0x5A534B, fade: 0x948C80, radius: radius * 0.7, rise: 0.9 }); });
    this.later(fr(K.splinterStart), () => { this.stakes(p.clone(), K.stakes, K.throwTiles); this.splinters(p.clone(), 6, { speed: 1.2, life: 1.2 }); });
  }
  wallDown(pos, cause) { const y = Math.max(this.groundH(pos.x, pos.z), 0.1); this.puff(new THREE.Vector3(pos.x, y + 0.3, pos.z), { size: 1.0, count: 5, life: 0.8, spread: 0.7, color: 0xB9AF9A, radius: 0.3 }); if (cause !== 'blast') this.splinters(new THREE.Vector3(pos.x, y + 0.6, pos.z), 6, { speed: 1.2 }); }
  troopDown(x, z) { const y = Math.max(this.groundH(x, z), 0.1); this.puff(new THREE.Vector3(x, y + 0.3, z), { size: 0.55, count: 3, life: 0.45, spread: 0.5, color: 0xCFC6B1, radius: 0.1 }); this.sparks(new THREE.Vector3(x, y + 0.4, z), 4, 0xFFE9B0, 2); }
  potTrail(id, pos) {
    this.trails = this.trails || new Map(); let e = this.trails.get(id);
    if (!e) { const ps = this._sys({ pos: pos.clone(), looping: true, duration: 5, life: new IntervalValue(0.35, 0.6), size: new IntervalValue(0.22, 0.38), rate: new ConstantValue(34), material: this.mat.smoke, color: new ConstantColor(C4(0xCDBD97, 0.7)), speed: new IntervalValue(0.1, 0.35),
        shape: new SphereEmitter({ radius: 0.05, thickness: 1, arc: Math.PI * 2 }), behaviors: [new ColorOverLife(GR(0xD6C7A2, 0.7, 0xA39A8A, 0)), this._grow(0.5, 1.6)], order: 5 }); e = { ps }; this.trails.set(id, e); }
    e.ps.emitter.position.copy(pos);
  }
  potTrailEnd(id) { const e = this.trails && this.trails.get(id); if (!e) return; e.ps.emissionOverTime = new ConstantValue(0); this.trails.delete(id); this.later(1.2, () => { this.scene.remove(e.ps.emitter); try { this.br.deleteSystem(e.ps); } catch (err) { /* already gone */ } }); }
  // ------------------------------------------------------------------ per frame
  update(dt) {
    this.t += dt;
    for (let i = this.queue.length - 1; i >= 0; i--) if (this.queue[i].t <= this.t) { const q = this.queue.splice(i, 1)[0]; q.fn(); }
    for (const r of this.rings) if (r.active) { r.t += dt; const k = r.t / r.dur; if (k >= 1) { r.active = false; r.m.visible = false; } else r.m.material.uniforms.uT.value = k; }
    // debris
    const g = 12, m = new THREE.Matrix4(), s = new THREE.Vector3(), c = new THREE.Color();
    let n = 0;
    for (let i = this.dlist.length - 1; i >= 0; i--) { const d = this.dlist[i]; d.t += dt; if (d.t >= d.life) { this.dlist.splice(i, 1); continue; }
      d.v.y -= g * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < d.groundY) { d.p.y = d.groundY; d.v.multiplyScalar(0.25); d.v.y = 0; d.w.multiplyScalar(0.3); }
      const e = new THREE.Quaternion().setFromEuler(new THREE.Euler(d.w.x * dt, d.w.y * dt, d.w.z * dt)); d.q.multiply(e); }
    for (const d of this.dlist) { const k = d.t / d.life, fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1; s.copy(d.s).multiplyScalar(fade); m.compose(d.p, d.q, s); this.debris.setMatrixAt(n, m); this.debris.setColorAt(n, d.col); n++; }
    this.debris.count = n; this.debris.instanceMatrix.needsUpdate = true; if (this.debris.instanceColor) this.debris.instanceColor.needsUpdate = true;
    // chunks
    for (let i = this.chunks.length - 1; i >= 0; i--) { const c2 = this.chunks[i]; c2.t += dt; const k = c2.t / c2.life;
      if (k >= 1) { this.scene.remove(c2.m); c2.m.geometry.dispose(); this.chunks.splice(i, 1); continue; }
      c2.v.y -= FEEL.crumble.gravity * dt; c2.m.position.addScaledVector(c2.v, dt); if (c2.m.position.y < c2.gy) { c2.m.position.y = c2.gy; c2.v.x *= 0.55; c2.v.z *= 0.55; c2.v.y = Math.abs(c2.v.y) * 0.32; c2.w.multiplyScalar(0.6); }
      c2.m.rotation.x += c2.w.x * dt; c2.m.rotation.y += c2.w.y * dt; c2.m.rotation.z += c2.w.z * dt;
      const sink = Math.max(0, (k - 0.55) / 0.45); c2.m.scale.setScalar(Math.max(0.001, 1 - sink * sink)); c2.m.position.y -= sink * 0.05; }
    this.br.update(dt);
  }
  reset() { for (const c of this.chunks) { this.scene.remove(c.m); c.m.geometry.dispose(); } this.chunks = []; this.dlist = []; this.queue = []; for (const r of this.rings) { r.active = false; r.m.visible = false; } for (const d of this.damageSys.values()) { d.smoke.emissionOverTime = new ConstantValue(0); d.fire.emissionOverTime = new ConstantValue(0); d.smokeOn = d.fireOn = 0; } }
}

// ---------------------------------------------------------------------- projectiles: real meshes
export class Projectiles {
  constructor(scene, fxTex, buildings, groundH) {
    this.buildings = buildings; this.groundH = groundH; this.scene = scene; this.info = new Map();
    const mk = (name, cap) => { const mod = models[name]; const g = mergeParts(mod.parts); const im = new THREE.InstancedMesh(g, litMaterial(), cap); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); return im; };
    this.mesh = { harpoon: mk('harpoon', 24), dart: mk('dart', 24), pot: mk('stone_pot', 8), stone: mk('sling_stone', 48) };
    const sg = new THREE.PlaneGeometry(1, 0.1); sg.translate(-0.5, 0, 0); const sg2 = sg.clone().rotateX(Math.PI / 2); const g = mergeGeoms([sg, sg2]);
    this.streaks = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: fxTex.streak, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), 64); this.streaks.count = 0; this.streaks.frustumCulled = false; this.streaks.renderOrder = 6;
    this.streaks.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(this.streaks);
    this.fx = null;
  }
  _src(p) { let best = null, bd = 1e9; for (const o of this.buildings.list) { if (!o.turret) continue; const d = Math.hypot(o.cx - p.from.x, o.cz - p.from.z); if (d < bd) { bd = d; best = o; } } return best; }
  update(dt, snap, t) {
    const cnt = { harpoon: 0, dart: 0, pot: 0, stone: 0 }; let sn = 0; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), p2 = new THREE.Vector3(), dir = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), c = new THREE.Color();
    const seen = new Set();
    for (const pr of snap.projectiles) {
      seen.add(pr.id);
      let inf = this.info.get(pr.id); if (!inf) { const src = pr.owner === 'defense' ? this._src(pr) : null; let y0 = 0.95; if (src) y0 = (src.y0 || 0) + (src.turret ? src.turret.piv.y + src.turret.muzzle.y : 2); inf = { y0, y1: 0.6 }; this.info.set(pr.id, inf); }
      const at = (k) => { const x = pr.from.x + (pr.to.x - pr.from.x) * k, z = pr.from.z + (pr.to.z - pr.from.z) * k; let y = inf.y0 + (inf.y1 - inf.y0) * k;
        if (pr.kind === 'pot') y = inf.y0 * (1 - k) + 0.3 * k + 3.2 * 4 * k * (1 - k); else if (pr.kind === 'stone') y = inf.y0 + (inf.y1 - inf.y0) * k + 0.9 * 4 * k * (1 - k); else y += 0.25 * 4 * k * (1 - k); return p2.set(x, y, z); };
      const k = pr.progress; at(k); p.copy(p2); const k2 = Math.min(1, k + 0.02); at(k2); dir.copy(p2).sub(p); if (dir.lengthSq() < 1e-8) dir.set(1, 0, 0); dir.normalize();
      q.setFromUnitVectors(X, dir); const kind = pr.kind === 'harpoon' ? 'harpoon' : pr.kind === 'dart' ? 'dart' : pr.kind === 'pot' ? 'pot' : 'stone'; const ms = this.mesh[kind]; const i = cnt[kind]++; if (i >= ms.instanceMatrix.count) continue;
      if (kind === 'pot') q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), t * 6));
      s.setScalar(1.5); m.compose(p, q, s); ms.setMatrixAt(i, m); ms.count = Math.max(ms.count, i + 1);
      if ((kind === 'harpoon' || kind === 'dart') && sn < 64) { s.set(kind === 'harpoon' ? 0.9 : 0.8, 2.6, 2.6); m.compose(p, q, s); this.streaks.setMatrixAt(sn, m); this.streaks.setColorAt(sn, c.set(kind === 'harpoon' ? 0xFFF4DC : 0xFFA24A)); sn++; }
      if (kind === 'pot' && this.fx) this.fx.potTrail(pr.id, p);
    }
    for (const k of this.info.keys()) if (!seen.has(k)) { this.info.delete(k); this.fx && this.fx.potTrailEnd(k); }
    for (const [k, ms] of Object.entries(this.mesh)) { ms.count = cnt[k]; ms.instanceMatrix.needsUpdate = true; }
    this.streaks.count = sn; this.streaks.instanceMatrix.needsUpdate = true; if (this.streaks.instanceColor) this.streaks.instanceColor.needsUpdate = true;
  }
}
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
function mergeGeoms(a) { const l = a.map((g) => { const x = g.index ? g.toNonIndexed() : g; return x; }); return mergeGeometries(l, false); }
