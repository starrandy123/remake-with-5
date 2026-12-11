// SUNNY SIDE UP, phase 1: the throw and the climb. State machine: ground -> meter -> heave -> up -> down -> crack -> hatch (a stub: phase 2 rolls the odds here) -> ground. TRAIN is a side state off ground.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { loadAll, A, whole } from './assets.js';
import * as S from './sim.js';
import { clamp, lerp, smooth, easeInOut, easeOutCubic, pop, mulberry32 } from './util.js';
import { makeYard, makeCrack } from './yard.js';
import { makeBo, poseHug, poseHeave, poseCurl, handPos, HEAVE_S, setPlant } from './bo.js';
import { makeZones, CAM_Z, FOV, halfH } from './zones.js';
import { makeSky, makeLights, applyAlt } from './sky.js';
import { setRibbonRoot, makePathTrail, ribbonPoint, makeTileTrail, makeMatteTrail, makeTrail, makeGhostTrail, makeCandyTrail, makeBurst, makePickup, Puffs, shellBurst, makeSpeedLines } from './fx.js';
import * as SFX from './sfx.js';
import { initPets, makePet } from './pets.js';
import * as ODDS from './odds.js';
import * as PEN from './pen.js';
import { makeReveal } from './reveal.js';
import { makePenView } from './penview.js';
import { makeHud } from './hud.js';
import { makeLanding } from './landing.js';

const Q = new URLSearchParams(location.search);
const PLANT = Q.get('plant') || '', HELD = Q.get('clock') === 'held', LATE = Q.get('save') === 'late', FILM = Q.get('film') === '1';
const $ = (id) => document.getElementById(id);
const json = (n) => fetch('./data/' + n + '.json').then((r) => r.json());
const [meterJ, ecoJ, zonesJ, petsJ, liftJ] = await Promise.all([json('meter'), json('economy'), json('zones'), json('pets'), json('liftoff')]);
const HSEED = +(Q.get('seed') || 7);
S.init(meterJ, ecoJ, zonesJ, liftJ); const ZH = zonesJ.zoneHeightU;
await loadAll(); await (document.fonts ? document.fonts.load('700 40px Fredoka') : 0);
if (Q.get('mute') !== '0') SFX.mute(false);

// ---------------------------------------------------------------- renderer, post
const stageEl = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const MAXDPR = +(Q.get('maxdpr') || 2); stageEl.appendChild(renderer.domElement);
const petScene = new THREE.Scene(); petScene.add(new THREE.HemisphereLight(0xffffff, 0xaad8ff, 1.15)); { const sun = new THREE.DirectionalLight(0xfff4e0, 1.9); sun.position.set(2, 5, 6); petScene.add(sun); }
const scene = new THREE.Scene(); const fog = new THREE.FogExp2(0x3fa6ff, 0.012); scene.fog = fog;
const camera = new THREE.PerspectiveCamera(FOV, 0.46, 0.1, 900);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: MAXDPR >= 3 ? 2 : 4 }));
composer.renderTarget1.samples = 2;   // the ping-pong twin of the multisampled scene target needs fewer samples (weight: about 20 MB less on a phone; 0 would nudge zones_differ to 24.7 of 25)
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.88);
const GRADE = { uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat; uniform float gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126,0.7152,0.0722)); gl_FragColor = vec4(mix(vec3(l), c.rgb, sat) * gain, c.a); }' };
if (PLANT === 'hudclash') document.body.classList.add('hudclash');
const grade = new ShaderPass(GRADE); grade.uniforms.sat.value = PLANT === 'grey' ? 0.6 : 1.0;
initPets(renderer); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); if (Q.get('nobloom')) bloom.enabled = false; composer.addPass(grade); composer.addPass(new OutputPass());
// the hatch's dim, applied to the finished (sRGB) picture so it is the value drop LOOK_READ measured (V x0.57, then x0.42), not a linear-light multiply
const dimPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, dim: { value: 1 } }, vertexShader: GRADE.vertexShader, fragmentShader: 'uniform sampler2D tDiffuse; uniform float dim; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(c.rgb * dim, c.a); }' }); composer.addPass(dimPass);

// ---------------------------------------------------------------- the world
// per-zone colour grade (art direction, keyed by altitude): the saturation each zone is graded to
const GKEY = [[0, 1.15], [0.3, 1.1], [0.5, 1.4], [1, 2.05], [1.5, 1.95], [2.0, 1.45], [2.55, 1.4], [3.0, 1.3], [3.5, 1.05], [4.3, 1.2], [4.5, 2.8], [4.95, 2.8], [5.3, 1.0], [6.0, 1.0], [6.3, 1.3], [7, 1.3]];   // round 3: the trail's white core pulled every zone's saturation down; the grade lifts it back (tone_match's tolerances and TONE_REF.json are untouched)
const gradeSat = (a) => { let i = 0; while (i < GKEY.length - 2 && a > GKEY[i + 1][0]) i++; const [a0, v0] = GKEY[i], [a1, v1] = GKEY[i + 1]; return lerp(v0, v1, clamp((a - a0) / (a1 - a0))); };
const sky = makeSky(); scene.add(sky); const lights = makeLights(scene);
const yard = makeYard(); scene.add(yard.group);
const zones = makeZones(ZH, PLANT); scene.add(zones.root);
const crack = makeCrack(); scene.add(crack);
const puffs = new Puffs(scene);
// hot toy plastic: every lit surface carries a little of its own colour so no edge goes dull
scene.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material.color && !o.userData.hot && o.material.type === 'MeshStandardMaterial' && !o.userData.skip) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.2); o.userData.hot = 1; } });
const BO_HOME = new THREE.Vector3(0.05, 0.08, 0), TRAIN_AT = new THREE.Vector3(1.25, 0.07, -1.7), LAND = new THREE.Vector3(0.34, 0, 0.75);
setPlant(PLANT); const bo = makeBo(); bo.root.position.copy(BO_HOME); bo.root.rotation.y = 0.28; scene.add(bo.root);
bo.root.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive && o.material.emissive.copy(o.material.color).multiplyScalar(0.22); o.castShadow = true; } });
const eggG = new THREE.Group(); eggG.add(whole('egg')); scene.add(eggG);
eggG.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.4); } });
const trail = PLANT === 'candytrail' ? makeCandyTrail() : PLANT === 'ghosttrail' ? makeGhostTrail() : PLANT === 'tiletrail' ? makeTileTrail() : PLANT === 'mattetrail' ? makeMatteTrail() : PLANT === 'gluedtrail' ? makeTrail() : makePathTrail(); scene.add(trail); trail.visible = false;   // its own node: the egg spins about its long axis, a trail parented to it turns edge-on

