// DUMMY RUN: the camera rig (Builder B). Third-person orbit around a focus: drag orbits (mouse and one finger), wheel and pinch zoom.
// While a run is going the focus eases to the dummy's pelvis; on reset it eases back to the plate. filmPath(t) drives a scripted shot.
import * as THREE from 'three';
import { SUN_DIR } from './render.js';

const HOME = { yaw: 0.18, pitch: 0.5, dist: 7.6, focus: new THREE.Vector3(0.2, 9.4, 6.0) };   // frame 1: the dummy upper left, the stairs falling to the bottom right
// frame 1, picked by rendering and looking (round 2): behind-left and above the deck, the dummy large at the left, the stairs falling away to the right
// with the sign, the hammer's gantry and the sweeper on them. [px,py,pz, lx,ly,lz, fov]; chosen by the frame's aspect.
const HOME_CAMS = { square: [1.5, 15.8, -4.5, -0.5, 11.4, 3, 68], wide: [1.5, 15.8, -4.8, -0.5, 11.4, 3, 54], tall: [1.5, 15.8, -4.5, -0.5, 11.2, 3, 70] };
const homeCamFor = (a) => (a > 1.3 ? HOME_CAMS.wide : a > 0.7 ? HOME_CAMS.square : HOME_CAMS.tall);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k);

