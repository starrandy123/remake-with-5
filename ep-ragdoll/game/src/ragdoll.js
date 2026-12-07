// The fallen: Jolt's own Ragdoll (RagdollSettings: capsules on the skeleton, SwingTwist joints, one-way hinges at knees and elbows,
// Stabilize, DisableParentChildCollisions) after JoltPhysics.js Examples/rig/create_rig.html (MIT, Jorrit Rouwe), via our proven-stack
// port <proven-stack>/examples/painted-ronin/src/ragdoll.js (MIT; itself Tinlight's). Adapted for DUMMY RUN:
//  - built FROM THE CURRENT (animated) POSE at the kick: the Roblox "swap every Motor6D for a BallSocket at the moment of the hit";
//  - each body takes its linear + angular velocity from the animation's last two frames;
//  - bodies use EMotionQuality_LinearCast (no tunnelling through the sweeper bar or the rails);
//  - the dummy's own bone names and limits (shoulders loosened: the flinch raises the arms);
//  - measure() for the walls: swing / twist / hinge and anchor drift per joint against the limits.
// One rule kept from there: every joint limit counts from the skeleton's REST pose, never from the pose it was built in.
import * as THREE from 'three';
import { LAYER_RAGDOLL } from './physics.js';

const D2R = Math.PI / 180;
const qs = typeof location !== 'undefined' ? location.search : '';
export const PLANT = { nolimits: /[?&]plant=nolimits\b/.test(qs), stiff: /[?&]plant=stiff\b/.test(qs), thin: /[?&]plant=thin\b/.test(qs) };

const _bf = /[?&]bf=([-0-9.]+)/.exec(qs);
const _re = /[?&]re=([-0-9.]+)/.exec(qs);
export const BODY = { friction: _bf ? +_bf[1] : 0.3, restitution: _re ? +_re[1] : 0.5 };
const TWIST_MARGIN = 0.7;
export const LIMBS = [
  { name: 'pelvis', bone: 'pelvis', tip: 'spine_02', r: 0.14, mass: 11, parent: -1, zone: 'torso' },
  { name: 'torso', bone: 'spine_02', tip: 'neck_01', r: 0.15, mass: 17, parent: 0, zone: 'torso', joint: { swing: [25, 25], twist: 15 } },
  { name: 'head', bone: 'Head', tip: null, len: 0.24, r: 0.105, mass: 5, parent: 1, zone: 'head', joint: { swing: [45, 45], twist: 70 } },
  { name: 'armL', bone: 'upperarm_l', tip: 'lowerarm_l', r: 0.055, mass: 3.4, parent: 1, zone: 'armL', joint: { swing: [85, 70], twist: 50 } },
  { name: 'foreL', bone: 'lowerarm_l', tip: 'hand_l', r: 0.05, mass: 2.4, parent: 3, zone: 'armL', joint: { hinge: [0, 130], elbow: true } },
  { name: 'armR', bone: 'upperarm_r', tip: 'lowerarm_r', r: 0.055, mass: 3.4, parent: 1, zone: 'armR', joint: { swing: [85, 70], twist: 50 } },
  { name: 'foreR', bone: 'lowerarm_r', tip: 'hand_r', r: 0.05, mass: 2.4, parent: 5, zone: 'armR', joint: { hinge: [0, 130], elbow: true } },
  { name: 'thighL', bone: 'thigh_l', tip: 'calf_l', r: 0.09, mass: 7, parent: 0, zone: 'legL', joint: { swing: [60, 45], twist: 45 } },
  { name: 'shinL', bone: 'calf_l', tip: 'foot_l', r: 0.07, mass: 4, parent: 7, zone: 'legL', joint: { hinge: [0, 140], knee: true } },
  { name: 'thighR', bone: 'thigh_r', tip: 'calf_r', r: 0.09, mass: 7, parent: 0, zone: 'legR', joint: { swing: [60, 45], twist: 45 } },
  { name: 'shinR', bone: 'calf_r', tip: 'foot_r', r: 0.07, mass: 4, parent: 9, zone: 'legR', joint: { hinge: [0, 140], knee: true } },
];

