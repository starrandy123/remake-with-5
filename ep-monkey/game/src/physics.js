// HAND OVER FIST: the physics world. Jolt Physics (MIT, Jorrit Rouwe), single-threaded wasm, built from LAYOUT (the one table).
// Layers, filters and JoltInterface wiring follow JoltPhysics.js's own examples (Examples/js/example.js) and proven-stack's painted-ronin.
// Queries (cast / ray / overlap) are the calls measured by research/jolt_calls_probe.mjs on the pinned 1.1.1 build.
// Every JoltJS struct is a shared temporary: numbers are read out at once, nothing returned by Jolt is kept.
import initJolt from 'jolt-physics';
import { LAYOUT } from './layout.js';

export const FIXED_DT = 1 / 60;
export const V = {
  add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }),
  sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
  mul: (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s }),
  len: (a) => Math.hypot(a.x, a.y, a.z),
  dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
  norm: (a) => { const l = Math.hypot(a.x, a.y, a.z); return l > 1e-12 ? { x: a.x / l, y: a.y / l, z: a.z / l } : { x: 0, y: 0, z: 0 }; },
  lerp: (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }),
  proj: (a, n) => { const d = a.x * n.x + a.y * n.y + a.z * n.z; return { x: a.x - n.x * d, y: a.y - n.y * d, z: a.z - n.z * d }; },
  copy: (a) => ({ x: a.x, y: a.y, z: a.z }),
};
const LAYER_STATIC = 0, LAYER_MOVING = 1, LAYER_QUERY = 2, LAYER_ARM = 3;   // queries run as LAYER_QUERY: they meet the static ruin and never Mo's own body

