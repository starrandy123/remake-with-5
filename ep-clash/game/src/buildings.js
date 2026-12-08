// The village's buildings and palisade: per model ONE merged vertex-coloured geometry (+ our inverted-hull outline), turrets re-pivoted
// at load (turn to face the target, recoil, the Lobber's arm swings), walls as instanced 1-tile segments + posts, rubble, and the crumble parts.
import * as THREE from 'three';
import { models, mergeParts, hullOf, p3 } from './assets.js';
import { litMaterial, hullMaterial } from './materials.js';
import { FEEL, fr } from './feel.js';

const MODEL_OF = { cottage: 'stilt_cottage' };
const modelName = (m) => MODEL_OF[m] || m;
const RUBBLE = { 2: 'rubble_2', 3: 'rubble_3', 4: 'rubble_4' };
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const ease = (t) => t * t * (3 - 2 * t);
export const hullMat = () => (hullMat.m ||= hullMaterial());

function mkMesh(geom, mat, cast = true) {
  const m = new THREE.Mesh(geom, mat); m.castShadow = cast; m.receiveShadow = true;
  const h = new THREE.Mesh(hullOf(geom), hullMat()); h.castShadow = false; h.receiveShadow = false; h.userData.hull = true;
  m.add(h); return m;
}


export class Buildings {
  constructor(scene, base, groundH) {
    this.scene = scene; this.base = base; this.groundH = groundH || (() => 0.1); this.byId = new Map(); this.list = [];
    this.shadowDirty = true;
    for (const b of base.buildings) this._make(b);
  }
  _make(b) {
    const mn = modelName(b.model), mod = models[mn], def = mod.def;
    const root = new THREE.Group(); const cx = b.x + b.w / 2, cz = b.z + b.h / 2; const y0 = Math.min(this.groundH(cx, cz), 0.12) - 0.06; root.position.set(cx, y0, cz); this.scene.add(root);
    const mat = litMaterial(); mat.userData.baseCol = 1;
    const turret = def.turret; const turretNames = turret ? new Set(mn === 'watch_spire' ? ['thrower', 'dart'] : turret.parts) : new Set();   // the Spire's cap, poles, lantern and nest NEVER move: only the dart thrower turns
    const recoilNames = turret && turret.recoil_parts ? new Set(turret.recoil_parts) : new Set();
    const armNames = def.arm ? new Set(def.arm.parts) : new Set();
    const baseParts = mod.parts.filter((p) => !turretNames.has(p.name));
    const o = { y0, id: b.id, sim: b, model: mn, root, cx, cz, mat, alive: true, hpRatio: 1, flashT: 0, flashPeak: 0, shakeT: 0, shakeAmp: 0, recoilT: 99, armT: 99, yaw: 0, yawSet: false, meshes: [], rubble: null, turret: null, height: def.height_measured || 3 };
    o.base = mkMesh(mergeParts(baseParts), mat); root.add(o.base); o.meshes.push(o.base);
    if (turret) {
      const piv = p3(turret.pivot);
      const tg = new THREE.Group(); tg.position.copy(piv); root.add(tg);
      const move = piv.clone().negate();
      const staticParts = mod.parts.filter((p) => turretNames.has(p.name) && !recoilNames.has(p.name) && !armNames.has(p.name));
      const recoilParts = mod.parts.filter((p) => recoilNames.has(p.name));
      const armParts = mod.parts.filter((p) => armNames.has(p.name));
      const t = { group: tg, piv, recoil: null, arm: null, armGroup: null, staticMesh: null };
      if (staticParts.length) { t.staticMesh = mkMesh(mergeParts(staticParts, move), mat); tg.add(t.staticMesh); o.meshes.push(t.staticMesh); }
      if (recoilParts.length) { t.recoil = mkMesh(mergeParts(recoilParts, move), mat); tg.add(t.recoil); o.meshes.push(t.recoil); }
      if (armParts.length) {
        const ap = p3(def.arm.pivot); const ag = new THREE.Group(); ag.position.copy(ap.clone().sub(piv)); tg.add(ag);
        t.armGroup = ag; t.arm = mkMesh(mergeParts(armParts, ap.clone().negate()), mat); ag.add(t.arm); o.meshes.push(t.arm);
      }
      t.muzzle = def.pivots && def.pivots.muzzle ? p3(def.pivots.muzzle).sub(piv) : (def.pivots && def.pivots.stone_launch ? p3(def.pivots.stone_launch).sub(piv) : new THREE.Vector3(1.5, 0.5, 0));
      o.turret = t;
    }
    // rubble pile (hidden until the building falls)
    const rn = RUBBLE[b.w] || 'rubble_3', rm = models[rn];
    o.rubble = mkMesh(mergeParts(rm.parts), litMaterial()); o.rubble.position.set(cx, Math.max(this.groundH(cx, cz), 0.1) - 0.02, cz); o.rubble.visible = false; o.rubble.rotation.y = (b.x * 7 + b.z * 3) % 6.28; this.scene.add(o.rubble);
    o.partsData = null; o.smokeAt = def.pivots && def.pivots.smoke_emitter ? p3(def.pivots.smoke_emitter) : null;
    o.topY = o.height;
    this.byId.set(b.id, o); this.list.push(o);
  }
  get(id) { return this.byId.get(id); }
  // a new layout: every building takes its position from `base` (the harbour's build view and a friend's harbour). keepDisplay leaves the drawn position to the caller's easing.
  relayout(base, keepDisplay = false) {
    for (const b of base.buildings) {
      const o = this.byId.get(b.id); if (!o) continue; o.sim = b; const cx = b.x + b.w / 2, cz = b.z + b.h / 2; o.y0 = Math.min(this.groundH(cx, cz), 0.12) - 0.06;
      if (!keepDisplay) { o.cx = cx; o.cz = cz; }
      o.rubble.position.set(cx, Math.max(this.groundH(cx, cz), 0.1) - 0.02, cz); o.rubble.rotation.y = (b.x * 7 + b.z * 3) % 6.28;
      if (o.chimneyPs) o.chimneyPs.emitter.position.set(cx + o.smokeAt.x, o.y0 + o.smokeAt.y + 0.1, cz + o.smokeAt.z);
      o.root.position.set(o.cx, o.y0 + (o.lift || 0), o.cz);
    }
    this.shadowDirty = true;
  }
  // pose from the snapshot
  update(dt, snap, troopPos, t) {
    const yawRate = FEEL.shot.turnRate;
    for (const sb of snap.buildings) {
      const o = this.byId.get(sb.id); if (!o) continue;
      o.hpRatio = sb.hp / sb.maxHp;
      if (!o.alive) continue;
      const dmg = 1 - o.hpRatio; o.mat.color.setScalar(1 - 0.34 * dmg);
      // flash & shake
      let fl = 0; if (o.flashT > 0) { fl = o.flashPeak * Math.min(1, o.flashT / Math.max(1e-6, o.flashDur)); o.flashT -= dt; } o.mat.userData.uFlash.value = fl;
      let sx = 0, sz = 0; if (o.shakeT > 0) { const k = o.shakeT / o.shakeDur; sx = Math.sin(t * 90) * o.shakeAmp * k; sz = Math.cos(t * 77) * o.shakeAmp * k; o.shakeT -= dt; }
      o.root.position.set(o.cx + sx, o.y0 + (o.lift || 0), o.cz + sz);
      if (o.turret) {
        const T = o.turret; let want = o.yaw;
        const tp = sb.target != null ? troopPos(sb.target) : null;
        if (tp) { want = -Math.atan2(tp.z - o.cz, tp.x - o.cx); if (!o.yawSet) { o.yaw = want; o.yawSet = true; } }
        const d = angDiff(o.yaw, want); const step = yawRate * dt; o.yaw += Math.abs(d) < step ? d : Math.sign(d) * step;
        T.group.rotation.y = o.yaw;
        o.recoilT += dt;
        if (T.recoil) { const k = o.recoilT / FEEL.shot.recoilSeconds; const r = k < 0.25 ? k / 0.25 : Math.max(0, 1 - (k - 0.25) / 2.2); T.recoil.position.x = -FEEL.shot.recoilDist * (k < 4 ? r : 0); }
        if (T.armGroup) { const a = o.armT; const F = FEEL.shot; let ang = 0;
          if (a < F.lobberSwing) ang = F.lobberArmUp * ease(a / F.lobberSwing); else if (a < F.lobberSwing + 0.15) ang = F.lobberArmUp; else if (a < F.lobberSwing + 0.15 + F.lobberReturn) ang = F.lobberArmUp * (1 - ease((a - F.lobberSwing - 0.15) / F.lobberReturn)); o.armT += dt; T.armGroup.rotation.z = ang; }
      }
    }
  }
  muzzleWorld(o) {
    if (!o.turret) return new THREE.Vector3(o.cx, 2, o.cz);
    const m = o.turret.muzzle.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), o.yaw).add(o.turret.piv); m.x += o.cx; m.z += o.cz; m.y += o.y0; return m;
  }
  fire(id) { const o = this.byId.get(id); if (!o) return; o.recoilT = 0; if (o.turret && o.turret.armGroup) o.armT = 0; }
  hit(id) { const o = this.byId.get(id); if (!o || !o.alive) return; const H = FEEL.hitBuilding; o.flashPeak = H.flashPeak; o.flashDur = fr(H.flashFrames); o.flashT = o.flashDur; o.shakeAmp = H.shake; o.shakeDur = H.shakeSeconds; o.shakeT = o.shakeDur; }
  // the building fell: hide it, show the rubble pile ON THE SAME FRAME, hand back the parts for the debris burst
  fall(id) {
    const o = this.byId.get(id); if (!o) return null; o.alive = false;
    o.root.visible = false; o.rubble.visible = true; o.rubble.scale.setScalar(1);
    this.shadowDirty = true;
    const mod = models[o.model], out = [];
    for (const p of mod.parts) { const g = p.geom; out.push({ name: p.name, geom: g, center: p.center.clone() }); }
    return { parts: out, cx: o.cx, cz: o.cz, w: o.sim.w, h: o.sim.h, height: o.height, ry: 0 };
  }
  reset() { for (const o of this.list) { o.alive = true; o.root.visible = true; o.rubble.visible = false; o.hpRatio = 1; o.mat.color.setScalar(1); o.flashT = 0; o.shakeT = 0; o.recoilT = 99; o.armT = 99; o.yawSet = false; o.yaw = 0; } this.shadowDirty = true; }
  // used by film/assemble: show/hide a building by part count
  setBuilt(id, visible) { const o = this.byId.get(id); if (o) o.root.visible = visible; }
}

