// HAND OVER FIST: idol.js. The stone guardian walks the long way round: Recast & Detour (recast-navigation-js 0.44.0, MIT; Recast is Zlib)
// baked at load from the layout's own boxes, one Crowd, one agent, following the recipe in proven-stack's painted-ronin navigation.js.
// Bake: cell 0.125 m / 0.1 m, agent radius 0.7 m, height 2.6 m, climb 0.4 m, slope 40 (round 3: at cell 0.3 and radius 0.9 the nine 1/3 m treads of
// the pit stairs fell off the mesh, so an ape in the pit was never reached; see PROGRESS_B3.md). Its target is Mo's nearest navmesh point, re-asked 4 times a second.
// Speed 5.4 m/s (Mo runs 4.5-5.3 and sprints 6.5); a LUNGE inside 5 m (0.4 s readable wind-up, then 7 m/s for 0.35 s); it catches Mo within 1.6 m horizontally and under
// 3.0 m above its feet, then (round 3) grabs him by the shoulder with its right fist, lifts him 0.8 m and shakes him three times over 0.9 s; when Mo is out
// of reach it stands under him, looks up and pounds. A footstep event every IDOL.stride metres walked drives the approach cues (sound, shake, vignette).
import { init, NavMeshQuery, Crowd, getNavMeshPositionsAndIndices } from '@recast-navigation/core';
import { threeToSoloNavMesh } from '@recast-navigation/three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

export const IDOL = { speed: 5.4, lunge: 7.0, lungeDist: 5, windup: 0.4, lungeDur: 0.35, lungeCooldown: 2.5, catchH: 1.6, catchV: 3.0, wake: 2.7, wakeGlow: 0.3, glow: 2.4, pound: 0.8, retarget: 0.25,
  stride: 2.4, holdMax: 2.5, stagger: 1.5, staggerGlow: 0.12, lift: 0.25, liftM: 0.8, shakes: 3, shakeDur: 0.9, cardAfter: 0.12, swingDeg: 8.5, outReach: -0.53 };

