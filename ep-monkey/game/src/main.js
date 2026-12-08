// HAND OVER FIST: main.js. Wires the world: Jolt (physics.js) + the GorillaLocomotion port (hands.js) driven by the gait (gait.js), Mo's drawn
// body (mo.js), the Idol on Recast (idol.js), the round (round.js), the HUD, the camera and the juice. A fixed 60 Hz step reads ONE input
// record per step. ?test=1 stops the rAF loop and exposes window.__game { reset, load, step, state, render }; ?plant=<name> puts a defect in
// on purpose (each REQUIREMENTS.md wall must read red with its plant); ?debug=1 draws the contacts, push arrows, navmesh and the Idol's corridor.
import * as THREE from 'three';
import { createWorld, V, FIXED_DT } from './physics.js';
import { createHands } from './hands.js';
import { createGait } from './gait.js';
import { createMo } from './mo.js';
import { createIdol, IDOL } from './idol.js';
import { createRound, ROUND } from './round.js';
import { createHud, GO_AGAIN_GUARD_MS } from './hud.js';
import { createInput, rec as mkRec } from './input.js';
import { createCamera } from './camera.js';
import { createFx } from './fx.js';
import { sfx, log as sfxLog } from './sfx.js';
import { LAYOUT } from './layout.js';
import { setupLook, loadArt } from './look.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const Q = new URLSearchParams(location.search), NOIDOL = Q.has('noidol'), TEST = Q.has('test'), PLANT = Q.get('plant') || '', DEBUG = Q.has('debug');
const BASE = new URL('../', import.meta.url).href;
const touchy = Q.has('touch') || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const phone = touchy || Math.min(innerWidth, innerHeight) < 700;

const canvas = document.createElement('canvas'); document.body.appendChild(canvas);
document.body.style.cssText = 'margin:0;background:#2F5A5E;overflow:hidden;touch-action:none';
canvas.style.cssText = 'display:block;width:100vw;height:100vh;touch-action:none';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, powerPreference: 'high-performance' });
const PR = PLANT === 'heavy' ? 4 : Math.min(devicePixelRatio || 1, phone ? 2 : 2); renderer.setPixelRatio(PR); renderer.setSize(innerWidth, innerHeight, false);
const scene = new THREE.Scene();
const look = setupLook(THREE, renderer, scene, { phone });
if (PLANT === 'heavy') { look.sun.shadow.mapSize.set(8192, 8192); }
const world = await createWorld({ plant: PLANT });
const art = await loadArt(THREE, scene, BASE + 'assets/');
if (!art.mo) throw new Error('mo.glb missing');
if (PLANT === 'norim' || PLANT === 'lifted') art.idol && art.idol.root.traverse((o) => { if (o.isMesh && o.material && o.material.userData && o.material.userData.rim) { o.material = o.material.clone(); o.material.onBeforeCompile = () => {}; o.material.customProgramCacheKey = () => 'plain'; o.material.userData = {}; if (PLANT === 'lifted') o.material.color.setHex(/^(fist|arm)/.test(o.name) ? 0x735C44 : 0x8D7355); } });   // plants: norim = no fresnel rim; lifted = round 3's sandstone-like stone back
if (art.shrine) art.shrine.visible = true;

// B1's fallen column drums (ruin_court.glb, nodes drum_*) are in the playable area and carry no layout box: each becomes a Jolt cylinder
// (and a navmesh obstacle, because the Idol's bake reads world.solids) from its own bounds. The other dressing has no collider.
const DRUMS = [];
art.ruin && art.ruin.traverse((o) => { if (o.isMesh && /^drum/.test(o.name)) { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); DRUMS.push({ id: o.name, c: [c.x, c.y, c.z], r: Math.max(sz.x, sz.z) / 2, h: sz.y }); } });
for (const d of DRUMS) world.addCylinder(d.id, d.c, d.r, d.h);
const mo = createMo(THREE, art, PLANT);
const body = world.createBall({ x: LAYOUT.spawns.mo[0], y: LAYOUT.spawns.mo[1], z: LAYOUT.spawns.mo[2] }, 0.45);
const hands = createHands(world, body, PLANT === 'weak' ? { maxJumpSpeed: 2 } : {}, PLANT);
const gait = createGait(world, PLANT);
const idol = await createIdol(THREE, world, art, PLANT);
const round = createRound(LAYOUT, PLANT);
const input = createInput({ test: TEST });
const hud = createHud({ plant: PLANT, touch: touchy });
const camera = createCamera(THREE, world, innerWidth / innerHeight, PLANT);
const fx = createFx(scene, { phone });
// the catch shot's key light: from the camera's side, on for the shot only
const key = new THREE.DirectionalLight(0xFFE0B8, 0); key.castShadow = false; scene.add(key, key.target);
const FP = Q.get('fp') === '1'; if (FP) camera.setFp(true);

// ---- the sim -------------------------------------------------------------------------------------------------------------------
const FLAIL = { cone: [0.7, 0.7], elbow: [0.9, 0.9] }; { const q = Q.get('flail'); if (q) { const a = q.split(',').map(Number); FLAIL.cone = [a[0], a[1]]; FLAIL.elbow = [a[2], a[3]]; } }   // tuning hook: ?flail=shoulderSide,shoulderFore,elbowSide,elbowFore (rad)
const MASH = { need: 8 };                                                                                      // H3: presses inside the hold that tear an ape free
const SIM = { mash: 0, prevLeap: false, grabAt: null, flail: null, needRig: false, safe: 0, tumble: null, kicks: [], flog: null, tick: 0, hashes: [], hash: 2166136261 >>> 0, trace: false, tr: [], grounded: true, vyPrev: 0, caught: false, held: false, lastInputT: 0, pushedV: null, planted: [0, 0], sincePush: 99, events: [], hold: null, catchWall: -1, acc: 0, cue: null, moYaw: 0, shot: null };
const CUE = { silentAt: 15, growlAt: 8, vignetteAt: 6, vignetteHz: 1.5, shakeAt: 4 }, SLOW = { scale: 0.3, wall: 0.4 };       // round 3: the approach cues and the catch's slow-motion
const newCue = () => ({ steps: 0, audible: 0, silentBeyond: 0, stepLog: [], growls: 0, growlD: null, vigMax: 0, vigMaxBeyond: 0, trauma: 0, hz: [] });
SIM.cue = newCue();
const fnv = (h, x) => { const v = Math.round(x * 10000) | 0; h ^= v & 0xff; h = Math.imul(h, 16777619); h ^= (v >> 8) & 0xff; h = Math.imul(h, 16777619); h ^= (v >> 16) & 0xff; h = Math.imul(h, 16777619); return h >>> 0; };

