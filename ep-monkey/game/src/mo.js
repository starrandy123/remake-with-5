// HAND OVER FIST: mo.js. Mo's drawn body: the glb (B1's look.js loadArt, poseApe's 2-bone IK is re-run here each frame) driven by the physics.
// The drawn hand follows the physics hand on a stiff spring (about 6% overshoot); the body squashes 8% on landing and stretches 6% on launch;
// the head lags on a spring; Mo goes limp when grabbed. NO T-POSE IN FLIGHT: an airborne arm is held within 40 degrees of the body's
// forward-down axis (the wall reads the angles that are DRAWN; plant=tpose switches the clamp and the rest pose off).
// The arm IK is ours (B1's poseApe was a placeholder pose): a two-bone solve from the shoulder joint to the drawn wrist. The elbow bends BACK and
// only slightly out (hint (side*0.3, -0.15, -1): at most about 20 degrees out of the arm's plane), so ape arms swing under and in front of the
// shoulders instead of flaring like wings. The mitten faces forward with the palm down.
function poseArms(THREE, mo, { L, R }) {
  const { upper, fore } = mo.reach; const V = (a) => new THREE.Vector3(...a);
  for (const [side, tgt, s] of [['L', L, 1], ['R', R, -1]]) {
    const S = mo.joints['shoulder' + side].position.clone(), T = V(tgt); const dir = T.clone().sub(S); const d = Math.min(Math.max(dir.length(), 0.05), upper + fore - 0.002); dir.normalize();
    const a = (upper * upper - fore * fore + d * d) / (2 * d), h = Math.sqrt(Math.max(upper * upper - a * a, 0));
    const hint = new THREE.Vector3(s * 0.3, -0.15, -1); hint.addScaledVector(dir, -hint.dot(dir)).normalize();
    const E = S.clone().addScaledVector(dir, a).addScaledVector(hint, h), W = S.clone().addScaledVector(dir, d);
    const place = (node, pos, from, to) => { node.position.copy(pos); node.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); };
    place(mo.parts['upperArm' + side], S, S, E); place(mo.parts['foreArm' + side], E, E, W);
    const f = W.clone().sub(E).add(new THREE.Vector3(0, -0.2, 0.9)).normalize(); const nrm = new THREE.Vector3(0, -1, 0); nrm.addScaledVector(f, -nrm.dot(f)).normalize();
    const Z = nrm.clone().negate(), X = new THREE.Vector3().crossVectors(f, Z).normalize(); const hand = mo.parts['hand' + side];
    hand.position.copy(W); hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, f, Z));
  }
}
// H3: the joints of a held ape's arm come from the Jolt bodies (physics.js createFlail): shoulder, elbow, wrist in mo-local space. Bones are placed directly on them.
function placeJoints(THREE, mo, side, S, E, W) {
  const place = (node, pos, from, to) => { node.position.copy(pos); node.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()); };
  place(mo.parts['upperArm' + side], S, S, E); place(mo.parts['foreArm' + side], E, E, W);
  const f = W.clone().sub(E).add(new THREE.Vector3(0, -0.2, 0.9)).normalize(); const nrm = new THREE.Vector3(0, -1, 0); nrm.addScaledVector(f, -nrm.dot(f)).normalize();
  const Z = nrm.clone().negate(), X = new THREE.Vector3().crossVectors(f, Z).normalize(); const hand = mo.parts['hand' + side];
  hand.position.copy(W); hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, f, Z));
}
let HOLD_MAX_DEG = 44; { const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('rail'); if (q) HOLD_MAX_DEG = +q; }   // ?rail=deg: tuning hook                              // a held ape's drawn arm is never over 45 degrees from straight down (the safety rail; the joints' own cone keeps it from engaging often)
const CHEST = 0.45;                                   // body sphere centre above the rump (the glb's origin)
const AXIS = [0, -Math.SQRT1_2, Math.SQRT1_2];        // forward-down, in Mo's model axes
const MAX_FLIGHT_DEG = 40;