export async function createIdol(THREE, world, art, plant = '') {
  await init();
  const cs = 0.125, ch = 0.1, RAD = 0.7, CLIMB = 0.4, SLOPE = 40, meshes = [];
  const speed = () => (plant === 'idolstill' ? 0 : plant === 'idolslow' ? 3.0 : IDOL.speed), LUNGES = plant !== 'idolstill' && plant !== 'idolslow';   // plants: row 8 (still) and row 15 (the old 3.0 m/s walker with no lunge)
  const mat = new THREE.MeshBasicMaterial();
  for (const s of world.solids) {
    const g = s.kind === 'cyl' ? new THREE.CylinderGeometry(s.r, s.r, s.h, 16) : new THREE.BoxGeometry(s.max[0] - s.min[0], s.max[1] - s.min[1], s.max[2] - s.min[2]);
    const m = new THREE.Mesh(g, mat); m.position.set(...(s.kind === 'cyl' ? s.centre : s.min.map((v, i) => (v + s.max[i]) / 2))); m.updateMatrixWorld(true); meshes.push(m);
  }
  const { success, navMesh } = threeToSoloNavMesh(meshes, { cs, ch, walkableSlopeAngle: SLOPE, walkableRadius: Math.ceil(RAD / cs), walkableHeight: Math.ceil(2.6 / ch), walkableClimb: Math.floor(CLIMB / ch) });
  if (!success) throw new Error('navmesh bake failed');
  const query = new NavMeshQuery(navMesh);
  const crowd = new Crowd(navMesh, { maxAgents: 2, maxAgentRadius: 0.9 });
  const HE = { x: 6, y: 14, z: 6 };
  const snap = (p) => { const r = query.findClosestPoint({ x: p.x, y: p.y, z: p.z }, { halfExtents: HE }); return r.success ? r.point : null; };
  let agent = null, root = null, parts = {}, eyeMat = null, fistLocal = null;
  const S = { state: 'sleep', t: 0, retarget: 0, cool: 0, pos: { x: 0, y: 0, z: 0 }, fy: 0, pounds: 0, clock: 0, path: [], lungeDir: null, stepPhase: 0, speedH: 0, catch: null, grabs: 0, awake: 0 };
  if (art.idol) {
    root = art.idol.root; parts = art.idol.parts; if (parts.eyes) { eyeMat = parts.eyes.material.clone(); parts.eyes.material = eyeMat; }
    const fg = parts.fistR && parts.fistR.geometry; if (fg) { fg.computeBoundingBox(); fistLocal = fg.boundingBox.getCenter(new THREE.Vector3()); }   // the fist's centre, in its own (the arm's) frame
  }
  const eyeGold = eyeMat ? eyeMat.color.clone() : null;
  const setGlow = (v) => { if (eyeMat) { eyeMat.emissiveIntensity = v; eyeMat.color.copy(eyeGold).multiplyScalar(0.1 + 0.9 * Math.min(1, v / IDOL.glow)); } };   // the eyes are dark stone asleep and light gold over IDOL.wakeGlow s once it wakes
  // ---- the catch: the right fist's centre for an arm angle th (rotation.x of armR), in world space. Ry(fy) * (armPos + Rx(th) * fistLocal) + root.
  const ARM = parts.armR ? parts.armR.position : { x: -1.1, y: 1.8, z: 0 }, FL = fistLocal || { x: 0, y: -1.38, z: 0 };
  const psiNow = () => (plant === 'nooutreach' ? 0 : S.catch && S.catch.psi != null ? S.catch.psi : IDOL.outReach);          // the holding arm swings out to the Idol's own side so Mo hangs clear of its face
  const fistAt = (th, fy = S.fy, pos = S.pos) => {
    const c = Math.cos(th), sn = Math.sin(th), ax = FL.x, ay = FL.y * c - FL.z * sn, az = FL.y * sn + FL.z * c, cp = Math.cos(psiNow()), sp = Math.sin(psiNow()), x = ARM.x + ax * cp + az * sp, y = ARM.y + ay, z = ARM.z - ax * sp + az * cp, cf = Math.cos(fy), sf = Math.sin(fy);
    return { x: pos.x + x * cf + z * sf, y: pos.y + y, z: pos.z - x * sf + z * cf };
  };
  const under = (f) => ({ x: f.x, y: f.y - HANG, z: f.z });
  const fistAngleFor = (y) => { let lo = -2.9, hi = -1.2; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (fistAt(m).y > y) lo = m; else hi = m; } return (lo + hi) / 2; };   // fist y falls as th rises toward -1.2
  const HANG = 0.6;                                                    // Mo's shoulder is held at the fist's underside, 0.6 m below its centre, so the fist never hides him
  const ease = (u) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
  function startCatch(moPos) {                                      // the grab: face Mo so the right fist lands on him, then raise the fist 0.8 m above his shoulder
    const P0 = { x: moPos.x, y: moPos.y + 0.25, z: moPos.z };       // Mo's shoulder height above his chest centre
    const th = fistAngleFor(P0.y + IDOL.liftM + HANG), th1 = Math.max(-2.7, Math.min(-1.25, th));
    const f0 = fistAt(th1, 0, { x: 0, y: S.pos.y, z: 0 }), off = Math.atan2(f0.x, f0.z);   // the fist's bearing at fy = 0
    S.fy = Math.atan2(moPos.x - S.pos.x, moPos.z - S.pos.z) - off;
    S.catch = { P0, th: th1, lift: fistAt(th1).y - HANG - P0.y };
  }
  // pose of the catch at the current S.t: pivot = where Mo's shoulder is held, swing = his pendulum angle about the Idol's right axis (radians), th = the arm
  function catchPose() {
    if (!S.catch) return null; const C = S.catch, sa = IDOL.shakeDur;
    if (S.state === 'grab') { const u = ease(S.t / IDOL.lift), F = under(fistAt(C.th)); return { pivot: { x: C.P0.x + (F.x - C.P0.x) * u, y: C.P0.y + (F.y - C.P0.y) * u, z: C.P0.z + (F.z - C.P0.z) * u }, swing: 0, th: C.th + (1 - u) * 0.0, shake: 0, phase: 'lift' }; }
    const tau = S.t, w = 2 * Math.PI * IDOL.shakes / sa, active = tau < IDOL.holdMax - IDOL.lift ? 1 : 0, sh = Math.sin(w * tau) * active;      // H3: the Idol shakes through the whole hold (3 shakes in the first 0.9 s, the same cadence on), and holds still once the hold is over
    const th = C.th + 0.14 * sh, F = under(fistAt(th)), sw = IDOL.swingDeg * Math.PI / 180 * Math.sin(w * tau - 0.7) * (1 - 0.2 * Math.min(1, tau / sa)) * active;
    return { pivot: F, swing: sw, th, shake: sh, phase: 'shake' };
  }

  function reset(spawn) {
    if (agent) crowd.removeAgent(agent);
    const p = snap({ x: spawn[0], y: spawn[1], z: spawn[2] }) || { x: spawn[0], y: spawn[1], z: spawn[2] };
    agent = crowd.addAgent(p, { radius: 0.9, height: 2.6, maxSpeed: speed(), maxAcceleration: 18, collisionQueryRange: 2.7, pathOptimizationRange: 0, separationWeight: 0 });
    Object.assign(S, { state: 'sleep', t: 0, retarget: 0, cool: 0, pos: { ...p }, fy: Math.PI * 0.8, pounds: 0, clock: 0, path: [], lungeDir: null, stepPhase: 0, speedH: 0, catch: null, awake: 0, turn: null });
    setGlow(0); place();
  }
  function place() {
    setGlow(S.state === 'stagger' ? IDOL.glow * IDOL.staggerGlow : plant === 'nowake' ? (S.state === 'sleep' ? 0 : IDOL.glow) : S.state === 'sleep' ? 0 : IDOL.glow * Math.min(1, S.awake / IDOL.wakeGlow));
    if (!root) return; root.position.set(S.pos.x, S.pos.y, S.pos.z); root.rotation.y = S.fy;
    const cp = (S.state === 'grab' || S.state === 'hold') ? catchPose() : null;
    const lift = S.state === 'stagger' ? -0.5 + Math.sin(S.clock * 4) * 0.08 : S.state === 'windup' ? -1.4 * Math.min(1, S.t / IDOL.windup) : S.state === 'lunge' ? -1.2 : cp ? -1.2 : S.state === 'pound' ? -1.8 + 1.5 * Math.max(0, Math.sin(S.t / IDOL.pound * Math.PI)) * (S.t % IDOL.pound < 0.25 ? 1 : 0.2) : Math.sin(S.clock * 3) * 0.12 - 0.05;
    if (parts.armL) parts.armL.rotation.x = cp ? -0.2 + 0.08 * cp.shake : lift;      // the free arm hangs and sways: only the right fist holds Mo
    if (parts.armR) { parts.armR.rotation.order = 'YXZ'; parts.armR.rotation.x = cp ? cp.th : lift; parts.armR.rotation.y = cp && plant !== 'nooutreach' ? psiNow() : 0; }
    if (parts.head) { parts.head.rotation.x = S.state === 'stagger' ? 0.55 : S.state === 'pound' ? -0.4 : cp ? 0.35 : 0; parts.head.position.y = 2 + (S.state === 'sleep' ? -0.15 : 0) + Math.sin(S.clock * 6) * 0.015; }
    if (root.updateMatrixWorld) root.updateMatrixWorld(true);
  }
  const wrapA = (a) => { a %= 2 * Math.PI; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a; };
  const horiz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // one fixed step. mo = { pos, caught(bool already) }. Returns events.
  function update(dt, mo, moveOn = true) {
    const ev = []; S.t += dt; if (S.state !== 'sleep') S.awake += dt; if (S.state !== 'sleep' || moveOn) S.clock += dt;      // the wake counts from the first tap, never the title screen
    if (S.state === 'hold' || S.state === 'grab') {
      if (S.turn) { S.turn.t += dt; const u = ease(S.turn.t / S.turn.dur); S.fy = S.turn.from + S.turn.d * u; if (S.turn.t >= S.turn.dur) S.turn = null; }   // the Idol turns to present Mo to the camera
      if (S.state === 'grab' && S.t > IDOL.lift) { S.state = 'hold'; S.t = 0; ev.push({ type: 'shake' }); S.lastShake = 0; }
      if (S.state === 'hold') { const k = Math.floor(S.t / (IDOL.shakeDur / IDOL.shakes)); if (k > (S.lastShake ?? 0) && S.t < IDOL.holdMax - IDOL.lift) { S.lastShake = k; ev.push({ type: 'swing', k }); } }
      place(); return ev;
    }
    const flat = plant === 'straightline';
    if (S.state === 'stagger') {                                                    // H3: an ape tore free. The Idol stands, eyes dim, for IDOL.stagger s, then hunts again
      if (S.t >= IDOL.stagger) { S.state = 'chase'; S.t = 0; S.cool = IDOL.lungeCooldown; if (agent) agent.updateParameters({ maxSpeed: speed(), maxAcceleration: 18 }); ev.push({ type: 'recover' }); }
      place(); return ev;
    }
    if (S.state === 'sleep') {
      if (S.clock >= IDOL.wake) { S.state = 'chase'; if (agent) agent.updateParameters({ maxSpeed: speed() }); S.t = 0; ev.push({ type: 'wake' }); }
      place(); return ev;
    }
    const target = snap(mo.pos);
    // reach and catch
    const dxz = horiz(S.pos, mo.pos), dy = mo.pos.y - S.pos.y;
    const inReach = dy < IDOL.catchV, reachH = plant === 'farreach' ? 10 : IDOL.catchH;
    if (dxz < reachH && inReach && moveOn && !mo.safe && S.state !== 'windup') { S.state = 'grab'; S.t = 0; S.grabs++; startCatch(mo.pos); ev.push({ type: 'grab', dxz, dy }); if (agent) agent.updateParameters({ maxSpeed: 0 }); place(); return ev; }
    S.retarget -= dt;
    if (S.state === 'windup') {
      if (agent) agent.updateParameters({ maxSpeed: 0.01 });
      if (S.t >= IDOL.windup) { S.state = 'lunge'; S.t = 0; if (agent) agent.updateParameters({ maxSpeed: IDOL.lunge, maxAcceleration: 60 }); ev.push({ type: 'lunge' }); }
    } else if (S.state === 'lunge') {
      if (S.t >= IDOL.lungeDur) { S.state = 'chase'; S.t = 0; S.cool = IDOL.lungeCooldown; if (agent) agent.updateParameters({ maxSpeed: speed(), maxAcceleration: 18 }); }
    } else {
      if (!inReach && dxz < 3.6) {                                              // out of reach: stand under him, look up and pound
        if (S.state !== 'pound') { S.state = 'pound'; S.t = 0; if (agent) agent.updateParameters({ maxSpeed: 0.01 }); }
        if (S.t >= IDOL.pound) { S.t = 0; S.pounds++; ev.push({ type: 'pound' }); }
      } else {
        if (S.state === 'pound') { S.state = 'chase'; S.t = 0; if (agent) agent.updateParameters({ maxSpeed: speed() }); }
        S.cool -= dt;
        if (S.cool <= 0 && dxz < IDOL.lungeDist && inReach && LUNGES) { S.state = 'windup'; S.t = 0; ev.push({ type: 'windup' }); }
      }
    }
    const before = { x: S.pos.x, z: S.pos.z };
    if (flat) {                                                                    // plant: no navmesh, straight at Mo
      const d = Math.hypot(mo.pos.x - S.pos.x, mo.pos.z - S.pos.z) || 1, sp = (S.state === 'lunge' ? IDOL.lunge : S.state === 'pound' || S.state === 'windup' ? 0 : speed() || IDOL.speed) * dt;
      S.pos.x += (mo.pos.x - S.pos.x) / d * sp; S.pos.z += (mo.pos.z - S.pos.z) / d * sp;
    } else if (agent) {
      if (target && S.retarget <= 0) { agent.requestMoveTarget(target); S.retarget = IDOL.retarget; }
      crowd.update(dt);
      const p = agent.position(); S.pos = { x: p.x, y: p.y, z: p.z };
    }
    // a footstep every IDOL.stride metres walked (the approach cues hang on this; the caller knows the distance to Mo)
    S.speedH = Math.hypot(S.pos.x - before.x, S.pos.z - before.z) / dt;
    const walked = Math.hypot(S.pos.x - before.x, S.pos.z - before.z), p0 = S.stepPhase; S.stepPhase += walked / IDOL.stride;
    if (Math.floor(S.stepPhase) > Math.floor(p0)) ev.push({ type: 'step', state: S.state });
    // face: toward Mo when winding / pounding, else along its way
    const want = (S.state === 'windup' || S.state === 'pound' || S.state === 'lunge') ? Math.atan2(mo.pos.x - S.pos.x, mo.pos.z - S.pos.z) : (() => { const v = agent && agent.velocity(); return v && Math.hypot(v.x, v.z) > 0.2 ? Math.atan2(v.x, v.z) : S.fy; })();
    let d = (want - S.fy) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; S.fy += Math.max(-4 * dt, Math.min(4 * dt, d));
    place(); return ev;
  }
  // where Mo is held (in the fist, above and in front)
  const holdPoint = () => ({ x: S.pos.x + Math.sin(S.fy) * 1.3, y: S.pos.y + 2.2, z: S.pos.z + Math.cos(S.fy) * 1.3 });
  // C4: the navmesh as thin gold polygon outlines over a 0.12 gold fill (the floors keep their colour); round 3 replaced the helper's opaque orange mesh
  const debug = (scene) => {
    const [pos, idx] = getNavMeshPositionsAndIndices(navMesh), g = new THREE.Group(), P = Float32Array.from(pos); for (let i = 1; i < P.length; i += 3) P[i] += 0.05;
    const fillGeo = new THREE.BufferGeometry(); fillGeo.setAttribute('position', new THREE.BufferAttribute(P, 3)); fillGeo.setIndex(new THREE.BufferAttribute(Uint32Array.from(idx), 1));
    const fill = new THREE.Mesh(fillGeo, new THREE.MeshBasicMaterial({ color: 0xF2A33A, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); fill.renderOrder = 8; g.add(fill);
    const seg = []; for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { const a = idx[i + k] * 3, b = idx[i + (k + 1) % 3] * 3; seg.push(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2]); }
    const lg = new LineSegmentsGeometry(); lg.setPositions(seg); const lm = new LineMaterial({ color: 0xF2A33A, linewidth: 1.6, transparent: true, opacity: 0.85, depthWrite: false }); const lines = new LineSegments2(lg, lm); lines.renderOrder = 9; g.add(lines);
    scene.add(g); g.setResolution = (w, h) => lm.resolution.set(w, h); g.counts = { triangles: idx.length / 3, segments: seg.length / 6 }; return g;
  };
  return { S, reset, update, turnTo(fy, dur) { let d = wrapA(fy - S.fy); S.turn = { from: S.fy, d, t: 0, dur }; }, setReach(psi) { if (S.catch) S.catch.psi = psi; }, holdPoint, shoulders: () => (root ? [parts.armL, parts.armR].filter(Boolean).map((a) => { const v = new THREE.Vector3(); a.getWorldPosition(v); return { x: v.x, y: v.y, z: v.z }; }) : []), catchPose, fistAt, holdPivot: () => (S.catch ? under(fistAt(S.catch.th)) : null), place, partCentre(name) { const m = parts[name]; if (!m) return { x: S.pos.x, y: S.pos.y + 2, z: S.pos.z }; const k = { st: S.state, t: S.t }; S.state = 'hold'; S.t = 0.2; place(); root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()); S.state = k.st; S.t = k.t; place(); return { x: c.x, y: c.y, z: c.z }; }, previewHold(t = 0.2, only = null) { const k = { st: S.state, t: S.t }; S.state = 'hold'; S.t = t; place(); const o = root; o.updateMatrixWorld(true); const out = []; const v = new THREE.Vector3(); o.traverse((m) => { if (!m.isMesh || !m.visible || !m.geometry) return; if (only && !only.some((n) => m.name === n)) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); out.push([v.x, v.y, v.z]); } }); S.state = k.st; S.t = k.t; place(); return out; }, caughtReady: () => S.state === 'hold' && S.t >= IDOL.holdMax - IDOL.lift - 1e-6, holding: () => S.state === 'grab' || S.state === 'hold', headWorld: () => { const v = new THREE.Vector3(); if (parts.head) parts.head.getWorldPosition(v); else v.set(S.pos.x, S.pos.y + 2.6, S.pos.z); return v; }, release() { S.state = 'stagger'; S.t = 0; S.catch = null; S.turn = null; S.lastShake = 0; if (agent) agent.updateParameters({ maxSpeed: 0.01 }); place(); }, debug, query, navMesh, corners: () => (agent ? agent.corners() : []), agentPos: () => (agent ? agent.position() : null), root: () => root };
}