function reset(seed = 1, { start = true } = {}) {
  const sp = LAYOUT.spawns.mo; body.reset({ x: sp[0], y: sp[1], z: sp[2] }); hands.reset(body.pos()); gait.reset(); mo.reset(); idol.reset(LAYOUT.spawns.idol);
  round.reset(); input.step = 0; input.yaw = 0; input.pitch = 0.0; camera.snap();
  if (SIM.flail) { SIM.flail.remove(); } Object.assign(SIM, { mash: 0, prevLeap: false, grabAt: null, flail: null, needRig: false, safe: 0, tumble: null, kicks: [], tick: 0, hashes: [], hash: 2166136261 >>> 0, tr: [], grounded: true, vyPrev: 0, caught: false, held: false, lastInputT: 0, pushedV: null, planted: [0, 0], sincePush: 99, events: [], hold: null, catchWall: -1, acc: 0, cue: newCue(), moYaw: 0, shot: null, cutAt: null });
  camera.setShot(null); camera.S.ease = null; camera.setHoldEye(null); hud.mash(0, MASH.need, false); key.intensity = 0; hud.vignette(0);
  fx.reset(); hud.pulse(false);
  for (let i = 0; i < 40; i++) { gait.update(FIXED_DT, mkRec({}), body.pos(), hands.hands, false); hands.update(FIXED_DT, gait); world.step(); mo.update(FIXED_DT, moInfo()); }
  hands.reset(body.pos());
  if (start) startRound();
  setHud();
}
const moInfo = () => { const B = body.pos(), v = body.vel(); return { B, fy: gait.st.fy, hands: hands.hands.map((h) => h.last), grounded: gait.st.grounded, vel: v, limp: SIM.held, hang: SIM.held && idol.S.catch ? hangInfo() : null, flail: SIM.flail && SIM.flail.alive ? SIM.flail.read(PLANT === 'tposehold' ? 0 : 44) : null, rail: PLANT === 'framerail', frameLim: 0.4, frame: PLANT === 'framerail' && camera.S.shot && !camera.S.fp ? camera.cam : null, tumble: SIM.tumble ? { angle: SIM.tumble.angle } : null }; };
function hangInfo() {                                                    // Mo hangs by his right shoulder from the Idol's right fist and swings about the Idol's right axis
  const cp = idol.catchPose(); if (!cp) return null; const fy = idol.S.fy;
  return { pivot: cp.pivot, swing: cp.swing, lean: 0.06, yaw: SIM.moYaw, fwd: { x: Math.sin(fy), z: Math.cos(fy) }, right: { x: -Math.cos(fy), z: Math.sin(fy) } };
}
// ---- H3: the hold, the flail and the mash ----------------------------------------------------------------------------------------------
function buildFlail() {                                                    // each arm is two Jolt bodies and two SwingTwist joints; the torso is kinematic in the fist (plant frozenhold: bodies and no joints; tposehold: a 90 degree cone, no rail)
  mo.root.updateMatrixWorld(true); const q = mo.root.quaternion, p = mo.root.position, wide = PLANT === 'tposehold';
  SIM.flail = world.createFlail({ shoulders: [0, 1].map((i) => mo.shoulderWorld(i)), root: { p: { x: p.x, y: p.y, z: p.z }, q: { x: q.x, y: q.y, z: q.z, w: q.w } }, upper: art.mo.reach.upper, fore: art.mo.reach.fore, cone: wide ? [Math.PI / 2, Math.PI / 2] : FLAIL.cone, elbowCone: wide ? [1.5, 1.5] : FLAIL.elbow, frozen: PLANT === 'frozenhold' });
}
function tearFree() {                                                      // 8 presses: Mo tears out of the fist, away from the Idol (4 m/s) and up (3 m/s), tumbles, lands with control; 1.5 s of safety, the Idol staggers
  const F = idol.catchPose().pivot, I = idol.S.pos; let dx = F.x - I.x, dz = F.z - I.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  let dir = { x: dx, z: dz }; const base = Math.atan2(dx, dz);
  for (const off of [0, 0.785, -0.785, 1.57, -1.57]) { const a = base + off, d = { x: Math.sin(a), z: Math.cos(a) }; if (!world.ray({ x: F.x, y: F.y - 0.2, z: F.z }, { x: d.x * 2.4, y: 0, z: d.z * 2.4 }) && !world.ray({ x: F.x, y: F.y - 0.2, z: F.z }, { x: d.x * 1.2, y: 1.5, z: d.z * 1.2 })) { dir = d; break; } }
  body.setPos({ x: F.x, y: F.y - 0.25, z: F.z }); body.setVel({ x: dir.x * 4, y: 3, z: dir.z * 4 });
  if (SIM.flail) { SIM.flail.remove(); SIM.flail = null; mo.adopt(); }
  SIM.held = false; SIM.safe = IDOL.stagger; SIM.tumble = { t: 0, angle: 0 }; SIM.escapedAt = round.S.t; SIM.escapes = (SIM.escapes || 0) + 1; SIM.fistAtEscape = { x: F.x, y: F.y, z: F.z };
  hands.reset(body.pos()); camera.release(PLANT); camera.setHoldEye(null); camera.snap(); key.intensity = 0; SIM.catchWall = -1; SIM.cutAt = null; SIM.shot = null; hud.mash(0, MASH.need, false);
  idol.release(); sfx.crack(); camera.addTrauma(0.7); fx.shake(F); SIM.events.push({ type: 'escape', tick: SIM.tick, t: round.S.t, presses: SIM.mash });
}
function beginCatchEye() {
  FPEYE.k = -1;                                                // first person: no cut. The eye stays Mo's, the slow-motion stays, and Mo faces the Idol's face
  const F = idol.holdPivot(), I = idol.S.pos; SIM.moYaw = Math.atan2(I.x - F.x, I.z - F.z); SIM.catchWall = 0; hud.vignette(0); key.intensity = 0;
}
function startRound() { if (round.S.phase !== 'ready') return; round.start(); sfx.start(); SIM.lastInputT = 0; hud.mode('banner'); }