export function createMo(THREE, art, plant = '') {
  const mo = art.mo, root = mo.root;
  const sh = [mo.joints.shoulderL.position.clone(), mo.joints.shoulderR.position.clone()];
  const dh = [new THREE.Vector3(), new THREE.Vector3()], dv = [new THREE.Vector3(), new THREE.Vector3()];
  let sq = 0, sqv = 0, head = new THREE.Vector3(), headV = new THREE.Vector3(), first = false, wasGrounded = true, vyPrev = 0, limpT = 0;
  const arm = { deg: [0, 0], clamped: [false, false] };
  const axis = new THREE.Vector3(...AXIS), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const K = 420, C = 28;                              // stiff spring, zeta 0.69: about 5-6% overshoot

  function toLocal(p, B, fy, out) {                   // world -> Mo model axes (rotate by -fy about y)
    const x = p.x - B.x, y = p.y - (B.y - CHEST), z = p.z - B.z, c = Math.cos(fy), s = Math.sin(fy);
    return out.set(x * c - z * s, y, x * s + z * c);
  }
  // THE CATCH: Mo hangs by his right shoulder from the Idol's fist. h = { pivot:{x,y,z}, yaw, lean (rad, about the fist's forward axis), swing (rad, about the
  // Idol's right axis), fwd:{x,z}, right:{x,z} }. The limp arms are already posed (o.limp); the whole body swings like a pendulum about the fist.
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), AX = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function hangFrom(h) {
    qa.setFromAxisAngle(AX.set(h.right.x, 0, h.right.z), h.swing); qb.setFromAxisAngle(AX.set(h.fwd.x, 0, h.fwd.z), h.lean); qc.setFromAxisAngle(UP, h.yaw);
    root.quaternion.copy(qa).multiply(qb).multiply(qc); root.scale.set(1, 1, 1);
    root.position.set(h.pivot.x, h.pivot.y, h.pivot.z).sub(tmp.copy(sh[1]).applyQuaternion(root.quaternion));
  }
  // the DRAWN arms in the world: the angle of each shoulder->wrist from straight down, degrees (the catch wall: never more than 45)
  const wa = new THREE.Vector3(), wb = new THREE.Vector3();
  function armWorldDeg() {
    root.updateMatrixWorld(true); const out = [];
    for (const [i, side] of [[0, 'L'], [1, 'R']]) { wa.copy(sh[i]); root.localToWorld(wa); mo.parts['hand' + side].getWorldPosition(wb); out.push(wb.sub(wa).angleTo(tmp.set(0, -1, 0)) * 180 / Math.PI); }
    return out;
  }
  const handPts = {}; for (const side of ['L', 'R']) { const hand = mo.parts['hand' + side], inv = new THREE.Matrix4(); hand.updateMatrixWorld(true); inv.copy(hand.matrixWorld).invert(); handPts[side] = []; hand.traverse((m) => { if (!m.isMesh || !m.geometry) return; const a = m.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 40)); m.updateMatrixWorld(true); for (let k = 0; k < a.count; k += st) handPts[side].push(new THREE.Vector3().fromBufferAttribute(a, k).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); }); }
  const pv = new THREE.Vector3(), fl = { lim: [false, false], wu: [0, 0], wf: [0, 0], frame: [false, false], clamped: [false, false], err: [0, 0], swing: [0, 0], world: [0, 0] }, lastW = [new THREE.Vector3(), new THREE.Vector3()], DOWN = new THREE.Vector3(0, -1, 0);
  function poseFlail(arms, rail, frame, frameLim = 0.81) {
    root.updateMatrixWorld(true); const qd = new THREE.Quaternion();
    for (const [i, side] of [[0, 'L'], [1, 'R']]) {
      const a = arms[i], Sd = sh[i].clone(); root.localToWorld(Sd); const d = Sd.clone().sub(new THREE.Vector3(a.S.x, a.S.y, a.S.z));
      const E = new THREE.Vector3(a.E.x, a.E.y, a.E.z).add(d), W = new THREE.Vector3(a.W.x, a.W.y, a.W.z).add(d), E0 = E.clone();
      fl.lim[i] = !!a.lim; fl.wu[i] = a.wu; fl.wf[i] = a.wf;
      fl.swing[i] = E.clone().sub(Sd).angleTo(tmp.copy(DOWN).applyQuaternion(root.quaternion)) * 180 / Math.PI;
      const wd = W.clone().sub(Sd), ang = wd.angleTo(DOWN) * 180 / Math.PI; fl.clamped[i] = false;
      if (rail && frame && ang > HOLD_MAX_DEG) { const ax = new THREE.Vector3().crossVectors(wd, DOWN).normalize(); qd.setFromAxisAngle(ax, (ang - HOLD_MAX_DEG) * Math.PI / 180); E.sub(Sd).applyQuaternion(qd).add(Sd); W.sub(Sd).applyQuaternion(qd).add(Sd); fl.clamped[i] = true; }
      fl.frame[i] = false;
      if (frame) {                                                          // the frame rail: in the catch shot's fitted frame a flailing arm never leaves the picture (the hand's own vertices at 0.81, the wall holds the pair to 0.84); it is turned back toward straight down, never beyond
        const lim = frameLim, hand = mo.parts['hand' + side], pts = handPts[side];
        const out = () => { const L = [Sd, E, W].map((p2) => root.worldToLocal(p2.clone())); placeJoints(THREE, mo, side, L[0], L[1], L[2]); hand.updateMatrixWorld(true); for (const p of pts) { pv.copy(p).applyMatrix4(hand.matrixWorld).project(frame); if (pv.z > 1 || Math.abs(pv.x) > lim || Math.abs(pv.y) > lim) return true; } pv.copy(E).project(frame); return Math.abs(pv.x) > lim || Math.abs(pv.y) > lim; };
        for (let k = 0; k < 30 && out(); k++) { const wd2 = W.clone().sub(Sd), ax2 = new THREE.Vector3().crossVectors(wd2, DOWN); if (!(ax2.lengthSq() > 1e-6)) break; ax2.normalize(); qd.setFromAxisAngle(ax2, 2.5 * Math.PI / 180); E.sub(Sd).applyQuaternion(qd).add(Sd); W.sub(Sd).applyQuaternion(qd).add(Sd); fl.frame[i] = true; }
      }
      fl.err[i] = E.clone().sub(Sd).angleTo(E0.sub(Sd)) * 180 / Math.PI;
      const L = [Sd, E, W].map((p) => root.worldToLocal(p.clone())); placeJoints(THREE, mo, side, L[0], L[1], L[2]); lastW[i].copy(L[2]);
    }
  }
  function update(dt, o) {                            // o = { B, fy, hands:[{x,y,z}x2], grounded, vel, limp, shake }
    const { B, fy } = o;
    if (o.tumble) { root.rotation.set(o.tumble.angle, fy, 0, 'YXZ'); tmp2.set(0, -CHEST, 0).applyQuaternion(root.quaternion); root.position.set(B.x + tmp2.x, B.y + tmp2.y, B.z + tmp2.z); }
    else { root.position.set(B.x, B.y - CHEST, B.z); root.rotation.set(0, fy, 0, 'XYZ'); }
    // squash and stretch
    if (o.grounded && !wasGrounded) sqv += -Math.min(1, Math.abs(vyPrev) / 9) * 0.08 * 60;
    if (!o.grounded && wasGrounded && o.vel.y > 2) sqv += Math.min(1, o.vel.y / 8) * 0.06 * 60;
    sqv += (-220 * sq - 18 * sqv) * dt; sq += sqv * dt; wasGrounded = o.grounded; vyPrev = o.vel.y;
    root.scale.set(1 / Math.sqrt(1 + sq), 1 + sq, 1 / Math.sqrt(1 + sq));
    // arms: the drawn hand springs toward the physics hand (in Mo's axes)
    const L = [new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1; const tgt = toLocal(o.hands[i], B, fy, tmp2.set(0, 0, 0)).clone();
      if (o.limp) { limpT += dt; tgt.set(side * 0.78 + Math.sin(limpT * 17 + i) * 0.08, 0.66 - 1.0 + Math.sin(limpT * 13 + i * 2) * 0.1, 0.0 + Math.cos(limpT * 15 + i) * 0.12); }
      dv[i].addScaledVector(tmp.copy(tgt).sub(dh[i]), K * dt).addScaledVector(dv[i], -C * dt); dh[i].addScaledVector(dv[i], dt);
      if (dh[i].distanceTo(tgt) > 1.5) { dh[i].copy(tgt); dv[i].set(0, 0, 0); }
      const w = dh[i].clone(); w.z -= 0.12; w.y += 0.02;                  // the wrist sits behind the mitten's centre
      const v = w.clone().sub(sh[i]); let clamped = false;
      if (!o.grounded && !o.limp && plant !== 'tpose') {                   // NO T-POSE IN FLIGHT
        const len = v.length(), ang = v.angleTo(axis) * 180 / Math.PI;
        if (ang > MAX_FLIGHT_DEG) { const t = MAX_FLIGHT_DEG / ang; v.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(axis, v); const qs = new THREE.Quaternion().slerp(q, t); v.copy(axis).applyQuaternion(qs).multiplyScalar(len); clamped = true; }
        w.copy(sh[i]).add(v);
      }
      L[i].copy(w); arm.clamped[i] = clamped; arm.deg[i] = v.angleTo(axis) * 180 / Math.PI;
    }
    poseArms(THREE, mo, { L: L[0].toArray(), R: L[1].toArray() });
    // head lag
    const lag = tmp.set(-o.vel.x, -o.vel.y * 0.5, -o.vel.z).multiplyScalar(0.012); const lx = lag.x * Math.cos(fy) - lag.z * Math.sin(fy), lz = lag.x * Math.sin(fy) + lag.z * Math.cos(fy);
    headV.x += ((lx - head.x) * 260 - headV.x * 16) * dt; headV.y += ((lag.y - head.y) * 260 - headV.y * 16) * dt; headV.z += ((lz - head.z) * 260 - headV.z * 16) * dt;
    head.addScaledVector(headV, dt); head.clampLength(0, 0.1);
    mo.parts.head.position.copy(mo.joints.neck.position).add(head);
    mo.parts.head.rotation.x = head.z * -2.0;
    mo.parts.torso.visible = !first; mo.parts.head.visible = !first;                // first person: no torso, head (faceMask, brow, eyes, ears are its children) or ears in view
    if (o.hang) hangFrom(o.hang);
    if (o.flail && o.hang) poseFlail(o.flail, o.rail !== false, o.frame || null, o.frameLim);
    return arm;
  }
  return {
    update, arm, root, armWorldDeg, fl, shoulderWorld(i) { root.updateMatrixWorld(true); return root.localToWorld(sh[i].clone()); }, headWorld: () => mo.parts.head.getWorldPosition(new THREE.Vector3()), adopt() { for (let i = 0; i < 2; i++) { dh[i].copy(lastW[i]); dv[i].set(0, 0, 0); } }, hands: () => ['L', 'R'].map((k) => mo.parts['hand' + k]), setFirstPerson(b) { first = !!b; }, eye: () => new THREE.Vector3(root.position.x, root.position.y + 0.95, root.position.z),
    reset(B) { for (let i = 0; i < 2; i++) { dh[i].set(sh[i].x, 0.3, 0.6); dv[i].set(0, 0, 0); } sq = sqv = 0; head.set(0, 0, 0); headV.set(0, 0, 0); wasGrounded = true; limpT = 0; },
  };
}