setRibbonRoot(PLANT === 'gaptrail' ? 0.95 : 0.45);
const burstFx = makeBurst(scene, { phone: true });   // three.quarks: the release burst and the trail's shed sparkles
// THE EGG'S SKIN (F7): the egg in flight changes into the zone's egg as it climbs; ids match the HUD's egg card (hud.js EGGN): tar, puff, azure, crater, fizz, prism, static. A short glow flash on every change (the egg's own emissive, never a screen flash).
const SKINS = [['tar', 0xffd889, 0x572010], ['puff', 0xcfe4ff, 0x6fb4ff], ['azure', 0x4a74ff, 0x122a7a], ['crater', 0xc8c8f0, 0x5a5aa0], ['fizz', 0xff5ad0, 0x5a0a88], ['prism', 0x2fe0c0, 0xff3dcb], ['static', 0x34c82a, 0x101010]];
const EGG_BODY_H = new THREE.Box3().setFromObject(eggG).getSize(new THREE.Vector3()).y, HELD_S = PLANT === 'bigegg' ? 1 : 0.34 * 1.42 / EGG_BODY_H;   // round 3b: the HELD egg is about 40% of Bo's height (theirs: the size of his torso); plant bigegg keeps the old full-size egg. The flight egg's size is EGG_FLIGHT, a separate measure.
// the egg is drawn AFTER its own trail and ring (they are transparent, depth-test-free): its materials are transparent with a high render order, so it is the clearest object on the way down (plant hiddenegg keeps the opaque egg the trail painted over)
eggG.traverse((o) => { if (o.isMesh && PLANT !== 'hiddenegg') { o.material = o.material.clone(); o.material.transparent = true; o.renderOrder = 10; } });
const EGG_BODY_W = new THREE.Box3().setFromObject(eggG).getSize(new THREE.Vector3()).x;   // the egg's own width at scale 1 (the visible body, before it spins)
const eggParts = { shell: [], freckles: [] }; eggG.traverse((o) => { if (o.isMesh) (/freck/.test(o.name) ? eggParts.freckles : eggParts.shell).push(o.material); });
const EGG_BOX0 = new THREE.Box3().setFromObject(eggG);
const landFx = makeLanding({ scene, eggG, eggBox: EGG_BOX0, rand: mulberry32(5150), plant: PLANT, noCracks: Q.get('crackoff') === '1' });   // round 5 D1-D3: the cracked turf, the egg sitting, the charge (src/landing.js)
const LAND_EGG_H = 1.5, EGG_BOX_MIN_Y = EGG_BOX0.min.y;   // the egg sitting on the turf is 1.5 m tall (Bo is 1.42): theirs is about the thrower's height
const skinCol = new THREE.Color();
function setSkin(i, flash = true) { G.skinZone = i; G.skin = SKINS[i][0]; if (flash) G.skinFlash = 0.2; }
function paintSkin() { const k = SKINS[G.skinZone || 0], f = Math.max(0, G.skinFlash || 0) / 0.2, glow = 0.4 + 0.5 * f; let sh = k[1], fr = k[2];
  if (k[0] === 'prism') fr = skinCol.setHSL((G.clock * 0.6) % 1, 1, 0.55).getHex(); if (k[0] === 'static' && Math.sin(G.clock * 40) > 0.6) { sh = 0xff2fd0; fr = 0x34ff5a; }
  for (const m of eggParts.shell) { m.color.setHex(sh); m.emissive.setHex(sh).multiplyScalar(glow); } for (const m of eggParts.freckles) { m.color.setHex(fr); m.emissive.setHex(fr).multiplyScalar(0.4 + 0.5 * f); } }
// THE PET at his shoulder (G3): a small floating pet, bobbing, on the right of the thrower while the yard is on screen
const shoulder = makePet('pip', false, 0.7); shoulder.root.position.set(0.62, 1.4, 0.3); scene.add(shoulder.root);
const dumbbell = whole('dumbbell'); dumbbell.visible = false; scene.add(dumbbell);
dumbbell.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.25); } });
const pickups = []; for (const alt of [1.1, 2.7, 4.3]) { const p = makePickup(ZH * alt + 0.5, (pickups.length % 2) ? 1 : -1); p.visible = false; scene.add(p); pickups.push(p); }
pickups.forEach((p) => p.traverse((o) => o.layers.set(31)));   // the 3D crate stays as the pickup's logic anchor; the round badge (hud.js) is what is drawn
let shell = null;
const speed = makeSpeedLines($('fx'));

// ---------------------------------------------------------------- game state (read-only mirror on window.__egg)
const G = {
  state: 'ground', st: 0, clock: 0, mt: 0, level: LATE ? ecoJ.lateLevel : 0, xp: 0, auto: false, rng: mulberry32(2026), vrng: mulberry32(99),
  plan: null, ft: 0, alt: 0, camY: 0.5, eggY: 0.5, last: null, pickups: 0, luckMult: 1, cracks: 0, flashes: 0, shells: 0, landedAt: -1, tossEnabledAt: 0, throws: 0, curlT: 0, curlN: 0, xpFloats: 0,
  dropping: null, dying: [], cash: 0, penPets: [], hatch: null, toastT: -10, dimV: 1, bannerZone: -1, bannerT: -10, zonesSeen: [], shake: 0, calloutT: -10, camLag: 0.5, puffN: 0, autoWait: 0, autoAt: 0, train: false, view: 'toss', lastZ: -1,
};
const EGG_FLIGHT = () => (aspect > 1 ? 1.4 : 1.25);   // sized by the screen's SHORT side: about 0.12 H upright, 0.15 H turned
const strength = () => S.strengthAt(G.level);
const setBody = (s) => { document.body.classList.remove('ground', 'meter', 'flight', 'train', 'crack', 'hatch', 'lift'); document.body.classList.add(s); };
// DOM bits that animate are driven by the GAME clock (so a held clock and a film see them where a player would), never by CSS time
const FL = [];
const FLOAT = (txt, x, y, col, big = 1) => { const d = document.createElement('div'); d.className = 'fl'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; if (col) d.style.color = col; d.style.fontSize = `calc(var(--u) * ${3.0 * big})`; d.style.transform = 'translateX(-50%)'; $('floaters').appendChild(d); FL.push({ d, born: G.clock, life: 1.1, kind: 'fl' }); };

// x2 LUCK! labels: ONE place per label, never on top of each other. They wait in a queue and take a free slot in the band above the counter (the band holds as many as fit by the label's own painted height; each stays 0.8 s)
const LQ = { wait: 0 };
const luckLabel = () => {};   // the round x2 badge (hud.js) says it; no floating text any more
function luckPump() {
  if (!LQ.wait) return; const act = FL.filter((f) => f.luck), H = innerHeight;
  FLOAT('x2 LUCK!', innerWidth * 0.24, H * 0.38, '#7dff6a', 1.7); const f = FL[FL.length - 1], pitch = f.d.offsetHeight * 1.4, slots = Math.max(1, Math.floor(H * 0.17 / pitch)); let s = 0; while (act.some((a) => a.slot === s)) s++;
  if (s >= slots) { f.d.remove(); FL.pop(); return; }
  LQ.wait--; f.luck = true; f.fixed = true; f.slot = s; f.life = 0.8; f.d.style.top = (H * 0.38 + s * pitch) + 'px';
}
function tickDom() { luckPump(); for (let i = FL.length - 1; i >= 0; i--) { const f = FL[i], k = (G.clock - f.born) / f.life; if (k >= 1) { f.d.remove(); FL.splice(i, 1); continue; }
  if (f.kind === 'fl') { f.d.style.transform = f.fixed ? `translateX(-50%) scale(${0.75 + 0.35 * Math.min(1, k * 4)})` : `translateX(-50%) translateY(${-innerHeight * 0.1 * k}px) scale(${0.7 + 0.4 * k})`; f.d.style.opacity = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2; }
  else { const e = 1 - Math.pow(1 - k, 2); f.d.style.transform = `translate(${f.dx * e}px,${f.dy * e}px) scale(${0.4 + 0.7 * e}) rotate(${f.rot * e}deg)`; f.d.style.opacity = String(1 - k); } } }
const screenOf = (v) => { const p = v.clone().project(camera); return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight, ndcX: p.x, ndcY: p.y }; };

function goGround() { setSkin(0, false); G.state = 'ground'; G.st = 0; G.tossEnabledAt = G.clock; setBody('ground'); $('toss').disabled = false; G.view = 'toss'; G.hopMix = 0; landFx.hide(); $('meter').classList.remove('hit'); G.autoWait = 0.6; eggG.visible = true; trail.visible = false; eggG.scale.setScalar(0.1); G.eggPop = 0; }
function goMeter() {
  if (G.state !== 'ground') return; G.state = 'meter'; G.st = 0; G.mt = -meterJ.springInS; crack.visible = false; G.autoDone = false; setBody('meter'); $('toss').disabled = true; G.autoAt = 0.9 + G.rng() * 0.9; G.autoTarget = ecoJ.autoTapLow + G.rng() * (ecoJ.autoTapHigh - ecoJ.autoTapLow);
  const tl = $('taplabel'); tl.textContent = 'TAP!'; tl.className = ''; $('stars').innerHTML = '';
}
function tapMeter() {
  if (G.state !== 'meter' || G.mt < 0) return; const t = G.mt, p = S.markerAt(t, G.level, PLANT), sweet = S.isSweet(p), frame = sweet && S.topTimes(t, G.level, PLANT) * 1000 <= meterJ.frameMs;
  const score = S.scoreOf(p, PLANT), peak = S.peakMeters(score, strength(), frame, PLANT);
  G.last = { p, score, sweet, frame, peak, strength: strength(), t }; G.throws++; G.tapAt = G.clock;
  const tl = $('taplabel'); $('meter').classList.add('hit');
  if (sweet) { tl.textContent = 'PERFECT!'; tl.className = 'perfect'; starBurst(p); SFX.perfect(frame); if (frame) callout('FRAME PERFECT!', 'frame'); }   // PERFECT! sits UNDER the bar, as the original's does
  else { tl.textContent = score > 0.5 ? 'GOOD' : 'OK'; tl.className = ''; SFX.tick(); }
  G.state = 'heave'; G.st = 0; SFX.heave();
}
function starBurst(p) { const host = $('stars'); host.innerHTML = ''; const bar = $('bar').getBoundingClientRect(), y = (1 - p) * bar.height; for (let i = 0; i < 10; i++) { const s = document.createElement('i'); s.className = 'star'; const a = Math.PI * (0.55 + 0.9 * (i / 10)), r = 40 + (i % 3) * 22 + (i * 7 % 13); s.style.left = '0px'; s.style.top = y + 'px'; host.appendChild(s);
  FL.push({ d: s, born: G.clock, life: 0.5, kind: 'star', dx: Math.cos(a) * r, dy: -Math.sin(a) * r, rot: i * 50 }); } }
