// THE LONG WAY DOWN. Two layers, kept apart on purpose:
//   COLLIDERS: thick static boxes + KINEMATIC traps (moved by MoveKinematic every fixed step). Hidden: no mesh is ever made for them.
//   VISUALS: the built machine (thin tread slabs with a flush hazard nose, sawtooth steel stringers, columns to the ground, openwork rails,
//   a steel-framed deck tower, a portal gantry with a banded drum on a twin-bar arm, a padded sweeper). Every mesh carries userData.mat for
//   B's dressing.js; each also has its own plain material so a bare page is readable.
// Tags: concrete stepNose steel hazard hazardBlack rail plate plaza ground button padRed padYellow padWhite
//       stringer column brace drumHead drumBand capWhite
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DECK, PLATE, BUTTON_POST, STEPS, GROUND, RAIL, SWEEPER, HAMMER, POP, TREAD } from './layout.js';
import { addStaticBox, addStaticCylinder, addKinematic, moveKinematic } from './physics.js';

const qs = typeof location !== 'undefined' ? location.search : '';
const num = (k, d) => { const m = new RegExp('[?&]' + k + '=([-0-9.]+)').exec(qs); return m ? +m[1] : d; };
export const STAGE_PLANT = { thin: /[?&]plant=thin\b/.test(qs), notraps: /[?&]plant=notraps\b/.test(qs), skate: /[?&]plant=skate\b/.test(qs) };
// the tread's friction and forward tilt (query overrides are for tuning; ?plant=skate is the round-1 defect W7 must catch: friction 0)
const TREAD_F = STAGE_PLANT.skate ? 0 : TREAD.friction, TILT = TREAD.tiltDeg * Math.PI / 180;
const C = { concrete: 0xC9C6BF, nose: 0xF2C230, steel: 0x233047, red: 0xD8362B, yellow: 0xF2C230, black: 0x111111, ground: 0x5DBB4C, plaza: 0x9AA0A6, white: 0xF4F1EA };
const Y = new THREE.Vector3(0, 1, 0);

