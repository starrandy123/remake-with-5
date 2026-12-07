// the catch: the hit animal flashes white, swells 1.0 -> 1.3 over 0.12 s, then bursts into 24 studded cubes in its own colours.
import * as THREE from 'three';
import { Debris, clamp01 } from './debris.js';

export function makeCatch(scene, brick, rng, animal, t0) {
  const mats = [];
  animal.group.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); mats.push(o.material); } });
  const palette = [...new Set(mats.map((m) => '#' + m.color.getHexString()))];
  const fx = {
    t0, done: false, burst: null,
    update(now, dt) {
      const a = now - t0;
      if (a < 0) return;
      if (!fx.burst) {
        const f = clamp01(a / 0.12);
        const s = 1 + 0.3 * f;
        animal.group.scale.setScalar(s);
        for (const m of mats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.setRGB(f, f, f); }
        if (a >= 0.12) {
          const c = animal.group.position.clone(); c.y += animal.height * 0.5 * 1.3;
          const items = [];
          for (let i = 0; i < 24; i++) {
            const v = new THREE.Vector3(rng() * 2 - 1, rng() * 0.8 + 0.3, rng() * 2 - 1).normalize().multiplyScalar(2.2 + rng() * 3.2); v.y += 1.5;
            items.push({ p: c.clone().add(new THREE.Vector3((rng() - 0.5) * 0.4, (rng() - 0.5) * 0.3, (rng() - 0.5) * 0.4)), v, w: new THREE.Vector3(rng() * 14 - 7, rng() * 14 - 7, rng() * 14 - 7), s: 0.09 + rng() * 0.08, c: palette[Math.floor(rng() * palette.length)], fadeAt: 0.35, life: 0.6 });
          }
          animal.group.visible = false;
          fx.burst = new Debris(scene, brick, items);
        }
      } else { fx.burst.update(dt); if (fx.burst.done) fx.done = true; }
    },
  };
  return fx;
}