function callout(txt, cls) { const c = $('callout'); c.textContent = txt; c.className = cls; c.style.opacity = '1'; G.calloutT = G.clock; }
const BURST_S = liftJ.burstS;
// THE BURST (10 Dec, the lift-off read): at release a cyan-white dome erupts from the thrower for about 0.13 s, the egg inside it, the bar still up; then the cut to flight
function goBurst() { G.state = 'burst'; G.st = 0; G.releaseAt = G.clock; SFX.whoosh(0); if (PLANT !== 'noburst') { bo.root.updateMatrixWorld(true); burstFx.fire(new THREE.Vector3(BO_HOME.x, BO_HOME.y, BO_HOME.z), eggG.position.clone(), G.vrng); } }
function toFlight() {
  G.hist = []; G.phi = 0; G.downT = 0; setSkin(0, false); G.state = 'up'; G.st = 0; G.ft = 0; G.plan = S.flightPlan(G.last.peak, PLANT); G.pickups = 0; LQ.wait = 0; G.luckMult = HUD.boostNow() ? 100 : 1; G.zonesSeen = []; G.bannerZone = -1; G.view = 'flight'; setBody('flight'); document.body.classList.add('lift'); G.camLag = 0.5;
  pickups.forEach((p) => { p.userData.collected = false; p.userData.pop = -1; p.visible = true; p.userData.parts.box.visible = true; p.scale.setScalar(1); });
  eggG.scale.setScalar(EGG_FLIGHT()); trail.scale.setScalar(1.25); trail.material.uniforms.w.value = aspect > 1 ? 1.52 : 1.2; if (PLANT === 'thintrail') trail.scale.x *= 0.15; if (PLANT === 'fattrail') trail.scale.x *= 1.9; if (trail.material.uniforms.shortT) { trail.material.uniforms.shortT.value = PLANT === 'shorttrail' ? 0.3 : 1; trail.material.uniforms.curl.value = PLANT === 'curltrail' ? 3 : 0; } trail.visible = true; SFX.whoosh(0); G.eggX = 0; G.camY = G.eggY = 0.5; G.alt = 0; eggG.position.set(0, 0.5, 0); flightStep(0);
}
function landing() {
  HUD.beat(); G.state = 'crack'; G.st = 0; G.landedAt = G.clock; G.cracks++; G.flashes++; G.shells++; setBody('crack'); G.view = 'toss'; G.shake = 0.15;
  G.view = 'land'; G.hopMix = 0; eggG.visible = PLANT !== 'noland'; eggG.scale.setScalar(1); trail.visible = false; crack.position.set(LAND.x, 0.097, LAND.z); crack.visible = PLANT !== 'nocracks' && Q.get('decaloff') !== '1'; crack.scale.setScalar(0.1); G.crackT = 0;
  if (shell) shell.scene.remove(shell.mesh); shell = shellBurst(scene, new THREE.Vector3(LAND.x, 0.4, LAND.z), G.vrng); $('flash').style.mask = 'none'; $('flash').style.background = PLANT === 'fogland' ? '#fff6b8' : PLANT === 'washland' ? 'radial-gradient(circle at 50% 58%, #ffffff 0%, #ffffff 40%, #cffcff 72%, #7be8ff 100%)' : 'none'; $('flash').style.opacity = '1'; G.flashT = 0; burstFx.impact(new THREE.Vector3(LAND.x, 0.1, LAND.z), G.vrng); SFX.crack(); zones.root.visible = true;
}
const penView = makePenView(yard.pen, scene);
// THE EGG SITS (D2): from the impact it stands upright on the cracked turf (a squash and a settle, then a rock that grows with the charge); `t` is the seconds since the impact
const eggLandPose = (t) => { const grow = t < 0.12 ? lerp(0.55, 1.1, easeOutCubic(t / 0.12)) : t < 0.35 ? lerp(1.1, 1.0, (t - 0.12) / 0.23) : 1, sq = t < 0.12 ? 1.1 - 0.1 * (t / 0.12) : 1, s = LAND_EGG_H / EGG_BODY_H * grow;
  const rock = 0.012 + 0.05 * clamp((t - 0.45) / 1.0), kick = t < 0.2 ? 0.22 * (1 - t / 0.2) * Math.sin(t * 40) : 0;
  eggG.scale.set(s / sq, s * sq, s / sq); eggG.position.set(LAND.x, -EGG_BOX_MIN_Y * s * sq, LAND.z); eggG.rotation.set(0.02 * Math.sin(G.clock * 6.1), 0.3, rock * Math.sin(G.clock * (9 + 6 * clamp(t - 0.45))) + kick);
  return { eh: LAND_EGG_H * grow * sq, centre: new THREE.Vector3(LAND.x, LAND_EGG_H * grow * sq * 0.5, LAND.z) }; };
function breakEgg() { const p = eggLandPose(G.st), skin = SKINS[G.skinZone || 0]; landFx.breakShell(p.centre, LAND_EGG_H, [0xe8f2ff, 0xcfe0f5, 0xf4f8ff, skin[1]]); landFx.hide(); eggG.visible = false; G.flashT = 0; $('flash').style.opacity = '1'; }
const reveal = makeReveal({ petScene, camera, rngFn: G.vrng, $, H: ecoJ.hatch, D: petsJ, sfx: SFX, getAspect: () => aspect });
const toast = (txt) => { $('toast').textContent = txt; G.toastT = G.clock; };
function cancelMeter() { if (G.state !== 'meter') return; goGround(); G.autoWait = 1.5; }   // CANCEL: the meter stops, back to the ground, nothing spent (no throw counted, no booster used)
const HUD = makeHud({ $, G, S, Q, PLANT, zonesJ, hooks: { toast, cancel: cancelMeter } });   // src/hud.js: the whole-frame HUD and its four controls
// THE HATCH: the luck the throw earned (G.luckPeak) and whether it got above Moonside decide the odds; then the roll, the fill, the two hops into the pen
function goHatch() {
  G.state = 'hatch'; G.st = 0; setBody('hatch'); $('toss').disabled = true;
  if (!G.inChain) { G.inChain = true; G.chainK = 0; G.chainLeft = HUD.tripleOn() ? 2 : 0; } HUD.hatched();   // TRIPLE TOSS: the landing rolls three hatches in a row
  const luck = G.luckPeak || 1, above = !!(G.plan && G.plan.peakAlt >= 4), rng = mulberry32(ODDS.hatchSeed(HSEED, G.throws + 100000 * (G.chainK || 0)));
  const res = ODDS.roll(petsJ, rng, luck, above, PLANT), D = petsJ.pets.find((p) => p.id === res.id); res.name = D.name;
  let vals = ODDS.rollValues(petsJ, rng, res.n, ecoJ.hatch.rollCount), times = ODDS.rollTimes(ecoJ.hatch.rollCount, ecoJ.hatch.rollDur);
  if (PLANT === 'noroll') { vals = [res.n]; times = [0]; }                 // the plant: it jumps straight to the result
  const pet = makePet(res.id, res.gold, D.size); pet.born = G.clock;
  G.hatch = { phase: 'reveal', res, D, pet, luck, above, hopT: 0 };
  reveal.start(G.clock, res, pet, vals, times);
}
function startHop() {
  const H = G.hatch; H.phase = 'hop'; H.hopT = 0; const pet = H.pet; scene.add(pet.root); H.S = pet.root.position.clone(); H.S0 = pet.root.scale.x; H.slot = PEN.slotFor(G.penPets, petsJ.penCap);
  G.view = 'land'; H.T = penView.slotWorld(H.slot); H.door = penView.doorWorld(); H.T0 = pet.size * H.D.dispScale; pet.root.rotation.y = 0; pet.silhouette(false);
}
function landInPen() {
  const H = G.hatch, pet = H.pet; const entry = { id: H.res.id, name: H.D.name, gold: H.res.gold, earn: H.D.earn, born: G.clock, obj: pet };
  const { slot, replaced } = PEN.addPet(G.penPets, entry, petsJ.penCap); pet.root.position.copy(penView.slotWorld(slot)); pet.root.scale.setScalar(H.T0); penView.objs[slot] = pet;
  if (replaced) { replaced.obj.dying = G.clock; G.dying.push(replaced.obj); toast(`${H.D.name} replaced ${replaced.name}`); }
  SFX.land(); G.landedPenAt = G.clock; reveal.finish(); G.hatch = null; G.lastPet = entry; if (G.chainLeft > 0) { G.chainLeft--; G.chainK++; goHatch(); } else { G.inChain = false; G.chainK = 0; HUD.endThrow(); goGround(); }
}

