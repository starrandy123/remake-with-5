import * as THREE from 'three';
import './style.css';
import P from '../palette.json';
import { CAMERA, FOG, SEED, CANYON } from './config.js';
import { mulberry32 } from './rng.js';
import { loadGlb, missing } from './assets.js';
import { makeSky } from './sky.js';
import { buildWorld } from './world.js';
import { makeSim } from './sim.js';
import { textSprite, sizeSprite } from './labels.js';
import { setHud } from './hud.js';
import { attachPlay } from './play.js';          // [PLAYABLE HOOK, round 3: marked blocks in this file]

const q = new URLSearchParams(location.search);
const FILM = q.get('film') === '1';
const NAMES = ['tile_floor', 'tile_floor_flat', 'block_wall', 'block_wall_flat', 'cave_arch', 'tree_block', 'cloud', 'fence', 'range_marker',
  'animal_chick', 'animal_fox', 'animal_pig', 'animal_cow', 'animal_horse', 'rancher', 'die', 'rifle'];

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: FILM });
renderer.setPixelRatio(FILM ? 1 : Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(P.colors.haze, FOG.near, FOG.far);
scene.add(makeSky());

// light: high warm noon sun from behind-left, a sky/grass hemisphere, no dark corners
scene.add(new THREE.HemisphereLight(0xe3f0ff, 0x8fe070, 3.0));
scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const sun = new THREE.DirectionalLight(0xfff1d6, 1.0);
sun.position.set(-18, 40, 22); sun.target.position.set(0, 0, -20);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 });
scene.add(sun, sun.target);

const camera = new THREE.PerspectiveCamera(CAMERA.fovDeg, innerWidth / innerHeight, 0.1, 900);
camera.position.set(CAMERA.x, CAMERA.eye, CAMERA.z);
camera.rotation.order = 'YXZ';
camera.rotation.set(THREE.MathUtils.degToRad(CAMERA.pitchDeg), THREE.MathUtils.degToRad(CAMERA.yawDeg), 0);

addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); render(); });

// the marker's red, lit up the way the reference's words are (same hue, full saturation)
function textFill() { const c = new THREE.Color(P.colors.marker_red), h = {}; c.getHSL(h); return '#' + new THREE.Color().setHSL(h.h + 0.02, 1, 0.58).getHexString(); }
let world, sim, limitLabel;
let play = null;           // [PLAYABLE HOOK] stays null in the film runs (no ?play=1), so their frames are unchanged
const render = () => {
  if (limitLabel && world.marker) { limitLabel.position.copy(world.marker.position); limitLabel.position.x += CANYON.rangeMarker.size * 0.62; sizeSprite(limitLabel, 0.04, camera); }
  if (play) play.render(); else renderer.render(scene, camera);
};
let clock = 0;
function step(dt) { clock += dt; world.update(clock, dt, camera); if (play) play.step(dt, clock); else sim.step(dt); render(); }

async function boot() {
  await Promise.all([document.fonts.load('48px "Lilita One"'), document.fonts.ready]);
  const A = {};
  await Promise.all(NAMES.map(async (n) => { const a = await loadGlb(n); if (a) A[n] = a; }));
  const rng = mulberry32(SEED);
  world = buildWorld(A, rng);
  scene.add(world.group);
  sim = makeSim(A, rng, scene, camera);
  limitLabel = textSprite('RANGE LIMIT', { px: 100, fill: textFill(), anchorX: 0 }); scene.add(limitLabel);
  setHud({ range: 150, money: 0 });
  // [PLAYABLE HOOK] the live game (and ?film=1&play=1 for the proof) is the playable loop; plain ?film=1 stays the film
  if (!FILM || q.get('play') === '1') {
    const brick = await loadGlb('voxel_brick'); if (brick) A.voxel_brick = brick;
    const vox = {}; for (const k of ['chick', 'fox']) vox[k] = await (await fetch(new URL(`capsule_${k}.vox.json`, document.baseURI))).json();
    play = attachPlay({ scene, camera, renderer, A, rng, sim, limitLabel, vox });
  }
  window.__setCam = (x, yawDeg, pitchDeg) => { camera.position.x = x; camera.rotation.set(THREE.MathUtils.degToRad(pitchDeg), THREE.MathUtils.degToRad(yawDeg), 0); render(); };
  window.__missing = missing; window.__sizes = Object.fromEntries(Object.entries(A).map(([k, v]) => [k, v.size.toArray().map((x) => +x.toFixed(2))])); window.__sim = sim;
  window.__step = (dt) => { step(dt); return clock; };
  step(0);                       // first frame
  if (!FILM) {
    let last = 0;
    const loop = (ms) => { const dt = last ? Math.min((ms - last) / 1000, 0.05) : 0; last = ms; step(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(() => { render(); window.__READY = true; if (window.__MOSA_BOOT) window.__MOSA_BOOT.ok = true; });
}
boot().catch((e) => { window.__ERROR = String(e && e.stack || e); console.error(e); });
