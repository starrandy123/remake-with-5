// the playable loop on index.html: aim by dragging, zoom, fire at the animal under the crosshair, and the beat plays (slash, beam, banner, catch, capsule
// reveal with the odds roll, pop); the new pet walks into the back-yard pen shown in a picture-in-picture. Reuses the stage's modules; nothing is forked.
import * as THREE from 'three';
import { CAMERA, CANYON } from './config.js';
import { fireShot, updateBars, barsOut } from './shot.js';
import { showBanner, hideBanner, updateBanner } from './banner.js';
import { makeCatch } from './catch.js';
import { initReveal, playReveal } from './reveal.js';
import { makePen } from './pen.js';
import { buildYard } from './yard.js';
import { makeBlast, BLAST_LEN } from './blast.js';
import { Animal, buildTemplate } from './animals.js';
import { brickOf, easeInOut, clamp01 } from './debris.js';

const D2R = THREE.MathUtils.degToRad;
const RANGE_M = Math.abs(CANYON.rangeMarker.z);          // the RANGE LIMIT marker's distance: beyond it a shot is refused
const REV_YAW = D2R(12), REV_DIST = 4.6;
const CAPSULE = new THREE.Vector3(CAMERA.x - REV_DIST * Math.sin(REV_YAW), 0, CAMERA.z - REV_DIST * Math.cos(REV_YAW));
const PEN = { cx: 3.8, cz: 10, side: 4 };
const PEN_CAM = new THREE.Vector3(-3.4, 4.4, 8.6);
const ODDS = [2, 3, 5, 8, 12, 20, 50];
const SIZE_OF = (n) => (n <= 3 ? 'BIG' : n <= 8 ? 'LARGE' : n <= 20 ? 'HUGE' : 'GIANT');
const RATE = { chick: 6, pig: 5, fox: 8, cow: 9, horse: 12 };
const MULT = (n) => (n >= 50 ? 4 : n >= 12 ? 3 : n >= 5 ? 2 : 1);
const ZONE = (d) => (d < CANYON.zone2 ? 'Meadow' : d < CANYON.zone3 ? 'Blossom' : 'Haze');
// capsules for the animals that have none of their own: the fox's shell, recoloured
const RECOLOUR = { pig: { '#ee5800': '#f59ab8', '#610f1b': '#b04a6a' }, cow: { '#ee5800': '#f5f5f5', '#610f1b': '#222222', '#f2e6b8': '#e4e4e4' }, horse: { '#ee5800': '#9a5a2a', '#610f1b': '#3a2210', '#f2e6b8': '#d9b98a' } };