function stepOnce(rec) {
  const dt = FIXED_DT; if (PLANT === 'jitter') rec = { ...rec, yaw: rec.yaw + (Math.random() - 0.5) * 0.4, mz: rec.mz };
  const running = round.S.phase === 'running';
  const active = running && !SIM.held;
  const B0 = body.pos();
  if (active && (Math.abs(rec.mx) + Math.abs(rec.mz) > 0 || rec.leap)) SIM.lastInputT = round.S.t;
  const g = gait.update(dt, active ? rec : mkRec({ yaw: rec.yaw }), B0, hands.hands, active);
  let pushed = null;
  if (!SIM.held && PLANT !== 'float') { const r = hands.update(dt, gait); pushed = r.pushed; }   // plant=float: the hands are decorative, the input moves the body
  if (PLANT === 'float' && active) { const v = body.vel(); const f = { x: Math.sin(rec.yaw), z: Math.cos(rec.yaw) }; body.setVel({ x: (f.x * rec.mz - Math.cos(rec.yaw) * rec.mx) * 4.5, y: v.y, z: (f.z * rec.mz + Math.sin(rec.yaw) * rec.mx) * 4.5 }); }
  if (SIM.held && idol.S.catch) { const cp = idol.catchPose(); body.setPos({ x: cp.pivot.x, y: cp.pivot.y - 0.25, z: cp.pivot.z }); body.setVel({ x: 0, y: 0, z: 0 }); }   // Mo's chest hangs 0.25 m under his shoulder, which the fist holds
  if (SIM.safe > 0) SIM.safe = Math.max(0, SIM.safe - dt);
  if (SIM.flail && SIM.flail.alive) { for (const k of SIM.kicks) SIM.flail.kick(k.i, k.which, k.dv); SIM.kicks.length = 0; SIM.flail.move(mo.root.position, mo.root.quaternion, dt); }   // the Idol's shakes and Mo's own kicks are impulses on the arm bodies; the torso is kinematic in the fist
  world.step(dt);
  const B = body.pos(), v = body.vel();
  // events: plants, landings
  for (const e of g.events) {
    if (e.type === 'plant') { SIM.events.push({ type: 'plant', kind: e.kind, above: e.above, tick: SIM.tick }); const sp = Math.min(12, e.speed); fx.puff(e.at, null, e.kind === 'wall' ? 0.8 : 1); e.kind === 'wall' ? sfx.slap(sp) : sfx.thud(sp); }
    if (e.type === 'leap') { sfx.hoo(1); }
  }
  const grounded = gait.st.grounded;
  if (grounded && !SIM.grounded && SIM.vyPrev < -3.5) { const sp = -SIM.vyPrev; fx.puff({ x: B.x, y: B.y - 0.42, z: B.z }, null, sp > 8 ? 2 : 1); sfx.land(sp); if (sp > 7) camera.addTrauma(Math.min(0.8, (sp - 5) * 0.12)); SIM.events.push({ type: 'land', speed: sp, tick: SIM.tick }); }
  SIM.grounded = grounded; SIM.vyPrev = v.y;
  if (pushed) { SIM.pushedV = pushed; SIM.sincePush = 0; } else SIM.sincePush += dt;
  SIM.planted = [hands.hands[0].col ? 1 : 0, hands.hands[1].col ? 1 : 0];
  // the Idol
  const ie = NOIDOL ? [] : idol.update(dt, { pos: B, safe: SIM.safe > 0 }, running && !SIM.held);
  if (SIM.hold) { body.setPos(SIM.hold); body.setVel({ x: 0, y: 0, z: 0 }); }
  const iD = Math.hypot(idol.S.pos.x - B.x, idol.S.pos.z - B.z), awake = idol.S.state !== 'sleep' && !SIM.held, cue = SIM.cue;
  for (const e of ie) {
    if (e.type === 'wake') { sfx.grind(); if (PLANT !== 'nowake') { sfx.growl(); sfx.pound(); camera.addTrauma(0.35); for (const sp of idol.shoulders()) fx.shake(sp); } }   // the wake: a growl behind you, one heavy thud, dust off both shoulders, the eyes lighting over 0.3 s (plant nowake: the old grind alone, eyes at once)
    if (e.type === 'grab') { SIM.held = true; SIM.mash = 0; SIM.needRig = true; SIM.grabAt = round.S.t; SIM.events.push({ type: 'grab', tick: SIM.tick, dxz: e.dxz, dy: e.dy, t: round.S.t }); sfx.growl(); camera.addTrauma(0.6);
      if (camera.S.fp) beginCatchEye(); else if (PLANT === 'oldshot' || PLANT === 'sideshot') beginCatchShotSide(); else if (PLANT !== 'noshot') beginCatchShot(); }          // plant=noshot: the old catch (no cut, no slow-motion, no key light)
    if (e.type === 'pound') { sfx.pound(); camera.addTrauma(0.4); }
    if (e.type === 'lunge') sfx.growl();
    if (e.type === 'shake') { sfx.pound(); camera.addTrauma(0.7); }
    if (e.type === 'swing') { camera.addTrauma(0.3); if (SIM.flail) { const fy = idol.S.fy, sg = e.k % 2 ? 1 : -1; for (let i = 0; i < 2; i++) { const o = i === 0 ? -1 : 1; SIM.kicks.push({ i, which: 'f', dv: { x: Math.sin(fy) * 2.6 * sg - Math.cos(fy) * 1.6 * o, y: 1.2, z: Math.cos(fy) * 2.6 * sg + Math.sin(fy) * 1.6 * o } }); SIM.kicks.push({ i, which: 'u', dv: { x: Math.sin(fy) * 1.0 * sg, y: 0.4, z: Math.cos(fy) * 1.0 * sg } }); } } }
    if (e.type === 'step' && running && awake && PLANT !== 'nocues') {                           // the footstep: volume falls with distance, silent past 15 m; the camera shakes a little inside 4 m
      const v = iD < CUE.silentAt ? Math.pow(1 - iD / CUE.silentAt, 1.5) : 0; cue.steps++;
      if (v > 0) { sfx.step(v); cue.audible++; } else cue.silentBeyond++;
      if (cue.stepLog.length < 400) cue.stepLog.push({ t: +round.S.t.toFixed(2), d: +iD.toFixed(2), v: +v.toFixed(3) });
      if (iD < CUE.shakeAt) { const tr = 0.1 + 0.12 * (1 - iD / CUE.shakeAt); camera.addTrauma(tr); cue.trauma++; }
    }
  }
  if (running && awake && PLANT !== 'nocues' && !cue.growls && iD < CUE.growlAt) { cue.growls = 1; cue.growlD = +iD.toFixed(2); sfx.growl(); }        // one growl when it first comes within 8 m
  { const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * CUE.vignetteHz * round.S.t), near = running && awake && PLANT !== 'nocues' && iD < CUE.vignetteAt;          // the gold-red vignette pulses at 1.5 Hz inside 6 m
    cue.vig = near ? pulse * Math.min(1, (CUE.vignetteAt - iD) / 1.0) * (0.3 + 0.7 * (1 - iD / CUE.vignetteAt)) : 0; cue.vigMax = Math.max(cue.vigMax, cue.vig); if (iD >= CUE.vignetteAt) cue.vigMaxBeyond = Math.max(cue.vigMaxBeyond, cue.vig); if (cue.hz.length < 1200) cue.hz.push(+cue.vig.toFixed(3)); }
  { const leapNow = !!rec.leap, holdOn = SIM.held && idol.holding() && !idol.caughtReady();                                   // H3: a press is a rising edge of LEAP (Space, or a tap on the button) inside the hold
    if (holdOn && leapNow && !SIM.prevLeap && PLANT !== 'nomash') { SIM.mash++; if (SIM.flail) for (let i = 0; i < 2; i++) { const o = i === 0 ? -1 : 1, a = SIM.mash * 2.1 + i; SIM.kicks.push({ i, which: 'f', dv: { x: Math.cos(idol.S.fy) * 2.2 * o + Math.sin(a) * 1.2, y: 2.4, z: -Math.sin(idol.S.fy) * 2.2 * o + Math.cos(a) * 1.2 } }); } camera.addTrauma(0.15); if (SIM.mash >= MASH.need) tearFree(); }
    SIM.prevLeap = leapNow; }
  const caught = idol.caughtReady();
  const res = round.update(dt, B, caught);
  if (res === 'caught' && SIM.flail) { SIM.flail.remove(); SIM.flail = null; mo.adopt(); }              // the hold is over: the arm bodies go
  if (res === 'caught' && camera.S.fp && PLANT !== 'nofpshot') { camera.setHoldEye(null); beginCatchShot(); camera.setShot(SIM.shot); SIM.cutAt = null; }   // first person, CAUGHT: the card is shown over the catch shot, as in third person (the fist filled the eye and the face was gone)
  if (res) { SIM.held = res === 'caught'; if (res === 'escaped') sfx.win(); hud.mode('result', { text: res === 'escaped' ? 'ESCAPED ' + fmtT(round.S.t) : res === 'survived' ? 'SURVIVED' : 'CAUGHT', above: res === 'caught' }); }
  if (SIM.tumble) { SIM.tumble.t += dt; const u = Math.min(1, SIM.tumble.t / 0.6); SIM.tumble.angle = 2 * Math.PI * (1 - Math.pow(1 - u, 2)); if (u >= 1 || (SIM.tumble.t > 0.3 && grounded)) { SIM.tumble = null; } }
  mo.update(dt, moInfo());
  if (SIM.needRig && SIM.held && !SIM.flail) { buildFlail(); SIM.needRig = false; }
  if (SIM.flog && SIM.flail) SIM.flog.push({ t: SIM.tick, swing: [...mo.fl.swing], clamped: [...mo.fl.clamped], frame: [...mo.fl.frame], lim: [...mo.fl.lim], wu: [...mo.fl.wu], wf: [...mo.fl.wf], err: [...mo.fl.err], armDeg: mo.armWorldDeg(), count: SIM.flail.count(), bodies: SIM.flail.bodies(), mash: SIM.mash });
  if (SIM.cutAt != null && SIM.tick >= SIM.cutAt && SIM.shot) { camera.setShot(SIM.shot); SIM.cutAt = null; }
  if (SIM.shot && idol.S.state === 'hold' && SIM.flail) {                                  // H3: from the hold's start the shot eases out to the envelope's distance (0.3 s); the camera rolls up to 4 degrees and shakes up to 5 cm with the shakes
    const sh = SIM.shot, u = Math.min(1, idol.S.t / ENV.ease), k = u * u * (3 - 2 * u), cp = idol.catchPose(), sw = cp ? cp.swing / (IDOL.swingDeg * Math.PI / 180) : 0, tk = SIM.tick;
    if (sh.env && !sh.pos0) sh.pos0 = { ...sh.pos };
    if (sh.env) { sh.pos.x = sh.pos0.x + (sh.env.pos.x - sh.pos0.x) * k; sh.pos.z = sh.pos0.z + (sh.env.pos.z - sh.pos0.z) * k; sh.pos.y = sh.pos0.y + (sh.env.pos.y - sh.pos0.y) * k; }
    key.position.set(sh.pos.x, sh.pos.y + 0.8, sh.pos.z);
    sh.roll = Math.max(-ENV.roll, Math.min(ENV.roll, 0.05 * sw + 0.0195 * Math.sin(tk * 0.62))); sh.jit = { x: 0.05 * Math.sin(tk * 0.93), y: 0.05 * Math.sin(tk * 1.31 + 1), z: 0.03 * Math.sin(tk * 0.77 + 2) };
  }   // the cut lands SHOT2.cutTicks ticks after the grab, once Mo's body has taken the hold's pose
  SIM.tick++;
  if (SIM.tick % 60 === 0) SIM.hashes.push(SIM.hash);
  for (const x of [B.x, B.y, B.z]) SIM.hash = fnv(SIM.hash, x);
  if (SIM.trace) trace(B, v);
}
const fmtT = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function trace(B, v) {
  const hs = hands.hands, pen = hs.map((h) => (PLANT === 'ghosthands' || true) && world.overlap(h.last, 0.10) ? 1 : 0);
  const arms = [0, 1].map((i) => { const sh = V.add(B, gait.shoulder[i]), d = V.sub(hs[i].last, sh), l = V.len(d); const r = l > 0.3 ? world.ray(sh, V.mul(V.norm(d), l - 0.14)) : null; return r ? 1 : 0; });
  const ip = idol.S.pos;
  SIM.tr.push({ held: SIM.held ? 1 : 0, t: SIM.tick, x: B.x, y: B.y, z: B.z, vx: v.x, vy: v.y, vz: v.z, p0: SIM.planted[0], p1: SIM.planted[1], sp: SIM.sincePush, gr: SIM.grounded ? 1 : 0, pen, arms, w: hs.map((h) => (h.col && h.pin && Math.abs(h.pin.normal.y) < 0.5 ? 1 : 0)), a0: mo.arm.deg[0], a1: mo.arm.deg[1], ix: ip.x, iy: ip.y, iz: ip.z, is: idol.S.state, leap: gait.st.leap ? 1 : 0, ph: hs.map((h) => ({ x: h.last.x, y: h.last.y, z: h.last.z })) });
}
function setHud() {
  const B = body.pos(), sh = LAYOUT.shrine, c = [(sh.min[0] + sh.max[0]) / 2, (sh.min[2] + sh.max[2]) / 2];
  const dx = c[0] - B.x, dz = c[1] - B.z, yaw = camera.S.fp || true ? input.yaw : 0, bearing = Math.atan2(dx, dz) - yaw;
  hud.set({ timeLeft: round.timeLeft(), dist: Math.hypot(dx, dz, Math.max(0, 9 - B.y)), bearing: -bearing + Math.PI * 0 , stamina: gait.st.stamina });
  const ph = round.S.phase; hud.mode(ph === 'ready' ? 'ready' : ph === 'result' ? 'result' : round.S.t < ROUND_BANNER ? 'banner' : 'running', { text: hud.els.card.querySelector('h1').textContent, above: round.S.result === 'caught' });
  hud.pulse(ph === 'running' && round.S.t - SIM.lastInputT > 3 && round.S.t > 3);
}
const ROUND_BANNER = ROUND.bannerSecs;