// ---------------------------------------------------------------- the one step (fixed 1/60 s, real or held clock)
const DT = 1 / 60;
function step(dt) {
  G.clock += dt; G.st += dt; const E = ecoJ;
  // the day's lights and the sky follow the altitude
  const alt = G.state === 'up' || G.state === 'down' ? G.alt : 0;
  switch (G.state) {
    case 'ground': {
      const q = G.eggPop = Math.min(1, (G.eggPop || 0) + dt / 0.35); eggG.scale.setScalar(HELD_S * (0.1 + 0.9 * q));
      poseHug(bo, G.clock);
      if (G.auto) { G.autoWait -= dt; if (G.autoWait <= 0) goMeter(); }
      break; }
    case 'train': {
      G.curlT += dt; poseCurl(bo, G.curlT); const n = Math.floor(G.curlT / E.curlPeriodS);
      if (n > G.curlN) { G.curlN = n; gainXp(E.xpPerCurl); }
      break; }
    case 'meter': {
      G.mt += dt; poseHug(bo, G.clock);
      if (G.mt >= 0) { if (G.auto && G.mt >= G.autoTarget * (S.periodOf(G.level, PLANT) / 2) && !G.autoDone) { G.autoDone = true; tapMeter(); } }
      if (G.mt > meterJ.autoGiveUpS) tapMeter();
      break; }
    case 'heave': {
      const t = G.st, eg = poseHeave(bo, t); eggG.scale.setScalar(HELD_S); eggG.position.copy(bo.root.localToWorld(eg.clone()));
      if (t >= HEAVE_S) goBurst();
      break; }
    case 'burst': { const eg = poseHeave(bo, HEAVE_S); eggG.scale.setScalar(HELD_S); eggG.position.copy(bo.root.localToWorld(eg.clone())); if (PLANT === 'clipegg') eggG.position.y -= 1.2 * (1 - G.st / BURST_S); /* the egg leaves from his chest, not from over his head */ if (G.st >= BURST_S - 1e-9) toFlight(); break; }
    case 'up': case 'down': flightStep(dt); break;
    case 'crack': {
      if (eggG.visible) { const p = eggLandPose(G.st); landFx.update(G.st, p.centre, p.eh, G.clock); }
      if (G.st > E.crackHoldS) { if (eggG.visible) breakEgg(); goHatch(); } break; }
    case 'hatch': {
      const H = G.hatch;
      if (H.phase === 'reveal') { if (reveal.update(G.clock, dt) === 'done') startHop(); }
      else {
        reveal.update(G.clock, dt); H.hopT += dt; G.hopMix = easeInOut(clamp(H.hopT / 0.6)); const T = E.hatch.hopDur * 2, u = clamp(H.hopT / T), seg = u < 0.5 ? 0 : 1, k = seg === 0 ? u * 2 : (u - 0.5) * 2, A0 = seg === 0 ? H.S : H.door, B0 = seg === 0 ? H.door : H.T, h = seg === 0 ? 1.1 : 0.5;
        const e = easeInOut(k), pr = H.pet.root; pr.position.lerpVectors(A0, B0, k); pr.position.y += h * 4 * k * (1 - k); const s0 = seg === 0 ? H.S0 : lerp(H.S0, H.T0, 0.9), s1 = seg === 0 ? lerp(H.S0, H.T0, 0.9) : H.T0, sq = 1 + 0.12 * Math.sin(k * Math.PI);
        pr.scale.set(lerp(s0, s1, e) / sq, lerp(s0, s1, e) * sq, lerp(s0, s1, e) / sq); H.pet.update(G.clock, 1);
        if (u >= 1) landInPen();
      }
      break; }
  }
  // Bo after the throw: arms stay up while the egg is away
  if (G.state === 'up' || G.state === 'down' || G.state === 'crack') poseHeave(bo, HEAVE_S + 0.3);
  { const bu = $('burst'), k = G.state === 'burst' && PLANT === 'haze' ? G.st / BURST_S : -1; if (k < 0) bu.style.opacity = '0'; else { const e = screenOf(eggG.position); bu.style.setProperty('--ex', e.x + 'px'); bu.style.setProperty('--ey', e.y + 'px'); bu.style.opacity = String(k < 0.12 ? 0.5 + k / 0.12 * 0.5 : k > 0.8 ? 1 - (k - 0.8) / 0.2 * 0.6 : 1); bu.style.setProperty('--rs', String(0.8 + 0.32 * Math.min(1, k / 0.6))); } }
  if (document.body.classList.contains('lift')) { const k = clamp(G.ft / 0.1); if (G.state !== 'up' || k >= 1) document.body.classList.remove('lift'); else { $('meter').style.transformOrigin = '0 0'; $('meter').style.transform = `translateY(${k * 26}vh) scale(${1 - 0.45 * k})`; } }
  if (G.state === 'hatch') poseHug(bo, G.clock);
  if (shell) { shell.update(dt); if (shell.done) shell = null; }
  burstFx.update(dt); puffs.update(dt); landFx.tick(dt); if (G.flashT != null) { G.flashT += dt; $('flash').style.opacity = String(Math.max(0, 1 - G.flashT / 0.2)); if (G.flashT > 0.2) G.flashT = null; }
  if (crack.visible) { G.crackT += dt; crack.scale.setScalar(Math.min(1, 0.3 + G.crackT / 0.2 * 0.7)); }
  if (G.state === 'ground' || G.state === 'meter') { if (crack.visible && G.state === 'meter') crack.visible = crack.visible; }
  if (G.state === 'ground' && crack.visible && G.st > 0.9) crack.visible = true;
  G.shake = Math.max(0, G.shake - dt);
  { const want = G.state === 'meter' || G.state === 'heave' || G.state === 'burst' ? 1 : 0; G.landK = clamp((G.landK || 0) + Math.sign(want - (G.landK || 0)) * dt / 0.35 * (want ? 1 : 1.6), 0, 1); }
  // the egg held: it wobbles in the hands
  if (G.state === 'ground' || G.state === 'meter') { const e = poseHug(bo, G.clock); const w = G.state === 'meter' ? 0.12 : 0.05; eggG.position.copy(bo.root.localToWorld(e.clone())); eggG.rotation.set(0.04 * Math.sin(G.clock * 3.1), G.clock * 0.3, w * Math.sin(G.clock * 7.3)); }
  // meter and banner DOM
  if (G.state === 'meter') { const p = G.mt < 0 ? 0 : S.markerAt(G.mt, G.level, PLANT); $('marker').style.bottom = p * 100 + '%'; const sp = easeInOut(clamp((G.mt + meterJ.springInS) / meterJ.springInS)); $('meter').style.transform = `scale(${0.4 + 0.6 * sp})`; $('meter').style.transformOrigin = '0 50%'; G.marker = p; }
  const cal = $('callout'), ct = G.clock - G.calloutT; cal.style.opacity = ct < 0.9 ? 1 : 0; cal.style.setProperty('--pop', pop(ct));
  const bt = G.clock - G.bannerT; $('banner').style.setProperty('--pop', pop(bt));
  // the pen: every pet earns $/s all the time; the standing pets bob with their own move; a replaced pet shrinks away; the sign and the cash text follow
  const rate = PLANT === 'noearn' ? 0 : PEN.rateOf(G.penPets); G.cash += rate * dt; G.rate = rate;
  G.penPets.forEach((p, i) => { if (p.obj && p.obj.root.parent === scene && !(G.hatch && G.hatch.pet === p.obj)) p.obj.update(G.clock, 1); });
  for (let i = G.dying.length - 1; i >= 0; i--) { const o = G.dying[i], k = (G.clock - o.dying) / 0.35; o.root.scale.setScalar(Math.max(0.001, o.root.scale.x * (1 - Math.min(1, dt / 0.35 * 2)))); if (k >= 1) { scene.remove(o.root); G.dying.splice(i, 1); } }
  const cs = PEN.fmtMoney(G.cash), rs = PEN.fmtRate(rate); if ($('cashv').textContent !== cs) $('cashv').textContent = cs; if ($('ratev').textContent !== '+' + rs) $('ratev').textContent = '+' + rs; penView.setRate(rate);
  $('toast').style.opacity = String(clamp(1 - (G.clock - G.toastT - 1.6) / 0.4) * (G.clock - G.toastT < 2.1 ? 1 : 0));
  G.dimV = (G.state === 'hatch' || G.hatch) && PLANT !== 'nodim' ? reveal.dimAt(G.clock) : 1;
  HUD.update(); tickDom();
}
function gainXp(n) {
  G.xp += n; G.xpFloats++; const s = screenOf(new THREE.Vector3(TRAIN_AT.x + 0.4, 1.4, 0.3)); FLOAT('+' + n + ' XP', s.x - 20 + (G.xpFloats % 3) * 18, s.y, '#8aff6a'); SFX.coin();
  const need = S.xpToNext(G.level); if (G.xp >= need) { G.xp -= need; G.level++; FLOAT('LEVEL UP!', innerWidth * 0.5, innerHeight * 0.35, '#ffd23c'); callout('LEVEL ' + G.level, 'good'); }
  $('lvlv').textContent = G.level; $('strv').textContent = strength(); $('xpbar').firstElementChild.style.width = (G.xp / S.xpToNext(G.level) * 100) + '%';
}
function flightStep(dt) {
  const P = G.plan; G.ft += dt;
  if (G.state === 'up') { G.alt = P.rocket ? S.altOfLog(S.rocketUpLog(P, G.ft)) : S.altUp(P, G.ft); if (G.ft >= P.up) { G.state = 'down'; G.ft = P.rocket ? G.ft - P.up : 0; G.alt = P.rocket ? S.altOfLog(P.peakLog) : P.peakAlt; } }
  else { G.alt = P.rocket ? S.altOfLog(S.rocketDownLog(P, G.ft)) : S.altDown(P, G.ft); if (PLANT === 'stuck' && G.alt < 2.9) G.alt = Math.max(G.alt, 2.9 - 0.0); if (G.ft >= P.down && PLANT !== 'stuck') { G.alt = 0; } }
  if (PLANT === 'skipzone' && G.alt >= 3 && G.alt < 4) G.alt = 4;   // the plant: Moonside is never on screen
  // the climb's first frames sit HIGH (the original at 234 m: the roofs below): visual altitude 0.86-1.0 over the table's first 0.15 s, then the true altitude
  const vis = P.rocket && G.state === 'up' && G.alt < 1 ? 0.82 + 0.18 * clamp((G.alt - 0.55) / 0.45) : G.alt;
  G.eggY = 0.5 + vis * ZH; const prevCam = G.camY;
  if (PLANT === 'drift') G.camLag += (G.eggY - G.camLag) * Math.min(1, dt * 3); else G.camLag = G.eggY;
  const camY = G.camLag; G.speedU = dt > 0 ? Math.abs(camY - prevCam) / dt : 0; G.camY = camY;
  // the rocket climb is FAST all the way (the counter doubles every few frames) even where the picture's altitude scrolls slowly: the streaks follow the counter's own rate
  { const L = P.rocket ? Math.log10(Math.max(1, Math.pow(10, S.logOfAlt(G.alt)))) : 0; if (P.rocket && G.state === 'up' && dt > 0 && G.prevL != null) G.speedU = Math.max(G.speedU, 60 * clamp(((L - G.prevL) / dt) / 1.5)); G.prevL = L; }
  // zone / banner
  const zi = S.zoneOfAlt(PLANT === 'stuckzone' ? Math.min(G.alt, 2.99) : G.alt);
  const m = Math.pow(10, S.logOfAlt(PLANT === 'stuckzone' ? Math.min(G.alt, 2.99) : G.alt));
  if (m >= zonesJ.bannerFromM && zi !== G.bannerZone) { G.bannerZone = zi; G.bannerT = G.clock; setSkin(zi); $('zname').textContent = zonesJ.zones[zi].name; if (!G.zonesSeen.length || G.zonesSeen[G.zonesSeen.length - 1] !== zi) G.zonesSeen.push(zi); SFX.tick(); }
  const sub = S.subTier(PLANT === 'stuckzone' ? Math.min(G.alt, 2.99) : G.alt); [...$('pills').children].forEach((el, j) => el.classList.toggle('on', j <= sub));
  G.distM = m; $('dist').textContent = S.fmtDist(m); G.unit = S.unitOf(m);
  // pickups (climb only)
  pickups.forEach((p) => { const u = p.userData; if (u.collected) { if (u.pop >= 0) { u.pop += dt; const k = u.pop / 0.4; p.scale.setScalar(1 + 1.8 * Math.sin(clamp(k) * 1.6)); u.parts.box.visible = k < 0.25; u.parts.lab.material.opacity = 1 - clamp(k); if (k >= 1) p.visible = false; } return; }
    u.parts.rays.material.uniforms.t.value = G.clock; const dy = u.yb - camY; p.visible = Math.abs(dy) < 14; if (!p.visible) return; const k = smooth(0, 7, dy); p.position.set(u.side * 2.4 * k, u.yb, 0.6); p.rotation.y = Math.sin(G.clock * 2 + u.yb) * 0.4; p.rotation.z = Math.sin(G.clock * 3 + u.yb) * 0.08;
    if (G.state === 'up' && camY >= u.yb - 0.25) { u.collected = true; u.pop = 0; G.pickups++; G.luckMult *= 2; p.position.set(0, u.yb, 0.6); const s = screenOf(new THREE.Vector3(0, camY, 0)); luckLabel(); SFX.coin(); } });
  // luck
  G.luckBase = PLANT === 'flatluck' ? 1 : S.luckBase(G.alt); if (G.state === 'up') { G.luck = G.luckBase * G.luckMult; G.luckPeak = G.luck; } else G.luck = G.luckPeak || G.luck; $('luckv').textContent = (G.luck >= 10 ? Math.round(G.luck) : G.luck.toFixed(2)) + 'X';
  // the egg punches a cloud layer: a puff burst
  const sh = zones.zs[1].shelves; if (sh && G.state === 'up') for (let k = 0; k < sh.length; k++) { const y = sh[k]; if (prevCam < y && camY >= y) { puffs.burst(new THREE.Vector3(0, camY, 0.5), 22, 7); G.puffN++; SFX.tick(); } }
  // THE WAY DOWN (round 3): the egg sways left and right of centre (about 5% of the frame's width, a slow 1-2 s wobble, from the game clock so a film and a wall repeat), the ribbon behind it is its recorded path, and after the peak the ribbon swings to lie above it
  G.downT = G.state === 'down' ? G.downT + dt : 0; { const ramp = clamp(G.downT / 0.6), Wu = 9.94 * aspect, A = (PLANT === 'nosway' ? 0 : 0.05) * Wu * ramp; G.sway = A * (0.7 * Math.sin(2 * Math.PI * G.clock / 1.7) + 0.3 * Math.sin(2 * Math.PI * G.clock / 0.95 + 1.3)); }
  { const target = G.state === 'down' ? Math.PI : 0, stepP = Math.PI * dt / 0.3; G.phi = (G.phi || 0) + Math.max(-stepP, Math.min(stepP, target - (G.phi || 0))); }
  eggG.position.set(G.sway || 0, G.eggY, 0); eggG.rotation.set(0.1 * Math.sin(G.clock * 5), G.clock * 4, 0.12 * Math.sin(G.clock * 3)); (G.hist = G.hist || []).push(eggG.position.x); if (G.hist.length > 240) G.hist.shift(); SFX.log;
  // the end of the fall: cut to the yard and drop the last bit
  if (G.state === 'down' && G.alt < 0.03 && !G.dropping) { G.dropping = { y: G.eggY, v: 8 }; G.view = 'toss'; setBody('ground'); document.body.classList.remove('ground'); document.body.classList.add('flight'); eggG.scale.setScalar(1); trail.visible = false; }
  if (G.dropping) { const d = G.dropping; d.v += 26 * dt; d.y -= d.v * dt; const k = clamp(1 - (d.y - 0.46) / 3); G.eggY = d.y; eggG.position.set(LAND.x * k, d.y, LAND.z * k); G.camY = 0.5; if (d.y <= 0.46) { G.dropping = null; G.alt = 0; landing(); } }
  if (G.state === 'down' && PLANT !== 'stuck') { /* fall ends through the drop above */ }
}

