// the simulation: everything that changes with time, advanced only by step(dt) (the clock in film mode is the caller's)
import { Animal, buildTemplate } from './animals.js';

// [kind, x, z, zone rx, rz, tag]
// [kind, x, z, zone rx, rz, label]: the reference's near field has no animal; the nearest two are chicks (the only two with a marker)
const CAST = [
  ['chick', 3.7, -10.5, 0.5, 0.8, 'COMMON'],  // the film chick
  ['chick', 5.4, -7.8, 0.4, 0.6, 'marker'],
  ['pig', -3.5, -14, 2, 2],
  ['fox', 0.5, -18, 3, 3],
  ['cow', -2.5, -24, 3, 3],
  ['fox', 3, -30, 3, 3],
  ['chick', -1.5, -34, 3, 3],
  ['horse', 2, -44, 3, 4],
  ['pig', -3, -52, 3, 4],
  ['cow', 2.5, -62, 3, 5],
];

export function makeSim(A, rng, scene, camera) {
  const tpl = {};
  for (const k of ['chick', 'fox', 'pig', 'cow', 'horse']) if (A['animal_' + k]) tpl[k] = buildTemplate(A['animal_' + k]);
  const animals = [];
  for (const [kind, x, z, rx, rz, tag] of CAST) {
    if (!tpl[kind]) continue;
    const a = new Animal(kind, tpl[kind], { x, z, zone: { x, z, rx, rz } }, rng, { tag: tag === 'COMMON' ? tag : null, marker: !!tag });
    scene.add(a.group); animals.push(a);
  }
  let t = 0;
  return {
    animals,
    get t() { return t; },
    step(dt) {
      t += dt;
      for (const a of animals) a.update(dt);
      for (const a of animals) a.updateLabels(camera, t);
    },
  };
}
