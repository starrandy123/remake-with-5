// The build view: "MY HARBOUR". A calm island, no clock, no tray. Press-hold 0.2 s on a building lifts it (a 0.15 s rise and a soft blob shadow),
// a drag slides it on the one-tile grid, a release drops it with a thud and a sand puff. A footprint that overlaps, sits off the island, or SEALS
// the Hearth glows rust and the drop is refused: the house springs back. The rules are layout.js's validateDrop (the sim's own EasyStar and grid).
import * as THREE from 'three';
import { validateDrop, applyLayout, layoutOf, hashLayout, REFUSAL_WORDS } from './layout.js';
import * as sound from './sound.js';

const POOL = new Set(['hearth', 'cottage', 'stilt_cottage', 'net_loft', 'boat_shed', 'cistern', 'bolt_post', 'smokehouse']);
const RISE = 0.15, LIFT_Y = 0.7, SLIDE_K = 20, SPRING_S = 0.42;
const VERDIGRIS = 0x5D9C8A, RUST = 0xB4532A;
const blobTexture = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(36,25,19,0.55)'); g.addColorStop(1, 'rgba(36,25,19,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// the tidal pool under a house is baked into the ground; while a house is in the air its pool travels as a decal (the ground is baked again on the drop)
const poolTexture = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 20, 64, 64, 63); g.addColorStop(0, 'rgba(63,163,154,0.6)'); g.addColorStop(0.72, 'rgba(63,163,154,0.5)'); g.addColorStop(0.8, 'rgba(232,241,230,0.85)'); g.addColorStop(0.88, 'rgba(232,241,230,0.35)'); g.addColorStop(1, 'rgba(232,241,230,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export class Harbour {
  constructor(game, layout) {
    this.g = game; this.layout = layout; this.active = false; this.drag = null; this.spring = null; this.settle = []; this.dirty = false; this.t = 0; this.toastT = 0;
    this.ray = new THREE.Raycaster();
    const sc = game.scene;
    this.fp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: VERDIGRIS, transparent: true, opacity: 0.5, depthWrite: false })); this.fp.rotation.x = -Math.PI / 2; this.fp.renderOrder = 3; this.fp.visible = false; sc.add(this.fp);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolTexture(), transparent: true, depthWrite: false, opacity: 0 })); this.pool.rotation.x = -Math.PI / 2; this.pool.renderOrder = 2; this.pool.visible = false; sc.add(this.pool);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, opacity: 0 })); this.blob.rotation.x = -Math.PI / 2; this.blob.renderOrder = 2; this.blob.visible = false; sc.add(this.blob);
  }
  get base() { return this.g.base; }
  setLayout(layout) { this.layout = layout; }
  enter() { this.active = true; this.g.mode = 'build'; }
  leave() { this.active = false; this.cancel(true); this.fp.visible = false; this.blob.visible = false; this.pool.visible = false; }
  // ---- picking: the building whose mesh the finger is on
  pickAt(cx, cy) {
    const r = this.g.renderer.domElement.getBoundingClientRect(); const v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1));
    this.ray.setFromCamera(v, this.g.rig.cam); const list = this.g.buildings.list.filter((o) => o.alive).map((o) => o.root);
    const hit = this.ray.intersectObjects(list, true)[0]; if (!hit) return null; let n = hit.object; while (n && !list.includes(n)) n = n.parent;
    return this.g.buildings.list.find((o) => o.root === n) || null;
  }
  // ---- lift / slide / drop
  lift(o, gp) {
    if (this.drag || this.spring || !gp) return false;
    const b = o.sim; const cx = b.x + b.w / 2, cz = b.z + b.h / 2;
    this.drag = { o, id: b.id, w: b.w, h: b.h, ox: b.x, oz: b.z, gx: gp.x - cx, gz: gp.z - cz, tx: b.x, tz: b.z, valid: true, reason: null, t: 0, key: b.x + ',' + b.z };
    o.lift = 0; o.dragging = true; this.fp.visible = true; this.blob.visible = true; this.pool.visible = !!POOL.has(o.model); this._paint(); sound.play('tap'); return true;
  }
  slide(gp) {
    const d = this.drag; if (!d || !gp) return; const N = this.base.size;
    const tx = Math.max(0, Math.min(N - d.w, Math.round(gp.x - d.gx - d.w / 2))), tz = Math.max(0, Math.min(N - d.h, Math.round(gp.z - d.gz - d.h / 2)));
    const key = tx + ',' + tz; if (key === d.key) return; d.key = key; d.tx = tx; d.tz = tz;
    const v = validateDrop(this.base, this.layout, d.id, tx, tz); d.valid = v.ok; d.reason = v.ok ? null : v.reason; this._paint();
  }
  _paint() { const d = this.drag; if (!d) return; this.fp.material.color.setHex(d.valid ? VERDIGRIS : RUST); d.o.mat.color.setRGB(1, d.valid ? 1 : 0.52, d.valid ? 1 : 0.38); }
  drop() {
    const d = this.drag; if (!d) return; const o = d.o; this.drag = null; const g = this.g;
    if (d.valid) {
      const lb = this.layout.buildings.find((b) => b.id === d.id); lb.x = d.tx; lb.z = d.tz; g.setBase(applyLayout(g.baseOrig, this.layout), { keepSim: true });
      this.settle.push({ o, t: 0 }); this.pool.visible = false; o.dragging = false; this.dirty = this.dirty || (d.tx !== d.ox || d.tz !== d.oz); this.fp.visible = false;
      if (d.tx !== d.ox || d.tz !== d.oz) { g.fx.landing(d.tx + d.w / 2, d.tz + d.h / 2); g.rig.shake(0.05, 0.12); sound.play('thud'); this.onChange && this.onChange(); }
    } else {
      this.spring = { o, d, t: 0, from: { x: o.cx, z: o.cz }, to: { x: d.ox + d.w / 2, z: d.oz + d.h / 2 } };
      g.fx.ring(o.cx, o.cz, 2.4, 0.5, RUST, 0.95, 0.2, g.T.groundH(o.cx, o.cz)); sound.play('refuse'); this.toast(REFUSAL_WORDS[d.reason] || 'Cannot go there');
      this.refusals = (this.refusals || 0) + 1; this.lastRefusal = d.reason;
    }
  }
  cancel(quiet) {
    const d = this.drag; if (!d) return; const o = d.o; this.drag = null; o.dragging = false; o.lift = 0; o.cx = d.ox + d.w / 2; o.cz = d.oz + d.h / 2; o.mat.color.setScalar(1); this.fp.visible = false; this.blob.visible = false; if (!quiet) sound.play('tap');
  }
  toast(text) { const el = document.getElementById('hbToast'); if (!el) return; el.textContent = text; el.classList.remove('hidden'); this.toastT = 1.6; }
  // ---- per frame (the manual clock calls this too)
  update(dt) {
    this.t += dt; const g = this.g;
    if (this.toastT > 0) { this.toastT -= dt; if (this.toastT <= 0) document.getElementById('hbToast')?.classList.add('hidden'); }
    const d = this.drag;
    if (d) {
      d.t += dt; const o = d.o, k = Math.min(1, d.t / RISE), e = k * k * (3 - 2 * k); o.lift = LIFT_Y * e;
      const tcx = d.tx + d.w / 2, tcz = d.tz + d.h / 2, a = Math.min(1, dt * SLIDE_K); o.cx += (tcx - o.cx) * a; o.cz += (tcz - o.cz) * a;
      this.fp.position.set(tcx, 0.2, tcz); this.fp.scale.set(d.w + 0.5, d.h + 0.5, 1); this.fp.material.opacity = d.valid ? 0.55 : 0.72 + 0.22 * Math.sin(this.t * 14);
      this.blob.position.set(o.cx, 0.19, o.cz); this.blob.scale.setScalar(d.w * (1.15 + 0.12 * e)); this.blob.material.opacity = 0.9 * e; this.pool.position.set(o.cx, 0.17, o.cz); this.pool.scale.setScalar(d.w + 1.7); this.pool.material.opacity = 0.9 * e; g.shadowKick = true;
    }
    const sp = this.spring;
    if (sp) {
      sp.t += dt; const k = Math.min(1, sp.t / SPRING_S), o = sp.o;
      const ov = 1 - Math.exp(-6 * k) * Math.cos(k * 11); // a damped spring toward the old tile, overshooting once
      o.cx = sp.from.x + (sp.to.x - sp.from.x) * ov; o.cz = sp.from.z + (sp.to.z - sp.from.z) * ov; o.lift = LIFT_Y * (1 - k) * (1 - k);
      const gl = Math.max(0, 1 - k * 1.4); o.mat.color.setRGB(1, 1 - 0.48 * gl, 1 - 0.62 * gl);
      this.fp.visible = true; this.fp.material.color.setHex(RUST); this.fp.scale.set(sp.d.w + 0.5, sp.d.h + 0.5, 1); this.fp.position.set(sp.d.tx + sp.d.w / 2, 0.2, sp.d.tz + sp.d.h / 2); this.fp.material.opacity = 0.8 * gl; this.blob.material.opacity = 0.9 * (1 - k); this.pool.position.set(o.cx, 0.17, o.cz); this.pool.material.opacity = 0.9 * (1 - k); g.shadowKick = true;
      if (k >= 1) { this.pool.visible = false; o.cx = sp.to.x; o.cz = sp.to.z; o.lift = 0; o.dragging = false; o.mat.color.setScalar(1); this.spring = null; this.fp.visible = false; this.blob.visible = false; }
    }
    for (let i = this.settle.length - 1; i >= 0; i--) {   // the drop: fall the last of the lift in 0.1 s, a small squash, then still
      const s = this.settle[i], o = s.o; s.t += dt; const k = Math.min(1, s.t / 0.1); const b = o.sim, a = Math.min(1, dt * 22); o.cx += (b.x + b.w / 2 - o.cx) * a; o.cz += (b.z + b.h / 2 - o.cz) * a; o.lift = LIFT_Y * (1 - k * k); o.mat.color.setScalar(1);
      this.blob.material.opacity = 0.9 * (1 - k); g.shadowKick = true; if (k >= 1) { o.lift = 0; o.cx = o.sim.x + o.sim.w / 2; o.cz = o.sim.z + o.sim.h / 2; this.settle.splice(i, 1); if (!this.drag && !this.spring) { this.blob.visible = false; this.pool.visible = false; } }
    }
  }
  get busy() { return !!(this.drag || this.spring || this.settle.length); }
}