// ---------------------------------------------------------------- camera per view, resize, render
const CAMS = { toss: { pos: new THREE.Vector3(0.05, 3.0, 5.5), look: new THREE.Vector3(0.05, 0.6, -0.5) }, train: { pos: new THREE.Vector3(1.25, 1.5, 3.2), look: new THREE.Vector3(1.25, 1.2, -1.7) } };
const landCam = () => { const d = aspect > 1.2 ? 3.2 : 6.2; return { pos: new THREE.Vector3(LAND.x, 1.0, LAND.z + d), look: new THREE.Vector3(LAND.x, 0.74, LAND.z) }; };   // the landing shot: the egg centred, close, the horizon and the towers behind it
const BESIDE = () => (aspect > 1.2 ? { x: 1.15, z: -0.35 } : { x: 0.85, z: -0.9 });
const FLIGHT_DROP = 0.4, LAND_D = 3.5, LAND_Y = 0.9, LAND_LOOK = 1.3, LAND_SHIFT = 0.1;
const DBG = Q.get('cam') ? Q.get('cam').split(',').map(Number) : null;
function placeCamera() {
  let v = G.state === 'train' ? 'train' : G.view;
  if (v === 'flight') { const cy = G.camY - FLIGHT_DROP; camera.position.set(0, cy, CAM_Z); camera.lookAt(0, cy, 0); }   // the egg rides at 0.46 of the height, the counter line just above it
  else if (v === 'land') { const c = landCam(), t = CAMS.toss, k = G.hopMix || 0; camera.position.lerpVectors(c.pos, t.pos, k); camera.lookAt(new THREE.Vector3().lerpVectors(c.look, t.look, k)); }
  else { const c = CAMS[v]; camera.position.copy(c.pos); camera.lookAt(c.look); if (v === 'toss' && aspect > 1.2 && G.landK > 0) { const hh = 2 * LAND_D * Math.tan(FOV * Math.PI / 360), cx = 0.05 + LAND_SHIFT * hh * aspect, k = easeInOut(G.landK); camera.position.set(lerp(c.pos.x, cx, k), lerp(c.pos.y, LAND_Y, k), lerp(c.pos.z, LAND_D, k)); camera.lookAt(lerp(c.look.x, cx, k), lerp(c.look.y, LAND_LOOK, k), lerp(c.look.z, 0, k)); }   // turned, for the throw (meter, heave, burst): the camera closes on the thrower, full body centre-left, as the original's 16:9 shot; the idle yard and the pen keep the wide view
 if (DBG) { camera.position.set(DBG[0], DBG[1], DBG[2]); camera.lookAt(DBG[3], DBG[4], DBG[5]); } if (G.shake > 0) { const k = G.shake / 0.15; camera.position.x += Math.sin(G.clock * 90) * 0.06 * k; camera.position.y += Math.cos(G.clock * 77) * 0.05 * k; } }
  camera.updateMatrixWorld(true);
}
function applyWorld() {
  const flight = G.view === 'flight'; const alt = flight ? G.alt : 0;
  applyAlt(sky, lights, fog, alt, PLANT);
  grade.uniforms.sat.value = gradeSat(alt) * (PLANT === 'grey' ? 0.6 : 1); grade.uniforms.gain.value = (flight ? 0.8 + 0.2 * smooth(4.9, 5.3, alt) : 1) * (1 - 0.62 * smooth(3.0, 3.5, alt) * (1 - smooth(3.9, 4.3, alt))); /* Moonside: less saturated (the neon trail brings its own colour) and a touch brighter, so the frame keeps the original's tone */
  if (G.flashT != null && PLANT !== 'fogland' && PLANT !== 'washland') { /* the landing: a RADIAL burst at the impact point (hot white-cyan core, light rays out of it, clear edges so the turf and the city keep their colour) */ const p = screenOf(new THREE.Vector3(LAND.x, 0.1, LAND.z)), R = innerHeight * 0.62, el = $('flash'); el.style.background = `radial-gradient(circle ${R}px at ${p.x}px ${p.y}px, #ffffff 0, #ffffff 27%, rgba(205,255,255,0.92) 38%, rgba(110,235,255,0.5) 56%, rgba(60,200,255,0) 86%), repeating-conic-gradient(from ${G.flashT * 40}deg at ${p.x}px ${p.y}px, rgba(255,255,255,0.8) 0deg 2.4deg, rgba(255,255,255,0) 2.4deg 10deg)`; el.style.maskImage = `radial-gradient(circle ${R * 1.1}px at ${p.x}px ${p.y}px, #000 0, #000 25%, rgba(0,0,0,0) 90%)`; el.style.webkitMaskImage = el.style.maskImage; }
  dimPass.uniforms.dim.value = G.dimV;
  const inFlight = G.state === 'up' || G.state === 'down';
  zones.update({ ground: !flight, alt: flight ? G.alt : 0, camY: flight ? G.camY : 0.5, t: G.clock, dt: DT, rand: G.vrng, speedU: G.speedU || 0 });
  // yard visible until altitude is high; zones visible by altitude (done inside)
  yard.group.visible = !flight || G.alt < 0.9;
  bo.root.visible = (!flight || G.alt < 0.7) && G.state !== 'train'; yard.pen.visible = true; yard.train.visible = true;
  // shadows only matter in the yard views
  renderer.shadowMap.enabled = !flight;
  bloom.strength = flight ? Math.max(0.1, 0.24 + 0.12 * smooth(0.5, 3, G.alt) - 0.25 * smooth(3.9, 4.4, G.alt) - 0.05 * smooth(4.9, 5.2, G.alt)) : 0.4; bloom.threshold = flight ? 0.96 + 0.3 * smooth(4.9, 5.2, G.alt) : 1.0;   /* round 3: only the trail's light (value >= 0.96) blooms */   // the Fizz keeps its colour: a hot glow washes the purple (tone wall)
  // TRAIN: Bo cuts to the yellow pad and curls; the dumbbell rides his hand
  if (G.state === 'train') { bo.root.visible = true; bo.root.position.copy(TRAIN_AT); eggG.visible = false; dumbbell.visible = true; const hp = handPos(bo); dumbbell.position.copy(hp); dumbbell.rotation.set(0, 0.2, 0.0); }
  else { const lk = G.view === 'land' && PLANT !== 'noland' ? 1 - (G.hopMix || 0) : 0, bs = BESIDE(); bo.root.position.set(lerp(BO_HOME.x, LAND.x + bs.x, lk), BO_HOME.y, lerp(BO_HOME.z, LAND.z + bs.z, lk)); bo.root.rotation.y = lerp(0.28, -0.35, lk); dumbbell.visible = false; if (G.state === 'ground' || G.state === 'meter' || G.state === 'heave') eggG.visible = true; }
  if (trail.visible) { trail.position.set(eggG.position.x, eggG.position.y - 0.25, -0.05); if (trail.userData.update) trail.userData.update({ hist: G.hist || [], phi: G.phi || 0, t: G.clock }); }
  burstFx.fragments(trail.visible && G.state === 'down', new THREE.Vector3(eggG.position.x, eggG.position.y, 0.2));
  { const yardOn = !flight && G.state !== 'hatch' && G.state !== 'crack'; shoulder.root.visible = yardOn && G.state !== 'train'; if (shoulder.root.visible) { shoulder.root.position.set(BO_HOME.x + 0.62, 1.38 + 0.05 * Math.sin(G.clock * 2.4), 0.3); shoulder.update(G.clock, 1.3); } burstFx.fountain(yardOn && G.state !== 'train', new THREE.Vector3(BO_HOME.x + 1.7, 0.05, -0.3)); G.skinFlash = Math.max(0, (G.skinFlash || 0) - DT); paintSkin(); }
  burstFx.shed(trail.visible && inFlight && PLANT !== 'candytrail', new THREE.Vector3(eggG.position.x, eggG.position.y - 0.9, 0));
  trail.material.uniforms.t.value = G.clock; if (PLANT === 'ghosttrail') trail.material.uniforms.gain.value = lerp(0.62, 1.05, smooth(1.2, 2.4, alt));   // the rejected faint trail's own daylight gain (plant only)
  const k = inFlight ? clamp(G.speedU / 60) * (G.state === 'down' ? 0.4 : 1) : 0; speed.draw(inFlight && G.view === 'flight', k, G.clock);
  if (Q.get('egg') === '0' && !inFlight) eggG.visible = false;   // film only: Bo's legs without the egg in front of them
  sky.visible = true;
}
let aspect = 0.46;
function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, MAXDPR); aspect = w / h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h);
  camera.aspect = aspect; camera.updateProjectionMatrix(); zones.setAspect(aspect); speed.resize(w, h, dpr); bloom.setSize(w * dpr, h * dpr);
  // turned: a wider picture shows more of the yard at the sides; keep Bo's height the same
}
addEventListener('resize', resize); resize();
const EGGONLY = Q.get('eggonly') === '1';   // measuring only: the egg alone on black (the egg_visible wall compares it with the normal frame to read what covers it)
function render() { placeCamera(); applyWorld(); placeCamera(); HUD.pickups(pickups, screenOf); const hid = []; if (Q.get('trailoff') === '1') { hid.push([trail, trail.visible]); trail.visible = false; }   // measuring only: the same instant without the trail (the trail_attached wall subtracts it)
  if (EGGONLY) for (const o of [sky, zones.root, yard.group, bo.root, trail, shoulder.root, crack, burstFx.batch, landFx.root, burstFx.debrisMesh(), shell && shell.mesh, puffs.group || puffs.mesh]) { if (!o) continue; hid.push([o, o.visible]); o.visible = false; } composer.render(); for (const [o, v] of hid) o.visible = v; if (reveal.active && G.hatch && G.hatch.phase === 'reveal') { renderer.autoClear = false; renderer.clearDepth(); renderer.render(petScene, camera); renderer.autoClear = true; } }

