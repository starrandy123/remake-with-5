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
  setAspect(a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); this.fitDist = this._fit(); const p = this.cam.projectionMatrix; if (a < 0.9) { p.elements[9] = -0.06; this.cam.projectionMatrixInverse.copy(p).invert(); } this.apply(); }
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