const _m = new THREE.Matrix4();
const worldQ = (o) => { o.updateWorldMatrix(true, false); return new THREE.Quaternion().setFromRotationMatrix(_m.copy(o.matrixWorld)); };
const worldP = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); };

// the rest pose, taken once from a person built in its bind pose (before any animation moves it)
export function restPose(person) {
  const root = person.root; root.updateMatrixWorld(true);
  const rootQi = worldQ(root).invert();
  const rest = {};
  for (const L of LIMBS) {
    const a = person.bones[L.bone];
    const qa = rootQi.clone().multiply(worldQ(a));
    const pa = worldP(a), pb = L.tip ? worldP(person.bones[L.tip]) : pa.clone().add(new THREE.Vector3(0, L.len, 0).applyQuaternion(worldQ(root)));
    const dir = pb.clone().sub(pa).normalize().applyQuaternion(rootQi);
    let hinge = null;
    if (L.joint && L.joint.knee) hinge = new THREE.Vector3(1, 0, 0);                                  // shin swings back: about +X (the dummy faces +Z)
    if (L.joint && L.joint.elbow) hinge = dir.clone().cross(new THREE.Vector3(0, 0, 1)).normalize();  // forearm swings forward
    rest[L.name] = { qa, dir, hinge };
  }
  return rest;
}

// one limb's world frame in the person's CURRENT pose: capsule mid-point and orientation (Y axis along pa -> pb)
function limbFrame(person, rest, L) {
  const a = person.bones[L.bone], pa = worldP(a), qa = worldQ(a);
  const pb = L.tip ? worldP(person.bones[L.tip]) : pa.clone().addScaledVector(rest[L.name].dir.clone().applyQuaternion(rest[L.name].qa.clone().invert()).applyQuaternion(qa), L.len);
  const mid = pa.clone().add(pb).multiplyScalar(0.5), len = Math.max(0.05, pa.distanceTo(pb));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), pb.clone().sub(pa).normalize());
  return { pa, pb, qa, mid, len, q };
}
// every limb's frame (for the velocities handed to the ragdoll from the animation's last two frames)
export function limbFrames(person, rest) { return LIMBS.map((L) => { const f = limbFrame(person, rest, L); return { mid: f.mid, q: f.q }; }); }
export function velocitiesBetween(prev, now, dt) {
  return now.map((f, i) => {
    const lin = f.mid.clone().sub(prev[i].mid).divideScalar(dt);
    const dq = f.q.clone().multiply(prev[i].q.clone().invert());
    if (dq.w < 0) { dq.x = -dq.x; dq.y = -dq.y; dq.z = -dq.z; dq.w = -dq.w; }
    const ang = 2 * Math.acos(Math.min(1, dq.w)), s = Math.sqrt(1 - dq.w * dq.w);
    const w = s < 1e-5 ? new THREE.Vector3() : new THREE.Vector3(dq.x / s, dq.y / s, dq.z / s).multiplyScalar(ang / dt);
    return { lin, ang: w };
  });
}