// ---------------------------------------------------------------- input: the REAL handlers
const onTapStage = (e) => { if (G.state === 'meter') { tapMeter(); } };
$('toss').addEventListener('pointerdown', (e) => { e.preventDefault(); if (PLANT === 'deadtoss') return; if (G.state === 'ground') goMeter(); });
$('auto').addEventListener('pointerdown', (e) => { e.preventDefault(); G.auto = !G.auto; $('auto').classList.toggle('on', G.auto); G.autoWait = 0.5; });
$('meter').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tapMeter(); });
stageEl.addEventListener('pointerdown', onTapStage); $('fx').addEventListener('pointerdown', onTapStage);
document.body.addEventListener('pointerdown', (e) => { if (G.state === 'meter' && !e.target.closest('#auto,#toss,.hc')) tapMeter(); });
const trainBtn = $('train');
trainBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (G.state !== 'ground') return; try { trainBtn.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ } G.state = 'train'; G.st = 0; G.curlT = 0; G.curlN = 0; G.view = 'train'; trainBtn.classList.add('down'); setBody('train'); $('toss').disabled = true; });
const trainEnd = () => { if (G.state !== 'train') return; trainBtn.classList.remove('down'); goGround(); G.view = 'toss'; };
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => trainBtn.addEventListener(n, trainEnd)); addEventListener('blur', trainEnd);
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (G.state === 'ground') goMeter(); else if (G.state === 'meter') tapMeter(); } });

