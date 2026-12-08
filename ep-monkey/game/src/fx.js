// HAND OVER FIST: fx.js. Dust puffs at each hand plant and each landing: three.quarks (MIT, Mugen87's fork of Three.quarks, vendored), one
// ParticleSystem per pooled puff, burst on demand. Sand-coloured, round, soft: a procedural radial texture (no assets).
import * as THREE from 'three';
import { BatchedRenderer, ParticleSystem, RenderMode, ConstantValue, IntervalValue, ConstantColor, Vector4, ConeEmitter, ColorOverLife, SizeOverLife, ApplyForce, Vector3 as QV3, PiecewiseBezier, Bezier, Gradient } from 'three.quarks';

export function createFx(scene, { phone = false } = {}) {
  const batch = new BatchedRenderer(); scene.add(batch);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const make = (count, speed, size, life, color) => {
    const ps = new ParticleSystem({
      duration: 0.3, looping: false, autoDestroy: false, worldSpace: true, maxParticle: count * 4,
      startLife: new IntervalValue(life * 0.6, life), startSpeed: new IntervalValue(speed * 0.4, speed), startSize: new IntervalValue(size * 0.6, size),
      startColor: new ConstantColor(color), emissionOverTime: new ConstantValue(0),
      emissionBursts: [{ time: 0, count: new ConstantValue(count), cycle: 1, interval: 0.01, probability: 1 }],
      shape: new ConeEmitter({ radius: 0.12, angle: 0.8 }),
      material: new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: true }),
      uTileCount: 1, vTileCount: 1, startTileIndex: new ConstantValue(0), renderMode: RenderMode.BillBoard,
    });
    ps.addBehavior(new ApplyForce(new QV3(0, 1, 0), new ConstantValue(0.6)));
    ps.addBehavior(new SizeOverLife(new PiecewiseBezier([[new Bezier(0.6, 1, 1.5, 1.9), 0]])));
    ps.addBehavior(new ColorOverLife(new Gradient([[new QV3(1, 1, 1), 0], [new QV3(1, 1, 1), 1]], [[0.8, 0], [0.0, 1]])));
    scene.add(ps.emitter); batch.addSystem(ps); ps.pause(); return ps;
  };
  const sand = new Vector4(0.86, 0.72, 0.52, 1), n = phone ? 5 : 8;
  const pool = [0, 1, 2, 3, 4, 5].map(() => make(n, 2.2, 0.42, 0.55, sand)), big = [0, 1].map(() => make(n * 2, 3.4, 0.7, 0.8, sand));
  let i = 0, j = 0, count = 0;
  const puff = (p, nrm, strength = 1) => {
    const ps = strength > 1.4 ? big[j++ % 2] : pool[i++ % pool.length]; count++;
    ps.emitter.position.set(p.x, p.y, p.z); const up = nrm ? new THREE.Vector3(nrm.x, nrm.y, nrm.z) : new THREE.Vector3(0, 1, 0);
    ps.emitter.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up.normalize()); ps.restart();
  };
  const dustC = new Vector4(0.62, 0.55, 0.42, 1), shed = [0, 1, 2, 3].map(() => make(phone ? 10 : 16, 1.2, 0.5, 1.1, dustC));          // the Idol's wake: dust falls off both shoulders
  let k = 0, sheds = 0; const shake = (p) => { const ps = shed[k++ % shed.length]; sheds++; ps.emitter.position.set(p.x, p.y, p.z); ps.emitter.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0)); ps.restart(); };
  return { shake, sheds: () => sheds, puff, update: (dt) => batch.update(dt), count: () => count, reset() { count = 0; sheds = 0; } };
}
