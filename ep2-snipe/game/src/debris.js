// studded-cube debris for the catch burst, the capsule's pop and the confetti: one InstancedMesh of the Forma voxel brick, simple gravity, floor bounce, tumble, shrink-out.
import * as THREE from 'three';
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const easeOutBack = (x) => { x = clamp01(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

// brick asset (bake: x/z centred, base at y=0) -> geometry centred on its middle + the factor that makes the brick 1 unit wide
export function brickOf(asset) {
  const geo = asset.parts[0].geometry.clone(); geo.translate(0, -asset.size.y / 2, 0);
  return { geo, mat: asset.parts[0].material.clone(), unit: 1 / asset.size.x };
}

// items: { p: Vector3 (world), v: Vector3, w: Vector3 (rad/s), s: size m, c: colour, fadeAt, life }
export class Debris {
  constructor(scene, brick, items, { gravity = 14, bounce = 0.35, floorY = 0 } = {}) {
    this.scene = scene; this.items = items; this.g = gravity; this.bounce = bounce; this.floorY = floorY; this.brick = brick;
    this.mesh = new THREE.InstancedMesh(brick.geo, brick.mat, items.length);
    this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    const col = new THREE.Color();
    items.forEach((it, i) => { it.q = it.q || new THREE.Quaternion(); it.age = 0; this.mesh.setColorAt(i, col.set(it.c)); });
    this.mesh.instanceColor.needsUpdate = true;
    this.done = false; this._m = new THREE.Matrix4(); this._dq = new THREE.Quaternion(); this._sc = new THREE.Vector3();
    scene.add(this.mesh); this.update(0);
  }
  update(dt) {
    if (this.done) return;
    let alive = 0;
    this.items.forEach((it, i) => {
      it.age += dt;
      it.v.y -= this.g * dt;
      it.p.addScaledVector(it.v, dt);
      const r = it.s * 0.5;
      if (it.p.y < this.floorY + r) { it.p.y = this.floorY + r; if (it.v.y < 0) { it.v.y *= -this.bounce; it.v.x *= 0.7; it.v.z *= 0.7; it.w.multiplyScalar(0.7); } }
      const wl = it.w.length();
      if (wl > 1e-4) { this._dq.setFromAxisAngle(this._sc.copy(it.w).divideScalar(wl), wl * dt); it.q.premultiply(this._dq); }
      const k = it.age < it.fadeAt ? 1 : Math.max(0, 1 - (it.age - it.fadeAt) / (it.life - it.fadeAt));
      if (k > 0) alive++;
      const s = it.s * this.brick.unit * k;
      this._m.compose(it.p, it.q, this._sc.set(s, s, s));
      this.mesh.setMatrixAt(i, this._m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    if (!alive) { this.done = true; this.scene.remove(this.mesh); this.mesh.dispose(); }
  }
}