// ---- the catch shot ------------------------------------------------------------------------------------------------------------
// Round 3b. On the grab the camera CUTS to a fixed shot 4.5 m from the pair (horizontally, from the midpoint of the Idol and its fist), 1.8 m above the Idol's feet,
// looking at the midpoint of the Idol's head and Mo. The vertical FOV is the smallest (at most 85) that puts the Idol's head and eyes AND Mo's whole box inside the
// frame with an 8% margin, and the camera takes the first of the angles 40, -40, 90, -90, 140, -140 degrees from the Idol's front (+ = its right, the grabbing
// arm's side) whose camera point is outside every collider and from which a Jolt CastRay to the Idol's eyes and to Mo's head meets no stone. A shot from inside the
// pit's stone (round 3: a brown pyramid filled the frame) is never taken. plant=oldshot puts the round 3 shot back (3.5 m, 1.4 m, 40 degrees, no clear-line test).
const SHOT = { dists: [4.5, 3.5, 2.8], dist: 4.5, openN: 5, openRange: 2.0, openMax: 6, y: 1.8, angles: [40, -40, 90, -90, 140, -140], maxFov: 85, margin: 0.08, from: 1, camR: 0.3 };
const SHOT_OLD = { dist: 3.5, y: 1.4, off: 40 * Math.PI / 180, top: 0.44, bottom: -0.92, side: 0.78, from: 1 };
function shotPoints(F, I) {                                               // the Idol's head and eyes (real vertices, held pose) and, per candidate, Mo's real drawn vertices over the hold
  return { idolPts: idol.previewHold(0.2, ['head', 'eyes']), headC: idol.partCentre('head'), eyesC: idol.partCentre('eyes'), mo0: { x: F.x, y: F.y + 0.2, z: F.z }, all: idol.previewHold(0.2) };
}
function moHoldPoints(yaw, turn = null) {                                                // Mo's drawn vertices at 17 phases (the lift, then the hold), turned to face yaw (the camera): the Idol and Mo are posed as the sim will pose them, read, and put back
  const keep = { st: idol.S.state, t: idol.S.t, yaw: SIM.moYaw }, pts = [], v = new THREE.Vector3(); SIM.moYaw = yaw; idol.S.state = 'hold';
  const GT = [(SHOT2.cutTicks - 1) / 60, SHOT2.cutTicks / 60, (SHOT2.cutTicks + 1) / 60, 0.117, 0.15, 0.2, 0.25], NK = GT.length + 13; keep.fy = idol.S.fy;
  for (let k = 0; k < NK; k++) { const grabbing = k < GT.length; idol.S.state = grabbing ? 'grab' : 'hold'; idol.S.t = grabbing ? GT[k] : (IDOL.shakeDur + IDOL.cardAfter) * (k - GT.length) / 12; const simT = grabbing ? idol.S.t : IDOL.lift + idol.S.t;
    if (turn) { const u = 1 - Math.pow(1 - Math.min(1, simT / turn.dur), 3); idol.S.fy = turn.from + turn.d * u; } idol.place(); mo.update(FIXED_DT, moInfo()); mo.root.updateMatrixWorld(true);
    idol.root().updateMatrixWorld(true); idol.root().traverse((o) => { if (!o.isMesh || !o.geometry || (o.name !== 'head' && o.name !== 'eyes')) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 2) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); pts.push([v.x, v.y, v.z]); } });
    mo.root.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); pts.push([v.x, v.y, v.z]); } }); }
  idol.S.state = keep.st; idol.S.t = keep.t; SIM.moYaw = keep.yaw; idol.place(); return pts;
}
function beginCatchShotSide() {
  const I = idol.S.pos, fy = idol.S.fy, F = idol.holdPivot(), fwd = { x: Math.sin(fy), z: Math.cos(fy) }, right = { x: -Math.cos(fy), z: Math.sin(fy) };
  const old = PLANT === 'oldshot', P = shotPoints(F, I), C = { x: (I.x + F.x) / 2, z: (I.z + F.z) / 2 };
  const tc = new THREE.PerspectiveCamera(60, camera.cam.aspect, 0.1, 160), v = new THREE.Vector3(); let chosen = null; const tried = [];
  const fits = (pos, look, fov, pts, lim) => { tc.fov = fov; tc.updateProjectionMatrix(); tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(look.x, look.y, look.z); tc.updateMatrixWorld(true); for (const p of pts) { v.set(...p).project(tc); if (v.z > 1 || Math.abs(v.x) > lim || Math.abs(v.y) > lim) return false; } return true; };
  const openHits = (pos, look, fov) => { tc.fov = fov; tc.updateProjectionMatrix(); tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(look.x, look.y, look.z); tc.updateMatrixWorld(true); let n = 0;   // a 5 x 5 grid of view rays: how many meet stone within 2 m (a wall filling the frame)
    for (let i = 0; i < SHOT.openN; i++) for (let j = 0; j < SHOT.openN; j++) { v.set(-0.8 + 1.6 * i / (SHOT.openN - 1), -0.8 + 1.6 * j / (SHOT.openN - 1), 0.5).unproject(tc).sub(tc.position).normalize().multiplyScalar(SHOT.openRange); if (world.ray(pos, { x: v.x, y: v.y, z: v.z })) n++; } return n; };
  if (old) {
    const dir = { x: fwd.x * Math.cos(SHOT_OLD.off) + right.x * Math.sin(SHOT_OLD.off), z: fwd.z * Math.cos(SHOT_OLD.off) + right.z * Math.sin(SHOT_OLD.off) }, pos = { x: C.x + dir.x * SHOT_OLD.dist, y: I.y + SHOT_OLD.y, z: C.z + dir.z * SHOT_OLD.dist };
    SIM.moYaw = Math.atan2(dir.x, dir.z); const pts = P.all.slice(); for (const y of [F.y - 1.3, F.y + 0.4]) for (let k = 0; k < 10; k++) pts.push([F.x + Math.cos(k * 0.6283) * 1.3, y, F.z + Math.sin(k * 0.6283) * 1.3]);
    const rt = new THREE.Vector3(dir.z, 0, -dir.x).normalize(); let best = null;
    for (let fov = 40; fov <= 125 && !best; fov += 1) { let ly = I.y + 1.7, lx = C.x, lz = C.z; tc.fov = fov; tc.updateProjectionMatrix(); let l = 0, r = 0, lo = 0, hi = 0;
      for (let k = 0; k < 10; k++) { tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(lx, ly, lz); tc.updateMatrixWorld(true); l = 9; r = -9; lo = 9; hi = -9; for (const p of pts) { v.set(...p).project(tc); l = Math.min(l, v.x); r = Math.max(r, v.x); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
        const sc = SHOT_OLD.dist * Math.tan(fov * Math.PI / 360); ly += (hi - SHOT_OLD.top) * sc; const dx = ((l + r) / 2) * sc * camera.cam.aspect; lx += rt.x * dx; lz += rt.z * dx; }
      if (Math.max(-l, r) <= SHOT_OLD.side && lo >= SHOT_OLD.bottom) best = { fov, ly, lx, lz }; }
    best = best || { fov: 125, ly: I.y + 1.7, lx: C.x, lz: C.z }; SIM.shot = { pos, look: { x: best.lx, y: best.ly, z: best.lz }, fov: best.fov, C, angleDeg: 40, old: true };
  } else {
    const look = { x: (P.headC.x + P.mo0.x) / 2, y: (P.headC.y + P.mo0.y) / 2, z: (P.headC.z + P.mo0.z) / 2 }, lim = 1 - 2 * SHOT.margin - 0.015;                    // the solve keeps 1.5% more room than the wall asks for: the poses are sampled
    const force = Q.get('shotangle');
    for (const dist of SHOT.dists) { if (chosen) break; for (const a of force ? [+force] : SHOT.angles) {
      const r = a * Math.PI / 180, dir = { x: fwd.x * Math.cos(r) + right.x * Math.sin(r), z: fwd.z * Math.cos(r) + right.z * Math.sin(r) }, pos = { x: C.x + dir.x * dist, y: I.y + SHOT.y, z: C.z + dir.z * dist };
      const inStone = world.overlap(pos, SHOT.camR), ray = (to) => world.ray(pos, { x: to.x - pos.x, y: to.y - pos.y, z: to.z - pos.z }), eyeHit = !!ray(P.eyesC), moHit = !!ray(P.mo0), clear = !inStone && !eyeHit && !moHit;
      let fov = null, open = null; if (clear) for (let f = 30; f <= (Q.get('shotfov') ? +Q.get('shotfov') : SHOT.maxFov); f += 1) if (fits(pos, look, f, [...P.idolPts, ...moHoldPoints(Math.atan2(dir.x, dir.z))], lim)) { fov = f; break; }
      if (fov != null) open = openHits(pos, look, fov);
      tried.push({ dist, angle: a, inStone, eyeHit, moHit, fov, open }); if (clear && fov != null && open <= SHOT.openMax && !chosen) chosen = { angleDeg: a, pos, dir, fov, dist };
    } }
    if (!chosen) { const a = SHOT.angles[0], r = a * Math.PI / 180, dir = { x: fwd.x * Math.cos(r) + right.x * Math.sin(r), z: fwd.z * Math.cos(r) + right.z * Math.sin(r) }; chosen = { angleDeg: a, dir, fov: SHOT.maxFov, dist: SHOT.dist, pos: { x: C.x + dir.x * SHOT.dist, y: I.y + SHOT.y, z: C.z + dir.z * SHOT.dist }, noneClear: true }; }
    SIM.moYaw = Math.atan2(chosen.dir.x, chosen.dir.z); SIM.shot = { pos: chosen.pos, look, fov: chosen.fov, C, angleDeg: chosen.angleDeg, dist: chosen.dist, tried, noneClear: !!chosen.noneClear };
  }
  const sp = SIM.shot.pos; camera.setShot(SIM.shot); key.position.set(sp.x, sp.y + 0.8, sp.z); key.target.position.set(C.x, I.y + 1.6, C.z); key.intensity = 2.4; SIM.catchWall = 0; hud.vignette(0);
}
// Round 3b, second pass (the lead's order). The direction comes FIRST: 12 rays around the pair at 1.8 m, the clearest line of at least 4.5 m, the one nearest Mo's side (the Idol's right,
// where the grabbing fist is) preferred. THEN the Idol turns (over IDOL.turn, inside the slow-motion) so the camera line is 25-40 degrees off its front: it PRESENTS Mo to the camera, Mo
// hanging in front of its chest below its head. The camera stands on that line at 4.5 m, 1.8 m up, looking at the midpoint of the Idol's head and Mo, vertical FOV the smallest up to 95
// that holds the Idol's head and eyes and Mo's whole drawn pose inside the frame with the 8% margin. A candidate is taken only when a three.js Raycaster from the camera meets Mo first on
// the way to his head and the Idol's eyes first on the way to them (the Idol's own meshes, Mo and the stone all count), as well as the Jolt tests. plant=sideshot is the earlier side shot.
const SHOT2 = { cutTicks: 5, dists: [4.5, 5.5, 6.5, 7.5, 3.8, 3.2, 2.6], dist: 4.5, rayLen: 8, y: 1.8, rays: 12, offs: [35, 30, 25, 40], maxFov: 95, margin: 0.08, camR: 0.3, turn: 0.117 };
const solidRoots = () => [art.ruin, art.idol && art.idol.root, art.mo && art.mo.root].filter(Boolean);
const rcast = new THREE.Raycaster();
// the camera SEES a target when the first thing on its ray is the target's own mesh (or, for the eyes, the flush head face they sit on within 12 cm of them)
function firstHit(from, to) {                                               // the first thing a camera at `from` meets on the way to `to`: the Idol's, Mo's, or the stone's mesh
  const d = new THREE.Vector3().subVectors(to, from), len = d.length(); rcast.set(from, d.normalize()); rcast.far = len + 0.5; rcast.near = 0.05;
  const h = rcast.intersectObjects(solidRoots(), true).filter((x) => x.object.visible && x.object.isMesh)[0]; return h ? { object: h.object, point: h.point, distToTarget: h.point.distanceTo(to) } : null;
}
const faceTargets = () => { const ey = partOf(idol.root(), 'eyes'), hd = partOf(idol.root(), 'head'), eb = new THREE.Box3().setFromObject(ey), ec = eb.getCenter(new THREE.Vector3()), hc = new THREE.Box3().setFromObject(hd).getCenter(new THREE.Vector3()), fy = idol.S.fy, rx = -Math.cos(fy), rz = Math.sin(fy), half = Math.max(0, (eb.max.x - eb.min.x) * Math.abs(rx) / 2 + (eb.max.z - eb.min.z) * Math.abs(rz) / 2 - 0.13);   // the head's centre and each of the two eye slits (centre of the eyes bar +- along the Idol's right axis)
  return { head: hc, eyeL: ec.clone().add(new THREE.Vector3(rx * half, 0, rz * half)), eyeR: ec.clone().add(new THREE.Vector3(-rx * half, 0, -rz * half)), eyes: ey, headMesh: hd }; };
const seesFace = (hits, t) => !!hits.head && !!hits.eyeL && !!hits.eyeR && under(hits.head.object, art.idol.root) && ['head', 'eyes', 'brow'].includes(hits.head.object.name) && [hits.eyeL, hits.eyeR].every((h) => h.object === t.eyes || (h.object === t.headMesh && h.distToTarget <= 0.12));
const faceHits = (c, t) => ({ head: firstHit(c, t.head), eyeL: firstHit(c, t.eyeL), eyeR: firstHit(c, t.eyeR) });
const seesEyes = (h, ey) => !!h && (h.object === ey || (under(h.object, art.idol.root) && h.distToTarget <= 0.12));
const partOf = (root, name) => { let o = null; root.traverse((x) => { if (x.name === name && x.isMesh) o = x; }); return o; };
const under = (o, root) => { for (let x = o; x; x = x.parent) if (x === root) return true; return false; };
function moHoldReading(yaw, cam, turn) {                                          // Mo and the Idol posed at 17 phases (the lift, the hold): vertices, and what the camera meets on the way to Mo's head and to the eyes
  const keep = { st: idol.S.state, t: idol.S.t, yaw: SIM.moYaw }, pts = [], bpts = [], shs = [], v = new THREE.Vector3(); SIM.moYaw = yaw; let moBlocked = 0, eyesBlocked = 0, moN = 0, dbgFace = null; const moSum = [0, 0, 0];
  for (let k = 0; k < 17; k++) { idol.S.state = k < 4 ? 'grab' : 'hold'; idol.S.t = k < 4 ? IDOL.lift * k / 3.2 : (IDOL.shakeDur + IDOL.cardAfter) * (k - 4) / 12; idol.place(); mo.update(FIXED_DT, moInfo()); mo.root.updateMatrixWorld(true); idol.root().updateMatrixWorld(true); shs.push(mo.shoulderWorld(0), mo.shoulderWorld(1));
    for (const root of [mo.root, idol.root()]) root.traverse((o) => { if (!o.isMesh || !o.geometry || !o.visible) return; if (root !== mo.root && o.name !== 'head' && o.name !== 'eyes') return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); pts.push([v.x, v.y, v.z]); if (root !== mo.root || !isLimb(o)) bpts.push([v.x, v.y, v.z]); if (root === mo.root) { moSum[0] += v.x; moSum[1] += v.y; moSum[2] += v.z; moN++; } } });
    const mh = partOf(mo.root, 'head'), ey = partOf(idol.root(), 'eyes'), c = new THREE.Vector3(cam.x, cam.y, cam.z);
    if (mh) { const h = firstHit(c, new THREE.Box3().setFromObject(mh).getCenter(new THREE.Vector3())); if (!h || !under(h.object, mo.root)) moBlocked++; }
    if (ey) { const t = faceTargets(), fh = faceHits(c, t); if (!seesFace(fh, t)) { eyesBlocked++; if (!dbgFace) dbgFace = ['head', 'eyeL', 'eyeR'].map((n) => fh[n] ? fh[n].object.name + ':' + fh[n].distToTarget.toFixed(2) : 'none').join(' '); } } }
  idol.S.state = keep.st; idol.S.t = keep.t; idol.S.fy = keep.fy; SIM.moYaw = keep.yaw; idol.place(); const mp = pts.filter((_, i) => i >= 0), cnt = moN || 1; return { pts, bpts, shs, moBlocked, eyesBlocked, dbgFace, moCentre: { x: moSum[0] / cnt, y: moSum[1] / cnt, z: moSum[2] / cnt } };
}
function beginCatchShot() {
  const I = idol.S.pos, fy0 = idol.S.fy, M = body.pos(), tc = new THREE.PerspectiveCamera(60, camera.cam.aspect, 0.1, 160), v = new THREE.Vector3(), tried = [];
  const fits = (pos, look, fov, pts, lim) => { tc.fov = fov; tc.updateProjectionMatrix(); tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(look.x, look.y, look.z); tc.updateMatrixWorld(true); for (const p of pts) { v.set(...p).project(tc); if (v.z > 1 || Math.abs(v.x) > lim || Math.abs(v.y) > lim) return false; } return true; };
  const openHits = (pos, look, fov) => { tc.fov = fov; tc.updateProjectionMatrix(); tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(look.x, look.y, look.z); tc.updateMatrixWorld(true); let n = 0;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { v.set(-0.8 + 1.6 * i / 4, -0.8 + 1.6 * j / 4, 0.5).unproject(tc).sub(tc.position).normalize().multiplyScalar(2.0); if (world.ray(pos, { x: v.x, y: v.y, z: v.z })) n++; } return n; };
  // 1. the direction: 12 rays around the pair at 1.8 m (8 m long); clear length of each; the lines of at least 4.5 m (+ the camera's radius), Mo's side first
  const o = { x: (I.x + M.x) / 2, y: I.y + SHOT2.y, z: (I.z + M.z) / 2 }, lines = [];
  for (let k = 0; k < SHOT2.rays; k++) { const b = k * 2 * Math.PI / SHOT2.rays, hit = world.ray(o, { x: Math.sin(b) * SHOT2.rayLen, y: 0, z: Math.cos(b) * SHOT2.rayLen }), L = hit ? hit.frac * SHOT2.rayLen : SHOT2.rayLen; lines.push({ k, bearing: b, clear: L }); }
  const wrap = (a) => { a %= 2 * Math.PI; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a; };
  const mine = fy0 - 35 * Math.PI / 180;                                    // Mo's side: the line that is 35 degrees to the Idol's right of its front (it faces Mo, the grabbing fist is its right)
  const byMine = (a, b) => Math.abs(wrap(a.bearing - mine)) - Math.abs(wrap(b.bearing - mine)), clearLines = lines.filter((l) => l.clear >= SHOT2.dist + SHOT2.camR).sort(byMine);
  let chosen = null; const keepFy = idol.S.fy;
  // 2. the Idol turned to present Mo, the camera on that line 25-40 degrees off its front
  outer: for (const psi of PLANT === 'facecover' ? [0] : [IDOL.outReach, -0.85, 0]) for (const dist of SHOT2.dists) for (const ln of lines.filter((l) => l.clear >= dist + SHOT2.camR).sort(byMine)) for (const off of SHOT2.offs) for (const side of [1, -1]) {
    const r = side * off * Math.PI / 180, fyT = ln.bearing + r; idol.S.fy = fyT; idol.setReach(psi);
    const F = idol.holdPivot(), C = { x: (I.x + F.x) / 2, z: (I.z + F.z) / 2 }, dir = { x: Math.sin(ln.bearing), z: Math.cos(ln.bearing) }, pos = { x: C.x + dir.x * dist, y: I.y + SHOT2.y, z: C.z + dir.z * dist };
    const inStone = world.overlap(pos, SHOT2.camR), headC = idol.partCentre('head'), eyesC = idol.partCentre('eyes'), mo0 = { x: F.x, y: F.y + 0.2, z: F.z }, rayHit = (t) => !!world.ray(pos, { x: t.x - pos.x, y: t.y - pos.y, z: t.z - pos.z });
    const heldInStone = world.overlap({ x: F.x, y: F.y - 0.4, z: F.z }, 0.55) || world.overlap(F, 0.45);                   // Mo is never held inside stone (a wall beside the Idol: the arm stays in)
    const row = { heldInStone, psi, dist, bearingDeg: Math.round(ln.bearing * 180 / Math.PI), offDeg: side * off, clearM: +ln.clear.toFixed(1), inStone, jolt: rayHit(eyesC) || rayHit(mo0) }; tried.push(row); if (inStone || row.jolt || heldInStone) continue;
    const yaw = Math.atan2(dir.x, dir.z), rd = moHoldReading(yaw, pos, { from: keepFy, d: wrap(fyT - keepFy), dur: SHOT2.turn }), mc = rd.moCentre, look = { x: (headC.x + mc.x) / 2, y: (headC.y + mc.y) / 2, z: (headC.z + mc.z) / 2 }; Object.assign(row, { moBlocked: rd.moBlocked, eyesBlocked: rd.eyesBlocked, face: rd.dbgFace });   // Mo's place is where his drawn body is on average over the lift and the hold Object.assign(row, { moBlocked: rd.moBlocked, eyesBlocked: rd.eyesBlocked, face: rd.dbgFace });
    if (rd.moBlocked || (PLANT !== 'facecover' && rd.eyesBlocked > 1)) continue;                  // the face (head centre and both eyes) is seen on at least 90% of the phases
    let fov = null; for (let f = 30; f <= SHOT2.maxFov; f++) if (fits(pos, look, f, rd.pts, 1 - 2 * SHOT2.margin - 0.015)) { fov = f; break; }
    if (fov == null) { tc.fov = SHOT2.maxFov; tc.updateProjectionMatrix(); tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(look.x, look.y, look.z); tc.updateMatrixWorld(true); let w = 0, wi = -1; rd.pts.forEach((p, i) => { v.set(...p).project(tc); const m = v.z > 1 ? 9 : Math.max(Math.abs(v.x), Math.abs(v.y)); if (m > w) { w = m; wi = i; } }); row.worstAt95 = +w.toFixed(2); row.worstPt = rd.pts[wi] && rd.pts[wi].map((x) => +x.toFixed(1)); row.cam = [pos.x, pos.y, pos.z].map((x) => +x.toFixed(1)); row.look = [look.x, look.y, look.z].map((x) => +x.toFixed(1)); }
    row.fov = fov; if (fov == null) continue; row.open = openHits(pos, look, fov); if (row.open > 6) continue;
    chosen = { psi, dist, bearing: ln.bearing, offDeg: side * off, fyT, pos, dir, look, fov, C, shs: rd.shs, pts: rd.pts }; break outer;
  }
  idol.S.fy = keepFy; idol.setReach(IDOL.outReach);
  if (!chosen) { const ln = clearLines[0] || lines[0], fyT = ln.bearing + 35 * Math.PI / 180; idol.S.fy = fyT; const F = idol.holdPivot(), C = { x: (I.x + F.x) / 2, z: (I.z + F.z) / 2 }, dir = { x: Math.sin(ln.bearing), z: Math.cos(ln.bearing) }; const headC = idol.partCentre('head'), mo0 = { x: F.x, y: F.y + 0.2, z: F.z }; idol.S.fy = keepFy;
    chosen = { bearing: ln.bearing, offDeg: 35, fyT, dir, C, fov: SHOT2.maxFov, noneClear: true, pos: { x: C.x + dir.x * SHOT2.dist, y: I.y + SHOT2.y, z: C.z + dir.z * SHOT2.dist }, look: { x: (headC.x + mo0.x) / 2, y: (headC.y + mo0.y) / 2, z: (headC.z + mo0.z) / 2 } }; }
  idol.setReach(chosen.psi != null ? chosen.psi : IDOL.outReach); idol.turnTo(chosen.fyT, SHOT2.turn); SIM.moYaw = Math.atan2(chosen.dir.x, chosen.dir.z);
  SIM.shot = { pos: chosen.pos, look: chosen.look, fov: chosen.fov, C: chosen.C, angleDeg: chosen.offDeg, bearingDeg: Math.round(chosen.bearing * 180 / Math.PI), dist: chosen.dist || SHOT2.dist, tried, noneClear: !!chosen.noneClear };
  if (!chosen.noneClear && chosen.shs && PLANT !== 'noenvelope') SIM.shot.env = fitEnvelope(chosen, I, keepFy);
  const sp = chosen.pos; SIM.cutAt = SIM.tick + SHOT2.cutTicks; key.position.set(sp.x, sp.y + 0.8, sp.z); key.target.position.set(chosen.C.x, I.y + 1.6, chosen.C.z); key.intensity = 2.4; SIM.catchWall = 0; hud.vignette(0);
}
// THE FLAIL ENVELOPE (H3 correction): during the hold the shot is not fitted to Mo's momentary box but to his torso with both arms swept through their whole 44 degree cones, with the
// camera's roll allowance (up to 4 degrees) inside the 8% margin. The cut still lands at the fitted distance (4.5 m on a clear still catch); from the hold's start the camera eases out along the
// same line, at the same angle and FOV, to the nearest distance that holds the envelope and is clear (not in stone, Jolt rays to the Idol's eyes and Mo's head clear, no stone within 2 m filling the view).
const isLimb = (o) => { for (let x = o; x; x = x.parent) if (/^(hand|foreArm|upperArm)/.test(x.name)) return true; return false; };   // an arm or a hand of Mo's
const ENV = { ease: 0.3, roll: 0.0698, rollNdc: 0.09, step: 0.25, maxDist: 11, armDeg: 44, hand: 0.28 };
function fitEnvelope(ch, I, keepFy) {
  const tc = new THREE.PerspectiveCamera(60, camera.cam.aspect, 0.1, 160), v = new THREE.Vector3();
  const dirs = [[0, -1, 0]]; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, sn = Math.sin(ENV.armDeg * Math.PI / 180), cs = Math.cos(ENV.armDeg * Math.PI / 180); dirs.push([sn * Math.cos(a), -cs, sn * Math.sin(a)]); }
  const env = []; for (const S of ch.shs) for (const d of dirs) for (const L of [0.62, 1.2 + ENV.hand]) env.push([S.x + d[0] * L, S.y + d[1] * L, S.z + d[2] * L]);
  idol.S.fy = ch.fyT; idol.setReach(ch.psi != null ? ch.psi : IDOL.outReach);
  const F = idol.holdPivot(), headC = idol.partCentre('head'), eyesC = idol.partCentre('eyes'), mo0 = { x: F.x, y: F.y + 0.2, z: F.z }, all = [...ch.pts, ...env];
  idol.S.fy = keepFy; idol.setReach(IDOL.outReach);
  const lim = 1 - 2 * SHOT2.margin - 0.015 - ENV.rollNdc; let best = null;
  for (let d = ch.dist; d <= ENV.maxDist; d += ENV.step) {
    const pos = { x: ch.C.x + ch.dir.x * d, y: I.y + SHOT2.y, z: ch.C.z + ch.dir.z * d }; tc.fov = ch.fov; tc.updateProjectionMatrix(); tc.position.set(pos.x, pos.y, pos.z); tc.lookAt(ch.look.x, ch.look.y, ch.look.z); tc.updateMatrixWorld(true);
    const ray = (t) => !!world.ray(pos, { x: t.x - pos.x, y: t.y - pos.y, z: t.z - pos.z }); if (world.overlap(pos, SHOT2.camR) || ray(eyesC) || ray(mo0) || ray(headC)) continue;
    let n = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { v.set(-0.8 + 1.6 * i / 4, -0.8 + 1.6 * j / 4, 0.5).unproject(tc).sub(tc.position).normalize().multiplyScalar(2.0); if (world.ray(pos, { x: v.x, y: v.y, z: v.z })) n++; } if (n > 6) continue;
    let ok = true; for (const p of all) { v.set(...p).project(tc); if (v.z > 1 || Math.abs(v.x) > lim || Math.abs(v.y) > lim) { ok = false; break; } }
    best = { pos, dist: d, fits: ok }; if (ok) break;
  }
  return best;
}
// First person, in the hold (H3 correction): the eye stays Mo's, moved a little off his head to his outer side (away from the holding arm) and up until a clear line to the Idol's head centre and
// both eyes is found (a first hit on the Idol's own head, never its raised arm or fist); it looks at the Idol's eyes. plant=fparm is the eye of the first pass (a step behind the head on the line from the Idol).
const FPEYE = { cands: null, k: -1, tc: null };
function fpHoldEye() {
  const head = mo.headWorld(), ey = partOf(idol.root(), 'eyes'), eb = new THREE.Box3().setFromObject(ey), look = eb.getCenter(new THREE.Vector3());
  if (PLANT === 'fparm') { const I = idol.S.pos, vx = head.x - I.x, vz = head.z - I.z, vl = Math.hypot(vx, vz) || 1; return { pos: { x: head.x + vx / vl * 1.7, y: head.y + 0.5, z: head.z + vz / vl * 1.7 }, look: idol.headWorld() }; }
  const lx = Math.cos(SIM.moYaw), lz = -Math.sin(SIM.moYaw), I = idol.S.pos, P = idol.catchPose().pivot, outer = ((head.x - P.x) * lx + (head.z - P.z) * lz) >= 0 ? 1 : -1, fy = idol.S.fy, rx = head.x - I.x, rz = head.z - I.z, rl = Math.hypot(rx, rz) || 1;
  const dirs = [[lx * outer, lz * outer], [-lx * outer, -lz * outer], [Math.sin(fy), Math.cos(fy)], [rx / rl, rz / rl]];   // Mo's outer side, his inner side, in front of the Idol's face, and a step behind Mo on the line from the Idol
  if (!FPEYE.cands) { FPEYE.cands = []; for (const up of [-0.2, 0.2, 0.6, 1.0]) for (const off of [0.3, 0.7, 1.2, 1.8]) for (let d = 0; d < 4; d++) FPEYE.cands.push({ up, off, d }); FPEYE.tc = new THREE.PerspectiveCamera(90, camera.cam.aspect, 0.1, 160); }
  const at = (c) => ({ x: head.x + dirs[c.d][0] * c.off, y: head.y + c.up, z: head.z + dirs[c.d][1] * c.off });
  const clear = (p) => { const c = new THREE.Vector3(p.x, p.y, p.z), t = faceTargets(); return seesFace(faceHits(c, t), t) && !world.overlap(p, 0.12); };
  // the view looks at the Idol's eyes, tipped down toward Mo's own hands as far as the Idol's eyes stay inside the frame (NDC 0.85), so a hand is in the picture: the stone monster above, the ape's flailing arms below
  const lookFor = (p) => { const tc = FPEYE.tc, v = new THREE.Vector3(), hs = mo.hands().map((h) => h.getWorldPosition(new THREE.Vector3())), hm = hs[0].clone().add(hs[1]).multiplyScalar(0.5); tc.aspect = camera.cam.aspect; tc.fov = camera.cam.fov; tc.updateProjectionMatrix(); tc.position.set(p.x, p.y, p.z);
    let best = null; for (const w of [0.8, 0.65, 0.5, 0.35, 0.2, 0]) { const l = look.clone().lerp(hm, w); tc.lookAt(l); tc.updateMatrixWorld(true); v.copy(look).project(tc); if (!(v.z < 1 && Math.abs(v.x) <= 0.85 && Math.abs(v.y) <= 0.85)) continue; let n = 0; for (const h of hs) { v.copy(h).project(tc); if (v.z < 1 && Math.abs(v.x) <= 0.95 && Math.abs(v.y) <= 0.95) n++; } if (!best || n > best.n) best = { l, n, w }; if (n === 2) break; }
    return best || { l: look.clone(), n: 0, w: 0 }; };
  // and the view is not the Idol's arm: of a 5 x 5 grid of view rays (NDC +-0.8) at most 9 meet its arm or fist
  const armHits = (p, l) => { const tc = FPEYE.tc; tc.aspect = camera.cam.aspect; tc.fov = camera.cam.fov; tc.updateProjectionMatrix(); tc.position.set(p.x, p.y, p.z); tc.lookAt(l); tc.updateMatrixWorld(true); let n = 0;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { rcast.setFromCamera({ x: -0.8 + 1.6 * i / 4, y: -0.8 + 1.6 * j / 4 }, tc); rcast.near = 0.05; rcast.far = 60; const h = rcast.intersectObjects(solidRoots(), true).find((x) => x.object.visible && x.object.isMesh); if (h && under(h.object, art.idol.root) && /^(arm|fist)/.test(h.object.name)) n++; } return n; };
  const okEye = (p) => clear(p) && armHits(p, lookFor(p).l) <= 9;
  let pick = FPEYE.k >= 0 && okEye(at(FPEYE.cands[FPEYE.k])) ? FPEYE.k : -1;
  if (pick < 0) { let best = -1, bs = -1; FPEYE.cands.forEach((c, k) => { const p = at(c); if (!okEye(p)) return; const sc = lookFor(p).n * 10 - c.off - c.up * 0.5; if (sc > bs) { bs = sc; best = k; } }); pick = best >= 0 ? best : Math.max(0, FPEYE.k); FPEYE.k = pick; }
  const pp = at(FPEYE.cands[pick]), lf = lookFor(pp); return { pos: pp, look: { x: lf.l.x, y: lf.l.y, z: lf.l.z } };
}
const timeScale = () => (SIM.catchWall >= 0 && SIM.catchWall < SLOW.wall ? SLOW.scale : 1);           // time runs at 0.3x for the first 0.4 s of the catch (wall-clock seconds)

