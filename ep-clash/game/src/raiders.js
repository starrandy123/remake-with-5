// The raiders: ONE instanced draw per type (plus its outline hull). Each raider's parts are merged with a part id and a pivot; a vertex shader
// swings legs and arms on a walk, the mallet / sling / shield on an attack, rolls the Breacher's keg; the instance matrix carries position,
// facing, the landing squash-and-stretch and the fall. Per-instance state rides two instanced attributes.
import * as THREE from 'three';
import { models, mergeParts, hullOf, p3 } from './assets.js';
import { U, OUTLINE } from './materials.js';
import { FEEL, fr } from './feel.js';

const TYPES = ['brute', 'slinger', 'bulwark', 'breacher'];
const PART_ID = { body: 0, head: 1, arm_l: 2, arm_r: 3, leg_l: 4, leg_r: 5, prop: 6, shield: 7, keg: 7 };
const CAP = 24;
const MODE = { brute: { prop: 0, p7: 0, forward: 0 }, slinger: { prop: 1, p7: 0, forward: 0 }, bulwark: { prop: 0, p7: 2, forward: 0 }, breacher: { prop: 2, p7: 1, forward: 1 } };

const ANIM_GLSL = `
attribute float part; attribute vec3 pivot; attribute vec4 iAnim; attribute vec4 iFx;
uniform float uTime; uniform float uPropMode; uniform float uP7Mode; uniform float uForward; uniform vec3 uSpin; uniform float uOutW;
varying float vFlash;
vec3 rotZ(vec3 p, vec3 c, float a){ vec3 d=p-c; float cs=cos(a), sn=sin(a); return c + vec3(d.x*cs - d.y*sn, d.x*sn + d.y*cs, d.z); }
vec3 rotY(vec3 p, vec3 c, float a){ vec3 d=p-c; float cs=cos(a), sn=sin(a); return c + vec3(d.x*cs + d.z*sn, d.y, -d.x*sn + d.z*cs); }
vec3 animate(vec3 p0){
  vec3 p = p0; float ph = iAnim.x, w = iAnim.y, atk = iAnim.z, seed = iAnim.w; float id = part + 0.5;
  float windup = smoothstep(0.0, 0.5, atk) * step(0.0, atk), strike = smoothstep(0.5, 0.62, atk) * step(0.0, atk), recover = smoothstep(0.78, 1.0, atk);
  float swing = 0.9 * windup * (1.0 - strike) - 1.35 * strike * (1.0 - recover);
  float lunge = strike * (1.0 - recover);
  float legA = sin(ph) * 0.62 * w;
  if (id < 1.0) { }
  else if (id < 2.0) { }
  else if (id < 3.0) { p = rotZ(p, pivot, uForward > 0.5 ? 1.15 : -legA * 0.8 + (uPropMode < 1.5 ? 0.0 : 0.0)); }
  else if (id < 4.0) { float a = uForward > 0.5 ? 1.15 : legA * 0.8; if (uPropMode < 0.5) a = a * (1.0 - step(0.0, atk)) + swing * 0.9 * step(0.0, atk); if (uPropMode > 0.5 && uPropMode < 1.5) a = 1.5 + 0.2 * sin(uTime * 6.0 + seed); p = rotZ(p, pivot, a); }
  else if (id < 5.0) { p = rotZ(p, pivot, legA); }
  else if (id < 6.0) { p = rotZ(p, pivot, -legA); }
  else if (id < 7.0) {
    if (uPropMode < 0.5) { float a = (atk >= 0.0) ? swing : (0.25 + 0.1 * sin(ph) * w); p = rotZ(p, pivot, a); }
    else if (uPropMode < 1.5) { p = rotY(p, uSpin, uTime * 15.0 + seed * 6.28 + max(atk, 0.0) * 9.0); }
  } else {
    if (uP7Mode > 0.5 && uP7Mode < 1.5) p = rotZ(p, pivot, -ph * 1.5);
    else if (uP7Mode > 1.5) { p.x += 0.2 * lunge; p = rotZ(p, pivot, -0.12 * lunge); }
  }
  p.y += (abs(cos(ph)) * 0.05 * w + sin(uTime * 2.2 + seed * 6.28) * 0.008);
  p.x += 0.1 * lunge;
  return p;
}`;