export class Walls {
  constructor(scene, base, groundH) {
    this.groundH = groundH; this.scene = scene; this.base = base; this.items = new Map(); this.shadowDirty = true;
    const seg = models.wall_segment, post = models.wall_post, brk = models.wall_broken;
    const tiles = []; const posts = new Map(); const wallTiles = new Set();
    for (const w of base.walls) { const dx = w.dir === 'h' ? 1 : 0, dz = w.dir === 'h' ? 0 : 1; for (let i = 0; i < w.len; i++) wallTiles.add(`${w.x + dx * i},${w.z + dz * i}`); }
    for (const w of base.walls) {
      const dx = w.dir === 'h' ? 1 : 0, dz = w.dir === 'h' ? 0 : 1, ids = [];
      for (let i = 0; i < w.len; i++) {
        const tx = w.x + dx * i, tz = w.z + dz * i, cx = tx + 0.5, cz = tz + 0.5; ids.push(tiles.length); tiles.push({ id: w.id, cx, cz, ry: w.dir === 'h' ? 0 : -Math.PI / 2, tx, tz });
        const k1 = [tx + 0.5 * (dx ? 0 : 0) + (dx ? 0 : 0.5), 0]; // (unused)
      }
      // posts at the ends of this segment's run and on each joint
      for (let i = 0; i <= w.len; i++) { const px = w.x + dx * i + (dx ? 0 : 0.5), pz = w.z + dz * i + (dz ? 0 : 0.5); posts.set(`${px.toFixed(2)},${pz.toFixed(2)}`, [px, pz]); }
      this.items.set(w.id, { ids, alive: true, hp: 1, flash: 0 });
    }
    // corner / T posts at the centre of a wall tile that has a wall neighbour on the other axis
    for (const k of wallTiles) { const [x, z] = k.split(',').map(Number); const h = wallTiles.has(`${x - 1},${z}`) || wallTiles.has(`${x + 1},${z}`), v = wallTiles.has(`${x},${z - 1}`) || wallTiles.has(`${x},${z + 1}`); if (h && v) posts.set(`${(x + 0.5).toFixed(2)},${(z + 0.5).toFixed(2)}`, [x + 0.5, z + 0.5]); }
    this.tiles = tiles; const n = tiles.length;
    const mat = litMaterial(); this.mat = mat;
    const mk = (model, count, castShadow = true) => { const g = mergeParts(model.parts); const im = new THREE.InstancedMesh(g, mat, count); im.castShadow = castShadow; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const hull = new THREE.InstancedMesh(hullOf(g), hullMat(), count); hull.instanceMatrix = im.instanceMatrix; hull.castShadow = false; hull.frustumCulled = false; im.frustumCulled = false; this.scene.add(im, hull); return { im, hull }; };
    this.seg = mk(seg, n); this.brk = mk(brk, n); this.post = mk(post, posts.size);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    const R = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
    this.xf = tiles.map((t, i) => { e.set(0, t.ry + (R(i) - 0.5) * 0.05, 0); q.setFromEuler(e); p.set(t.cx, this.gy(t.cx, t.cz), t.cz); s.set(1, 0.92 + R(i + 9) * 0.18, 1); return new THREE.Matrix4().compose(p, q, s); });
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    tiles.forEach((t, i) => { this.seg.im.setMatrixAt(i, this.xf[i]); this.brk.im.setMatrixAt(i, zero); this.seg.im.setColorAt(i, new THREE.Color(1, 1, 1)); });
    let pi = 0; for (const [, [px, pz]] of posts) { e.set(0, ((pi * 1.7) % 6.28), 0); q.setFromEuler(e); p.set(px, this.gy(px, pz), pz); s.set(1, 0.94 + R(pi) * 0.2, 1); m.compose(p, q, s); this.post.im.setMatrixAt(pi++, m); }
    this.postXf = []; for (let i = 0; i < pi; i++) { const mm = new THREE.Matrix4(); this.post.im.getMatrixAt(i, mm); this.postXf.push(mm); } this.postPos = [...posts.values()];
    this.seg.im.instanceMatrix.needsUpdate = this.brk.im.instanceMatrix.needsUpdate = this.post.im.instanceMatrix.needsUpdate = true;
    this.seg.im.instanceColor.needsUpdate = true; this.zero = zero;
    this.flashes = []; this.col = new THREE.Color();
  }
  gy(x, z) { return Math.max(this.groundH ? this.groundH(x, z) : 0.12, 0.08) - 0.02; }
  down(id) {
    const it = this.items.get(id); if (!it || !it.alive) return null; it.alive = false;
    for (const i of it.ids) { this.seg.im.setMatrixAt(i, this.zero); this.brk.im.setMatrixAt(i, this.xf[i]); }
    this.seg.im.instanceMatrix.needsUpdate = this.brk.im.instanceMatrix.needsUpdate = true; this.shadowDirty = true;
    return it.ids.map((i) => ({ x: this.tiles[i].cx, z: this.tiles[i].cz, ry: this.tiles[i].ry }));
  }
  // film/assemble: rise factor k (0..1) of segment i / post i (y scale from the ground)
  riseSeg(i, k) { const m = new THREE.Matrix4().makeScale(1, Math.max(1e-4, k), 1); m.premultiply(this.xf[i]); this.seg.im.setMatrixAt(i, k <= 0 ? this.zero : m); this.seg.im.instanceMatrix.needsUpdate = true; }
  risePost(i, k) { const m = new THREE.Matrix4().makeScale(1, Math.max(1e-4, k), 1); m.premultiply(this.postXf[i]); this.post.im.setMatrixAt(i, k <= 0 ? this.zero : m); this.post.im.instanceMatrix.needsUpdate = true; }
  hit(id) { const it = this.items.get(id); if (it && it.alive) it.flash = fr(FEEL.hitBuilding.flashFrames); }
  update(dt) {
    for (const [, it] of this.items) { if (it.flash > 0 || it.flashOn) { const v = it.flash > 0 ? 1.28 : 1; this.col.setScalar(v); for (const i of it.ids) this.seg.im.setColorAt(i, this.col); it.flashOn = it.flash > 0; it.flash -= dt; this.seg.im.instanceColor.needsUpdate = true; } }
  }
  reset() { for (const [, it] of this.items) { it.alive = true; it.flash = 0; for (const i of it.ids) { this.seg.im.setMatrixAt(i, this.xf[i]); this.brk.im.setMatrixAt(i, this.zero); } } this.seg.im.instanceMatrix.needsUpdate = this.brk.im.instanceMatrix.needsUpdate = true; this.shadowDirty = true; }
}
