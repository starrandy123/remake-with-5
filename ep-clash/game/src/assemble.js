// film/assemble (C3): the world draws itself on the manual clock. Water draws in, the island rises, docks and boardwalks appear, the palisade rises
// segment by segment, then every building drops in PART BY PART in its Forma build order and settles (the model's own order).
import * as THREE from 'three';
import { models, mergeParts } from './assets.js';
import { litMaterial } from './materials.js';
import { hullMat } from './buildings.js';
import { hullOf } from './assets.js';

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const back = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const ASSEMBLE = { water: [0.0, 2.2], ground: [1.0, 3.4], decor: [3.0, 4.8], boats: [4.4, 5.2], walls: [4.6, 8.2], buildings: 7.2, perBuilding: 0.55, perPart: 0.075, drop: 0.3, hold: 2.2 };

export class Assembler {
  constructor(game) {
    this.g = game; this.t = 0; game.started = false; const g = game, A = ASSEMBLE;
    g.scene.background = new THREE.Color(0x1F6F73);
    g.rig.setZoom(1);
    // buildings: hide the merged meshes, make per-part meshes
    const order = ['hearth', 'lobber', 'watch_spire_nw', 'watch_spire_sw', 'bolt_post_w', 'bolt_post_ne', 'smokehouse_se', 'cottage_w1', 'cottage_w2', 'cottage_e', 'net_loft_n1', 'net_loft_n2', 'salt_pan', 'cistern', 'boat_shed', 'smokehouse_s'];
    this.items = []; const mat = litMaterial();
    order.forEach((id, bi) => { const o = g.buildings.get(id); if (!o) return; o.root.visible = false; const mod = models[o.model]; const grp = new THREE.Group(); grp.position.set(o.cx, o.y0, o.cz); g.scene.add(grp); const parts = [];
      mod.parts.forEach((p, pj) => { const m = new THREE.Mesh(p.geom, mat); m.castShadow = true; m.receiveShadow = true; const h = new THREE.Mesh(hullOf(p.geom), hullMat()); m.add(h); m.visible = false; grp.add(m); parts.push({ m, start: A.buildings + bi * A.perBuilding + pj * A.perPart }); });
      this.items.push({ o, grp, parts, done: false, last: parts.length ? parts[parts.length - 1].start + A.drop : 0 }); });
    this.end = Math.max(...this.items.map((i) => i.last)) + A.hold;
    // walls sorted inner ring then outer ring by angle
    const ids = [...g.walls.items.keys()]; const cx = 20, cz = 20, wi = g.walls; const base = g.walls.base;
    const pos = (id) => { const w = base.walls.find((q) => q.id === id); return Math.atan2(w.z - cz, w.x - cx); };
    ids.sort((a, b) => ((a.startsWith('in') ? 0 : 1) - (b.startsWith('in') ? 0 : 1)) || (pos(a) - pos(b)));
    this.wallStart = new Map(); ids.forEach((id, i) => this.wallStart.set(id, A.walls[0] + (A.walls[1] - A.walls[0] - 0.4) * (i / ids.length)));
    this.postStart = wi.postPos.map(([px, pz]) => { let best = 1e9, st = A.walls[0]; for (const t of wi.tiles) { const d = Math.hypot(t.cx - px, t.cz - pz); if (d < best) { best = d; st = this.wallStart.get(t.id); } } return st; });
    for (let i = 0; i < wi.tiles.length; i++) wi.riseSeg(i, 0); for (let i = 0; i < wi.postXf.length; i++) wi.risePost(i, 0);
    for (const o of g.buildings.list) if (o.rubble) o.rubble.visible = false;
    g.decorMesh.scale.y = 0.001; g.ground.scale.y = 0.001; g.water.material.uniforms.uReveal.value = 0.1; this.boatsAt = A.boats[0];
    for (const b of g.boats) b.m.visible = false; for (const gl of g.gulls) gl.m.visible = false; this.smokeStarted = false;
    for (const ps of g.fx.chimneys) ps.pause?.();
  }
  update(dt) {
    this.t += dt; const g = this.g, A = ASSEMBLE, t = this.t;
    g.water.material.uniforms.uReveal.value = 0.1 + ease((t - A.water[0]) / (A.water[1] - A.water[0])) * 95;
    g.ground.scale.y = Math.max(0.001, ease((t - A.ground[0]) / (A.ground[1] - A.ground[0])));
    g.decorMesh.scale.y = Math.max(0.001, back((t - A.decor[0]) / (A.decor[1] - A.decor[0])));
    if (t > A.boats[0]) for (const b of g.boats) b.m.visible = true;
    const wi = g.walls;
    wi.tiles.forEach((tl, i) => wi.riseSeg(i, back((t - this.wallStart.get(tl.id)) / 0.34)));
    wi.postPos.forEach((p, i) => wi.risePost(i, back((t - this.postStart[i] + 0.05) / 0.3)));
    for (const it of this.items) {
      for (const p of it.parts) { const k = (t - p.start) / A.drop; if (k > 0) { p.m.visible = true; p.m.position.y = (1 - back(k)) * 3.6 * (k < 1 ? 1 : 0); } }
      if (!it.done && t >= it.last) { it.done = true; g.fx.puff(new THREE.Vector3(it.o.cx, 0.3, it.o.cz), { size: it.o.sim.w * 0.6, count: 10, life: 0.9, spread: it.o.sim.w * 0.7, color: 0xD6C7A2, radius: it.o.sim.w * 0.3 });
        g.shadowKick = true; if (it.o.smokeAt) { /* chimney starts once its building is up */ } }
    }
    if (!this.smokeStarted && t > this.items.at(-1).last) { this.smokeStarted = true; for (const ps of g.fx.chimneys) ps.play?.(); for (const gl of g.gulls) gl.m.visible = true; }
    g.shadowKick = g.shadowKick || (this.frame = (this.frame || 0) + 1) % 4 === 0;
    window.__assembleDone = t >= this.end;
  }
}