function raiderMaterials(type) {
  const md = MODE[type], def = models[type].def;
  const spin = def.pivots && def.pivots.prop_spin_center ? p3(def.pivots.prop_spin_center) : new THREE.Vector3(0, 0.98, 0);
  const uniforms = { uTime: U.time, uPropMode: { value: md.prop }, uP7Mode: { value: md.p7 }, uForward: { value: md.forward }, uSpin: { value: spin }, uOutW: { value: 0.012 } };
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  lit.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ANIM_GLSL)
      .replace('#include <begin_vertex>', 'vec3 transformed = animate(position); vFlash = iFx.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlash;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(vFlash * 1.2);');
  };
  lit.customProgramCacheKey = () => 'raider-lit';
  const hull = new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide });
  hull.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ANIM_GLSL)
      .replace('#include <begin_vertex>', 'vec3 transformed = animate(position) + normalize(normal) * uOutW; vFlash = 0.0;');
  };
  hull.customProgramCacheKey = () => 'raider-hull';
  return { lit, hull };
}

export function bakeRaider(type) {
  const mod = models[type], rig = mod.def.rigid, piv = mod.def.pivots;
  const pivotFor = { body: [0, 0, 0], head: piv.neck, arm_l: piv.shoulder_l, arm_r: piv.shoulder_r, leg_l: piv.hip_l, leg_r: piv.hip_r };
  pivotFor.prop = piv.prop_grip || piv.shoulder_r; pivotFor.shield = piv.shield; pivotFor.keg = piv.keg_center;
  const groups = []; const assigned = new Set();
  const pickGroup = (name, group) => { const key = name; return key; };
  const geoms = [];
  for (const [gname, partNames] of Object.entries(rig)) {
    const id = PART_ID[gname] ?? 0; const pv = p3(pivotFor[gname] || [0, 0, 0]);
    for (const pn of partNames) { const p = mod.byName[pn]; if (!p) continue; assigned.add(pn); const g = p.geom.clone(); const n = g.attributes.position.count;
      g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(id), 1));
      const pa = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pa[i * 3] = pv.x; pa[i * 3 + 1] = pv.y; pa[i * 3 + 2] = pv.z; } g.setAttribute('pivot', new THREE.BufferAttribute(pa, 3)); g.deleteAttribute('wave'); g.deleteAttribute('emis'); geoms.push(g); }
  }
  // parts the rig did not list (keg, shield are named groups in some models): keep them static on the body
  for (const p of mod.parts) if (!assigned.has(p.name)) { const g = p.geom.clone(); const n = g.attributes.position.count; g.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n).fill(0), 1)); g.setAttribute('pivot', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.deleteAttribute('wave'); g.deleteAttribute('emis'); geoms.push(g); }
  return geoms;
}

