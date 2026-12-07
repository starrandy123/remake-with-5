// The physics world: Jolt Physics (MIT, Jorrit Rouwe), wired as in <proven-stack>/examples/painted-ronin/src/physics.js
// (ours, MIT; itself ported from JoltPhysics.js Examples/js/example.js). Layers: static / moving (kinematic traps) / ragdoll.
// Fixed 60 Hz accumulator; slow-mo scales the SIMULATED step (h * scale) so it stays smooth at 0.2x, never fewer steps.
import initJolt from 'jolt-physics';
import { PHYS } from './layout.js';

export const LAYER_STATIC = 0, LAYER_MOVING = 1, LAYER_RAGDOLL = 2;
const NUM_LAYERS = 3;

export async function createPhysics() {
  const Jolt = await initJolt();
  const pairs = new Jolt.ObjectLayerPairFilterTable(NUM_LAYERS);
  pairs.EnableCollision(LAYER_STATIC, LAYER_RAGDOLL);
  pairs.EnableCollision(LAYER_MOVING, LAYER_RAGDOLL);   // the traps hit the dummy (kinematic vs static never collide in Jolt)
  pairs.EnableCollision(LAYER_RAGDOLL, LAYER_RAGDOLL);
  pairs.EnableCollision(LAYER_STATIC, LAYER_MOVING);
  const BP_STATIC = new Jolt.BroadPhaseLayer(0), BP_MOVING = new Jolt.BroadPhaseLayer(1);
  const bp = new Jolt.BroadPhaseLayerInterfaceTable(NUM_LAYERS, 2);
  bp.MapObjectToBroadPhaseLayer(LAYER_STATIC, BP_STATIC);
  bp.MapObjectToBroadPhaseLayer(LAYER_MOVING, BP_MOVING);
  bp.MapObjectToBroadPhaseLayer(LAYER_RAGDOLL, BP_MOVING);
  const settings = new Jolt.JoltSettings();
  settings.mObjectLayerPairFilter = pairs;
  settings.mBroadPhaseLayerInterface = bp;
  settings.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(bp, 2, pairs, NUM_LAYERS);
  const jolt = new Jolt.JoltInterface(settings);
  Jolt.destroy(settings);
  const system = jolt.GetPhysicsSystem();
  const bodies = system.GetBodyInterface();
  system.SetGravity(new Jolt.Vec3(0, -9.81, 0));
  const planted = typeof location !== 'undefined' && /[?&]plant=thin\b/.test(location.search);   // ?plant=thin (W4's plant): 2 cm treads, discrete motion AND a coarse 8 Hz step, so a fast body can pass a thin solid
  const P = { Jolt, jolt, system, bodies, h: 1 / (planted ? 8 : PHYS.hz), acc: 0, timeScale: 1, simTime: 0, contactIds: [], onContact: null };
  // contact listener: which trap touched which part (read after the step; nothing here calls back into Jolt)
  const cl = new Jolt.ContactListenerJS();
  cl.OnContactValidate = () => Jolt.ValidateResult_AcceptAllContactsForThisBodyPair;
  cl.OnContactAdded = (b1, b2) => {
    b1 = Jolt.wrapPointer(b1, Jolt.Body); b2 = Jolt.wrapPointer(b2, Jolt.Body);
    P.contactIds.push(b1.GetID().GetIndexAndSequenceNumber(), b2.GetID().GetIndexAndSequenceNumber());
  };
  cl.OnContactPersisted = () => {}; cl.OnContactRemoved = () => {};
  system.SetContactListener(cl); P.contactListener = cl;
  return P;
}

// one fixed step of SIMULATED length h*scale; `before(dtSim)` runs first (kinematic traps), `after(dtSim)` after (bones follow bodies)
export function stepOnce(P, before, after) {
  const dt = P.h * P.timeScale;
  if (before) before(dt);
  P.jolt.Step(dt, PHYS.subSteps);
  P.simTime += dt;
  if (after) after(dt);
  return dt;
}
// real frame time in -> as many fixed steps as fit (capped, so a slow phone never spirals)
export function advance(P, realDt, before, after) {
  P.acc += Math.min(realDt, 0.1);
  let n = 0;
  while (P.acc >= P.h && n < 6) { stepOnce(P, before, after); P.acc -= P.h; n++; }
  return n;
}

export function addStaticBox(P, pos, half, { friction = 0.5, quat = null } = {}) {
  const { Jolt, bodies } = P;
  const cs = new Jolt.BodyCreationSettings(new Jolt.BoxShape(new Jolt.Vec3(half.x, half.y, half.z), 0.02), new Jolt.RVec3(pos.x, pos.y, pos.z),
    quat ? new Jolt.Quat(quat.x, quat.y, quat.z, quat.w) : Jolt.Quat.prototype.sIdentity(), Jolt.EMotionType_Static, LAYER_STATIC);
  cs.mFriction = friction; cs.mRestitution = 0;
  const body = bodies.CreateBody(cs); bodies.AddBody(body.GetID(), Jolt.EActivation_DontActivate); Jolt.destroy(cs);
  return body;
}
export function addStaticCylinder(P, pos, halfHeight, radius, quat = null) {
  const { Jolt, bodies } = P;
  const cs = new Jolt.BodyCreationSettings(new Jolt.CylinderShape(halfHeight, radius, 0.02), new Jolt.RVec3(pos.x, pos.y, pos.z),
    quat ? new Jolt.Quat(quat.x, quat.y, quat.z, quat.w) : Jolt.Quat.prototype.sIdentity(), Jolt.EMotionType_Static, LAYER_STATIC);
  cs.mFriction = 0.8;
  const body = bodies.CreateBody(cs); bodies.AddBody(body.GetID(), Jolt.EActivation_DontActivate); Jolt.destroy(cs);
  return body;
}
// a KINEMATIC body (a trap): moved only by MoveKinematic each step, so it carries what it touches
export function addKinematic(P, shape, pos, quat) {
  const { Jolt, bodies } = P;
  const cs = new Jolt.BodyCreationSettings(shape, new Jolt.RVec3(pos.x, pos.y, pos.z), new Jolt.Quat(quat.x, quat.y, quat.z, quat.w), Jolt.EMotionType_Kinematic, LAYER_MOVING);
  cs.mFriction = 0.9; cs.mRestitution = 0.1;
  const body = bodies.CreateBody(cs); bodies.AddBody(body.GetID(), Jolt.EActivation_Activate); Jolt.destroy(cs);
  return body;
}
const _p = { r: null, q: null };
export function moveKinematic(P, body, pos, quat, dt) {
  const { Jolt, bodies } = P;
  if (!_p.r) { _p.r = new Jolt.RVec3(); _p.q = new Jolt.Quat(0, 0, 0, 1); }
  _p.r.Set(pos.x, pos.y, pos.z); _p.q.Set(quat.x, quat.y, quat.z, quat.w);
  bodies.MoveKinematic(body.GetID(), _p.r, _p.q, dt);
}