// ---------------------------------------------------------------- the clock: real (rAF) or held (advanced by the test; time is not the player, the tap always is)
let acc = 0, last = performance.now();
function advance(ms, doRender = true) { acc += ms / 1000; while (acc >= DT - 1e-9) { step(DT); acc -= DT; } if (doRender) render(); }
window.__clock = { held: HELD, advance, now: () => G.clock };
if (!HELD) { const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; advance(dt * 1000, true); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
// Bo as built (read-only): the legs' share of his height at rest, the knee pivots, and the knee bend / heel lift of the pose he is in now
function boRig() { bo.root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(bo.root), hip = new THREE.Vector3(); bo.legs.l.getWorldPosition(hip); const total = box.max.y - box.min.y;
  const byName = (n) => { let r = null; bo.root.traverse((o) => { if (o.name === n) r = o; }); return r; }, wOf = (o) => { o.geometry.computeBoundingBox(); const z = o.geometry.boundingBox; return z.max.x - z.min.x; };
  const sole = (s) => { const o = byName('sole_' + s), c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()), dx = new THREE.Vector3(1, 0, 0).transformDirection(bo.root.matrixWorld), hw = wOf(o) / 2, px = (v) => v.clone().project(camera).x * 0.5 * innerWidth; return { cx: px(c), w: Math.abs(px(c.clone().addScaledVector(dx, hw)) - px(c.clone().addScaledVector(dx, -hw))) }; };   // the sole's screen centre, and the screen width of its own x extent
  const sl = sole('l'), sr = sole('r'), joints = ['l', 'r'].map((s) => ({ joint: 'knee_' + s, w: wOf(byName('knee_' + s)), limbW: Math.max(wOf(byName('thigh_' + s)), wOf(byName('shin_' + s))) }));
  return { height: total, hipY: hip.y - box.min.y, solesApartInSoleWidths: Math.abs(sl.cx - sr.cx) / ((sl.w + sr.w) / 2), joints, hipToSoleOverHeight: (hip.y - box.min.y) / total, kneePivots: Object.keys(bo.knees), kneeDeg: bo.rig.kneeDeg, heelDeg: bo.rig.heelDeg }; }