export class Raiders {
  constructor(scene, renderer) {
    this.scene = scene; this.types = {}; this.st = new Map(); this.blobTex = this._blobTex();
    for (const type of TYPES) {
      const geoms = bakeRaider(type);
      const merged = THIS_MERGE.mergeGeometries(geoms, false);
      merged.computeBoundingSphere(); merged.boundingSphere.radius += 1;
      const hullG = hullOf(merged); hullG.deleteAttribute('color');
      const iAnim = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); iAnim.setUsage(THREE.DynamicDrawUsage);
      const iFx = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); iFx.setUsage(THREE.DynamicDrawUsage);
      for (const g of [merged, hullG]) { g.setAttribute('iAnim', iAnim); g.setAttribute('iFx', iFx); }
      const { lit, hull } = raiderMaterials(type);
      const im = new THREE.InstancedMesh(merged, lit, CAP); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; im.count = 0; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const hm = new THREE.InstancedMesh(hullG, hull, CAP); hm.frustumCulled = false; hm.instanceMatrix = im.instanceMatrix; hm.count = 0;
      scene.add(im, hm);
      this.types[type] = { im, hm, iAnim, iFx, height: models[type].def.height || 0.8 };
    }
    const bg = new THREE.PlaneGeometry(1, 1); bg.rotateX(-Math.PI / 2);
    this.blobs = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: this.blobTex, transparent: true, depthWrite: false, color: 0x1a120d, opacity: FEEL.troops.blobAlpha, polygonOffset: true, polygonOffsetFactor: -2 }), 64);
    this.blobs.frustumCulled = false; this.blobs.count = 0; this.blobs.renderOrder = 2; scene.add(this.blobs);
    const rc = document.createElement('canvas'); rc.width = rc.height = 64; const rx = rc.getContext('2d'); rx.strokeStyle = '#fff'; rx.lineWidth = 5; rx.beginPath(); rx.arc(32, 32, 27, 0, 7); rx.stroke(); const rt = new THREE.CanvasTexture(rc);
    this.rings = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, color: 0xD9A23E, opacity: 0.95, polygonOffset: true, polygonOffsetFactor: -3 }), 64);
    this.rings.frustumCulled = false; this.rings.count = 0; this.rings.renderOrder = 2; scene.add(this.rings);
    this.groundH = () => 0.1;
  }
  _blobTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; }
  deploy(ev, t) { this.st.set(ev.id, { type: ev.kind, x: ev.x, z: ev.z, emerge: FEEL.landing.emergeFrames / 30, pop: 0, phase: Math.random() * 6, yaw: null, atk: 99, flash: 0, seed: (ev.id * 0.6180339) % 1, shown: false, lastX: ev.x, lastZ: ev.z }); }
  swing(id) { const s = this.st.get(id); if (s) s.atk = 0; }
  flash(id) { const s = this.st.get(id); if (s) s.flash = fr(FEEL.hitTroop.flashFrames); }
  reset() { this.st.clear(); for (const t of Object.values(this.types)) { t.im.count = 0; t.hm.count = 0; } this.blobs.count = 0; this.rings.count = 0; }
  // snapshots: prev & curr (alpha between), time, dt
  update(dt, prev, curr, alpha, tNow) {
    const pm = new Map(prev.troops.map((t) => [t.id, t]));
    const counts = {}; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), zax = new THREE.Vector3(0, 0, 1);
    let blobN = 0; const bm = new THREE.Matrix4();
    for (const tp of TYPES) counts[tp] = 0;
    for (const t of curr.troops) {
      let st = this.st.get(t.id); if (!st) { st = { type: t.type, x: t.x, z: t.z, emerge: 0, pop: 0, phase: 0, yaw: null, atk: 99, flash: 0, seed: (t.id * 0.6180339) % 1, shown: true, lastX: t.x, lastZ: t.z }; this.st.set(t.id, st); }
      const pt = pm.get(t.id) || t;
      let x = pt.x + (t.x - pt.x) * alpha, z = pt.z + (t.z - pt.z) * alpha;
      if (st.emerge > 0) { st.emerge -= dt; x = st.x; z = st.z; if (st.emerge <= 0) { st.pop = 0.0001; st.shown = true; st.lastX = x; st.lastZ = z; } else continue; }
      if (st.pop > 0) st.pop += dt;
      const dist = Math.hypot(x - st.lastX, z - st.lastZ); st.lastX = x; st.lastZ = z;
      const moving = t.state === 'move'; st.phase += dist / FEEL.troops.stride * Math.PI * 2;
      let face = Math.atan2(t.fz, t.fx); if (st.yaw == null) st.yaw = face; else { let d = face - st.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const step = 14 * dt; st.yaw += Math.abs(d) < step ? d : Math.sign(d) * step; }
      st.atk += dt; const atkLen = st.type === 'bulwark' ? 0.9 : 0.55; const atkP = st.atk < atkLen ? st.atk / atkLen : -1;
      st.flash = Math.max(0, st.flash - dt);
      const walkAmt = moving ? 1 : 0; st.walk = (st.walk ?? 0) + (walkAmt - (st.walk ?? 0)) * Math.min(1, dt * 12);
      let sc = FEEL.troops.scale, sy = 1, fall = 0, yoff = 0;
      if (st.pop > 0 && st.pop < FEEL.landing.popSeconds) { const k = st.pop / FEEL.landing.popSeconds; const e = Math.sin(k * Math.PI) ; const sq = FEEL.landing.squash; sy = 1 + sq * (k < 0.4 ? -0.0 + (k / 0.4) * 0.9 : 0.9 * (1 - (k - 0.4) / 0.6)) - sq * 0.5 * (1 - k) * (k < 0.15 ? 1 : 0); sc = FEEL.troops.scale * (1 - (sy - 1) * 0.45); if (k < 0.5) yoff = 0.0; }
      let fx = st.flash > 0 ? st.flash / fr(FEEL.hitTroop.flashFrames) : 0;
      if (t.state === 'dead') { const age = t.deadAge; fx = Math.max(fx, age < 2 ? 1 - age / 2 : 0); fall = Math.min(1, age / 6); fall = fall * fall * (3 - 2 * fall); const sink = Math.max(0, (age - 11) / 9); sc *= 1 - sink; sy *= 1 - sink; yoff = -0.12 * sink; }
      const ty = this.types[st.type], i = counts[st.type]++;
      if (i >= CAP) continue;
      p.set(x, Math.max(this.groundH(x, z), 0.08) + yoff, z);
      q.setFromAxisAngle(up, -st.yaw);
      if (fall > 0) { qa.setFromAxisAngle(zax, -Math.PI / 2 * fall); q.multiply(qa); }
      s.set(sc, sc * sy, sc); m.compose(p, q, s); ty.im.setMatrixAt(i, m);
      const a = ty.iAnim.array, o = i * 4; a[o] = st.phase; a[o + 1] = t.state === 'dead' ? 0 : st.walk; a[o + 2] = t.state === 'dead' ? -1 : atkP; a[o + 3] = st.seed;
      const f = ty.iFx.array; f[o] = fx; f[o + 1] = 0; f[o + 2] = 0; f[o + 3] = 0;
      if (blobN < 64) { const bs = (st.type === 'bulwark' ? 0.9 : st.type === 'breacher' ? 0.45 : 0.6) * (t.state === 'dead' ? Math.max(0, 1 - Math.max(0, t.deadAge - 8) / 12) : 1); bm.makeScale(bs, 1, bs); bm.setPosition(x, Math.max(this.groundH(x, z), 0.08) + 0.02, z); this.blobs.setMatrixAt(blobN, bm); const rs = 0.7 * (st.type === 'bulwark' ? 1.5 : st.type === 'breacher' ? 0.85 : 1) * (t.state === 'dead' ? 0 : 1); bm.makeScale(Math.max(rs, 0.001), 1, Math.max(rs, 0.001)); bm.setPosition(x, Math.max(this.groundH(x, z), 0.08) + 0.03, z); this.rings.setMatrixAt(blobN, bm); blobN++; }
    }
    for (const tp of TYPES) { const ty = this.types[tp]; ty.im.count = ty.hm.count = counts[tp]; ty.im.instanceMatrix.needsUpdate = true; ty.iAnim.needsUpdate = true; ty.iFx.needsUpdate = true; }
    this.blobs.count = blobN; this.blobs.instanceMatrix.needsUpdate = true; this.rings.count = blobN; this.rings.instanceMatrix.needsUpdate = true;
    this.liveCount = curr.troops.filter((t) => t.state !== 'dead').length;
  }
}
import { mergeGeometries as _mg } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const THIS_MERGE = { mergeGeometries: _mg };
