import * as THREE from 'three';
import { textSprite, triangleSprite, sizeSprite } from './labels.js';

// species: how fast it walks, and the m of stride per leg cycle
export const SPECIES = {
  chick: { speed: 1.1, stride: 0.5 },
  fox:   { speed: 2.6, stride: 1.1 },
  pig:   { speed: 1.5, stride: 0.9 },
  cow:   { speed: 1.3, stride: 1.3 },
  horse: { speed: 3.6, stride: 1.8 },
};

// Forma bakes every part in world space: leg_* (and hoof_*) parts of one leg are re-pivoted on a Group at their hip (top of the leg)
export function buildTemplate(asset) {
  const legs = {}, rest = [];
  for (const p of asset.parts) {
    const m = /^(?:leg|hoof|foot)_?([a-z0-9]+)/i.exec(p.name);
    if (m) (legs[m[1].toLowerCase()] ||= []).push(p); else rest.push(p);
  }
  const legList = Object.entries(legs).map(([id, ps]) => {
    const box = new THREE.Box3();
    for (const p of ps) box.union(p.geometry.boundingBox);
    const hip = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
    const parts = ps.map((p) => ({ geometry: p.geometry.clone().translate(-hip.x, -hip.y, -hip.z), material: p.material }));
    return { id, hip, parts, phase: /^(fl|br|l)$/.test(id) ? 0 : Math.PI };
  });
  return { rest, legList, size: asset.size };
}

export class Animal {
  constructor(kind, tpl, { x, z, zone }, rng, { tag, marker } = {}) {
    this.kind = kind; this.sp = SPECIES[kind]; this.rng = rng; this.zone = zone;
    this.group = new THREE.Group();
    this.body = new THREE.Group(); this.group.add(this.body);
    for (const p of tpl.rest) { const m = new THREE.Mesh(p.geometry, p.material); m.castShadow = true; this.body.add(m); }
    this.legs = tpl.legList.map((l) => {
      const piv = new THREE.Group(); piv.position.copy(l.hip);
      for (const p of l.parts) { const m = new THREE.Mesh(p.geometry, p.material); m.castShadow = true; piv.add(m); }
      this.body.add(piv);
      return { piv, phase: l.phase };
    });
    this.height = tpl.size.y;
    this.pos = new THREE.Vector3(x, 0, z); this.group.position.copy(this.pos);
    this.yaw = rng() * Math.PI * 2; this.group.rotation.y = this.yaw;
    this.state = rng() < 0.5 ? 'idle' : 'walk'; this.timer = 0.2 + rng() * 2; this.target = this.pos.clone();
    this.stride = 0; this.amp = 0;
    this.marker = marker ? triangleSprite() : null; if (this.marker) this.group.add(this.marker);
    this.tag = tag ? textSprite(tag, { px: 100, anchorY: 0 }) : null;
    if (this.state === 'walk') this.pickTarget();
  }
  pickTarget() {
    const z = this.zone;
    this.target.set(z.x + (this.rng() * 2 - 1) * z.rx, 0, z.z + (this.rng() * 2 - 1) * z.rz);
    this.state = 'walk';
  }
  update(dt) {
    let moving = false;
    if (this.state === 'idle') {
      this.timer -= dt;
      if (this.timer <= 0) this.pickTarget();
    } else {
      const dx = this.target.x - this.pos.x, dz = this.target.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.25) { this.state = 'idle'; this.timer = 1 + this.rng() * 2; }
      else {
        const want = Math.atan2(dx, dz);                          // local +z is the animal's front (Forma's glb)
        let diff = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw));
        this.yaw += Math.sign(diff) * Math.min(Math.abs(diff), 4 * dt);
        const go = Math.min(d, this.sp.speed * dt) * (Math.abs(diff) < 0.6 ? 1 : 0.15);
        this.pos.x += Math.sin(this.yaw) * go; this.pos.z += Math.cos(this.yaw) * go;
        this.stride += go / this.sp.stride * Math.PI * 2;
        moving = true;
      }
    }
    this.amp += ((moving ? 1 : 0) - this.amp) * Math.min(1, dt * 10);
    for (const l of this.legs) l.piv.rotation.x = Math.sin(this.stride + l.phase) * 0.7 * this.amp;
    this.body.position.y = Math.abs(Math.sin(this.stride)) * 0.04 * this.amp * Math.max(1, this.height);
    this.group.position.copy(this.pos); this.group.rotation.y = this.yaw;
  }
  // screen-constant labels ride the animal, lifted in proportion to the distance so the gap stays the same in pixels
  updateLabels(camera, t) {
    const d = camera.position.distanceTo(this.pos);
    const head = this.height + 0.05;
    const bob = Math.sin(t * 4 + this.pos.z) * d * 0.006;
    const tagLift = this.tag ? d * 0.045 : 0;
    if (this.marker) { this.marker.position.set(0, head + d * 0.004 + tagLift + bob, 0); sizeSprite(this.marker, 0.022, camera); }
    if (this.tag) {
      if (!this.tag.parent) this.group.add(this.tag);
      this.tag.position.set(0, head + d * 0.004, 0);
      sizeSprite(this.tag, 0.03, camera);
    }
  }
}
