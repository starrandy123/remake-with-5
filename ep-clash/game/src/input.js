// Touch: a tap lands a squad; press-hold 0.2 s then drag lays a line (one every 0.12 s); a quick drag pans; two fingers pinch and pan.
// Desktop: click lands, hold-drag lays, right-drag or space-drag pans, wheel zooms.
import * as THREE from 'three';
const HOLD = 0.2, LINE_EVERY = 0.12, MOVE_PX = 10;
export class Input {
  constructor(canvas, game) {
    this.c = canvas; this.g = game; this.ptrs = new Map(); this.space = false; this.line = null; this.enabled = true;
    canvas.addEventListener('pointerdown', (e) => this.down(e)); window.addEventListener('pointermove', (e) => this.move(e)); window.addEventListener('pointerup', (e) => this.up(e)); window.addEventListener('pointercancel', (e) => this.up(e, true));
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => { if (e.code === 'Space') { this.space = true; e.preventDefault(); } }); window.addEventListener('keyup', (e) => { if (e.code === 'Space') this.space = false; });
  }
  ndc(e) { const r = this.c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)]; }
  ground(e) { const [x, y] = this.ndc(e); return this.g.rig.groundAt(x, y); }
  down(e) {
    if (!this.enabled) return; this.c.setPointerCapture?.(e.pointerId);
    this.g.userGesture();
    const p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), mode: 'wait', button: e.button, lastDrop: null, lastT: 0, lastGround: this.ground(e) };
    if (e.button === 2 || this.space || e.button === 1) p.mode = 'pan';
    this.ptrs.set(e.pointerId, p);
    if (this.ptrs.size === 2) { if (this.g.harbour && this.g.harbour.drag) this.g.harbour.cancel(); const [a, b] = [...this.ptrs.values()]; for (const q of [a, b]) q.mode = 'pinch'; this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
  }
  tick() {   // called every frame: promotes a still press to a hold after 0.2 s
    const now = performance.now();
    for (const p of this.ptrs.values()) if (p.mode === 'wait' && now - p.t0 >= HOLD * 1000 && Math.hypot(p.x - p.x0, p.y - p.y0) < MOVE_PX) {
      if (this.g.mode === 'build') { const o = this.g.harbour.pickAt(p.x, p.y); if (o && this.g.harbour.lift(o, p.lastGround)) p.mode = 'lift'; else p.mode = 'idle'; continue; }   // the build view: a hold on a house lifts it
      p.mode = 'line'; p.lastT = 0; this.layAt(p); }
  }
  layAt(p) { const gp = p.lastGround; if (!gp) return; const now = performance.now(); if (p.lastDrop && Math.hypot(gp.x - p.lastDrop.x, gp.z - p.lastDrop.z) < 0.25) return; if (now - p.lastT < LINE_EVERY * 1000) return; p.lastT = now; p.lastDrop = gp.clone(); this.g.tryDeploy(gp.x, gp.z, { count: 1 }); }
  move(e) {
    const p = this.ptrs.get(e.pointerId); if (!p) return; const px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
    if (p.mode === 'pinch' && this.ptrs.size >= 2) { const [a, b] = [...this.ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (this.pinch && this.pinch.d > 1) this.zoomAt(mx, my, this.pinch.d / d); this.panPx(this.pinch.mx, this.pinch.my, mx, my); this.pinch = { d, mx, my }; return; }
    const g0 = p.lastGround; p.lastGround = this.ground(e);
    if ((p.mode === 'wait' || p.mode === 'idle') && Math.hypot(p.x - p.x0, p.y - p.y0) >= MOVE_PX) p.mode = 'pan';
    if (p.mode === 'pan') this.panPx(px, py, p.x, p.y);
    else if (p.mode === 'lift') this.g.harbour.slide(p.lastGround);
    else if (p.mode === 'line') this.layAt(p);
  }
  up(e, cancel) {
    const p = this.ptrs.get(e.pointerId); if (!p) return; this.ptrs.delete(e.pointerId);
    if (p.mode === 'lift') { if (cancel) this.g.harbour.cancel(); else this.g.harbour.drop(); }
    if (p.mode === 'wait' && !cancel && e.button !== 2 && performance.now() - p.t0 < HOLD * 1000 + 40) { const gp = this.ground(e); if (gp) this.g.tryDeploy(gp.x, gp.z, {}); }
    else if (p.mode === 'wait' && !cancel && e.button === 0) { const gp = this.ground(e); if (gp && Math.hypot(p.x - p.x0, p.y - p.y0) < MOVE_PX) this.g.tryDeploy(gp.x, gp.z, {}); }
    if (this.ptrs.size < 2) { this.pinch = null; for (const q of this.ptrs.values()) if (q.mode === 'pinch') q.mode = 'pan'; }
  }
  panPx(x0, y0, x1, y1) {
    const r = this.c.getBoundingClientRect(); const rig = this.g.rig; const a = rig.groundAt(((x0 - r.left) / r.width) * 2 - 1, -(((y0 - r.top) / r.height) * 2 - 1)), b = rig.groundAt(((x1 - r.left) / r.width) * 2 - 1, -(((y1 - r.top) / r.height) * 2 - 1));
    if (a && b) { rig.target.x += a.x - b.x; rig.target.z += a.z - b.z; rig.clampTarget(); this.g.camUser(); }
  }
  zoomAt(cx, cy, factor) {
    const r = this.c.getBoundingClientRect(), rig = this.g.rig; const nx = ((cx - r.left) / r.width) * 2 - 1, ny = -(((cy - r.top) / r.height) * 2 - 1);
    const before = rig.groundAt(nx, ny); rig.setZoom(rig.zoom * factor); rig.apply(0); const after = rig.groundAt(nx, ny);
    if (before && after) { rig.target.x += before.x - after.x; rig.target.z += before.z - after.z; } rig.apply(0); this.g.camUser();
  }
}