export function createCameraRig(camera, dom) {
  const s = { yaw: HOME.yaw, pitch: HOME.pitch, dist: HOME.dist, focus: HOME.focus.clone() };
  const goal = { yaw: s.yaw, pitch: s.pitch, dist: s.dist, focus: s.focus.clone() };
  let film = false, idleT = 0, followKey = false;
  const ptrs = new Map(); let pinch0 = 0, dist0 = 0;
  

  dom.addEventListener('pointerdown', (e) => { if (film) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { dom.setPointerCapture(e.pointerId); } catch (_) {}
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); dist0 = goal.dist; } });
  dom.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p || film) return;
    if (ptrs.size === 1) { goal.yaw -= (e.clientX - p.x) * 0.006; goal.pitch = clamp(goal.pitch + (e.clientY - p.y) * 0.005, 0.05, 1.35); idleT = 0; }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) goal.dist = clamp(dist0 * pinch0 / d, 6, 90); }
  });
  const up = (e) => { ptrs.delete(e.pointerId); try { dom.releasePointerCapture(e.pointerId); } catch (_) {} };
  dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up);
  dom.addEventListener('wheel', (e) => { if (film) return; e.preventDefault(); goal.dist = clamp(goal.dist * Math.exp(e.deltaY * 0.0012), 6, 90); }, { passive: false });

  // idle = the home cam (frame 1), held exactly; a run hands over to the orbit rig (the focus eases to the pelvis); reset snaps back to the home cam.
  let homeOn = true, prevF = null; const vel = new THREE.Vector3();
  const override = (() => { const C = new URLSearchParams(location.search).get('cam'); return C ? C.split(',').map(Number) : null; })();
  const homeCam = () => override || homeCamFor(camera.aspect || 1);
  function placeHome() { const c = homeCam(); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); if (camera.fov !== c[6]) { camera.fov = c[6]; camera.updateProjectionMatrix(); } }
  function leaveHome(running) {        // continue from where the home cam is: orbit about its look point, the focus then eases to the dummy
    const c = homeCam(), look = new THREE.Vector3(c[3], c[4], c[5]), off = new THREE.Vector3(c[0], c[1], c[2]).sub(look);
    s.focus.copy(look); s.dist = off.length(); s.pitch = Math.asin(off.y / s.dist); s.yaw = Math.atan2(-off.x, -off.z);
    goal.focus.copy(look); homeOn = false;
    if (!running) { goal.yaw = s.yaw; goal.pitch = s.pitch; goal.dist = s.dist; } else { goal.yaw = HOME.yaw; goal.pitch = HOME.pitch; goal.dist = HOME.dist; }
  }
  function place() {
    const cp = Math.cos(s.pitch), o = new THREE.Vector3(-Math.sin(s.yaw) * cp, Math.sin(s.pitch), -Math.cos(s.yaw) * cp).multiplyScalar(s.dist);
    camera.position.copy(s.focus).add(o); camera.lookAt(s.focus);
  }
  // update(dt, focusVec3, running): easing is exponential so it is the same at any frame rate
  // the chase (round 3): behind and above the dummy down the stairs and through both traps (>= 18% of the frame height), then at the pop a fixed
  // low camera on the plaza's far side from the sun tilts up to a blend of the dummy and OUR sun (the dummy a small figure against it), then follows the fall.
  const cs = { pos: new THREE.Vector3(), look: new THREE.Vector3(), vel: new THREE.Vector3(), prev: new THREE.Vector3(), has: false, init: false };
  const tgtP = new THREE.Vector3(), tgtL = new THREE.Vector3(), tmp = new THREE.Vector3(), sunPt = new THREE.Vector3();
  const SUNDIR = SUN_DIR, POPAT = new THREE.Vector3(0, 0, 22);
  const SKYCAM = new THREE.Vector3(POPAT.x - SUNDIR.x / Math.hypot(SUNDIR.x, SUNDIR.z) * 17, 2.4, POPAT.z - SUNDIR.z / Math.hypot(SUNDIR.x, SUNDIR.z) * 17);   // on the sun's line through the pad, off to its right: the flight crosses the sun from here; clear of the gantry's column (x 5, z 13.5)
  const ss = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  // camera occlusion: the traps swing through the lane the camera chases down, so any trap piece within 1.5 m of the camera is hidden for that frame
  let traps = null; const bb = new THREE.Box3();
  function clearTraps(hideAll) {
    const sc = window.__DR && window.__DR.rr && window.__DR.rr.scene; if (!sc) return;
    if (!traps) { traps = []; sc.traverse((o) => { if (o.isMesh && /^(hammer|gantry|sweeper)/i.test(o.name || '')) traps.push(o); }); }
    sc.updateMatrixWorld(true);
    const near = {};   // a trap goes as a whole (the sweeper, the hammer), never in pieces: the group's nearest piece decides
    if (hideAll) { for (const o of traps) o.visible = o.name[0] === 's'; return; }   // the flight shot: the hammer and its gantry stand between the plaza camera and the sun, so they are out of the shot
    for (const o of traps) { const g = o.name.match(/^(hammer|gantry|sweeper)/i)[1].toLowerCase(), d = bb.setFromObject(o).distanceToPoint(camera.position); near[g] = Math.min(near[g] ?? 1e9, d); }
    if (hideAll) { for (const o of traps) o.visible = o.name[0] === 's'; return; }   // the flight shot: the hammer and its gantry stand between the plaza camera and the sun, so they are out of the shot
    for (const o of traps) { const g = o.name.match(/^(hammer|gantry|sweeper)/i)[1].toLowerCase(); o.visible = g === 'gantry' ? bb.setFromObject(o).distanceToPoint(camera.position) > 1.2 : near[g] > 1.5; }
  }
  function showTraps() { if (traps) for (const o of traps) o.visible = true; }
  // round 4: the camera is never nearer than 3.5 m to the hammer's drum (a padded wall filling the frame read as a giant paint tin)
  let drum = null; const dbb = new THREE.Box3(), dcl = new THREE.Vector3();
  function standOff(pos) {
    const sc = window.__DR && window.__DR.rr && window.__DR.rr.scene; if (!sc) return;
    if (!drum) drum = sc.getObjectByName('hammerHead'); if (!drum) return;
    dbb.setFromObject(drum); dbb.clampPoint(pos, dcl); const d = pos.distanceTo(dcl);
    if (d < 3.8) { tmp.copy(pos).sub(dcl); if (tmp.lengthSq() < 1e-6) tmp.set(0, 1, 0); pos.copy(dcl).addScaledVector(tmp.normalize(), 3.8); }   // round 5: 3.8 so the drum, which swings after the camera is placed, is still >= 3.5 m away at the film's frame
  }
  function chase(dt, focus) {
    const R = window.__DR && window.__DR.run, popT = R ? R.popT : null, resting = R && R.state === 'rest';
    if (!cs.init) { const c = homeCam(); cs.pos.copy(camera.position); cs.look.set(c[3], c[4], c[5]); cs.init = true; cs.has = false; }
    if (cs.has && dt > 0) cs.vel.lerp(tmp.copy(focus).sub(cs.prev).divideScalar(dt), 1 - Math.exp(-dt * 10)); else cs.vel.set(0, 0, 0);
    cs.prev.copy(focus); cs.has = true;
    let kp = 5, kl = 9;
    if (popT == null) {                       // down the stairs: above and behind on the left, looking ahead along the motion
      tgtP.set(Math.max(-2.0, Math.min(2.0, focus.x - 1.4)), focus.y + 3.7, focus.z - 3.0).addScaledVector(cs.vel, 0.08);   // x held inside the rails: a camera outside them looked through the posts
       kp = R && R.kickT != null && R.kickT < 1.2 ? 12 : 7;   // 4.6 up: the stairs rise 0.55 m per metre behind the dummy, the camera stays above them
      tgtL.copy(focus).addScaledVector(cs.vel, 0.12); tgtL.y += 0.2;
    } else if (popT < 1.9) {                   // the flight: the plaza-side camera looks up, from the dummy to a blend of the dummy and the sun, and back to the dummy for the fall
      tgtP.copy(SKYCAM); kp = 5; kl = 8; if (popT < 0.12) { cs.pos.copy(SKYCAM); kl = 14; }   // a cut: easing there crossed the stringer's steel
      const w = 0.3 * ss(popT / 0.9) * (1 - ss((popT - 1.3) / 0.6));
      sunPt.copy(cs.pos).addScaledVector(SUNDIR, 60); tgtL.copy(focus).multiplyScalar(1 - w).addScaledVector(sunPt, w);
    } else {                                   // the landing: round to the plaza's far side, looking back up at the dummy with the machine behind it
      tgtP.set(focus.x + 3.3, 1.5, focus.z + 5.0); tgtL.copy(focus); tgtL.y += 0.1; kp = resting ? 1.4 : 2.6; kl = 5;
    }
    cs.pos.lerp(tgtP, 1 - Math.exp(-dt * kp)); cs.look.lerp(tgtL, 1 - Math.exp(-dt * kl));
    standOff(cs.pos);
    camera.position.copy(cs.pos); camera.lookAt(cs.look); clearTraps(popT != null && popT < 2.1);
    const bf = popT == null ? (camera.aspect < 1 ? 36 + (1 - camera.aspect) * 20 : 36) : (camera.aspect < 1 ? 42 + (1 - camera.aspect) * 22 : 42);   // a tighter lens down the stairs: the dummy reads bigger
    if (Math.abs(camera.fov - bf) > 0.01) { camera.fov += (bf - camera.fov) * (1 - Math.exp(-dt * 6)); camera.updateProjectionMatrix(); }
  }
  function update(dt, focus, running) {
    if (film) return;
    if (running && focus && !ptrs.size) { homeOn = false; chase(dt, focus); return; }
    cs.init = false; showTraps();
    if (homeOn) { if (!running && !ptrs.size) { placeHome(); return; } leaveHome(running); }
    const k = 1 - Math.exp(-dt * (running ? 3.2 : 2.2));
    if (running && focus) { if (prevF && dt > 0) { vel.copy(focus).sub(prevF).divideScalar(dt).multiplyScalar(0.35).clampLength(0, 3.2); } else vel.set(0, 0, 0); prevF = (prevF || new THREE.Vector3()).copy(focus); goal.focus.copy(focus).addScaledVector(vel, 1); } else prevF = null;
    s.focus.lerp(goal.focus, k);
    const kk = 1 - Math.exp(-dt * 6);
    s.yaw += (goal.yaw - s.yaw) * kk; s.pitch += (goal.pitch - s.pitch) * kk; s.dist += (goal.dist - s.dist) * kk;
    const bf = camera.aspect < 1 ? 42 + (1 - camera.aspect) * 22 : 42; if (camera.fov !== bf) { camera.fov = bf; camera.updateProjectionMatrix(); }
    place();
  }
  function reset() { homeOn = true; cs.init = false; goal.yaw = HOME.yaw; goal.pitch = HOME.pitch; goal.dist = HOME.dist; placeHome(); }
  function snap() { reset(); }

  // the scripted shot: keyframes {t, yaw, pitch, dist, f:[x,y,z]} eased between; round 3's films edit this table. Applies to the camera and returns the pose.
  const KEYS = [
    { t: 0, yaw: 0.85, pitch: 0.4, dist: 27, f: [0.2, 9.4, 6.0] },
    { t: 3, yaw: 1.22, pitch: 0.22, dist: 22, f: [0.3, 10.6, 4.5] },
    { t: 6, yaw: 0.9, pitch: 0.38, dist: 30, f: [0, 6, 10] },
    { t: 10, yaw: 0.6, pitch: 0.32, dist: 40, f: [0, 3, 20] },
  ];
  function filmPath(t, keys = KEYS) {
    film = true; let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
    const k = b.t === a.t ? 0 : ease(clamp((t - a.t) / (b.t - a.t), 0, 1)), L = (x, y) => x + (y - x) * k;
    s.yaw = L(a.yaw, b.yaw); s.pitch = L(a.pitch, b.pitch); s.dist = L(a.dist, b.dist);
    s.focus.set(L(a.f[0], b.f[0]), L(a.f[1], b.f[1]), L(a.f[2], b.f[2])); place();
    return { yaw: s.yaw, pitch: s.pitch, dist: s.dist, focus: s.focus.clone() };
  }
  function setFilm(on) { film = !!on; }
  function setPose(p) { Object.assign(s, { yaw: p.yaw ?? s.yaw, pitch: p.pitch ?? s.pitch, dist: p.dist ?? s.dist }); if (p.focus) s.focus.set(...p.focus); Object.assign(goal, { yaw: s.yaw, pitch: s.pitch, dist: s.dist }); goal.focus.copy(s.focus); place(); }
  snap();
  window.__rig = { update, filmPath, reset, setFilm, setPose, state: s };
  return { update, filmPath, reset, snap, setFilm, setPose, state: s, HOME };
}
