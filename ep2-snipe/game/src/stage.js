// the stage: the shot -> catch -> reveal -> pen beat on its own. ?film=1 = deterministic, window.__step(dt) advances the clock (as in main.js).
import * as THREE from 'three';
import './style.css';
import P from '../palette.json';
import { CAMERA, FOG, SEED } from './config.js';
import { buildWorld } from './world.js';
import { mulberry32 } from './rng.js';
import { loadGlb, missing } from './assets.js';
import { makeSky } from './sky.js';
import { Animal, buildTemplate } from './animals.js';
import { makeSim } from './sim.js';
import { textSprite, sizeSprite } from './labels.js';
import { CANYON } from './config.js';
import { setHud } from './hud.js';
import { fireShot, updateBars, barsOut } from './shot.js';
import { showBanner, hideBanner, updateBanner } from './banner.js';
import { makeCatch } from './catch.js';
import { initReveal, playReveal } from './reveal.js';
import { makePen } from './pen.js';
import { buildYard } from './yard.js';
import { makeBlast, BLAST_LEN } from './blast.js';
import { brickOf, easeInOut, clamp01 } from './debris.js';

const q = new URLSearchParams(location.search);
const FILM = q.get('film') === '1';
const NAMES = ['tile_floor', 'tile_floor_flat', 'block_wall', 'block_wall_flat', 'cave_arch', 'tree_block', 'cloud', 'fence', 'range_marker', 'voxel_brick', 'animal_chick', 'animal_fox', 'animal_pig', 'animal_cow', 'rancher', 'die', 'rifle'];
const D2R = THREE.MathUtils.degToRad;
const col = (k) => new THREE.Color(P.colors[k]);

// the timeline (seconds)
const T = { zoom0: 1.5, zoom1: 2.1, fire: 2.2, rev: 2.2 + BLAST_LEN, pen: 8.25, barsOut: 8.05 };      // 0-1.5 s: the game's own first frame, held
const REV_YAW = D2R(12), REV_DIST = 4.6;      // the reveal: the capsule on the floor 4.6 m ahead of the eye, a little to the left (an arch behind it)
const CAPSULE = new THREE.Vector3(CAMERA.x - REV_DIST * Math.sin(REV_YAW), 0, CAMERA.z - REV_DIST * Math.cos(REV_YAW));
// the pen is in a back yard BEHIND the spawn (z > 6, behind the camera, never in view until the cut): floor, three cliffs, the pen against the right one
const PEN = { cx: 3.8, cz: 10, side: 4 };
const PEN_CAM = new THREE.Vector3(-3.4, 4.4, 8.6);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: FILM });
renderer.setPixelRatio(FILM ? 1 : Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(P.colors.haze, FOG.near, FOG.far);
scene.add(makeSky());
// the sky and the sun are the game's own (main.js sets them inline, so they are repeated here with the same numbers)
scene.add(new THREE.HemisphereLight(0xe3f0ff, 0x8fe070, 3.0)); scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const sun = new THREE.DirectionalLight(0xfff1d6, 1.0);
sun.position.set(-18, 40, 22); sun.target.position.set(0, 0, -20);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 });
scene.add(sun, sun.target);

const camera = new THREE.PerspectiveCamera(CAMERA.fovDeg, innerWidth / innerHeight, 0.1, 900);
camera.rotation.order = 'YXZ'; scene.add(camera);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const banner = document.getElementById('banner');
let blast = null;
let A = {}, world, sim, limitLabel, chick, rng, fire = null, catchFx = null, reveal = null, revealPet = null, pen = null, clock = 0, fov0 = CAMERA.fovDeg;
const aim = { yaw: D2R(CAMERA.yawDeg), pitch: D2R(CAMERA.pitchDeg) };
let mode = 'firing';        // firing | pen

function aimAtChick() {
  const eye = new THREE.Vector3(CAMERA.x, CAMERA.eye, CAMERA.z), p = chick.group.position;
  const dx = p.x - eye.x, dz = p.z - eye.z;
  aim.yaw = Math.atan2(-dx, -dz); aim.pitch = Math.atan2(chick.height * 0.6 - eye.y, Math.hypot(dx, dz));
}

function cameraFor(now) {
  if (blast && blast.cameraActive(now)) { blast.applyCamera(now, CAMERA.fovDeg); return; }
  if (mode === 'pen') {
    camera.fov = 38; camera.position.copy(PEN_CAM); camera.rotation.set(0, 0, 0);
    camera.lookAt(PEN.cx, 0.7, PEN.cz + 1.5); camera.updateProjectionMatrix(); return;
  }
  const hit = T.fire + 0.3;
  const zi = easeInOut((now - T.zoom0) / (T.zoom1 - T.zoom0));
  const baseYaw = THREE.MathUtils.lerp(D2R(CAMERA.yawDeg), aim.yaw, zi), basePitch = THREE.MathUtils.lerp(D2R(CAMERA.pitchDeg), aim.pitch, zi);
  const zoomIn = easeInOut((now - T.zoom0) / (T.zoom1 - T.zoom0)), zoomOut = easeInOut((now - hit) / 0.45);
  camera.fov = THREE.MathUtils.lerp(fov0, 28, zoomIn * (1 - zoomOut)); camera.updateProjectionMatrix();
  // after the hit the view swings to the capsule: a little down, still down the canyon
  const sw = easeInOut((now - hit) / 0.6);
  const capYaw = REV_YAW, capPitch = -(Math.atan2(CAMERA.eye - 1.28, REV_DIST) - 0.08 * D2R(CAMERA.fovDeg));   // capsule centre at ~58% of the frame height
  const yaw = THREE.MathUtils.lerp(baseYaw, capYaw, sw), pitch = THREE.MathUtils.lerp(basePitch, capPitch, sw) + (fire ? fire.kick : 0);
  camera.position.set(CAMERA.x, CAMERA.eye, CAMERA.z); camera.rotation.set(pitch, yaw, 0);
}