export class Ragdoll {
  constructor(P, person, rest, { velocities = null, group = 1 } = {}) {
    const { Jolt, system } = P;
    this.P = P; this.person = person; this.rest = rest; this.parts = []; this.age = 0;
    person.root.updateMatrixWorld(true);
    const skel = new Jolt.Skeleton();
    for (const L of LIMBS) skel.AddJoint(new Jolt.JPHString(L.name, L.name.length), L.parent);
    const rs = new Jolt.RagdollSettings(); rs.mSkeleton = skel; rs.mParts.resize(LIMBS.length);
    const V3 = (v) => new Jolt.Vec3(v.x, v.y, v.z);
    const frames = LIMBS.map((L) => limbFrame(person, rest, L));
    LIMBS.forEach((L, i) => {
      const { pa, qa, mid, len, q } = frames[i];
      const half = Math.max(0.01, len * 0.5 - L.r * 0.55);
      const part = rs.mParts.at(i);
      part.SetShape(new Jolt.CapsuleShape(half, L.r, null));
      part.mPosition = new Jolt.RVec3(mid.x, mid.y, mid.z); part.mRotation = new Jolt.Quat(q.x, q.y, q.z, q.w);
      part.mMotionType = PLANT.stiff ? Jolt.EMotionType_Kinematic : Jolt.EMotionType_Dynamic;   // ?plant=stiff: the defect W1 must catch
      part.mObjectLayer = LAYER_RAGDOLL; part.mFriction = BODY.friction; part.mRestitution = BODY.restitution;
      part.mMotionQuality = PLANT.thin ? Jolt.EMotionQuality_Discrete : Jolt.EMotionQuality_LinearCast;   // ?plant=thin: discrete motion
      part.mLinearDamping = 0.02; part.mAngularDamping = 0.35;
      part.mNumVelocityStepsOverride = 32; part.mNumPositionStepsOverride = 10;
      part.mOverrideMassProperties = Jolt.EOverrideMassProperties_CalculateInertia; part.mMassPropertiesOverride.mMass = L.mass;
      if (L.parent >= 0) {
        const Pn = LIMBS[L.parent], rA = rest[Pn.name], rB = rest[L.name];
        const curA = worldQ(person.bones[Pn.bone]), curB = qa;
        const inA = (v) => v.clone().applyQuaternion(rA.qa.clone().invert()).applyQuaternion(curA);
        const inB = (v) => v.clone().applyQuaternion(rB.qa.clone().invert()).applyQuaternion(curB);
        const twist = rB.dir, wide = PLANT.nolimits ? 3.1 : 1;   // ?plant=nolimits: limits opened to ~180 degrees
        let cs;
        if (L.joint.hinge) {
          cs = new Jolt.HingeConstraintSettings(); cs.mSpace = Jolt.EConstraintSpace_WorldSpace;
          cs.mPoint1 = new Jolt.RVec3(pa.x, pa.y, pa.z); cs.mPoint2 = new Jolt.RVec3(pa.x, pa.y, pa.z);
          cs.mHingeAxis1 = V3(inA(rB.hinge)); cs.mHingeAxis2 = V3(inB(rB.hinge)); cs.mNormalAxis1 = V3(inA(twist)); cs.mNormalAxis2 = V3(inB(twist));
          cs.mLimitsMin = (PLANT.nolimits ? -170 : L.joint.hinge[0]) * D2R; cs.mLimitsMax = (PLANT.nolimits ? 170 : L.joint.hinge[1]) * D2R;
        } else {
          const plane = new THREE.Vector3(0, 0, 1).addScaledVector(twist, -twist.z).normalize();
          cs = new Jolt.SwingTwistConstraintSettings(); cs.mSpace = Jolt.EConstraintSpace_WorldSpace;
          cs.mPosition1 = new Jolt.RVec3(pa.x, pa.y, pa.z); cs.mPosition2 = new Jolt.RVec3(pa.x, pa.y, pa.z);
          cs.mTwistAxis1 = V3(inA(twist)); cs.mTwistAxis2 = V3(inB(twist)); cs.mPlaneAxis1 = V3(inA(plane)); cs.mPlaneAxis2 = V3(inB(plane));
          const tw = PLANT.nolimits ? 175 * D2R : L.joint.twist * TWIST_MARGIN * D2R;   // Jolt's twist limit is soft under hard hits (measured 5-11 deg over): built 25% inside the stated limit so the stated limit holds
          cs.mTwistMinAngle = -tw; cs.mTwistMaxAngle = tw;
          cs.mNormalHalfConeAngle = PLANT.nolimits ? 3.0 : L.joint.swing[0] * D2R; cs.mPlaneHalfConeAngle = PLANT.nolimits ? 3.0 : L.joint.swing[1] * D2R;
        }
        part.mToParent = cs;
      }
      this.parts.push({ L, bone: person.bones[L.bone], offsetQ: q.clone().invert().multiply(qa), halfLen: len * 0.5, anchorWorld: pa.clone(), q0: q.clone(), mid0: mid.clone() });
    });
    rs.Stabilize();
    rs.DisableParentChildCollisions();
    this.rag = rs.CreateRagdoll(group, 0, system);
    this.rag.AddToPhysicsSystem(Jolt.EActivation_Activate);
    const bi = system.GetBodyInterface();
    // JoltJS returns GetBodyID(i) in ONE shared temporary: keep a copy of each
    this.ids = this.parts.map((p, i) => new Jolt.BodyID(this.rag.GetBodyID(i).GetIndexAndSequenceNumber()));
    this.idSet = new Set(this.ids.map((id) => id.GetIndexAndSequenceNumber()));
    // the child joint's anchor, in the PARENT body's frame at build time (for the drift wall)
    this.parts.forEach((p, i) => {
      if (p.L.parent < 0) return;
      const pp = this.parts[p.L.parent], fp = frames[p.L.parent];
      p.anchorInParent = p.anchorWorld.clone().sub(fp.mid).applyQuaternion(fp.q.clone().invert());
      p.anchorInSelf = new THREE.Vector3(0, -p.halfLen, 0);
    });
    const v = new Jolt.Vec3();
    if (velocities && !PLANT.stiff) velocities.forEach((vel, i) => {
      v.Set(vel.lin.x, vel.lin.y, vel.lin.z); bi.SetLinearVelocity(this.ids[i], v);
      v.Set(vel.ang.x, vel.ang.y, vel.ang.z); bi.SetAngularVelocity(this.ids[i], v);
    });
    person.dead = true;
    this.prevV = this.ids.map(() => new THREE.Vector3());
    this.syncPrev();
  }