// ---- drawing -------------------------------------------------------------------------------------------------------------------
let dbg = null;
if (DEBUG) {
  dbg = { rings: [0, 1].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.26, 28), new THREE.MeshBasicMaterial({ color: 0xF2A33A, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthTest: false })); m.renderOrder = 10; scene.add(m); return m; }),
    arrow: new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0xF2A33A, 0.35, 0.22), nav: idol.debug(scene),
    line: new LineSegments2(new LineSegmentsGeometry(), new LineMaterial({ color: 0xFFE9A8, linewidth: 5, depthTest: false, transparent: true })) };   // the Idol's corridor: bright, 5 px
  dbg.arrow.line.material.depthTest = false; dbg.arrow.cone.material.depthTest = false; dbg.arrow.renderOrder = 11; dbg.line.renderOrder = 11; scene.add(dbg.arrow, dbg.line);
}
const wallAhead = (B) => { const yw = input.yaw, h = world.ray({ x: B.x, y: B.y, z: B.z }, { x: Math.sin(yw) * 1.8, y: 0, z: Math.cos(yw) * 1.8 }); return !!(h && h.normal && Math.abs(h.normal.y) < 0.5); };   // a wall within 1.8 m dead ahead (the first-person eye eases up for it)
function render(dt = 1 / 60) {
  const B = body.pos();
  camera.update(dt, B, input.yaw, input.pitch, mo, hands.hands.some((h) => h.col && h.pin && Math.abs(h.pin.normal.y) < 0.5), idol.S.pos, wallAhead(B));
  hud.vignette(SIM.cue.vig || 0);
  mo.setFirstPerson(camera.S.fp && !camera.S.shot);
  look.followCamera(camera.cam);
  fx.update(dt);
  if (dbg) {
    for (let i = 0; i < 2; i++) { const h = hands.hands[i]; dbg.rings[i].visible = h.col; if (h.col) { dbg.rings[i].position.set(h.last.x, h.last.y, h.last.z); const n = h.pin ? h.pin.normal : { x: 0, y: 1, z: 0 }; dbg.rings[i].quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(n.x, n.y, n.z)); } }
    const pv = SIM.pushedV && SIM.sincePush < 0.1 ? SIM.pushedV : null; dbg.arrow.visible = !!pv;
    if (pv) { const l = Math.hypot(pv.x, pv.y, pv.z); dbg.arrow.position.set(B.x, B.y, B.z); dbg.arrow.setDirection(new THREE.Vector3(pv.x / l, pv.y / l, pv.z / l)); dbg.arrow.setLength(Math.max(0.5, l * 0.3), 0.35, 0.22); }
    const ip = idol.agentPos(); const pts = ip ? [ip, ...idol.corners()] : [], seg = []; for (let i = 0; i + 1 < pts.length; i++) seg.push(pts[i].x, pts[i].y + 0.2, pts[i].z, pts[i + 1].x, pts[i + 1].y + 0.2, pts[i + 1].z); if (seg.length) { dbg.line.geometry.setPositions(seg); dbg.line.visible = true; } else dbg.line.visible = false;
    const rs = renderer.getDrawingBufferSize(new THREE.Vector2()); dbg.line.material.resolution.set(rs.x, rs.y); dbg.nav.setResolution(rs.x, rs.y);
  }
  if (SIM.flail && SIM.held && idol.holding() && camera.S.fp) {            // H3, first person: Mo's eye in the hold (the third-person shot carries its own roll and shake in camera.js)
    const cp = idol.catchPose(), sw = cp ? cp.swing / (IDOL.swingDeg * Math.PI / 180) : 0, eye = fpHoldEye();
    camera.setHoldEye({ pos: eye.pos, look: eye.look, roll: Math.max(-ENV.roll, Math.min(ENV.roll, 0.05 * sw + 0.0195 * Math.sin(SIM.tick * 0.62))), k: 1 });
  } else if (camera.S.holdEye) camera.setHoldEye(null);
  hud.mash(SIM.mash, MASH.need, !!(SIM.flail && SIM.held && idol.holding()));
  renderer.render(scene, camera.cam);
  setHud();
}