export function attachPlay({ scene, camera, renderer, A, rng, sim, limitLabel, vox }) {
  for (const [k, map] of Object.entries(RECOLOUR)) vox[k] = { voxel: vox.fox.voxel, cells: vox.fox.cells.map(([i, j, l, hex]) => [i, j, l, map[hex] || hex]) };
  initReveal({ scene, camera, rng, brickAsset: A.voxel_brick, vox });
  buildYard(scene, A);
  const blast = makeBlast({ scene, camera, A });
  const pen = makePen(scene, A, rng, PEN, { lookFrom: PEN_CAM }); pen.setVisible(false);
  const tpl = {};
  const aim = { yaw: D2R(CAMERA.yawDeg), pitch: D2R(CAMERA.pitchDeg) };
  let zoomOn = false, zoomT = 0, now = 0, seq = null, pipUntil = -1;
  const respawns = [], toastState = { text: '', until: -1 };
  const pipCam = new THREE.PerspectiveCamera(38, 1.6, 0.1, 900); pipCam.position.copy(PEN_CAM); pipCam.lookAt(PEN.cx, 0.7, PEN.cz + 1.5);
  const banner = document.getElementById('banner');

  // ---- DOM: crosshair, toast, buttons, the picture-in-picture frame
  const css = document.createElement('style');
  css.textContent = `
  #xhair{position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;pointer-events:none;z-index:2}
  #xhair:before,#xhair:after{content:"";position:absolute;background:#fff;box-shadow:0 0 0 1.5px #111}
  #xhair:before{left:11px;top:2px;width:4px;height:22px}#xhair:after{top:11px;left:2px;height:4px;width:22px}
  #toast{position:fixed;left:0;right:0;top:34vh;text-align:center;font-family:"Lilita One",sans-serif;font-size:7vh;color:#ff5a4d;pointer-events:none;z-index:6;opacity:0;-webkit-text-stroke:0.014em #111;paint-order:stroke fill;text-shadow:0 .05em 0 #111,.04em 0 0 #111,-.04em 0 0 #111,0 -.04em 0 #111}
  .pbtn{position:fixed;z-index:7;width:max(84px,11vh);height:max(84px,11vh);border-radius:50%;border:0;font-family:"Lilita One",sans-serif;font-size:max(20px,2.8vh);color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;box-shadow:0 .5vh 0 rgba(0,0,0,.45),inset 0 0 0 .6vh rgba(255,255,255,.35);text-shadow:0 .2vh 0 rgba(0,0,0,.5)}
  #btnShoot{right:max(18px,2vh);bottom:max(22px,3vh);background:#ee3b3b}
  #btnZoom{right:calc(max(18px,2vh) + max(84px,11vh) + max(14px,1.6vh));bottom:max(22px,3vh);background:#2f86f0}
  #btnZoom.on{background:#1f5fb8;box-shadow:0 .2vh 0 rgba(0,0,0,.45),inset 0 0 0 .6vh #fff}
  #pipFrame{position:fixed;z-index:3;border:4px solid #fff;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;display:none}
  #hud{z-index:5}
  #stage,#stage canvas{touch-action:none}`;
  document.head.appendChild(css);
  const mk = (tag, id, text, cls) => { const e = document.createElement(tag); e.id = id; if (text) e.textContent = text; if (cls) e.className = cls; document.body.appendChild(e); return e; };
  const xhair = mk('div', 'xhair'); const toastEl = mk('div', 'toast'); const pipFrame = mk('div', 'pipFrame');
  const btnShoot = mk('button', 'btnShoot', 'SHOOT', 'pbtn'), btnZoom = mk('button', 'btnZoom', 'ZOOM', 'pbtn');
  const toast = (text, secs = 1.2) => { toastState.text = text; toastState.until = now + secs; toastEl.textContent = text; };

  const baseFov = () => (camera.aspect < 1 ? Math.min(100, CAMERA.fovDeg + (1 - camera.aspect) * 55) : CAMERA.fovDeg);
  const clampAim = () => { aim.yaw = THREE.MathUtils.clamp(aim.yaw, D2R(-35), D2R(35)); aim.pitch = THREE.MathUtils.clamp(aim.pitch, D2R(-20), D2R(8)); };
  const tplOf = (kind) => (tpl[kind] ||= buildTemplate(A['animal_' + kind]));

  // ---- shooting
  function pick() {
    camera.updateMatrixWorld(true);
    const o = camera.position, dir = camera.getWorldDirection(new THREE.Vector3());
    let best = null;
    for (const a of sim.animals) {
      if (!a.group.visible) continue;
      const c = a.group.position.clone(); c.y += a.height * 0.5;
      const v = c.clone().sub(o), t = v.dot(dir); if (t < 1) continue;
      const d = v.clone().addScaledVector(dir, -t).length(), r = 0.45 + a.height * 0.3 + 0.03 * t;
      if (d < r && (!best || t < best.t)) best = { a, t };
    }
    return best;
  }
  function shoot() {
    if (seq) return;
    const o = camera.position, best = pick();
    if (!best) { toast('NOTHING IN SIGHT'); return; }
    const dist = Math.hypot(best.a.group.position.x - o.x, best.a.group.position.z - o.z);
    if (dist > RANGE_M) { toast('RANGE LIMIT'); return; }
    const a = best.a, head = a.group.position.clone(); head.y += a.height * 0.55;
    a.tag && (a.tag.visible = false); a.marker && (a.marker.visible = false);
    const finals = Math.floor(Math.pow(rng(), 1.6) * ODDS.length), final = ODDS[finals];
    const ticks = [0, 1, 2].map(() => ODDS[Math.floor(rng() * ODDS.length)]);
    seq = { a, t0: now, hit: now + 0.3, rev: now + BLAST_LEN, final, ticks, size: SIZE_OF(final), rate: RATE[a.kind] * MULT(final), fire: fireShot(scene, camera, null, head, now, { quad: false }), catchFx: null, reveal: null, pet: null, pop: null, zone: ZONE(dist) };
    blast.start(now); showBanner(now + 0.45, seq.zone, { big: true }); banner.style.opacity = '0'; limitLabel && (limitLabel.visible = false);
  }
  function startReveal() {
    const s = seq;
    s.reveal = playReveal(s.a.kind, CAPSULE, now, () => {
      const p = new Animal(s.a.kind, tplOf(s.a.kind), { x: CAPSULE.x, z: CAPSULE.z, zone: { x: 0, z: 0, rx: 0, rz: 0 } }, rng, {});
      p.state = 'idle'; p.timer = 1e9; p.yaw = 0; p.group.rotation.y = 0; scene.add(p.group); s.pet = { p, born: now }; s.pop = now;
    }, { ticks: s.ticks, final: s.final, size: s.size });
  }
  function finish() {
    const s = seq; scene.remove(s.pet.p.group);
    if (pen.pets.length < 6) {
      const mx = Math.max(A['animal_' + s.a.kind].size.x, A['animal_' + s.a.kind].size.z);
      pen.addPet(s.a.kind, { name: s.a.kind[0].toUpperCase() + s.a.kind.slice(1), size: s.size, rate: s.rate }, now, pen.pets.length, { fit: Math.min(1, 1.1 / mx) });
      pipUntil = now + 2.5;
    } else toast('PEN FULL', 1.6);
    respawns.push({ a: s.a, at: now + 5 }); seq = null;
  }

  // ---- input: drag to aim (the view follows the finger), a tap or click with no drag fires, right mouse / Z / S zooms, Space / Enter fires
  const el = renderer.domElement; let drag = null;
  const radPerPx = () => (camera.fov * Math.PI / 180) / innerHeight;
  el.addEventListener('pointerdown', (e) => { if (e.button === 2) { zoomOn = !zoomOn; return; } drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } });
  el.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (!seq) { aim.yaw += dx * radPerPx(); aim.pitch += dy * radPerPx(); clampAim(); }
  });
  const up = (e) => { if (drag && drag.id === e.pointerId) { const tap = drag.moved < 8 && e.button === 0 && e.type === 'pointerup'; drag = null; if (tap) shoot(); } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.code === 'KeyZ' || e.code === 'KeyS') zoomOn = !zoomOn; else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); shoot(); } });
  for (const b of [btnShoot, btnZoom]) b.addEventListener('pointerdown', (e) => e.stopPropagation());
  btnShoot.addEventListener('click', shoot); btnZoom.addEventListener('click', () => { zoomOn = !zoomOn; });
  window.__play = { get pets() { return pen.pets.length; }, get busy() { return !!seq; }, get toast() { return now < toastState.until ? toastState.text : ''; }, get zoom() { return zoomOn; }, get revealRan() { return !!(seq && seq.reveal) || revealRuns > 0; }, get runs() { return revealRuns; },
    screenOf(i) { const a = sim.animals[i], v = a.group.position.clone(); v.y += a.height * 0.5; v.project(camera); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, dist: Math.hypot(a.group.position.x - camera.position.x, a.group.position.z - camera.position.z) }; },
    get pip() { return now < pipUntil; }, probe() { const b = pick(); return b ? { i: sim.animals.indexOf(b.a), dist: Math.hypot(b.a.group.position.x - camera.position.x, b.a.group.position.z - camera.position.z) } : null; }, buttons: () => [btnShoot, btnZoom].map((b) => b.getBoundingClientRect().toJSON()) };
  let revealRuns = 0;

  const rectOf = () => { const w = Math.max(170, Math.min(innerWidth * 0.3, 360)), h = w * 0.62; return { x: innerWidth - w - 14, y: innerHeight - h - Math.max(84, innerHeight * 0.11) - Math.max(22, innerHeight * 0.03) - 20, w, h }; };

  return {
    step(dt, clock) {
      now = clock;
      for (const a of sim.animals) { if (!(seq && seq.a === a)) a.update(dt); a.updateLabels(camera, now); }
      for (let i = respawns.length - 1; i >= 0; i--) if (now >= respawns[i].at) { const a = respawns.splice(i, 1)[0].a; a.group.visible = true; a.group.scale.setScalar(1); a.group.traverse((o) => { if (o.isMesh && o.material.emissive) o.material.emissive.setRGB(0, 0, 0); }); a.tag && (a.tag.visible = true); a.marker && (a.marker.visible = true); }
      if (seq) {
        const s = seq;
        s.fire.update(now);
        if (!s.catchFx && now >= s.hit) s.catchFx = makeCatch(scene, brickOf(A.voxel_brick), rng, s.a, s.hit);
        if (s.catchFx && !s.catchFx.done) s.catchFx.update(now, dt);
        if (!s.reveal && now >= s.rev) { startReveal(); revealRuns++; }
        if (s.reveal) s.reveal.update(now, dt);
        if (now >= s.rev + 0.15) hideBanner(now);
        if (s.pop != null && now >= s.pop + 0.5) barsOut(s.pop + 0.5);
        if (s.pet) { const t = now - s.pet.born; s.pet.p.group.scale.setScalar(1.6 * (0.3 + 0.7 * (1 - Math.pow(1 - clamp01(t / 0.25), 3)))); s.pet.p.group.position.y = Math.abs(Math.sin(t * 6)) * 0.04; }
        if (s.pop != null && now >= s.pop + 0.9 && s.reveal.done) finish();
      } else { limitLabel && (limitLabel.visible = true); }
      if (!seq) banner.style.opacity = String(Math.min(1, +banner.style.opacity + dt * 3));
      // zoom eases; during a sequence the view relaxes after the hit
      const target = zoomOn && !(seq && now >= seq.hit) ? 1 : 0;
      zoomT += (target - zoomT) * (1 - Math.exp(-dt * 9)); if (!seq && !zoomOn && zoomT < 0.001) zoomT = 0;
      let yaw = aim.yaw, pitch = aim.pitch;
      if (seq) {
        const capPitch = -(Math.atan2(CAMERA.eye - 1.28, REV_DIST) - 0.08 * D2R(baseFov()));
        const sw = easeInOut((now - seq.hit) / 0.6), back = seq.pop != null ? easeInOut((now - seq.pop - 0.3) / 0.6) : 0;
        yaw = THREE.MathUtils.lerp(THREE.MathUtils.lerp(aim.yaw, REV_YAW, sw), aim.yaw, back); pitch = THREE.MathUtils.lerp(THREE.MathUtils.lerp(aim.pitch, capPitch, sw), aim.pitch, back) + seq.fire.kick;
      }
      camera.fov = THREE.MathUtils.lerp(baseFov(), baseFov() * 0.4, zoomT); camera.updateProjectionMatrix();
      if (blast.cameraActive(now)) blast.applyCamera(now, baseFov()); else { camera.position.set(CAMERA.x, CAMERA.eye, CAMERA.z); camera.rotation.set(pitch, yaw, 0); camera.updateMatrixWorld(true); }
      blast.update(now);
      btnZoom.classList.toggle('on', zoomOn); xhair.style.display = seq ? 'none' : 'block';     // no crosshair on the capsule
      const pip = now < pipUntil; pen.setVisible(pip);
      if (pip) { const r = rectOf(); pipCam.aspect = r.w / r.h; pipCam.updateProjectionMatrix(); pipFrame.style.cssText = `display:block;left:${r.x}px;top:${r.y}px;width:${r.w - 8}px;height:${r.h - 8}px`; pen.update(now, pipCam, dt, r); } else { pipFrame.style.display = 'none'; pen.update(now, camera, dt); }
      updateBars(now); updateBanner(now);
      toastEl.style.opacity = now < toastState.until ? '1' : '0';
    },
    render() {
      renderer.render(scene, camera);
      if (now < pipUntil) {
        const r = rectOf();
        renderer.setScissorTest(true); renderer.setViewport(r.x, innerHeight - r.y - r.h, r.w, r.h); renderer.setScissor(r.x, innerHeight - r.y - r.h, r.w, r.h);
        renderer.render(scene, pipCam);
        renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
      }
    },
  };
}
