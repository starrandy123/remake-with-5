// Bo: rigid parts pivoting at the hips, shoulders and elbows; three posed moves keyed in code: hug, heave, curl. He never walks.
import * as THREE from 'three';
import { A, piv } from './assets.js';
import { clamp, lerp, easeInOut } from './util.js';

// forma (x,y,z) -> glb (x, z, -y)
const HIP = 0.34, SH = 0.62, EL = 0.40;
export const BUILD_ORDER = [];   // the part names in the order makeBo adds them (C3, the assemble film, reads it)
export function makeBo() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); const P = A.bo; BUILD_ORDER.length = 0;
  const add = (n) => { const m = P[n].clone(); body.add(m); BUILD_ORDER.push(n); return m; };
  ['torso', 'belt', 'star', 'head', 'ear_l', 'ear_r', 'eye_l', 'eye_r', 'shine_l', 'shine_r', 'grin', 'cheek_l', 'cheek_r', 'cap_crown', 'cap_brim'].forEach(add);
  const legs = {}, arms = {};
  for (const s of ['l', 'r']) {
    const sx = s === 'l' ? 0.14 : -0.14;
    const leg = new THREE.Group(); leg.position.set(sx, HIP, 0); body.add(leg);
    for (const n of ['leg_' + s, 'shoe_' + s]) { const m = P[n].clone(); m.position.set(-sx, -HIP, 0); leg.add(m); BUILD_ORDER.push(n); }
    legs[s] = leg;
    const ax = s === 'l' ? 0.34 : -0.34;
    const sh = new THREE.Group(); sh.position.set(ax, SH, 0); body.add(sh);
    const u = P['uarm_' + s].clone(); u.position.set(-ax, -SH, 0); sh.add(u); BUILD_ORDER.push('uarm_' + s);
    const el = new THREE.Group(); el.position.set(0, EL - SH, 0); sh.add(el);
    for (const n of ['farm_' + s, 'hand_' + s]) { const m = P[n].clone(); m.position.set(-ax, -EL, 0); el.add(m); BUILD_ORDER.push(n); }
    arms[s] = { sh, el, ax };
  }
  return { root, body, legs, arms, pose: { x: 0 } };
}
// poses: shoulder x-rotation (negative = forward/up), shoulder z (negative on left = out), elbow x
const HUG = { shL: [-0.85, -0.45], elL: -1.05, shR: [-0.85, 0.45], elR: -1.05 };
export const EGG_CHEST = new THREE.Vector3(0, 0.47, 0.42);
function setArms(b, shL, elL, shR, elR) {
  b.arms.l.sh.rotation.set(shL[0], 0, shL[1]); b.arms.l.el.rotation.set(elL, 0, 0);
  b.arms.r.sh.rotation.set(shR[0], 0, shR[1]); b.arms.r.el.rotation.set(elR, 0, 0);
}
// t: seconds in the move. returns where the egg should be (local to bo.root), or null when it has left the hands
export function poseHug(b, t) {
  const br = Math.sin(t * 2.2);
  b.body.position.y = 0.012 * br; b.body.scale.set(1, 1 + 0.012 * br, 1); b.body.rotation.set(0, 0, 0);
  b.legs.l.rotation.set(0, 0, 0); b.legs.r.rotation.set(0, 0, 0);
  setArms(b, HUG.shL, HUG.elL, HUG.shR, HUG.elR);
  return EGG_CHEST.clone().add(new THREE.Vector3(0, 0.012 * br, 0));
}
export const HEAVE_S = 0.30;
export function poseHeave(b, t) {
  const sq = t < 0.12 ? easeInOut(t / 0.12) : 1;             // squat
  const up = easeInOut((t - 0.09) / 0.21);                   // arms straight up by 0.30
  b.body.position.y = -0.1 * sq + 0.12 * up; b.body.scale.set(1 + 0.05 * sq, 1 - 0.08 * sq + 0.05 * up, 1 + 0.05 * sq);
  b.body.rotation.set(-0.12 * up, 0, 0);
  b.legs.l.rotation.set(-0.5 * sq * (1 - up), 0, 0.08 * sq); b.legs.r.rotation.set(-0.5 * sq * (1 - up), 0, -0.08 * sq);
  const sx = lerp(HUG.shL[0], -3.05, up), ez = lerp(HUG.shL[1], -0.12, up), el = lerp(HUG.elL, -0.08, up);
  setArms(b, [sx, ez], el, [sx, -ez], el);
  // the egg rides the hands: chest -> over the head
  return new THREE.Vector3(0, lerp(0.47, 1.95, up) - 0.1 * sq * (1 - up), lerp(0.40, 0.12, up));
}
export function poseCurl(b, t) {
  const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 0.9);   // one curl per 0.9 s
  b.body.position.y = 0.02 * Math.abs(Math.sin(t * Math.PI * 2 / 0.9)); b.body.scale.set(1, 1, 1); b.body.rotation.set(0, 0, 0);
  b.legs.l.rotation.set(0, 0, 0.1); b.legs.r.rotation.set(0, 0, -0.1);
  setArms(b, [-0.12, -0.05], -0.1 - 2.2 * c, [-0.2 - 0.1 * c, 0.1], -0.25);
  return null;
}
// where the right hand is (bo-local), for the dumbbell
export function handPos(b) { const v = new THREE.Vector3(); b.arms.r.el.updateWorldMatrix(true, false); v.set(0, -0.23, 0); b.arms.r.el.localToWorld(v); return v; }