// ---- the loop and the API ------------------------------------------------------------------------------------------------------
input.padHandlers && input.padHandlers({ padAt: hud.padAt });
input.onFirst = () => { if (round.S.phase === 'ready') { startRound(); } else if (round.S.phase === 'result' && round.S.t - (round.S.resultAt ?? 0) >= 0 && performance.now() - lastResultMs > GO_AGAIN_GUARD_MS) { restart(); } };
let lastResultMs = 0;
function restart() { reset(1, { start: true }); }
hud.els.start.addEventListener('pointerdown', () => { if (round.S.phase === 'ready') startRound(); });
hud.els.card.style.pointerEvents = 'auto'; hud.els.card.addEventListener('pointerdown', () => { if (performance.now() - lastResultMs > GO_AGAIN_GUARD_MS) restart(); });
hud.els.eye.addEventListener('pointerdown', (e) => { e.stopPropagation(); camera.toggle(); });
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); camera.resize(innerWidth / innerHeight); });
let lastModePhase = null;                                                  // B7: the 450 ms guard counts from the card's FIRST frame; setHud calls hud.mode('result') every frame, so stamping on every call kept the guard shut for as long as the card showed (plant=cardguard puts that back)
const origMode = hud.mode; hud.mode = (p, o) => { if (p === 'result' && (lastModePhase !== 'result' || PLANT === 'cardguard')) lastResultMs = performance.now(); lastModePhase = p; return origMode(p, o); };

