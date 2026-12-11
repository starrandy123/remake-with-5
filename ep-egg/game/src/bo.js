// Bo: rigid parts pivoting at the hips, KNEES, ankles, shoulders and elbows; three posed moves keyed in code: hug, heave (a 0.8 s wind-up: knees bend, hips drop, egg drawn back; then the legs drive onto the toes and a hop at release), curl. He never walks.
import * as THREE from 'three';
import { A, piv } from './assets.js';
import { clamp, lerp, easeInOut } from './util.js';

// forma (x,y,z) -> glb (x, z, -y)
const HIP = 0.553, KNEE = 0.33, ANK = 0.12, SH = 0.833, EL = 0.613, LT = HIP - KNEE, LS = KNEE - ANK;   // glb metres (the forma source's z)
let PLANT = ''; export const setPlant = (p) => { PLANT = p; };
export const BUILD_ORDER = [];   // the part names in the order makeBo adds them (C3, the assemble film, reads it)
// forma stores a part that is a mirrored copy of another as a node with a TRANSLATION (sole_r = sole_l moved -0.34 m): the re-pivot offset adds to it, never replaces it
const off = (m, x, y, z) => m.position.set(m.position.x + x, m.position.y + y, m.position.z + z);
export function makeBo() {
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); const P = A.bo; BUILD_ORDER.length = 0;
  const add = (n) => { const m = P[n].clone(); body.add(m); BUILD_ORDER.push(n); return m; };
  ['torso', 'belt', 'star', 'head', 'ear_l', 'ear_r', 'eye_l', 'eye_r', 'shine_l', 'shine_r', 'grin', 'cheek_l', 'cheek_r', 'cap_crown', 'cap_brim'].forEach(add);
  const legs = {}, knees = {}, feet = {}, arms = {};
  for (const s of ['l', 'r']) {
    const sx = s === 'l' ? 0.17 : -0.17;
    const leg = new THREE.Group(); leg.position.set(sx, HIP, 0); body.add(leg);
    for (const n of ['shorts_' + s, 'thigh_' + s]) { const th = P[n].clone(); off(th, -sx, -HIP, 0); leg.add(th); BUILD_ORDER.push(n); }
    const kn = new THREE.Group(); kn.position.set(0, KNEE - HIP, 0); leg.add(kn);
    for (const n of ['knee_' + s, 'shin_' + s, 'sock_' + s]) { const m = P[n].clone(); off(m, -sx, -KNEE, 0); kn.add(m); BUILD_ORDER.push(n); }
    const ft = new THREE.Group(); ft.position.set(0, ANK - KNEE, 0); kn.add(ft);
    for (const n of ['shoe_' + s, 'sole_' + s]) { const m = P[n].clone(); off(m, -sx, -ANK, 0); ft.add(m); BUILD_ORDER.push(n); }
    if (PLANT === 'oneleg') leg.position.x = sx * 0.15;   // the plant: both legs collapsed into one column
    legs[s] = leg; knees[s] = kn; feet[s] = ft;
    const ax = s === 'l' ? 0.34 : -0.34;
    const sh = new THREE.Group(); sh.position.set(ax, SH, 0); body.add(sh);
    const u = P['uarm_' + s].clone(); off(u, -ax, -SH, 0); sh.add(u); BUILD_ORDER.push('uarm_' + s);
    const el = new THREE.Group(); el.position.set(0, EL - SH, 0); sh.add(el);
    for (const n of ['farm_' + s, 'hand_' + s]) { const m = P[n].clone(); off(m, -ax, -EL, 0); el.add(m); BUILD_ORDER.push(n); }
    arms[s] = { sh, el, ax };
  }
  if (PLANT === 'stubby') { for (const s of ['l', 'r']) { legs[s].scale.y = 0.5; } body.position.y = -0.277; body.userData.stub = 1; }   // the plant: the old stub legs (0.28 m, a quarter of him)
  return { root, body, legs, knees, feet, arms, pose: { x: 0 }, rig: { kneeDeg: 0, heelDeg: 0 } };
}
// the legs: K = the knee's bend in radians, heel = the foot's lift onto its toes, spread = feet a little apart. The thigh swings forward just enough that the ankle stays under the hip (feet planted), so a bend drops the hips by exactly what the legs shorten.
// returns the body's height change for that pose
function setLegs(b, K, heel, spread) {
  if (PLANT === 'stiffknees') K = Math.min(K, 0.05);
  spread += 0.12 * Math.max(0, K - IDLE_KNEE);   // a squat opens the legs outward, never knock-kneed
  const a = Math.atan2(LS * Math.sin(K), LT + LS * Math.cos(K)), beta = K - a, drop = (LT + LS) - (LT * Math.cos(a) + LS * Math.cos(beta));
  const lift = 0.15 * Math.sin(heel) - 0.12 * (1 - Math.cos(heel));   // raising the body by what the toes' pivot lowers the ankle keeps the toes on the ground
  for (const s of ['l', 'r']) { const sg = s === 'l' ? 1 : -1; b.legs[s].rotation.set(-a, 0, sg * spread); b.knees[s].rotation.set(K, 0, 0); b.feet[s].rotation.set(a - K + heel, 0, -sg * spread); }
  b.rig.kneeDeg = K * 180 / Math.PI; b.rig.heelDeg = heel * 180 / Math.PI;
  return -drop + lift;
}
export const IDLE_KNEE = 0.14, SPREAD = 0.03;
// poses: shoulder x-rotation (negative = forward/up), shoulder z (negative on left = out), elbow x
const HUG = { shL: [-1.3, -0.4], elL: -0.5, shR: [-1.3, 0.4], elR: -0.5 };
export const EGG_CHEST = new THREE.Vector3(0, 0.80, 0.62);   // 10 Dec round 3 (his word: the egg passed through him): held IN FRONT of the chest, toward the camera
function setArms(b, shL, elL, shR, elR) {
  b.arms.l.sh.rotation.set(shL[0], 0, shL[1]); b.arms.l.el.rotation.set(elL, 0, 0);
  b.arms.r.sh.rotation.set(shR[0], 0, shR[1]); b.arms.r.el.rotation.set(elR, 0, 0);
}
// t: seconds in the move. returns where the egg should be (local to bo.root), or null when it has left the hands
export function poseHug(b, t) {
  const br = Math.sin(t * 2.2);
  const ly = setLegs(b, IDLE_KNEE + 0.02 * br, 0, SPREAD);
  b.body.position.y = 0.012 * br + ly + (b.body.userData.stub ? -0.277 : 0); b.body.scale.set(1, 1 + 0.012 * br, 1); b.body.rotation.set(0, 0, 0);
  setArms(b, HUG.shL, HUG.elL, HUG.shR, HUG.elR);
  return EGG_CHEST.clone().add(new THREE.Vector3(0, 0.012 * br, 0));
}
export const HEAVE_S = 0.80;                  // tap to release: the original's wind-up (LIFTOFF_READ: tap 0.75 s, release 1.567 s = 0.8 s)
const WIND_S = 0.50, DRIVE_S = 0.30, KNEE_PEAK = 0.74;   // knees bend to 42 degrees at 0.50 s, then drive
export function poseHeave(b, t) {
  const w = easeInOut(t / WIND_S), d = easeInOut((t - WIND_S) / DRIVE_S);                  // wind: 0 -> 1 over the first 0.5 s; drive: 0 -> 1 over the last 0.3 s
  const K = lerp(IDLE_KNEE, KNEE_PEAK, w) * (1 - d) + 0.05 * d;                            // straight (5 degrees) at release
  const heel = 0.62 * easeInOut((t - 0.58) / 0.22);                                        // heels lift onto the toes through the drive
  const hop = 0.07 * Math.sin(Math.PI / 2 * clamp((t - 0.62) / 0.18, 0, 1));              // a small hop, held at its top at release
  const up = PLANT === 'clipegg' ? easeInOut((t - 0.53) / 0.27) : easeInOut((t - 0.62) / 0.18);   // round 3: the egg is still held at the chest 0.15 s before release, and rises only in the last 0.18 s                                                 // arms straight up by release
  const ly = setLegs(b, K, heel, SPREAD * (1 - 0.5 * d));
  b.body.position.y = ly + hop + (b.body.userData.stub ? -0.277 : 0); b.body.scale.set(1 + 0.04 * w * (1 - d), 1, 1 + 0.04 * w * (1 - d));
  b.body.rotation.set((PLANT === 'clipegg' ? 0.16 : 0.07) * w * (1 - d) - 0.12 * up, 0, 0);                                // leans into the wind-up, then arches up
  const back = w * (1 - up);                                                               // arms draw the egg back and down in the wind-up
  const sx = lerp(HUG.shL[0] + (PLANT === 'clipegg' ? 0.95 : 0.15) * back, PLANT === 'clipegg' ? -3.05 : -2.35, up), ez = lerp(HUG.shL[1], -0.12, up), el = lerp(HUG.elL + 0.5 * back, -0.08, up);
  setArms(b, [sx, ez], el, [sx, -ez], el);
  if (PLANT === 'clipegg') return new THREE.Vector3(0, lerp(0.683 - 0.2 * back, 2.163, up), lerp(0.40 - 0.5 * back, 0.12, up));   // plant: the 15:00 path (back through his chest, up through his face)
  // the egg stays in FRONT of his body (z >= 0.55, toward the camera) from the squat to the release, and rises in front of the chest and the head before it clears the crown
  return new THREE.Vector3(0, lerp(0.80 - 0.1 * back, 1.8, up), 0.62 - 0.02 * up);
}
export function poseCurl(b, t) {
  const c = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 0.9);   // one curl per 0.9 s
  const ly = setLegs(b, IDLE_KNEE, 0, SPREAD);
  b.body.position.y = ly + 0.02 * Math.abs(Math.sin(t * Math.PI * 2 / 0.9)) + (b.body.userData.stub ? -0.277 : 0); b.body.scale.set(1, 1, 1); b.body.rotation.set(0, 0, 0);
  setArms(b, [-0.12, -0.05], -0.1 - 2.2 * c, [-0.2 - 0.1 * c, 0.1], -0.25);
  return null;
}
// where the right hand is (bo-local), for the dumbbell
export function handPos(b) { const v = new THREE.Vector3(); b.arms.r.el.updateWorldMatrix(true, false); v.set(0, -0.23, 0); b.arms.r.el.localToWorld(v); return v; }