  bodyState(i) {
    const bi = this.P.system.GetBodyInterface(), id = this.ids[i];
    const p = bi.GetPosition(id), r = bi.GetRotation(id);
    return { pos: new THREE.Vector3(p.GetX(), p.GetY(), p.GetZ()), q: new THREE.Quaternion(r.GetX(), r.GetY(), r.GetZ(), r.GetW()) };
  }
  angVel(i) { const v = this.P.system.GetBodyInterface().GetAngularVelocity(this.ids[i]); return new THREE.Vector3(v.GetX(), v.GetY(), v.GetZ()); }
  vel(i) { const v = this.P.system.GetBodyInterface().GetLinearVelocity(this.ids[i]); return new THREE.Vector3(v.GetX(), v.GetY(), v.GetZ()); }
  syncPrev() { this.ids.forEach((_, i) => this.prevV[i].copy(this.vel(i))); }
  pelvis() { return this.bodyState(0).pos; }
  // how fast the fastest part still moves (linear m/s, angular rad/s): the rest detector reads this, never the pelvis alone
  motion() { let v = 0, w = 0; for (let i = 0; i < this.ids.length; i++) { v = Math.max(v, this.vel(i).length()); w = Math.max(w, this.angVel(i).length()); } return { v, w }; }
  // contact damping on the ground: a part moving slower than maxV (m/s) loses kv / kw of its linear / angular speed this step (a body shivering on the plaza settles)
  settle(kv, kw, maxV) {
    const bi = this.P.system.GetBodyInterface(), Jolt = this.P.Jolt, a = new Jolt.Vec3(), b = new Jolt.Vec3();
    for (let i = 0; i < this.ids.length; i++) {
      const v = bi.GetLinearVelocity(this.ids[i]), w = bi.GetAngularVelocity(this.ids[i]);
      if (v.Length() > maxV) continue;
      a.Set(v.GetX() * kv, v.GetY() * kv, v.GetZ() * kv); b.Set(w.GetX() * kw, w.GetY() * kw, w.GetZ() * kw);
      bi.SetLinearAndAngularVelocity(this.ids[i], a, b);
    }
    Jolt.destroy(a); Jolt.destroy(b);
  }