export async function createWorld({ layout = LAYOUT, plant = '' } = {}) {
  const Jolt = await initJolt();
  const pairs = new Jolt.ObjectLayerPairFilterTable(4); pairs.EnableCollision(LAYER_STATIC, LAYER_ARM); pairs.EnableCollision(LAYER_STATIC, LAYER_QUERY); pairs.EnableCollision(LAYER_STATIC, LAYER_MOVING); pairs.EnableCollision(LAYER_MOVING, LAYER_MOVING);
  const bp = new Jolt.BroadPhaseLayerInterfaceTable(4, 2);
  bp.MapObjectToBroadPhaseLayer(LAYER_STATIC, new Jolt.BroadPhaseLayer(0)); bp.MapObjectToBroadPhaseLayer(LAYER_MOVING, new Jolt.BroadPhaseLayer(1)); bp.MapObjectToBroadPhaseLayer(LAYER_QUERY, new Jolt.BroadPhaseLayer(1)); bp.MapObjectToBroadPhaseLayer(LAYER_ARM, new Jolt.BroadPhaseLayer(1));
  const st = new Jolt.JoltSettings(); st.mObjectLayerPairFilter = pairs; st.mBroadPhaseLayerInterface = bp;
  st.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(bp, 2, pairs, 4);
  const jolt = new Jolt.JoltInterface(st); Jolt.destroy(st);
  const system = jolt.GetPhysicsSystem(), bodies = system.GetBodyInterface();
  const G = 9.81 * 2.0;                                            // DESIGN 7: gravity 2.0x real (heavy)
  system.SetGravity(new Jolt.Vec3(0, -G, 0));

  // surfaces: the userData of a static body is an index into this table (the Surface.cs analogue)
  const surfaces = [];
  const surfIndex = (surface, slip, faceSlip) => { surfaces.push({ surface, slip: plant === 'noslip' && faceSlip ? 0 : slip, faceSlip: plant === 'noslip' && faceSlip ? Object.fromEntries(Object.entries(faceSlip).map(([k, f]) => [k, { ...f, slip: 0 }])) : faceSlip }); return surfaces.length - 1; };
  const solids = [];                                               // for the nav bake, the idol wall and the debug drawing: boxes and the column
  const addStatic = (shape, pos, ud, fr) => {
    const cs = new Jolt.BodyCreationSettings(shape, new Jolt.RVec3(pos[0], pos[1], pos[2]), Jolt.Quat.prototype.sIdentity(), Jolt.EMotionType_Static, LAYER_STATIC);
    cs.mUserData = ud; cs.mFriction = fr;
    const b = bodies.CreateBody(cs); Jolt.destroy(cs); bodies.AddBody(b.GetID(), Jolt.EActivation_DontActivate); return b;
  };
  for (const b of layout.boxes) {
    const h = [(b.max[0] - b.min[0]) / 2, (b.max[1] - b.min[1]) / 2, (b.max[2] - b.min[2]) / 2];
    const c = [(b.max[0] + b.min[0]) / 2, (b.max[1] + b.min[1]) / 2, (b.max[2] + b.min[2]) / 2];
    addStatic(new Jolt.BoxShape(new Jolt.Vec3(h[0], h[1], h[2]), 0.02), c, surfIndex(b.surface, b.slip, b.faceSlip), 0.5);
    solids.push({ id: b.id, kind: 'box', min: b.min, max: b.max, surface: b.surface });
  }
  const col = layout.column;
  addStatic(new Jolt.CylinderShape(col.h / 2, col.r, 0.02), col.centre, surfIndex(col.surface, 0), 0.5);
  solids.push({ id: 'column', kind: 'cyl', centre: col.centre, r: col.r, h: col.h, min: [col.centre[0] - col.r, col.y0, col.centre[2] - col.r], max: [col.centre[0] + col.r, col.y1, col.centre[2] + col.r] });

  // dressing that must be solid (B1's fallen column drums): an upright cylinder from the mesh's bounds, grip, and a nav obstacle
  const addCylinder = (id, centre, r, h) => { addStatic(new Jolt.CylinderShape(h / 2, r, 0.02), centre, surfIndex('grip', 0), 0.5); solids.push({ id, kind: 'cyl', centre, r, h, min: [centre[0] - r, centre[1] - h / 2, centre[2] - r], max: [centre[0] + r, centre[1] + h / 2, centre[2] + r] }); };
  // reusable temporaries (the README's memory rule): filters and collectors once, the vectors set before each query
  const nq = system.GetNarrowPhaseQuery();
  const bpf = new Jolt.DefaultBroadPhaseLayerFilter(jolt.GetObjectVsBroadPhaseLayerFilter(), LAYER_QUERY);
  const olf = new Jolt.DefaultObjectLayerFilter(jolt.GetObjectLayerPairFilter(), LAYER_QUERY);
  const bf = new Jolt.BodyFilter(), sf = new Jolt.ShapeFilter();
  const lockI = system.GetBodyLockInterfaceNoLock();
  const rv0 = new Jolt.RVec3(0, 0, 0), vOne = new Jolt.Vec3(1, 1, 1), vA = new Jolt.Vec3(0, 0, 0), rvA = new Jolt.RVec3(0, 0, 0);
  const castSettings = new Jolt.ShapeCastSettings(), castCol = new Jolt.CastShapeClosestHitCollisionCollector();
  const ovCol = new Jolt.CollideShapeAnyHitCollisionCollector(), ovSettings = new Jolt.CollideShapeSettings();
  const rayCol = new Jolt.CastRayClosestHitCollisionCollector(), raySettings = new Jolt.RayCastSettings();
  const shapes = new Map();
  const sphere = (r) => { const k = r.toFixed(5); if (!shapes.has(k)) { const s = new Jolt.SphereShape(r); s.AddRef(); shapes.set(k, s); } return shapes.get(k); };

  const surfaceOf = (bodyId, n) => {
    const b = lockI.TryGetBody(bodyId); const s = surfaces[b.GetUserData()];
    if (s.faceSlip && n) {                                          // a face whose surface differs (the temple's polished front)
      const ax = Math.abs(n.x) > Math.abs(n.y) && Math.abs(n.x) > Math.abs(n.z) ? 'x' : Math.abs(n.y) > Math.abs(n.z) ? 'y' : 'z';
      const key = ax + (n[ax] < 0 ? '-' : '+'); if (s.faceSlip[key]) return s.faceSlip[key];
    }
    return s;
  };

  // sphere cast A -> A+move. null on a miss, else { dist, frac, centre (sphere centre at the hit), point (contact on the stone), normal, slip, surface }
  function cast(a, r, move) {
    const L = Math.hypot(move.x, move.y, move.z); if (L < 1e-9) return null;
    rvA.Set(a.x, a.y, a.z); vA.Set(move.x, move.y, move.z);
    const m = Jolt.RMat44.prototype.sTranslation(rvA); const sc = new Jolt.RShapeCast(sphere(r), vOne, m, vA);
    castCol.Reset(); nq.CastShape(sc, castSettings, rv0, castCol, bpf, olf, bf, sf);
    let out = null;
    if (castCol.HadHit()) {
      const h = castCol.mHit, f = h.mFraction, p = h.mContactPointOn2; const px = p.GetX(), py = p.GetY(), pz = p.GetZ();
      const body = lockI.TryGetBody(h.mBodyID2); const nn = body.GetWorldSpaceSurfaceNormal(h.mSubShapeID2, p); const n = { x: nn.GetX(), y: nn.GetY(), z: nn.GetZ() };
      const sf2 = surfaceOf(h.mBodyID2, n);
      out = { frac: f, dist: f * L, centre: { x: a.x + move.x * f, y: a.y + move.y * f, z: a.z + move.z * f }, point: { x: px, y: py, z: pz }, normal: n, slip: sf2.slip, surface: sf2.surface };
    }
    Jolt.destroy(sc); Jolt.destroy(m); return out;
  }
  // ray o -> o+d (length of d). null on a miss
  function ray(o, d) {
    const L = Math.hypot(d.x, d.y, d.z); if (L < 1e-9) return null;
    rvA.Set(o.x, o.y, o.z); vA.Set(d.x, d.y, d.z);
    const rr = new Jolt.RRayCast(rvA, vA); rayCol.Reset(); nq.CastRay(rr, raySettings, rayCol, bpf, olf, bf, sf);
    let out = null;
    if (rayCol.HadHit()) {
      const f = rayCol.mHit.mFraction; const pt = { x: o.x + d.x * f, y: o.y + d.y * f, z: o.z + d.z * f };
      const body = lockI.TryGetBody(rayCol.mHit.mBodyID); rvA.Set(pt.x, pt.y, pt.z);
      const nn = body.GetWorldSpaceSurfaceNormal(rayCol.mHit.mSubShapeID2, rvA); const n = { x: nn.GetX(), y: nn.GetY(), z: nn.GetZ() };
      const sf2 = surfaceOf(rayCol.mHit.mBodyID, n);
      out = { frac: f, dist: f * L, point: pt, normal: n, slip: sf2.slip, surface: sf2.surface };
    }
    Jolt.destroy(rr); return out;
  }
  function overlap(p, r) {
    rvA.Set(p.x, p.y, p.z); const m = Jolt.RMat44.prototype.sTranslation(rvA); ovCol.Reset();
    nq.CollideShape(sphere(r), vOne, m, ovSettings, rv0, ovCol, bpf, olf, bf, sf); const hit = ovCol.HadHit(); Jolt.destroy(m); return hit;
  }

  // Mo's body: a dynamic sphere, translation only (the probe: no rotation DOF, and NO mOverrideMassProperties - it gave a NaN position)
  function createBall(pos, r) {
    const cs = new Jolt.BodyCreationSettings(new Jolt.SphereShape(r), new Jolt.RVec3(pos.x, pos.y, pos.z), Jolt.Quat.prototype.sIdentity(), Jolt.EMotionType_Dynamic, LAYER_MOVING);
    cs.mAllowedDOFs = Jolt.EAllowedDOFs_TranslationX | Jolt.EAllowedDOFs_TranslationY | Jolt.EAllowedDOFs_TranslationZ;
    cs.mFriction = 0.35; cs.mRestitution = 0; cs.mLinearDamping = 0.0; cs.mUserData = 0xFFFF;
    const body = bodies.CreateBody(cs); Jolt.destroy(cs); bodies.AddBody(body.GetID(), Jolt.EActivation_Activate);
    const id = body.GetID(), tv = new Jolt.Vec3(0, 0, 0), tp = new Jolt.RVec3(0, 0, 0);
    return {
      pos() { const p = body.GetPosition(); return { x: p.GetX(), y: p.GetY(), z: p.GetZ() }; },
      vel() { const v = body.GetLinearVelocity(); return { x: v.GetX(), y: v.GetY(), z: v.GetZ() }; },
      setPos(p) { tp.Set(p.x, p.y, p.z); bodies.SetPosition(id, tp, Jolt.EActivation_Activate); },
      setVel(v) { tv.Set(v.x, v.y, v.z); bodies.SetLinearVelocity(id, tv); },
      reset(p) { this.setPos(p); this.setVel({ x: 0, y: 0, z: 0 }); },
    };
  }

  // THE FLAIL (H3): while an ape is held, each arm is two Jolt bodies (an upper arm and a forearm, capsules on the arm layer) joined by a SwingTwistConstraint
  // at the shoulder (to a kinematic torso body that follows the fist) and one at the elbow. No motor holds a pose: the joints are free inside their cones, the
  // damping is low, the forearms are light, so every shake swings the arms and they settle late. The arm layer meets only the static ruin. The recipe is the
  // JoltPhysics.js ragdoll / swing-twist examples (Examples/js/ragdoll.html, constraints).
  function createFlail({ shoulders, root, upper, fore, cone = [0.6, 0.6], elbowCone = [0.8, 0.8], elbowTwist = 0.6, frozen = false, angDamp = 0.12, linDamp = 0.03, rUp = 0.07, rFo = 0.06, dUp = 500, dFo = 250 }) {
    const rv = (x, y, z) => new Jolt.RVec3(x, y, z), v3 = (x, y, z) => new Jolt.Vec3(x, y, z), rq = root.q;
    const rot = (q, x, y, z) => { const tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x); return { x: x + q.w * tx + (q.y * tz - q.z * ty), y: y + q.w * ty + (q.z * tx - q.x * tz), z: z + q.w * tz + (q.x * ty - q.y * tx) }; };   // v + w t + q x t, t = 2 q x v
    const mkBody = (shape, p, q, mt) => { const cs = new Jolt.BodyCreationSettings(shape, rv(p.x, p.y, p.z), new Jolt.Quat(q.x, q.y, q.z, q.w), mt, LAYER_ARM); if (mt === Jolt.EMotionType_Dynamic) { cs.mLinearDamping = linDamp; cs.mAngularDamping = angDamp; cs.mFriction = 0.3; cs.mRestitution = 0.05; } const b = bodies.CreateBody(cs); Jolt.destroy(cs); bodies.AddBody(b.GetID(), Jolt.EActivation_Activate); return b; };
    const capsule = (len, r, dens) => { const ss = new Jolt.CapsuleShapeSettings(Math.max(0.01, len / 2 - r), r); ss.mDensity = dens; return ss.Create().Get(); };
    const down = rot(rq, 0, -1, 0), side = rot(rq, 1, 0, 0), id = { x: 0, y: 0, z: 0, w: 1 };
    const torso = mkBody(new Jolt.BoxShape(v3(0.2, 0.3, 0.15), 0.01), root.p, rq, Jolt.EMotionType_Kinematic);
    const arms = [], constraints = [];
    // a capsule's Y axis points up; the shoulder end is its top. An arm hanging along the torso's own down axis is a capsule turned so its Y axis is -down.
    const qDown = (() => { const a = { x: -down.x, y: -down.y, z: -down.z }; const dot = a.y; if (dot > 0.9999) return id; if (dot < -0.9999) return { x: 1, y: 0, z: 0, w: 0 }; const ax = { x: a.z, y: 0, z: -a.x }, l = Math.hypot(ax.x, ax.z), h = Math.acos(dot) / 2, sn = Math.sin(h); return { x: ax.x / l * sn, y: 0, z: ax.z / l * sn, w: Math.cos(h) }; })();
    const mkLink = (b1, b2, pos, tw, pl, sw, pw, twMin, twMax) => { const s = new Jolt.SwingTwistConstraintSettings(); s.mSpace = Jolt.EConstraintSpace_WorldSpace; s.mPosition1 = rv(pos.x, pos.y, pos.z); s.mPosition2 = rv(pos.x, pos.y, pos.z); s.mTwistAxis1 = v3(tw.x, tw.y, tw.z); s.mTwistAxis2 = v3(tw.x, tw.y, tw.z); s.mPlaneAxis1 = v3(pl.x, pl.y, pl.z); s.mPlaneAxis2 = v3(pl.x, pl.y, pl.z); s.mNormalHalfConeAngle = sw; s.mPlaneHalfConeAngle = pw; s.mTwistMinAngle = twMin; s.mTwistMaxAngle = twMax; const c = s.Create(b1, b2); system.AddConstraint(c); constraints.push(c); return c; };
    // the first cone angle swings an arm sideways, the second fore and aft: arms flail toward and away from the viewer more than out to the sides
    for (let i = 0; i < 2; i++) {
      const S = shoulders[i], cu = { x: S.x + down.x * upper / 2, y: S.y + down.y * upper / 2, z: S.z + down.z * upper / 2 }, E = { x: S.x + down.x * upper, y: S.y + down.y * upper, z: S.z + down.z * upper };
      const cf = { x: E.x + down.x * fore / 2, y: E.y + down.y * fore / 2, z: E.z + down.z * fore / 2 };
      const ub = mkBody(capsule(upper, rUp, dUp), cu, qDown, Jolt.EMotionType_Dynamic), fb = mkBody(capsule(fore, rFo, dFo), cf, qDown, Jolt.EMotionType_Dynamic);
      if (!frozen) { mkLink(torso, ub, S, down, side, cone[0], cone[1], -0.5, 0.5); mkLink(ub, fb, E, down, side, elbowCone[0], elbowCone[1], -elbowTwist, elbowTwist); }
      arms.push({ ub, fb, upper, fore, rel: { u: rotInv(rq, cu, root.p), f: rotInv(rq, cf, root.p) } });
    }
    function rotInv(q, p, o) { const c = { x: -q.x, y: -q.y, z: -q.z, w: q.w }; return rot(c, p.x - o.x, p.y - o.y, p.z - o.z); }
    const axisUp = (b, len) => { const q = b.GetRotation(), a = rot({ x: q.GetX(), y: q.GetY(), z: q.GetZ(), w: q.GetW() }, 0, len / 2, 0), c = b.GetPosition(); return { top: { x: c.GetX() + a.x, y: c.GetY() + a.y, z: c.GetZ() + a.z }, bot: { x: c.GetX() - a.x, y: c.GetY() - a.y, z: c.GetZ() - a.z } }; };
    let dead = false; const stats = { limited: 0 };
    return {
      count: () => constraints.length, bodies: () => arms.length * 2 + 1,
      move(p, q, dt) { if (dead) return; bodies.MoveKinematic(torso.GetID(), rv(p.x, p.y, p.z), new Jolt.Quat(q.x, q.y, q.z, q.w), dt); if (frozen) for (const a of arms) for (const [b, k] of [[a.ub, 'u'], [a.fb, 'f']]) { const w = rot(q, a.rel[k].x, a.rel[k].y, a.rel[k].z); bodies.SetPositionAndRotation(b.GetID(), rv(p.x + w.x, p.y + w.y, p.z + w.z), new Jolt.Quat(q.x, q.y, q.z, q.w), Jolt.EActivation_Activate); } },
      // the 45 degree law as a PHYSICS hard stop: if an arm's shoulder-to-wrist line passes limitDeg from straight down, both of its bodies are turned back rigidly about the shoulder
      // (so the elbow and shoulder joints stay satisfied) and their speed is bled; what is drawn is always what the bodies are. limitDeg 0 = off.
      read(limitDeg = 0) {
        return arms.map((a) => {
          let u = axisUp(a.ub, a.upper), f = axisUp(a.fb, a.fore), lim = false;
          if (limitDeg > 0) {
            const wd = { x: f.bot.x - u.top.x, y: f.bot.y - u.top.y, z: f.bot.z - u.top.z }, wl = Math.hypot(wd.x, wd.y, wd.z), ang = Math.acos(Math.max(-1, Math.min(1, -wd.y / wl))) * 180 / Math.PI;
            if (ang > limitDeg) {
              const ax = { x: wd.z, y: 0, z: -wd.x }, al = Math.hypot(ax.x, ax.z); if (al > 1e-6) {
                const h = (ang - limitDeg) * Math.PI / 360, sn = Math.sin(h) / al, R = { x: ax.x * sn, y: 0, z: ax.z * sn, w: Math.cos(h) };
                for (const b of [a.ub, a.fb]) { const c = b.GetPosition(), q = b.GetRotation(), r = rot(R, c.GetX() - u.top.x, c.GetY() - u.top.y, c.GetZ() - u.top.z);
                  const nq = { x: R.w * q.GetX() + R.x * q.GetW() + R.y * q.GetZ() - R.z * q.GetY(), y: R.w * q.GetY() - R.x * q.GetZ() + R.y * q.GetW() + R.z * q.GetX(), z: R.w * q.GetZ() + R.x * q.GetY() - R.y * q.GetX() + R.z * q.GetW(), w: R.w * q.GetW() - R.x * q.GetX() - R.y * q.GetY() - R.z * q.GetZ() };
                  bodies.SetPositionAndRotation(b.GetID(), rv(u.top.x + r.x, u.top.y + r.y, u.top.z + r.z), new Jolt.Quat(nq.x, nq.y, nq.z, nq.w), Jolt.EActivation_Activate);
                  const lv = b.GetLinearVelocity(); bodies.SetLinearVelocity(b.GetID(), v3(lv.GetX() * 0.4, lv.GetY() * 0.4, lv.GetZ() * 0.4)); }
                u = axisUp(a.ub, a.upper); f = axisUp(a.fb, a.fore); lim = true; stats.limited++; } }
          }
          const wu = a.ub.GetAngularVelocity(), wf = a.fb.GetAngularVelocity();
          return { S: u.top, E: u.bot, E2: f.top, W: f.bot, lim, wu: Math.hypot(wu.GetX(), wu.GetY(), wu.GetZ()), wf: Math.hypot(wf.GetX(), wf.GetY(), wf.GetZ()) }; });
      },
      stats,
      kick(i, which, dv) { if (dead) return; const a = arms[i], b = which === 'u' ? a.ub : a.fb, m = 1 / b.GetMotionProperties().GetInverseMass(); bodies.AddImpulse(b.GetID(), v3(dv.x * m, dv.y * m, dv.z * m)); },
      remove() { if (dead) return; dead = true; for (const c of constraints) system.RemoveConstraint(c); for (const a of arms) for (const b of [a.ub, a.fb]) { bodies.RemoveBody(b.GetID()); bodies.DestroyBody(b.GetID()); } bodies.RemoveBody(torso.GetID()); bodies.DestroyBody(torso.GetID()); constraints.length = 0; arms.length = 0; },
      get alive() { return !dead; },
    };
  }
  return { Jolt, G, createFlail, addCylinder, solids, surfaces, cast, ray, overlap, createBall, step: (dt = FIXED_DT) => jolt.Step(dt, 1), layout };
}
