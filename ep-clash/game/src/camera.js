import * as THREE from 'three';
import { FEEL } from './feel.js';
// Fixed yaw 45, pitch ~36, narrow fov (reads near-orthographic). Pinch zoom between the whole village and a close view, pan clamped, no rotation.
export class CameraRig {
  constructor(aspect) {
    const C = FEEL.camera; this.cam = new THREE.PerspectiveCamera(C.fov, aspect, 1, 600);
    this.dir = new THREE.Vector3(Math.sin(C.yaw * Math.PI / 180) * Math.cos(C.pitch * Math.PI / 180), Math.sin(C.pitch * Math.PI / 180), Math.cos(C.yaw * Math.PI / 180) * Math.cos(C.pitch * Math.PI / 180));
    const b = C.fitBox; this.center = new THREE.Vector3((b.x0 + b.x1) / 2, 0.1, (b.z0 + b.z1) / 2);
    this.target = this.center.clone(); this.zoom = 1; this.shakeAmp = 0; this.shakeT = 0; this.shakeDur = 0; this.time = 0;
    this.setAspect(aspect);
  }
  setAspect(a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); this.baseDist = this._fit(); this.fitK = 1; this.shift = null; this.fitDist = this.baseDist; this._proj(); this.apply(); }
  // the picture's own shift in NDC (a view offset: positive moves the picture right / up) on top of the plain perspective; the old portrait lift stays when nothing was fitted
  _proj() { const p = this.cam.projectionMatrix, a = this.cam.aspect; if (this.shift) { p.elements[8] = -this.shift[0]; p.elements[9] = -this.shift[1]; } else if (a < 0.9) p.elements[9] = -0.06; this.cam.projectionMatrixInverse.copy(p).invert(); }
  // FIT THE ISLAND TO THE FREE SCREEN: the sand tiles (and the village box) must sit inside the viewport and not under any painted HUD box (rects in CSS px, w x h the viewport).
  // Searches the distance (as a multiple of the plain fit) and a picture shift for the LARGEST island whose sand under the HUD stays at or under maxUnder; if none does, the least covered. Returns what it chose.
  fitFree(rects, w, h, sandPts, maxUnder = 0.05, kMax = 2.4) {
    const cam = this.cam, C = FEEL.camera, b = C.fitBox, tmp = new THREE.Vector3(), pts = sandPts.map(([x, z]) => new THREE.Vector3(x, 0.1, z)), box = [];
    for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) for (const y of [0, b.h]) box.push(new THREE.Vector3(x, y, z));
    const nr = rects.map((r) => [(r.x - 4) / w * 2 - 1, 1 - (r.y + r.h + 4) / h * 2, (r.x + r.w + 4) / w * 2 - 1, 1 - (r.y - 4) / h * 2]);   // x0, y0 (bottom), x1, y1 (top) in NDC
    const keep = this.shift, keepK = this.fitK; let best = null; const base = cam.projectionMatrix.clone();
    this.shift = [0, 0];
    for (let k = 1; k <= kMax + 0.0001; k += 0.05) {
      cam.position.copy(this.center).addScaledVector(this.dir, this.baseDist * k); cam.lookAt(this.center); cam.updateMatrixWorld(true); cam.projectionMatrix.copy(base); cam.projectionMatrix.elements[8] = 0; cam.projectionMatrix.elements[9] = 0; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const P = pts.map((p) => { tmp.copy(p).project(cam); return [tmp.x, tmp.y]; }), B = box.map((p) => { tmp.copy(p).project(cam); return [tmp.x, tmp.y]; });
      let minx = 9, maxx = -9, miny = 9, maxy = -9; for (const q of B) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); }
      if (maxx - minx > 1.94 || maxy - miny > 1.94) continue;   // the village box cannot fit the screen at this distance
      for (let sx = -1; sx <= 1.0001; sx += 0.04) { if (minx + sx < -0.97 || maxx + sx > 0.97) continue;
        for (let sy = -1; sy <= 1.0001; sy += 0.04) { if (miny + sy < -0.97 || maxy + sy > 0.97) continue;
          let under = 0; for (const q of P) { const x = q[0] + sx, y = q[1] + sy; if (x < -1 || x > 1 || y < -1 || y > 1) { under++; continue; } for (const r of nr) if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) { under++; break; } }
          const f = under / P.length, ok = f <= maxUnder, score = ok ? k : 10 + f;   // feasible: the nearest camera wins; else the least covered
          if (!best || score < best.score - 1e-9 || (Math.abs(score - best.score) < 1e-9 && Math.abs(sx) + Math.abs(sy) < Math.abs(best.sx) + Math.abs(best.sy))) best = { k, sx, sy, f, ok, score }; } } }
    if (!best) { this.shift = keep; this.fitK = keepK; this.fitDist = this.baseDist * (keepK || 1); this._proj(); this.apply(); return null; }
    this.fitK = best.k; this.shift = [best.sx, best.sy]; this.fitDist = this.baseDist * best.k; cam.projectionMatrix.copy(base); this._proj(); this.apply(); this.fitInfo = best; return best;
  }
  _fit() {
    const C = FEEL.camera, cam = this.cam; const k = 1; const b0 = C.fitBox, bx = (b0.x0 + b0.x1) / 2, bz = (b0.z0 + b0.z1) / 2; const b = { x0: bx + (b0.x0 - bx) * k, x1: bx + (b0.x1 - bx) * k, z0: bz + (b0.z0 - bz) * k, z1: bz + (b0.z1 - bz) * k, h: b0.h }; const pts = [];
    for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) for (const y of [0, b.h]) pts.push(new THREE.Vector3(x, y, z));
    let lo = 20, hi = 600;
    const ok = (d) => { cam.position.copy(this.center).addScaledVector(this.dir, d); cam.lookAt(this.center); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      return pts.every((p) => { const v = p.clone().project(cam); return Math.abs(v.x) <= C.fitMargin && Math.abs(v.y) <= C.fitMargin; }); };
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
    return hi;
  }
  get dist() { return this.fitDist * this.zoom; }
  clampTarget() {
    const b = FEEL.camera.panBox, k = (1 - this.zoom) / (1 - FEEL.camera.zoomClose); const h = 1.0 + 30 * Math.min(1, Math.max(0, k));
    const cx = this.center.x, cz = this.center.z;
    this.target.x = Math.min(Math.max(this.target.x, Math.max(b.x0, cx - h)), Math.min(b.x1, cx + h));
    this.target.z = Math.min(Math.max(this.target.z, Math.max(b.z0, cz - h)), Math.min(b.z1, cz + h));
  }
  shake(amp, seconds) { this.shakeAmp = Math.max(this.shakeAmp * (this.shakeT / (this.shakeDur || 1)), amp); this.shakeDur = seconds; this.shakeT = seconds; }
  apply(dt = 0) {
    this.time += dt; this.clampTarget();
    let sx = 0, sz = 0, sy = 0; if (this.shakeT > 0) { const k = this.shakeT / this.shakeDur; sx = Math.sin(this.time * 71) * this.shakeAmp * k; sz = Math.cos(this.time * 83) * this.shakeAmp * k; sy = Math.sin(this.time * 97) * this.shakeAmp * k * 0.6; this.shakeT -= dt; }
    const t = new THREE.Vector3(this.target.x + sx, this.target.y + sy, this.target.z + sz);
    this.cam.position.copy(t).addScaledVector(this.dir, this.dist); this.cam.lookAt(t); this.cam.updateMatrixWorld(true);
  }
  groundAt(ndcX, ndcY, y = 0.1) {
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.cam);
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), out = new THREE.Vector3(); return ray.ray.intersectPlane(pl, out) ? out : null;
  }
  setZoom(z) { this.zoom = Math.min(1, Math.max(FEEL.camera.zoomClose, z)); }
}