  // the skeleton follows the bodies (rotations only, so nothing stretches); the pelvis carries the person
  apply() {
    const _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _v = new THREE.Vector3();
    this.parts.forEach((p, i) => {
      const s = this.bodyState(i); _q.copy(s.q).multiply(p.offsetQ);
      if (p.L.name === 'pelvis') {
        _v.set(0, -p.halfLen, 0).applyQuaternion(s.q);
        const world = s.pos.clone().add(_v);
        p.bone.parent.updateWorldMatrix(true, false);
        p.bone.position.copy(p.bone.parent.worldToLocal(world));
      }
      const parent = p.bone.parent;
      parent.updateWorldMatrix(true, false); _qi.setFromRotationMatrix(_m.copy(parent.matrixWorld)).invert();
      p.bone.quaternion.copy(_qi).multiply(_q);
      p.bone.updateWorldMatrix(false, true);
    });
  }

  counts() {
    const Jolt = this.P.Jolt, bi = this.P.system.GetBodyInterface();
    let dynamic = 0; for (const id of this.ids) if (bi.GetMotionType(id) === Jolt.EMotionType_Dynamic) dynamic++;
    return { bodies: this.ids.length, dynamic, constraints: this.rag.GetConstraintCount() };
  }

  // for the walls, independent of the constraint settings: each joint's swing / twist (about the rest twist axis) and hinge bend in degrees,
  // measured from the bones, plus the drift between the two bodies' shared anchor in cm
  measure() {
    const out = [];
    this.parts.forEach((p, i) => {
      const L = p.L; if (L.parent < 0) return;
      const Pn = LIMBS[L.parent], rA = this.rest[Pn.name], rB = this.rest[L.name];
      const qP = worldQ(this.person.bones[Pn.bone]), qC = worldQ(this.person.bones[L.bone]);
      const relRest = rA.qa.clone().invert().multiply(rB.qa), relNow = qP.clone().invert().multiply(qC);
      // Jolt's own convention: the rotation in constraint space is q = swing * twist about the rest twist axis, taken in the PARENT's frame
      const delta = relNow.clone().multiply(relRest.clone().invert());
      const axis = rB.dir.clone().applyQuaternion(rA.qa.clone().invert());       // rest twist axis in the parent's bone frame
      const swing = Math.acos(Math.min(1, Math.max(-1, axis.dot(axis.clone().applyQuaternion(delta))))) / D2R;
      const proj = new THREE.Vector3(delta.x, delta.y, delta.z).dot(axis);
      let twist = 2 * Math.atan2(proj, delta.w) / D2R; if (twist > 180) twist -= 360; if (twist < -180) twist += 360;
      // anchor drift
      const sp = this.bodyState(L.parent), sc = this.bodyState(i);
      const aP = p.anchorInParent.clone().applyQuaternion(sp.q).add(sp.pos), aC = p.anchorInSelf.clone().applyQuaternion(sc.q).add(sc.pos);
      const row = { name: L.name, swing, twist, driftCm: aP.distanceTo(aC) * 100, swingMax: 0, twistMax: 0 };
      if (L.joint.hinge) {
        const hinge = this.P.Jolt.castObject(this.rag.GetConstraint(i - 1), this.P.Jolt.HingeConstraint);
        row.bend = hinge.GetCurrentAngle() / D2R; row.hingeMin = L.joint.hinge[0]; row.hingeMax = L.joint.hinge[1];
      } else { row.swingMax = Math.max(L.joint.swing[0], L.joint.swing[1]); row.twistMax = L.joint.twist; }
      out.push(row);
    });
    return out;
  }
  remove() { const { Jolt } = this.P; this.rag.RemoveFromPhysicsSystem(); Jolt.destroy(this.rag); this.rag = null; for (const id of this.ids) Jolt.destroy(id); this.ids = []; }
}