// the read-only mirror: a wall may READ this, never call into the game
Object.defineProperty(window, '__egg', { get() {
  placeCamera();
  const eggScreen = (G.view === 'flight' && eggG.visible) ? screenOf(eggG.position) : null;
  const tailW = G.view === 'flight' ? screenOf(new THREE.Vector3(eggG.position.x, eggG.position.y - 3.2 * trail.scale.y, eggG.position.z)) : null;
  const txt = (id) => document.getElementById(id).textContent;
  const vis = (id) => { const e = document.getElementById(id); return +getComputedStyle(e).opacity > 0.05 && getComputedStyle(e).display !== 'none'; };
  return { ...HUD.info(), state: G.state, view: G.view, clock: G.clock, marker: G.state === 'meter' ? (G.mt < 0 ? 0 : S.markerAt(G.mt, G.level, PLANT)) : null, releaseAt: G.releaseAt, relT: G.releaseAt == null ? null : G.clock - G.releaseAt, periodS: S.periodOf(G.level, PLANT), logNow: G.logNow, meterT: G.mt, level: G.level, xp: G.xp, strength: strength(), auto: G.auto, alt: G.alt, distM: G.distM, unit: G.unit, plan: G.plan, last: G.last, peakM: G.last && G.last.peak, tapAt: G.tapAt, rig: boRig(), earthDrawn: zones.earthDrawn(camera), luckLabels: [...document.querySelectorAll('#floaters .fl')].filter((e) => /^x2/.test(e.textContent)).map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }), quarks: burstFx.count(),
    luck: G.luck, luckBase: G.luckBase, luckMult: G.luckMult, pickups: G.pickups, cracks: G.cracks, flashes: G.flashes, shells: G.shells, crackVisible: crack.visible, landedAt: G.landedAt, tossEnabledAt: G.tossEnabledAt, tossEnabled: !$('toss').disabled && document.body.classList.contains('ground'), throws: G.throws, puffs: G.puffN, xpFloats: G.xpFloats,
    eggBodyPx: eggG.scale.x * EGG_BODY_W * innerHeight / 9.94, landScreen: (() => { const q = screenOf(new THREE.Vector3(LAND.x, 0.1, LAND.z)); return { x: q.x / innerWidth, y: q.y / innerHeight }; })(), debrisUp: burstFx.debrisPoints().filter((p) => p.y > 0.35).map((p) => { const q = screenOf(p); return { x: q.x / innerWidth, y: q.y / innerHeight }; }).filter((q) => q.x > 0 && q.x < 1 && q.y > 0 && q.y < 1), sway: G.sway || 0, phi: G.phi || 0, trailPts: G.view === 'flight' ? [0.2, 0.4, 0.6].map((f) => { const q = ribbonPoint(f, G.hist || [], G.phi || 0, G.clock, trail.material.uniforms.len ? trail.material.uniforms.len.value : 5.2); const v = new THREE.Vector3(q[0] * trail.scale.x, q[1] * trail.scale.y, 0).add(new THREE.Vector3(eggG.position.x, eggG.position.y - 0.25, 0)); const sc = screenOf(v); return { x: sc.x / innerWidth, y: sc.y / innerHeight }; }) : null, skin: G.skin || 'tar', skinZone: G.skinZone || 0, skinFlash: G.skinFlash || 0, arcs: burstFx.arcCount(), zonesSeen: G.zonesSeen.map((i) => zonesJ.zones[i].name), zname: txt('zname'), bannerVisible: vis('banner'), dist: txt('dist'), luckText: txt('luckv'), taplabel: txt('taplabel'), taplabelClass: $('taplabel').className, callout: txt('callout'), calloutShown: vis('callout'),
    pillsOn: [...$('pills').children].filter((e) => e.classList.contains('on')).length, eggScreen, eggWidthPx: (() => { if (!eggScreen) return null; const b = new THREE.Box3().setFromObject(eggG); const xs = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) xs.push(new THREE.Vector3(x, y, z).project(camera).x * 0.5 * innerWidth); return Math.max(...xs) - Math.min(...xs); })(), tailScreen: tailW, eggBottomY: eggScreen ? screenOf(new THREE.Vector3(eggG.position.x, eggG.position.y - 0.46 * eggG.scale.x, 0)).y : null, trailVisible: trail.visible, landEgg: (() => { if (!eggG.visible || G.state !== 'crack') return null; const b = new THREE.Box3().setFromObject(eggG), xs = [], ys = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const q = screenOf(new THREE.Vector3(x, y, z)); xs.push(q.x / innerWidth); ys.push(q.y / innerHeight); } return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; })(), landFx: landFx.info(), trailLenFrac: tailW && eggScreen ? (tailW.y - eggScreen.y) / innerHeight : 0, plant: PLANT, held: HELD, late: LATE, speedU: G.speedU,
    sfx: SFX.sfxLog().length, vw: innerWidth, vh: innerHeight, camY: G.camY, floaters: document.querySelectorAll('#floaters .fl').length, hudOverlap: null,
    cash: G.cash, rate: G.rate || 0, cashText: txt('cashv'), rateText: txt('ratev'), signText: penView.signText, penCount: G.penPets.length, penIds: G.penPets.map((p) => p.id), penGold: G.penPets.map((p) => !!p.gold), penNames: G.penPets.map((p) => p.name), penBorn: G.penPets.map((p) => p.born), landedPenAt: G.landedPenAt, lastPet: G.lastPet && { id: G.lastPet.id, gold: G.lastPet.gold, earn: G.lastPet.earn },
    toastText: txt('toast'), toastShown: vis('toast'), dim: G.dimV, hatchPhase: G.hatch ? G.hatch.phase : null, hatch: reveal.info(), silScreen: reveal.silScreen(), penSlotsInView: G.penPets.map((p, i) => { const q = penView.slotWorld(i).clone().project(camera); return { x: (q.x * 0.5 + 0.5) * innerWidth, y: (-q.y * 0.5 + 0.5) * innerHeight }; }), signScreen: (() => { const q = yard.pen.localToWorld(new THREE.Vector3(0, 1.7, -1.7)).project(camera); return { x: (q.x * 0.5 + 0.5) * innerWidth, y: (-q.y * 0.5 + 0.5) * innerHeight }; })() };
} });
// the body-clear mirror (read-only): the egg's bounding sphere (radius x0.9) against the world boxes of Bo's torso, belt, hips (shorts) and head parts (hands and forearms are excluded, they hold the egg); gap < 0 = the egg is inside him. Plus the screen boxes the wall compares (chin, chest, egg).
window.__bodyInfo = () => {
  bo.root.updateMatrixWorld(true); eggG.updateMatrixWorld(true); const names = { body: ['torso', 'belt', 'shorts_l', 'shorts_r'], head: ['head', 'cap_crown', 'cap_brim', 'ear_l', 'ear_r'] }, boxes = [], boxOf = { body: new THREE.Box3(), head: new THREE.Box3() };
  bo.root.traverse((o) => { if (!o.isMesh) return; for (const [k, list] of Object.entries(names)) if (list.includes(o.name)) { const b = new THREE.Box3().setFromObject(o); boxes.push(b); boxOf[k].union(b); } });
  const eb = new THREE.Box3().setFromObject(eggG), c = eb.getCenter(new THREE.Vector3()), r = 0.9 * 0.5 * Math.max(...eb.getSize(new THREE.Vector3()).toArray());
  let gap = 1e9; for (const b of boxes) gap = Math.min(gap, b.distanceToPoint(c) - r);   // 0 or less when the centre is inside a box: distanceToPoint is 0 inside, so subtract r
  const rect = (b) => { const xs = [], ys = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const q = screenOf(new THREE.Vector3(x, y, z)); xs.push(q.x / innerWidth); ys.push(q.y / innerHeight); } return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
  const eggRect = rect(eb), chin = rect(boxOf.head).y1, torso = rect(boxOf.body), centre = screenOf(c); const feetL = new THREE.Box3(), feetR = new THREE.Box3(), all = new THREE.Box3().setFromObject(bo.root); bo.root.traverse((o) => { if (o.isMesh && /^(shoe|sole)_l$/.test(o.name)) feetL.union(new THREE.Box3().setFromObject(o)); if (o.isMesh && /^(shoe|sole)_r$/.test(o.name)) feetR.union(new THREE.Box3().setFromObject(o)); });
  return { boVisible: bo.root.visible, boRect: rect(all), headRect: rect(boxOf.head), feetRects: [rect(feetL), rect(feetR)], gap, eggCentreX: centre.x / innerWidth, eggCentreY: centre.y / innerHeight, chinY: chin, chest: torso, eggBox: eggRect, state: G.state, relT: G.releaseAt == null ? null : G.clock - G.releaseAt, windT: G.state === 'heave' ? G.st : null };
};
window.__layers = () => (G.view === 'flight' ? zones.visibleLayers(camera, aspect) : []);
window.__bounds = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
setBody('ground'); goGround(); $('strv').textContent = strength(); $('lvlv').textContent = G.level; $('xpbar').firstElementChild.style.width = '0%';
if (FILM) document.body.classList.add('film');
render(); document.body.dataset.ready = '1'; window.__ready = true;
// the platform's boot signal: declared on the first PAINTED frame (the platform paints the loading surface until it reads ok)
requestAnimationFrame(() => requestAnimationFrame(() => { window.__MOSA_BOOT = window.__MOSA_BOOT || {}; window.__MOSA_BOOT.ok = true; }));
