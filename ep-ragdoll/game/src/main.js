// DUMMY RUN main: the loop, the state, window.__DR (the walls' hooks), __MOSA_BOOT.ok on the first painted frame.
// B's modules (render / dressing / hud / fx / camera) are used when their files exist; ?plain=1 forces the plain fallback here.
import * as THREE from 'three';
import { createPhysics, advance, stepOnce } from './physics.js';
import { createStage } from './stage.js';
import { createDummy } from './dummy.js';
import { Run, ZONES } from './run.js';
import { LIMBS } from './ragdoll.js';
import { PHYS, TIMING } from './layout.js';

const qs = new URLSearchParams(location.search);
const PLAIN = qs.has('plain'), MANUAL = qs.has('manual'), FILM = qs.has('film'), UNBOUND = qs.get('plant') === 'unbound';   // ?plant=unbound: W5's plant, the red button's handler not bound
window.__MOSA_BOOT = window.__MOSA_BOOT || {};
const optional = async (name) => { if (PLAIN) return null; try { return await import(name); } catch (e) { if (!/Failed to fetch|error loading|Importing a module script failed|404|Unexpected token/i.test(String(e && e.message))) console.warn('[DR] ' + name + ':', e && e.message); return null; } };

async function boot() {
  const canvas = document.getElementById('c');
  const P = await createPhysics();
  const stage = createStage(P);
  const person = createDummy();
  const run = new Run({ P, stage, person, rest: person.rest });
  const [R, D, H, F, K] = await Promise.all([optional('./render.js'), optional('./dressing.js'), optional('./hud.js'), optional('./fx.js'), optional('./camera.js')]);

  // ---- the scene: B's renderer if it exists, else a plain one (sun, sky colour, shadows)
  let rr;
  if (R && R.createRenderer) rr = R.createRenderer(canvas);
  else {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: qs.has('keep') });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9; renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x7db8ee); scene.fog = new THREE.Fog(0xbcd8f0, 60, 160);
    scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x7a9a5a, 0.9));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.position.set(18, 30, -10); sun.target.position.set(0, 5, 8); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 80; sun.shadow.bias = -0.0004;
    scene.add(sun, sun.target);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
    rr = { renderer, scene, camera, render() { renderer.render(scene, camera); }, resize() { renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false); camera.aspect = (canvas.clientWidth || innerWidth) / (canvas.clientHeight || innerHeight); camera.updateProjectionMatrix(); } };
  }
  rr.scene.add(stage.root); rr.scene.add(person.root);
  if (D && D.dress) D.dress(rr.scene, stage.root);
  const hud = H && H.createHUD ? H.createHUD(document.getElementById('hud')) : null;
  const fx = F && F.createFX ? F.createFX(rr.scene, rr.camera) : null;
  const rig = K && K.createCameraRig ? K.createCameraRig(rr.camera, canvas) : null;

  // ---- the HUD (B's) wired to the run: chart + status every frame, the bubble over the head, press / reset / slow-mo, fx on hits and the pop
  const plainHud = document.getElementById('plainhud');
  let bubbleUntil = 0, bubbleOn = false, slow = false, hinted = false;
  const sayNow = (text, dur) => { bubbleUntil = run.tw + dur; bubbleOn = true; if (hud) hud.say(text, 0); else if (plainHud) { plainHud.textContent = text; plainHud.style.opacity = 1; } };
  const sayOff = () => { bubbleOn = false; if (hud) hud.say(''); else if (plainHud) plainHud.style.opacity = 0; };
  const jvTag = document.getElementById('jvtag');
  const tag = () => { if (!jvTag) return; jvTag.style.display = jointsOn ? 'block' : 'none'; const loose = !!run.ragdoll; jvTag.dataset.s = loose ? 'loose' : 'locked'; jvTag.textContent = loose ? 'JOINTS LOOSE  (ball sockets)' : 'JOINTS LOCKED  (stiff motors)'; };
  run.on((e) => {
    if (e.type === 'say') sayNow(e.text, e.dur);
    if (e.type === 'hit' && fx && !jointsOn) fx.hit(e.pos, e.size);   // no hit ring over the dummy while the joint view is on (it covers the cones)
    if (e.type === 'pop' && fx) fx.pop(e.pos);
    if (e.type === 'status' && hud) hud.setStatus(e.status);
    if (e.type === 'press') { if (hud) { hud.hint(false); hud.flashPress && hud.flashPress(); } if (fx && fx.armAudio) fx.armAudio(); }
    if (e.type === 'kick') { if (fx && fx.addTrauma) fx.addTrauma(0.35); tag(); }
    if (e.type === 'reset') { sayOff(); if (rig && rig.reset) rig.reset(); hinted = false; if (hud) { hud.setStatus('STABLE'); hud.setZones(run.zones); hud.hint(false); } tag(); }
  });
  const doReset = () => run.reset((run.seed % 1000) + 1, { drop: true });
  const doSlow = () => { slow = !slow; P.timeScale = slow ? 0.25 : 1; if (hud && hud.setSlow) hud.setSlow(slow); };
  if (hud && !UNBOUND) { hud.onPress(() => run.press()); hud.onReset(doReset); hud.onSlow(doSlow); }
  addEventListener('keydown', (e) => { if (e.key === 'j' || e.key === 'J') toggleJoints(); if (e.key === ' ' || e.key === 'Enter') run.press(); if (e.key === 'r' || e.key === 'R') doReset(); if (e.key === 's' || e.key === 'S') doSlow(); });
  addEventListener('pointerdown', () => { if (F && F.armAudio) F.armAudio(); }, { once: true });
  let jointsOn = false;
  const toggleJoints = (on) => { jointsOn = on == null ? !jointsOn : on; person.jointView.set(jointsOn); person.jointView.loosen(!!run.ragdoll); tag(); };
  if (qs.get('joints') === '1') toggleJoints(true);
  const headAt = new THREE.Vector3(), headObj = person.root.getObjectByName('head');

  // ---- the fallback camera: frame 1 = the dummy upper-left on the plate, the stairs falling away to the lower right; follow in a run
  const cam = rr.camera, lookAt = new THREE.Vector3(), camPos = new THREE.Vector3();
  const FRAME1 = { pos: new THREE.Vector3(8.5, 14.5, -11), look: new THREE.Vector3(-0.8, 9.2, 3.5) };
  camPos.copy(FRAME1.pos); lookAt.copy(FRAME1.look);
  const setCamera = (dt) => {
    if (rig && !qs.has('plaincam')) { rig.update(dt, run.pelvis || new THREE.Vector3(0, 12.5, -1.6), !!run.ragdoll); return; }
    let tp = FRAME1.pos, tl = FRAME1.look;
    if (qs.get('cam') === 'joints') { const w = person.root.position; tp = new THREE.Vector3(w.x + 2.6, w.y + 1.1, w.z - 0.2); tl = new THREE.Vector3(w.x, w.y + 0.95, w.z - 0.2); }
    else if (run.ragdoll && qs.get('cam') !== 'frame1') { const p = run.pelvis; tp = new THREE.Vector3(p.x + 2.5, p.y + 6, p.z - 8); tl = p.clone().add(new THREE.Vector3(0, 0.2, 2.5)); }
    const k = 1 - Math.exp(-3.5 * dt);
    camPos.lerp(tp, k); lookAt.lerp(tl, k); cam.position.copy(camPos); cam.lookAt(lookAt);
  };

  let painted = false, last = performance.now();
  const frame = (realDt, simulated = true) => {
    if (!MANUAL && !FILM && simulated) advance(P, realDt, (dt) => run.pre(dt), (dt) => run.post(dt));
    setCamera(realDt);
    rr.scene.updateMatrixWorld(true);
    if (hud) {
      hud.setZones(run.zones);
      if (bubbleOn && run.tw >= bubbleUntil) sayOff();
      if (bubbleOn) { headObj.getWorldPosition(headAt); headAt.y += 0.35; const p = headAt.project(rr.camera); hud.placeBubble((p.x * 0.5 + 0.5) * canvas.clientWidth, (-p.y * 0.5 + 0.5) * canvas.clientHeight); }
      if (!hinted && run.state === 'idle' && run.tw > TIMING.hintAfter) { hinted = true; hud.hint(true); }
    } else if (bubbleOn && run.tw >= bubbleUntil) sayOff();
    if (fx) fx.update(realDt);
    rr.render(realDt);
    if (!painted) { painted = true; requestAnimationFrame(() => { window.__MOSA_BOOT.ok = true; window.__DR.painted = true; }); }
  };
  const loop = (now) => { const dt = (now - last) / 1000; last = now; frame(dt); requestAnimationFrame(loop); };
  rr.resize(); addEventListener('resize', () => rr.resize());

  // ---- window.__DR: the walls' hooks (deterministic: step by simulated ticks, never by wall clock)
  const q = new THREE.Quaternion();
  window.__DR = {
    P, run, stage, person, hud, rr, painted: false, ZONES,
    tick(n = 1) { for (let i = 0; i < n; i++) run.tick(); },
    seconds(s) { const n = Math.round(s * PHYS.hz / P.timeScale); for (let i = 0; i < n; i++) run.tick(); },
    render(dt = 0.12) { frame(dt); },
    press() { return run.press(); }, reset(seed) { run.reset(seed); }, rig, fx, doReset, doSlow,
    counts() { return run.ragdoll ? run.ragdoll.counts() : { bodies: 0, dynamic: 0, constraints: 0 }; },
    boneQuat(name) { person.bones[name].updateWorldMatrix(true, false); return person.bones[name].getWorldQuaternion(q).toArray(); },
    measure() { return run.ragdoll ? run.ragdoll.measure() : []; },
    state() { return run.state; }, summary() { return run.summary(); },
    pelvis() { const p = run.pelvis; return p ? [p.x, p.y, p.z] : null; },
    joints(on) { toggleJoints(on); },
    // the deepest any part's centre sits inside a logical solid (step, rail, deck, trap), in metres
    penetration() {
      if (!run.ragdoll) return 0;
      let worst = 0; const c = new THREE.Vector3(), qi = new THREE.Quaternion();
      for (let i = 0; i < run.ragdoll.parts.length; i++) {
        c.copy(run.ragdoll.bodyState(i).pos);
        for (const s of stage.solids()) {
          if (s.name === 'plate' && run.kickT != null && run.kickT < 0.05) continue;
          const l = c.clone().sub(s.center).applyQuaternion(qi.copy(s.q).invert());
          let d;
          if (s.kind === 'box') d = Math.min(s.half.x - Math.abs(l.x), s.half.y - Math.abs(l.y), s.half.z - Math.abs(l.z));
          else d = Math.min(s.hh - Math.abs(l.y), s.r - Math.hypot(l.x, l.z));   // cylinders: local Y is the axis (after the part's own rotation)
          if (s.name === 'hammerHead') { const ll = c.clone().sub(s.center).applyQuaternion(qi.copy(s.q).invert()); d = Math.min(s.hh - Math.abs(ll.y), s.r - Math.hypot(ll.x, ll.z)); }
          if (d > worst) worst = d;
        }
      }
      return worst;
    },
    // one whole seeded run: wait `pressAt` s of world time, press, step until rest (max 16 s after the kick), report
    simulate(seed, pressAt, maxAfterKick = 16) {
      run.reset(seed); this.seconds(pressAt); run.press();
      let maxPen = 0, rot = 0, tStairs = 0, vsum = 0, nSt = 0, fast = 0, hit0 = 0;
      for (let i = 0; i < 60 * (pressAt + 1 + maxAfterKick) && run.state !== 'rest'; i++) {
        run.tick(); if (run.ragdoll && i % 2 === 0) maxPen = Math.max(maxPen, this.penetration());
        if (run.ragdoll && run.pelvis.z < 19.8) { const w = (run.ragdoll.angVel(0).length() + run.ragdoll.angVel(1).length()) / 2; rot += w * P.h * P.timeScale; tStairs += P.h * P.timeScale; const sp = run.ragdoll.vel(0).length(); vsum += sp; nSt++; if (sp > 6) fast++; }
      }
      const s = run.summary(); s.maxPenetration = maxPen; s.rotDeg = rot * 180 / Math.PI; s.tStairs = tStairs; s.vMean = nSt ? vsum / nSt : 0; s.fastFrac = nSt ? fast / nSt : 0; s.hitsStairs = run.hitEvents; s.joints = this.measure(); s.pelvis = this.pelvis(); return s;
    },
  };
  window.__DR.painted = false;
  // FILM MODE (?film=1): the real-time loop is off; the film tool steps exact fixed 1/60 frames. Same seed + same step counts = same frames.
  if (FILM) {
    window.__film = {
      reset(seed = 1) { run.reset(seed); P.acc = 0; frame(1 / 60, false); },
      press() { return run.press(); },
      step(n = 1) { for (let i = 0; i < n; i++) run.tick(); frame(n * P.h, false); return run.state; },
      state() { return { state: run.state, tw: run.tw, kickT: run.kickT, popT: run.popT, status: run.status, zones: { ...run.zones }, pelvis: run.pelvis ? run.pelvis.toArray() : null, hammer: stage.state.hammer, seed: run.seed }; },
    };
    frame(1 / 60, false);
  } else if (!MANUAL) requestAnimationFrame((t) => { last = t; loop(t); }); else { frame(0.0001); requestAnimationFrame(() => {}); }
  document.documentElement.dataset.ready = '1';
}
boot().catch((e) => { console.error('[DR] boot failed', e); window.__DR_ERROR = String(e && e.stack || e); });