function step(dt) {
  clock += dt; const now = clock;
  world.update(now, dt, camera);
  for (const a of sim.animals) { if (a === chick && fire) continue; a.update(dt); }
  if (!fire) aimAtChick();
  for (const a of sim.animals) a.updateLabels(camera, now);
  if (now >= T.zoom1) sim.animals[1].group.visible = false;      // the second chick (the marker one) walks off as the view settles on the target
  banner.style.opacity = String(1 - clamp01((now - T.zoom0) / 0.2));
  if (limitLabel) limitLabel.visible = now < T.fire;       // the range label goes with the shot
  if (limitLabel && world.marker) { limitLabel.position.copy(world.marker.position); limitLabel.position.x += CANYON.rangeMarker.size * 0.62; sizeSprite(limitLabel, 0.04, camera); }
  if (!fire && now >= T.fire) {
    aimAtChick();
    const head = chick.group.position.clone(); head.y += chick.height * 0.55;
    chick.tag && (chick.tag.visible = false); chick.marker && (chick.marker.visible = false);
    fire = fireShot(scene, camera, null, head, T.fire, { quad: false });
    blast.start(T.fire); showBanner(T.fire + 0.45, 'Meadow', { big: true });
  }
  if (fire && !catchFx && now >= fire.hitAt) { catchFx = makeCatch(scene, brickOf(A.voxel_brick), rng, chick, fire.hitAt); }
  if (!reveal && now >= T.rev) {
    reveal = playReveal('chick', CAPSULE, T.rev, () => {
      const a = new Animal('chick', buildTemplate(A.animal_chick), { x: CAPSULE.x, z: CAPSULE.z, zone: { x: 0, z: 0, rx: 0, rz: 0 } }, rng, {});
      a.state = 'idle'; a.timer = 1e9; a.yaw = 0; a.group.rotation.y = 0; a.group.scale.setScalar(1.6); scene.add(a.group); revealPet = { a, born: clock };
    });
  }
  if (now >= T.rev + 0.15) hideBanner(now);
  if (now >= T.barsOut) barsOut(T.barsOut);
  if (now >= T.pen && mode !== 'pen') {
    mode = 'pen';
    if (revealPet) revealPet.a.group.visible = false;
    pen.addPet('pig', { name: 'Pig', size: 'LARGE', rate: 3 }, T.pen - 3, 0);
    pen.addPet('fox', { name: 'Fox', size: 'BIG', rate: 5 }, T.pen - 3, 2);
    pen.addPet('chick', { name: 'Chick', size: 'BIG', rate: 6 }, T.pen, 1);
  }
  cameraFor(now);
  camera.updateMatrixWorld(true);
  if (fire) fire.update(now);
  blast.update(now);
  if (catchFx && !catchFx.done) catchFx.update(now, dt);
  if (reveal) reveal.update(now, dt);
  if (revealPet && revealPet.a.group.visible) { const t = now - revealPet.born; const s = 1.6 * (0.3 + 0.7 * (1 - Math.pow(1 - clamp01(t / 0.25), 3))); revealPet.a.group.scale.setScalar(s); revealPet.a.group.position.y = Math.abs(Math.sin(t * 6)) * 0.04; }
  pen.update(now, camera, dt);
  updateBars(now); updateBanner(now);
  renderer.render(scene, camera);
}

async function boot() {
  await Promise.all([document.fonts.load('48px "Lilita One"'), document.fonts.ready]);
  await Promise.all(NAMES.map(async (n) => { const a = await loadGlb(n); if (a) A[n] = a; }));
  rng = mulberry32(SEED);
  world = buildWorld(A, rng); scene.add(world.group);
  sim = makeSim(A, rng, scene, camera); chick = sim.animals[0];       // the game's own cast: the first animal is the COMMON chick
  const c = new THREE.Color(P.colors.marker_red), hsl = {}; c.getHSL(hsl);
  limitLabel = textSprite('RANGE LIMIT', { px: 100, fill: '#' + new THREE.Color().setHSL(hsl.h + 0.02, 1, 0.58).getHexString(), anchorX: 0 }); scene.add(limitLabel);
  buildYard(scene, A); blast = makeBlast({ scene, camera, A });
  const vox = {}; for (const k of ['chick', 'fox']) vox[k] = await (await fetch(new URL(`capsule_${k}.vox.json`, document.baseURI))).json();
  initReveal({ scene, camera, rng, brickAsset: A.voxel_brick, vox });
  pen = makePen(scene, A, rng, PEN, { lookFrom: PEN_CAM });
  setHud({ range: 150, money: 0 });
  window.__missing = missing; window.__stage = { T, get mode() { return mode; } };
  window.__step = (dt) => { step(dt); return clock; };
  step(0);
  if (!FILM) {
    let last = 0;
    const loop = (ms) => { const dt = last ? Math.min((ms - last) / 1000, 0.05) : 0; last = ms; step(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(() => { renderer.render(scene, camera); window.__READY = true; });
}
boot().catch((e) => { window.__ERROR = String(e && e.stack || e); console.error(e); });