reset(1, { start: false });
window.__MOSA_BOOT = window.__MOSA_BOOT || {};
let first = true;
const api = {
  reset(seed, o) { reset(seed, { start: o ? o.start !== false : true }); },
  load(r) { input.load(r); },
  step(n = 1) { for (let i = 0; i < n; i++) stepOnce(input.read(FIXED_DT)); },
  advance(ms) {                                                          // the film's clock: ms of WALL time, with the catch's slow-motion applied (a plain step(n) is game time)
    const stepsWanted = (ms / (1000 / 60)) * timeScale(); if (SIM.catchWall >= 0) SIM.catchWall += ms / 1000; SIM.acc += stepsWanted;
    while (SIM.acc >= 1 - 1e-6) { stepOnce(input.read(FIXED_DT)); SIM.acc -= 1; } render(ms / 1000);
  },
  handsScreen() {                                                        // both mittens projected through the CURRENT camera: x01 across, y01 down (0 = top), front = in front of the lens
    camera.cam.updateMatrixWorld(true); const v = new THREE.Vector3(); return mo.hands().map((h) => { h.getWorldPosition(v); const p = v.clone().project(camera.cam); return { x01: (p.x + 1) / 2, y01: (1 - p.y) / 2, front: p.z < 1 }; });
  },
  art, scene, partOf, under, firstHit, seesEyes, faceTargets, faceHits, seesFace, fxSheds: () => fx.sheds(), renderer, SHOT, IDOL, CUE, SLOW, timeScale, shot: () => SIM.shot, cue: () => SIM.cue, sfxLog: () => sfxLog, key,
  render, trace(on) { SIM.trace = !!on; if (on) SIM.tr = []; }, traceData: () => SIM.tr,
  tap() { startRound(); }, restart, press() { input.latch = 1; }, flail: () => SIM.flail, flailLog(on) { SIM.flog = on ? [] : null; return SIM.flog; }, flogData: () => SIM.flog, MASH,
  weight() { const mem = performance.memory ? performance.memory.usedJSHeapSize : 0, px = renderer.domElement.width * renderer.domElement.height, ss = look.sun.shadow.mapSize.x, i = renderer.info.memory; return { heapMB: mem / 1048576, gpuMB: (px * 4 * 3 + ss * ss * 4 + i.textures * 1024 * 1024 * 0.5 + i.geometries * 0.05 * 1048576) / 1048576, pixels: px, shadow: ss, pr: PR, textures: i.textures, geometries: i.geometries }; },
  setPose(p) { body.reset(p); hands.reset(p); },                            // test helpers (walls place Mo to measure one thing)
  holdMo(p) { SIM.hold = p; },
  hudBoxes: () => hud.boxes(), fxCount: () => fx.count(), world, gait, hands, idol, round, camera, mo, hud, input, SIM,
  state() {
    const B = body.pos(), v = body.vel(), ip = idol.S.pos;
    return { tick: SIM.tick, t: round.S.t, phase: round.S.phase, result: round.S.result, resultAt: round.S.resultAt, body: { pos: B, vel: v }, grounded: gait.st.grounded,
      hands: hands.hands.map((h) => ({ pos: { ...h.last }, planted: h.col })), idol: { pos: { ...ip }, state: idol.S.state, pounds: idol.S.pounds }, arms: { deg: [...mo.arm.deg], clamped: [...mo.arm.clamped] },
      stamina: gait.st.stamina, hashes: SIM.hashes, hash: SIM.hash, held: SIM.held, events: SIM.events, plant: PLANT, mash: SIM.mash, safe: SIM.safe, tumbling: !!SIM.tumble, escapes: SIM.escapes || 0, escapedAt: SIM.escapedAt ?? null, fistAtEscape: SIM.fistAtEscape || null, grabAt: SIM.grabAt };
  },
};
window.__game = api; window.__step = (ms) => { api.step(Math.max(1, Math.round(ms / (1000 / 60)))); api.render(); };
if (!TEST) {
  let acc = 0, last = performance.now();
  const frame = (now) => {
    let dt = Math.min(0.1, (now - last) / 1000); last = now;
    const slow = timeScale(); acc += dt * slow; if (SIM.catchWall >= 0) SIM.catchWall += dt;
    while (acc >= FIXED_DT) { const r = input.read(FIXED_DT); if (round.S.phase === 'running' || round.S.phase === 'ready' || (round.S.phase === 'result' && SIM.held)) stepOnce(r); acc -= FIXED_DT; }
    render(dt);
    if (first) { first = false; window.__MOSA_BOOT.ok = true; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
} else { render(); window.__MOSA_BOOT.ok = true; }
window.__gameReady = true;
if (Q.has('route')) { const spec = await (await fetch(BASE + 'tests/route.json')).json(); api.reset(1); api.load(spec); }