export function createStage(P) {
  const { Jolt } = P;
  const root = new THREE.Group(); root.name = 'stage';
  const mats = {};
  const mat = (key, color, extra = {}) => (mats[key + color] = mats[key + color] || Object.assign(new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...extra }), { userData: { mat: key } }));
  const solids = [];            // the logical solids the wall W4 tests against (static ones fixed, kinematic ones refreshed each step)
  const ids = {};               // body id (index+seq) -> 'sweeper' | 'hammer' | 'pad' | 'plate'
  const sol = (name, cx, cy, cz, hx, hy, hz, q) => solids.push({ name, kind: 'box', center: new THREE.Vector3(cx, cy, cz), q: q ? q.clone() : new THREE.Quaternion(), half: new THREE.Vector3(hx, hy, hz) });
  // ---------- COLLIDERS (no mesh) ----------
  const col = (name, cx, cy, cz, hx, hy, hz, { friction = 0.3, q = null, solid = true, thinPlate = false } = {}) => {
    if (thinPlate && STAGE_PLANT.thin) {   // ?plant=thin: the collider is a 2 cm plate on the tread's top surface (the logical solid stays thick)
      const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q || new THREE.Quaternion()), c = new THREE.Vector3(cx, cy, cz).addScaledVector(n, hy - 0.01);
      addStaticBox(P, c, { x: hx, y: 0.01, z: hz }, { friction, quat: q });
    } else addStaticBox(P, { x: cx, y: cy, z: cz }, { x: hx, y: hy, z: hz }, { friction, quat: q });
    if (solid) sol(name, cx, cy, cz, hx, hy, hz, q);
  };
  col('ground', 0, -1, 30, GROUND.half, 1, 100, { friction: 0.9, solid: false });
  col('deck', 0, DECK.top / 2, (DECK.z0 + DECK.z1) / 2, 3, DECK.top / 2, (DECK.z1 - DECK.z0) / 2);
  const tanT = Math.tan(TILT), cosT = Math.cos(TILT), qTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), TILT);
  const SLAB = 0.15;   // the tilted collider slab's half thickness
  const tread = [];    // per step: the visual tread plane (centre, normal-up quaternion)
  for (let i = 0; i < STEPS.count; i++) {
    const top = STEPS.topOf(i), z0 = STEPS.z0(i), z1 = STEPS.z1(i), zc = (z0 + z1) / 2, run = STEPS.run;
    if (TILT > 1e-4) {
      // a slab whose top plane drops tanT per metre toward +z (the surface normal leans forward: a body at rest on it is pushed on down), over a support to the ground
      const topC = top - (run / 2) * tanT, nrm = new THREE.Vector3(0, cosT, Math.sin(TILT));
      const c = new THREE.Vector3(0, topC, zc).addScaledVector(nrm, -SLAB);
      col('step' + i, c.x, c.y, c.z, 3, SLAB, run / 2 / cosT + 0.02, { friction: TREAD_F, q: qTilt, thinPlate: true });
      const sTop = top - run * tanT - 2 * SLAB + 0.01;
      col('stepSupport' + i, 0, sTop / 2, zc, 3, sTop / 2, run / 2, { friction: TREAD_F });
      tread.push({ top, topFront: top - run * tanT, z0, z1, zc });
    } else {
      col('step' + i, 0, top / 2, zc, 3, top / 2, run / 2, { friction: TREAD_F, thinPlate: true });
      tread.push({ top, topFront: top, z0, z1, zc });
    }
    for (const k of [-1, 1]) col('rail' + i + (k < 0 ? 'L' : 'R'), k * RAIL.x, (top + RAIL.h) / 2, zc, RAIL.thick / 2, (top + RAIL.h) / 2, run / 2, { friction: RAIL.friction });   // hidden 1.1 m collider (slippery: a body leaning on a rail must not stick to it)
  }
  for (const k of [-1, 1]) col('deckRail' + (k < 0 ? 'L' : 'R'), k * RAIL.x, DECK.top + 0.45, (DECK.z0 + DECK.z1) / 2, RAIL.thick / 2, 0.45, (DECK.z1 - DECK.z0) / 2);
  col('deckBack', 0, DECK.top + 0.45, DECK.z0 - 0.15, 3.35, 0.45, 0.15);

  // ---------- VISUALS ----------
  const add = (m, name, tag, o = {}) => { m.name = name; m.userData.mat = tag; m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; (o.parent || root).add(m); return m; };
  const mesh = (geo, tag, color, name, o = {}) => add(new THREE.Mesh(geo, mat(tag, color, o.m)), name || tag, tag, o);
  const box = (name, tag, color, cx, cy, cz, sx, sy, sz, o = {}) => { const m = mesh(new THREE.BoxGeometry(sx, sy, sz), tag, color, name, o); m.position.set(cx, cy, cz); return m; };
  const rbox = (name, tag, color, cx, cy, cz, sx, sy, sz, r, o = {}) => { const m = mesh(new RoundedBoxGeometry(sx, sy, sz, 4, r), tag, color, name, o); m.position.set(cx, cy, cz); return m; };
  const bar = (name, tag, color, a, b, t, o = {}) => {   // a square-section bar between two points
    const d = b.clone().sub(a), L = d.length(), m = mesh(new THREE.BoxGeometry(t, L, t), tag, color, name, o);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); return m;
  };
  const inst = (geo, tag, color, list, name) => {   // list: [{ p:[x,y,z], q?:Quaternion, s?:[x,y,z] }]
    const im = new THREE.InstancedMesh(geo, mat(tag, color), list.length), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
    list.forEach((o, i) => { m4.compose(new THREE.Vector3(...o.p), o.q || new THREE.Quaternion(), o.s ? new THREE.Vector3(...o.s) : one); im.setMatrixAt(i, m4); });
    im.instanceMatrix.needsUpdate = true; return add(im, name || tag, tag);
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ground + plaza (B re-dresses these; B also lays its own larger grass and plaza)
  box('ground', 'ground', C.ground, 0, -1, 30, GROUND.half * 2, 2, 200, { cast: false });
  box('plaza', 'plaza', C.plaza, 0, 0.02, (GROUND.plazaZ0 + GROUND.plazaZ1) / 2, 20, 0.04, GROUND.plazaZ1 - GROUND.plazaZ0, { cast: false });

  // ---- the deck tower: a thin slab on a navy frame (corner columns, braces in three bays, beams, a ladder), open underneath
  const dz0 = DECK.z0, dz1 = DECK.z1, cx = 2.85, TH = 0.3;
  box('deckSlab', 'concrete', C.concrete, 0, DECK.top - 0.15, (dz0 + dz1) / 2, 6, 0.3, dz1 - dz0);
  const cornersZ = [dz0 + 0.15, dz1 - 0.15];
  for (const x of [-cx, cx]) for (const z of cornersZ) box('towerColumn', 'column', C.steel, x, (DECK.top - 0.3) / 2, z, TH, DECK.top - 0.3, TH);
  const levels = [0.5, 4.2, 8.1, DECK.top - 0.4];
  for (let b = 0; b < levels.length; b++) {
    const y = levels[b];
    for (const x of [-cx, cx]) box('towerBeam', 'brace', C.steel, x, y, (dz0 + dz1) / 2, 0.2, 0.2, dz1 - dz0 - 0.3);
    for (const z of cornersZ) box('towerBeam', 'brace', C.steel, 0, y, z, 2 * cx - 0.3, 0.2, 0.2);
    if (b < levels.length - 1) {
      const y2 = levels[b + 1];
      for (const x of [-cx, cx]) { bar('towerBrace', 'brace', C.steel, V(x, y + 0.1, cornersZ[0] + 0.1), V(x, y2 - 0.1, cornersZ[1] - 0.1), 0.13); bar('towerBrace', 'brace', C.steel, V(x, y + 0.1, cornersZ[1] - 0.1), V(x, y2 - 0.1, cornersZ[0] + 0.1), 0.13); }
      bar('towerBrace', 'brace', C.steel, V(-cx + 0.1, y + 0.1, cornersZ[0]), V(cx - 0.1, y2 - 0.1, cornersZ[0]), 0.13); bar('towerBrace', 'brace', C.steel, V(cx - 0.1, y + 0.1, cornersZ[0]), V(-cx + 0.1, y2 - 0.1, cornersZ[0]), 0.13);
    }
  }
  { // ladder up the back (z beyond the back rail), rails + rungs
    const lz = dz0 - 0.5, lx = [-0.55, 0.55];
    for (const x of lx) box('ladderRail', 'steel', C.steel, x, DECK.top / 2 + 0.4, lz, 0.1, DECK.top + 0.8, 0.1);
    const rungs = []; for (let y = 0.4; y < DECK.top + 0.7; y += 0.38) rungs.push({ p: [0, y, lz] });
    inst(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8).rotateZ(Math.PI / 2), 'steel', C.steel, rungs, 'ladderRungs');
    for (const y of [3, 7, 11]) box('ladderStay', 'brace', C.steel, 0, y, (lz + dz0) / 2, 1.1, 0.07, 0.5 - 0.1);
  }
  // deck rails (openwork: posts, top bar, mid bar) round the sides and the back, hazard-striped top bar
  const railPosts = [], railTop = [], railMid = [], railTopHaz = [];
  const openRail = (x0, z0, x1, z1, y0, h) => {   // an openwork rail along a straight run, posts every ~0.9 m
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.9)), ang = Math.atan2(x1 - x0, z1 - z0), q = new THREE.Quaternion().setFromAxisAngle(Y, ang);
    for (let k = 0; k <= n; k++) railPosts.push({ p: [x0 + (x1 - x0) * k / n, y0 + h / 2, z0 + (z1 - z0) * k / n], s: [1, h, 1] });
    railTop.push({ p: [(x0 + x1) / 2, y0 + h - 0.04, (z0 + z1) / 2], q, s: [1, 1, L] }); railMid.push({ p: [(x0 + x1) / 2, y0 + h * 0.5, (z0 + z1) / 2], q, s: [1, 1, L] });
  };
  for (const k of [-1, 1]) openRail(k * RAIL.x, dz0, k * RAIL.x, dz1, DECK.top, 0.9);
  openRail(-3.3, dz0 - 0.15, 3.3, dz0 - 0.15, DECK.top, 0.9);

  // ---- the stairs: thin tread slabs, a FLUSH hazard nose, a kickboard, openwork rails; sawtooth stringers and columns below
  const slabs = [], noses = [], kick = [];
  tread.forEach((t, i) => {
    const run = STEPS.run, q = TILT > 1e-4 ? qTilt : new THREE.Quaternion(), topC = (t.top + t.topFront) / 2;
    const n = new THREE.Vector3(0, cosT, Math.sin(TILT));
    slabs.push({ p: [0, topC - 0.09 * cosT, t.zc], q, s: [1, 1, 1 / cosT] });
    noses.push({ p: [0, t.top - (run - 0.15) * tanT + 0.0155, t.z1 - 0.15], q });   // flush: a paint line on the tread's own top plane (0.5 mm clear of it, 8.5 mm at most proud)
    if (i !== 4 && i !== 5) kick.push({ p: [0, t.topFront - 0.18 - 0.17, t.z1 - 0.04] });   // (none on steps 4-5: the sweeper's bar turns under them)
    for (const k of [-1, 1]) for (const f of [0.1, 0.9, run - 0.1]) { const z = t.z0 + f, y = t.top - (z - t.z0) * tanT; railPosts.push({ p: [k * RAIL.x, y + RAIL.h / 2, z], s: [1, RAIL.h, 1] }); }
    for (const k of [-1, 1]) { const y = t.top - run / 2 * tanT; railTop.push({ p: [k * RAIL.x, y + RAIL.h - 0.04, t.zc], q, s: [1, 1, run] }); railMid.push({ p: [k * RAIL.x, y + RAIL.h * 0.5, t.zc], q, s: [1, 1, run] }); }
  });
  inst(new THREE.BoxGeometry(6, 0.18, STEPS.run), 'concrete', C.concrete, slabs, 'treads');
  inst(new THREE.BoxGeometry(6, 0.03, 0.3), 'stepNose', C.nose, noses, 'stepNoses');
  inst(new THREE.BoxGeometry(5.9, 0.34, 0.06), 'steel', C.steel, kick, 'kickboards');
  inst(new THREE.CylinderGeometry(0.055, 0.065, 1, 10), 'steel', C.steel, railPosts, 'railPosts');
  inst(new THREE.BoxGeometry(0.1, 0.08, 1), 'hazard', C.yellow, railTop, 'railTops');
  inst(new THREE.BoxGeometry(0.06, 0.05, 1), 'steel', C.steel, railMid, 'railMids');
  // sawtooth stringers: a zig-zag ribbon following the treads, extruded along X, on both sides of the stairs
  { const pts = [], low = [];
    tread.forEach((t) => { pts.push([t.z0, t.top - 0.2], [t.z1, t.topFront - 0.2]); });
    const last = tread[tread.length - 1]; pts.push([last.z1, 0.0]);
    for (const [z, y] of pts) low.push([z - 0.42, y - 0.5]);
    const shape = new THREE.Shape(); shape.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) shape.lineTo(p[0], p[1]);
    for (let i = low.length - 1; i >= 0; i--) shape.lineTo(low[i][0], Math.max(0, low[i][1]));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });   // shape x = z (world), shape y = y; extrude along local z -> world x
    geo.rotateY(-Math.PI / 2);   // local (x=z_world, z=extrude) -> world (x=extrude, z=z_world)
    for (const k of [-1, 1]) mesh(geo, 'stringer', C.steel, 'stringer').position.x = k < 0 ? -3.04 : 3.2;   // the extrusion spans x -0.16..0 about its origin
  }
  // columns to the ground under the stringers, tied across and braced along
  { const colZ = [0.9, 5.4, 9.9, 14.4, 18.9], tops = colZ.map((z) => { const i = Math.min(STEPS.count - 1, Math.floor(z / STEPS.run)); return tread[i].top - 0.75; });
    colZ.forEach((z, k) => {
      const h = Math.max(0.4, tops[k]);
      for (const x of [-3.12, 3.12]) mesh(new THREE.CylinderGeometry(0.16, 0.2, h, 14), 'column', C.steel, 'column').position.set(x, h / 2, z);
      if (h > 1.2) box('tieBeam', 'brace', C.steel, 0, Math.min(h - 0.3, 1.0), z, 6.2, 0.14, 0.14);
      if (k > 0 && h > 1.2) for (const x of [-3.12, 3.12]) { bar('sideBrace', 'brace', C.steel, V(x, 0.2, colZ[k - 1]), V(x, Math.max(0.5, Math.min(tops[k - 1], tops[k]) - 0.5), z), 0.12); }
    });
  }
  // ---- the launch plate (a visual group, hinged at its FRONT edge) and its kinematic collider
  const plateGroup = new THREE.Group(); plateGroup.name = 'plateHinge'; plateGroup.position.set(PLATE.cx, PLATE.top, PLATE.hingeZ); root.add(plateGroup);
  const halfS = PLATE.size / 2, plateLocal = new THREE.Vector3(0, -PLATE.thick / 2, -halfS);   // centre relative to the hinge
  { mesh(new THREE.BoxGeometry(PLATE.size, PLATE.thick, PLATE.size), 'plate', C.steel, 'plate', { parent: plateGroup }).position.copy(plateLocal);
    for (const [x, z, w, d] of [[0, -0.05, PLATE.size, 0.1], [0, -PLATE.size + 0.05, PLATE.size, 0.1], [-halfS + 0.05, -halfS, 0.1, PLATE.size], [halfS - 0.05, -halfS, 0.1, PLATE.size]]) {
      const r = mesh(new THREE.BoxGeometry(w, 0.012, d), 'hazard', C.yellow, 'plateRim', { parent: plateGroup }); r.position.set(x, 0.004, z); }
    const hinge = mesh(new THREE.CylinderGeometry(0.07, 0.07, PLATE.size + 0.2, 14), 'steel', C.steel, 'plateHingePin', { parent: plateGroup }); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, -0.05, 0.02); }
  const plateBody = addKinematic(P, new Jolt.BoxShape(new Jolt.Vec3(halfS, PLATE.thick / 2, halfS), 0.02), { x: PLATE.cx, y: PLATE.top - PLATE.thick / 2, z: PLATE.cz }, { x: 0, y: 0, z: 0, w: 1 });
  ids[plateBody.GetID().GetIndexAndSequenceNumber()] = 'plate';

  // ---- the red button on its post (the post button sinks when pressed)
  const post = new THREE.Group(); post.name = 'buttonPost'; post.position.set(BUTTON_POST.x, BUTTON_POST.y, BUTTON_POST.z); root.add(post);
  let buttonCap;
  { mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 24), 'hazard', C.yellow, 'postStem', { parent: post }).position.y = 0.45;
    for (const y of [0.25, 0.55]) mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.1, 24), 'hazardBlack', C.black, 'postBand', { parent: post }).position.y = y;
    buttonCap = mesh(new THREE.SphereGeometry(0.26, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), 'button', C.red, 'button', { parent: post, m: { roughness: 0.35, emissive: 0x3a0806 } });
    buttonCap.scale.y = 0.65; buttonCap.position.y = 0.9; }
  addStaticCylinder(P, { x: BUTTON_POST.x, y: BUTTON_POST.y + 0.45, z: BUTTON_POST.z }, 0.45, 0.24);
  solids.push({ name: 'post', kind: 'cyl', center: new THREE.Vector3(BUTTON_POST.x, BUTTON_POST.y + 0.45, BUTTON_POST.z), q: new THREE.Quaternion(), half: new THREE.Vector3(0.24, 0.45, 0.24), r: 0.24, hh: 0.45 });

  // ---- the sweeper: a yellow post on a hazard flange (static) and a padded red bar with white end caps (kinematic), turning in a plane PARALLEL TO THE STAIRS
  const sw = SWEEPER, TILT_S = sw.tiltDeg * Math.PI / 180;
  const nS = new THREE.Vector3(0, Math.cos(TILT_S), Math.sin(TILT_S)), qS = new THREE.Quaternion().setFromUnitVectors(Y, nS);   // the stairs' plane normal and its quaternion
  const swBase = new THREE.Vector3(sw.post.x, sw.post.y, sw.post.z), swCenter = swBase.clone().addScaledVector(nS, sw.lift);
  { const postLen = sw.lift - sw.armH / 2 + 0.25;
    const pm = mesh(new THREE.CylinderGeometry(0.2, 0.22, postLen, 24), 'padYellow', C.yellow, 'sweeperPost'); pm.quaternion.copy(qS); pm.position.copy(swBase).addScaledVector(nS, postLen / 2);
    const fl = mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.1, 28), 'hazard', C.yellow, 'sweeperFlange'); fl.quaternion.copy(qS); fl.position.copy(swBase).addScaledVector(nS, 0.05);
    addStaticCylinder(P, swBase.clone().addScaledVector(nS, postLen / 2), postLen / 2, 0.2, qS); }
  const sweeperGroup = new THREE.Group(); sweeperGroup.name = 'sweeperTilt'; sweeperGroup.position.copy(swCenter); sweeperGroup.quaternion.copy(qS); root.add(sweeperGroup);
  const sweeperSpin = new THREE.Group(); sweeperSpin.name = 'sweeper'; sweeperGroup.add(sweeperSpin);
  { rbox('sweeperBar', 'padRed', C.red, 0, 0, 0, sw.armLen - 0.5, sw.armH, sw.armD, 0.16, { parent: sweeperSpin });
    for (const s of [-1, 1]) {
      rbox('sweeperCap', 'capWhite', C.white, s * (sw.armLen / 2 - 0.12), 0, 0, 0.26, sw.armH + 0.02, sw.armD + 0.02, 0.12, { parent: sweeperSpin });
      rbox('sweeperBand', 'capWhite', C.white, s * (sw.armLen / 2 - 0.62), 0, 0, 0.08, sw.armH + 0.012, sw.armD + 0.012, 0.03, { parent: sweeperSpin }); }
    mesh(new THREE.CylinderGeometry(0.34, 0.34, sw.armH + 0.16, 24), 'padYellow', C.yellow, 'sweeperHub', { parent: sweeperSpin }); }
  const sweeperBody = addKinematic(P, new Jolt.BoxShape(new Jolt.Vec3(sw.armLen / 2, sw.armH / 2, sw.armD / 2), 0.02), swCenter, qS);
  ids[sweeperBody.GetID().GetIndexAndSequenceNumber()] = 'sweeper';
  const sweeperSolid = { name: 'sweeper', kind: 'box', center: swCenter.clone(), q: new THREE.Quaternion(), half: new THREE.Vector3(sw.armLen / 2, sw.armH / 2, sw.armD / 2) };
  solids.push(sweeperSolid);

  // ---- the hammer: a portal gantry over step 7 (two columns outside the rails, a beam, gussets), a twin-bar steel arm, a big banded padded drum
  const hm = HAMMER, gx = 5.0, beamY = hm.pivot.y + 0.55, armZ0 = hm.headLen / 2 + 0.1;
  for (const k of [-1, 1]) {
    box('gantryColumn', 'column', C.steel, k * gx, (beamY + 0.3) / 2, hm.pivot.z, 0.5, beamY + 0.3, 0.5);
    box('gantryFoot', 'hazard', C.yellow, k * gx, 0.25, hm.pivot.z, 0.9, 0.5, 0.9);
    bar('gantryGusset', 'brace', C.steel, V(k * gx - k * 0.25, beamY - 2.2, hm.pivot.z), V(k * gx - k * 2.1, beamY - 0.3, hm.pivot.z), 0.2);
  }
  box('gantryBeam', 'steel', C.steel, 0, beamY, hm.pivot.z, 2 * gx + 1.0, 0.6, 0.6);
  const qH = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), hm.tiltDeg * Math.PI / 180);   // the stairs' plane: the hammer hangs along its normal
  const hammerTilt = new THREE.Group(); hammerTilt.name = 'hammerTilt'; hammerTilt.position.set(hm.pivot.x, hm.pivot.y, hm.pivot.z); hammerTilt.quaternion.copy(qH); root.add(hammerTilt);
  for (const z of [-armZ0, armZ0]) { const lug = mesh(new THREE.BoxGeometry(0.5, 0.5, 0.1), 'steel', C.steel, 'gantryLug', { parent: hammerTilt }); lug.position.set(0, 0.25, z); }
  const hammerGroup = new THREE.Group(); hammerGroup.name = 'hammer'; hammerTilt.add(hammerGroup);
  const armZ = hm.headLen / 2 + 0.1;   // the twin bars stand just outside the drum's ends, as a roller's frame does
  { const armL = hm.arm;
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 2 * armZ + 0.5, 20).rotateX(Math.PI / 2), 'padYellow', C.yellow, 'hammerHub', { parent: hammerGroup });
    for (const z of [-armZ, armZ]) { const b = mesh(new THREE.BoxGeometry(0.16, armL, 0.1), 'steel', C.steel, 'hammerArm', { parent: hammerGroup }); b.position.set(0, -armL / 2, z); }
    for (const y of [-1.2, -2.6]) mesh(new THREE.BoxGeometry(0.2, 0.12, 2 * armZ), 'steel', C.steel, 'hammerTie', { parent: hammerGroup }).position.set(0, y, 0);
    const r = hm.headDia / 2, L = hm.headLen;   // the drum: axis along Z (across the stairs' length), carried at its axle by the twin bars
    const head = mesh(new THREE.CylinderGeometry(r, r, L, 36).rotateX(Math.PI / 2), 'drumHead', C.yellow, 'hammerHead', { parent: hammerGroup, m: { roughness: 0.5 } }); head.position.y = -hm.arm;
    for (const z of [-0.42, 0, 0.42]) { const b = mesh(new THREE.CylinderGeometry(r + 0.012, r + 0.012, 0.1, 36).rotateX(Math.PI / 2), 'drumBand', C.black, 'hammerBand', { parent: hammerGroup }); b.position.set(0, -hm.arm, z); }
    for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.07, 36).rotateX(Math.PI / 2), 'drumHead', C.yellow, 'hammerCap', { parent: hammerGroup }); c.position.set(0, -hm.arm, s * (L / 2 + 0.01));
      const hub = mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.12, 24).rotateX(Math.PI / 2), 'steel', C.steel, 'hammerHubCap', { parent: hammerGroup }); hub.position.set(0, -hm.arm, s * (L / 2 + 0.06));
      const rim = mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.09, 36).rotateX(Math.PI / 2), 'drumBand', C.black, 'hammerBand', { parent: hammerGroup }); rim.position.set(0, -hm.arm, s * (L / 2 - 0.02)); }
    const axle = mesh(new THREE.CylinderGeometry(0.1, 0.1, 2 * armZ + 0.2, 14).rotateX(Math.PI / 2), 'steel', C.steel, 'hammerAxle', { parent: hammerGroup }); axle.position.y = -hm.arm; }
  const hammerHead = addKinematic(P, new Jolt.CylinderShape(hm.headLen / 2, hm.headDia / 2, 0.02), { x: hm.pivot.x, y: hm.pivot.y - hm.arm, z: hm.pivot.z }, { x: 0, y: 0, z: 0, w: 1 });
  const hammerArmBodies = [-armZ, armZ].map((z) => addKinematic(P, new Jolt.BoxShape(new Jolt.Vec3(0.08, hm.arm / 2, 0.05), 0.02), { x: hm.pivot.x, y: hm.pivot.y - hm.arm / 2, z: hm.pivot.z + z }, { x: 0, y: 0, z: 0, w: 1 }));
  ids[hammerHead.GetID().GetIndexAndSequenceNumber()] = 'hammer'; for (const a of hammerArmBodies) ids[a.GetID().GetIndexAndSequenceNumber()] = 'hammer';
  const hammerSolid = { name: 'hammerHead', kind: 'cyl', center: new THREE.Vector3(), q: new THREE.Quaternion(), half: new THREE.Vector3(), r: hm.headDia / 2, hh: hm.headLen / 2 };
  const hammerArmSolids = [-armZ, armZ].map(() => ({ name: 'hammerArm', kind: 'box', center: new THREE.Vector3(), q: new THREE.Quaternion(), half: new THREE.Vector3(0.08, hm.arm / 2, 0.05) }));
  solids.push(hammerSolid, ...hammerArmSolids);

  // ---- the pop pad: a red disc with a white ring and a hazard collar (a square body under it)
  const padGroup = new THREE.Group(); padGroup.name = 'popPad'; padGroup.position.set(POP.cx, POP.cy, POP.cz); root.add(padGroup);
  { mesh(new THREE.CylinderGeometry(POP.size / 2 - 0.05, POP.size / 2, POP.thick, 48), 'padRed', C.red, 'popDisc', { parent: padGroup });
    const ring = mesh(new THREE.TorusGeometry(POP.size * 0.34, 0.08, 10, 56), 'padWhite', C.white, 'popRing', { parent: padGroup }); ring.rotation.x = Math.PI / 2; ring.position.y = POP.thick / 2 + 0.005;
    const collar = mesh(new THREE.TorusGeometry(POP.size / 2, 0.1, 10, 56), 'hazard', C.yellow, 'popCollar', { parent: padGroup }); collar.rotation.x = Math.PI / 2; collar.position.y = -0.02; }
  const padBody = addKinematic(P, new Jolt.BoxShape(new Jolt.Vec3(POP.size / 2, POP.thick / 2, POP.size / 2), 0.02), { x: POP.cx, y: POP.cy, z: POP.cz }, { x: 0, y: 0, z: 0, w: 1 });
  ids[padBody.GetID().GetIndexAndSequenceNumber()] = 'pad';
  const padSolid = { name: 'pad', kind: 'box', center: new THREE.Vector3(POP.cx, POP.cy, POP.cz), q: new THREE.Quaternion(), half: new THREE.Vector3(POP.size / 2, POP.thick / 2, POP.size / 2) };
  solids.push(padSolid);
  const plateSolid = { name: 'plate', kind: 'box', center: new THREE.Vector3(), q: new THREE.Quaternion(), half: new THREE.Vector3(halfS, PLATE.thick / 2, halfS) };

  // ---------- the clock of the traps ----------
  const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
  const state = { plateAngle: 0, sweeperAngle: 0, hammerAngle: 0, padLift: 0, hammer: 'armed', hammerReleasedAt: null };
  const FAR = { x: 0, y: -200, z: 0 }, Q0 = { x: 0, y: 0, z: 0, w: 1 };
  const AMP = hm.ampDeg * Math.PI / 180;
  let hammerT0 = 0, hammerUsed = false, hammerFrom = 0;
  const smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  function reset() { state.hammer = 'armed'; state.hammerReleasedAt = null; hammerUsed = false; }

  // ctx: { tw: world clock (s), dt: simulated step, kickT, popT, pressed, phase, pel: { z, vz } | null }
  function update(ctx) {
    const { tw, dt, kickT, popT, pressed, phase = { sweeper: 0 }, pel = null } = ctx;
    // plate: up PLATE.upDeg in upTime, held, then down over downTime
    let ang = 0;
    if (kickT != null) { const up = Math.min(1, kickT / PLATE.upTime); const down = Math.min(1, Math.max(0, (kickT - PLATE.upTime - PLATE.hold) / PLATE.downTime)); ang = PLATE.upDeg * (up * (2 - up)) * (1 - smooth(down)) * Math.PI / 180; }
    state.plateAngle = ang;
    plateGroup.quaternion.setFromAxisAngle(AX, ang); plateGroup.updateMatrix();
    tmpV.copy(plateLocal).applyQuaternion(plateGroup.quaternion).add(plateGroup.position);
    moveKinematic(P, plateBody, tmpV, plateGroup.quaternion, dt);
    plateSolid.center.copy(tmpV); plateSolid.q.copy(plateGroup.quaternion);
    // sweeper: spins on the world clock
    // parked along the stairs, spun up from the PRESS: the bar's phase is the press's, so it comes round as the body arrives
    const wS = sw.degPerSec * Math.PI / 180, park = sw.parkDeg * Math.PI / 180, tp = ctx.pressT == null ? -1 : ctx.pressT;
    const A0 = park + wS * (sw.spinFor - sw.spinUp / 2), stop = sw.stopDeg * Math.PI / 180;   // the angle where the slowing starts; it stops at the next angle along the stairs, at least 0.3 s of slowing away
    const dStop = (() => { let d = stop - (A0 % Math.PI); d = ((d % Math.PI) + Math.PI) % Math.PI; while (d < 0.15 * wS) d += Math.PI; return d; })(), tStop = 2 * dStop / wS;
    const rel = A0 - park, u = tp - sw.spinFor;   // angles below are relative to the park angle
    const sa = park + (tp <= 0 ? 0 : tp < sw.spinUp ? 0.5 * wS * tp * tp / sw.spinUp : tp < sw.spinFor ? wS * (tp - sw.spinUp / 2)
      : u < tStop ? rel + wS * u - 0.5 * (wS / tStop) * u * u : rel + dStop);
    state.sweeperAngle = sa; sweeperSpin.rotation.y = sa;
    tmpQ.setFromAxisAngle(AY, sa); tmpQ.premultiply(qS); sweeperSolid.q.copy(tmpQ);
    if (STAGE_PLANT.notraps) moveKinematic(P, sweeperBody, FAR, Q0, dt); else moveKinematic(P, sweeperBody, sweeperSolid.center, tmpQ, dt);
    // hammer: TRIGGERED. Held up at +AMP (a slow idle sway); released when the pelvis crosses the sensor line, so the drum comes through
    // the stairs' centre about a quarter period later, as the dummy gets there; it swings on (1.25 periods, a little damped), then is winched back up.
    let ha = AMP;
    if (state.hammer === 'armed') {
      ha = AMP + 0.025 * Math.sin(tw * 2.1);
      if (pel && !hammerUsed && pel.z > 4 && (hm.hitZ - pel.z) / Math.max(pel.vz, 1.5) <= hm.period / 4 + hm.lead) {   // the pelvis's measured speed says it is a quarter period from the drum: release, the swing's low point meets the body
         state.hammer = 'swing'; hammerT0 = tw; state.hammerReleasedAt = tw; hammerUsed = true; }
    }
    if (state.hammer === 'swing') {
      const t = tw - hammerT0, T = hm.period; ha = AMP * Math.cos(2 * Math.PI * t / T) * (1 - 0.3 * t / (hm.swings * T));
      if (t >= hm.swings * T) { state.hammer = 'winch'; hammerT0 = tw; hammerFrom = ha; }
    } else if (state.hammer === 'winch') {
      const k = (tw - hammerT0) / hm.winch; ha = hammerFrom + (AMP - hammerFrom) * smooth(k);
      if (k >= 1) { state.hammer = 'armed'; ha = AMP; }
    }
    state.hammerAngle = ha; hammerGroup.rotation.z = ha;
    const qz = qH.clone().multiply(new THREE.Quaternion().setFromAxisAngle(AZ, ha)), qh = qz.clone().multiply(new THREE.Quaternion().setFromAxisAngle(AX, Math.PI / 2));
    const pv = new THREE.Vector3(hm.pivot.x, hm.pivot.y, hm.pivot.z);
    const hp = new THREE.Vector3(0, -hm.arm, 0).applyQuaternion(qz).add(pv);
    hammerSolid.center.copy(hp); hammerSolid.q.copy(qh);
    const far = STAGE_PLANT.notraps;
    moveKinematic(P, hammerHead, far ? FAR : hp, far ? Q0 : qh, dt);
    hammerArmBodies.forEach((body, i) => { const ap = new THREE.Vector3(0, -hm.arm / 2, i ? armZ : -armZ).applyQuaternion(qz).add(pv); hammerArmSolids[i].center.copy(ap); hammerArmSolids[i].q.copy(qz); moveKinematic(P, body, far ? FAR : ap, far ? Q0 : qz, dt); });
    // pop pad: up POP.rise in riseTime, held 0.1 s, then down over 0.6 s
    let lift = 0;
    if (popT != null) { const up = Math.min(1, popT / POP.riseTime); const down = Math.min(1, Math.max(0, (popT - POP.riseTime - 0.1) / 0.6)); lift = POP.rise * up * (1 - down); }
    state.padLift = lift; padGroup.position.y = POP.cy + lift;
    padSolid.center.set(POP.cx, POP.cy + lift, POP.cz);
    if (STAGE_PLANT.notraps) moveKinematic(P, padBody, FAR, Q0, dt); else moveKinematic(P, padBody, padSolid.center, Q0, dt);
    // the post button sinks while a run is on
    buttonCap.position.y = 0.9 - (pressed ? 0.07 : 0);
  }
  return { root, ids, solids: () => [...solids, plateSolid], update, reset, state, post, plateBody, sweeperBody, hammerHead, padBody };
}
