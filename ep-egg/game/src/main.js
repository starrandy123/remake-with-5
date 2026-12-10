// SUNNY SIDE UP, phase 1: the throw and the climb. State machine: ground -> meter -> heave -> up -> down -> crack -> hatch (a stub: phase 2 rolls the odds here) -> ground. TRAIN is a side state off ground.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { loadAll, A, whole } from './assets.js';
import * as S from './sim.js';
import { clamp, lerp, smooth, easeInOut, pop, mulberry32 } from './util.js';
import { makeYard, makeCrack } from './yard.js';
import { makeBo, poseHug, poseHeave, poseCurl, handPos, HEAVE_S } from './bo.js';
import { makeZones, CAM_Z, FOV, halfH } from './zones.js';
import { makeSky, makeLights, applyAlt } from './sky.js';
import { makeTrail, makePickup, Puffs, shellBurst, makeSpeedLines } from './fx.js';
import * as SFX from './sfx.js';
import { initPets, makePet } from './pets.js';
import * as ODDS from './odds.js';
import * as PEN from './pen.js';
import { makeReveal } from './reveal.js';
import { makePenView } from './penview.js';

const Q = new URLSearchParams(location.search);
const PLANT = Q.get('plant') || '', HELD = Q.get('clock') === 'held', LATE = Q.get('save') === 'late', FILM = Q.get('film') === '1';
const $ = (id) => document.getElementById(id);
const json = (n) => fetch('./data/' + n + '.json').then((r) => r.json());
const [meterJ, ecoJ, zonesJ, petsJ] = await Promise.all([json('meter'), json('economy'), json('zones'), json('pets')]);
const HSEED = +(Q.get('seed') || 7);
S.init(meterJ, ecoJ, zonesJ); const ZH = zonesJ.zoneHeightU;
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
const GRADE = { uniforms: { tDiffuse: { value: null }, sat: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126,0.7152,0.0722)); gl_FragColor = vec4(mix(vec3(l), c.rgb, sat), c.a); }' };
if (PLANT === 'hudclash') document.body.classList.add('hudclash');
const grade = new ShaderPass(GRADE); grade.uniforms.sat.value = PLANT === 'grey' ? 0.6 : 1.0;
initPets(renderer); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); if (Q.get('nobloom')) bloom.enabled = false; composer.addPass(grade); composer.addPass(new OutputPass());
// the hatch's dim, applied to the finished (sRGB) picture so it is the value drop LOOK_READ measured (V x0.57, then x0.42), not a linear-light multiply
const dimPass = new ShaderPass({ uniforms: { tDiffuse: { value: null }, dim: { value: 1 } }, vertexShader: GRADE.vertexShader, fragmentShader: 'uniform sampler2D tDiffuse; uniform float dim; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(c.rgb * dim, c.a); }' }); composer.addPass(dimPass);

// ---------------------------------------------------------------- the world
// per-zone colour grade (art direction, keyed by altitude): the saturation each zone is graded to
const GKEY = [[0, 1.15], [0.3, 1.1], [0.5, 1.0], [1, 0.95], [1.5, 1.95], [2.0, 1.1], [2.55, 1.05], [3.5, 0.84], [4.3, 1.12], [5, 1.12]];
const gradeSat = (a) => { let i = 0; while (i < GKEY.length - 2 && a > GKEY[i + 1][0]) i++; const [a0, v0] = GKEY[i], [a1, v1] = GKEY[i + 1]; return lerp(v0, v1, clamp((a - a0) / (a1 - a0))); };
const sky = makeSky(); scene.add(sky); const lights = makeLights(scene);
const yard = makeYard(); scene.add(yard.group);
const zones = makeZones(ZH, PLANT); scene.add(zones.root);
const crack = makeCrack(); scene.add(crack);
const puffs = new Puffs(scene);
// hot toy plastic: every lit surface carries a little of its own colour so no edge goes dull
scene.traverse((o) => { if (o.isMesh && o.material && o.material.emissive && o.material.color && !o.userData.hot && o.material.type === 'MeshStandardMaterial' && !o.userData.skip) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.2); o.userData.hot = 1; } });
const BO_HOME = new THREE.Vector3(0.05, 0.08, 0), TRAIN_AT = new THREE.Vector3(1.25, 0.07, -1.7), LAND = new THREE.Vector3(0.34, 0, 0.75);
const bo = makeBo(); bo.root.position.copy(BO_HOME); bo.root.rotation.y = 0.28; scene.add(bo.root);
bo.root.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive && o.material.emissive.copy(o.material.color).multiplyScalar(0.22); o.castShadow = true; } });
const eggG = new THREE.Group(); eggG.add(whole('egg')); scene.add(eggG);
eggG.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.4); } });
const trail = makeTrail(); scene.add(trail); trail.visible = false;   // its own node: the egg spins about its long axis, a trail parented to it turns edge-on

const dumbbell = whole('dumbbell'); dumbbell.visible = false; scene.add(dumbbell);
dumbbell.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.25); } });
const pickups = []; for (const alt of [1.1, 2.7, 4.3]) { const p = makePickup(ZH * alt + 0.5, (pickups.length % 2) ? 1 : -1); p.visible = false; scene.add(p); pickups.push(p); }
let shell = null;
const speed = makeSpeedLines($('fx'));

// ---------------------------------------------------------------- game state (read-only mirror on window.__egg)
const G = {
  state: 'ground', st: 0, clock: 0, mt: 0, level: LATE ? ecoJ.lateLevel : 0, xp: 0, auto: false, rng: mulberry32(2026), vrng: mulberry32(99),
  plan: null, ft: 0, alt: 0, camY: 0.5, eggY: 0.5, last: null, pickups: 0, luckMult: 1, cracks: 0, flashes: 0, shells: 0, landedAt: -1, tossEnabledAt: 0, throws: 0, curlT: 0, curlN: 0, xpFloats: 0,
  dropping: null, dying: [], cash: 0, penPets: [], hatch: null, toastT: -10, dimV: 1, bannerZone: -1, bannerT: -10, zonesSeen: [], shake: 0, calloutT: -10, camLag: 0.5, puffN: 0, autoWait: 0, autoAt: 0, train: false, view: 'toss', lastZ: -1,
};
const EGG_FLIGHT = () => (aspect > 1 ? 1.9 : 1.25);   // sized by the screen's SHORT side: about 0.12 H upright, 0.15 H turned
const strength = () => S.strengthAt(G.level);
const setBody = (s) => { document.body.classList.remove('ground', 'meter', 'flight', 'train', 'crack', 'hatch'); document.body.classList.add(s); };
// DOM bits that animate are driven by the GAME clock (so a held clock and a film see them where a player would), never by CSS time
const FL = [];
const FLOAT = (txt, x, y, col, big = 1) => { const d = document.createElement('div'); d.className = 'fl'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; if (col) d.style.color = col; d.style.fontSize = `calc(var(--u) * ${3.0 * big})`; d.style.transform = 'translateX(-50%)'; $('floaters').appendChild(d); FL.push({ d, born: G.clock, life: 1.1, kind: 'fl' }); };
function tickDom() { for (let i = FL.length - 1; i >= 0; i--) { const f = FL[i], k = (G.clock - f.born) / f.life; if (k >= 1) { f.d.remove(); FL.splice(i, 1); continue; }
  if (f.kind === 'fl') { f.d.style.transform = `translateX(-50%) translateY(${-innerHeight * 0.1 * k}px) scale(${0.7 + 0.4 * k})`; f.d.style.opacity = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2; }
  else { const e = 1 - Math.pow(1 - k, 2); f.d.style.transform = `translate(${f.dx * e}px,${f.dy * e}px) scale(${0.4 + 0.7 * e}) rotate(${f.rot * e}deg)`; f.d.style.opacity = String(1 - k); } } }
const screenOf = (v) => { const p = v.clone().project(camera); return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight, ndcX: p.x, ndcY: p.y }; };

function goGround() { G.state = 'ground'; G.st = 0; G.tossEnabledAt = G.clock; setBody('ground'); $('toss').disabled = false; G.view = 'toss'; $('meter').classList.remove('hit'); G.autoWait = 0.6; eggG.visible = true; trail.visible = false; eggG.scale.setScalar(0.1); G.eggPop = 0; }
function goMeter() {
  if (G.state !== 'ground') return; G.state = 'meter'; G.st = 0; G.mt = -meterJ.springInS; crack.visible = false; G.autoDone = false; setBody('meter'); $('toss').disabled = true; G.autoAt = 0.9 + G.rng() * 0.9; G.autoTarget = ecoJ.autoTapLow + G.rng() * (ecoJ.autoTapHigh - ecoJ.autoTapLow);
  const tl = $('taplabel'); tl.textContent = 'TAP!'; tl.className = ''; $('stars').innerHTML = '';
}
function tapMeter() {
  if (G.state !== 'meter' || G.mt < 0) return; const t = G.mt, p = S.markerAt(t), sweet = S.isSweet(p), frame = sweet && S.topTimes(t) * 1000 <= meterJ.frameMs;
  const score = S.scoreOf(p, PLANT), peak = S.peakMeters(score, strength(), frame, PLANT);
  G.last = { p, score, sweet, frame, peak, strength: strength(), t }; G.throws++;
  const tl = $('taplabel'); $('meter').classList.add('hit');
  if (sweet) { tl.textContent = ''; tl.className = 'hidden'; starBurst(p); SFX.perfect(frame); callout(frame ? 'FRAME PERFECT!' : 'PERFECT!', frame ? 'frame' : 'good'); }
  else { tl.textContent = score > 0.5 ? 'GOOD' : 'OK'; tl.className = ''; SFX.tick(); }
  G.state = 'heave'; G.st = 0; SFX.heave();
}
function starBurst(p) { const host = $('stars'); host.innerHTML = ''; const bar = $('bar').getBoundingClientRect(), y = (1 - p) * bar.height; for (let i = 0; i < 10; i++) { const s = document.createElement('i'); s.className = 'star'; const a = Math.PI * (0.55 + 0.9 * (i / 10)), r = 40 + (i % 3) * 22 + (i * 7 % 13); s.style.left = '0px'; s.style.top = y + 'px'; host.appendChild(s);
  FL.push({ d: s, born: G.clock, life: 0.5, kind: 'star', dx: Math.cos(a) * r, dy: -Math.sin(a) * r, rot: i * 50 }); } }
function callout(txt, cls) { const c = $('callout'); c.textContent = txt; c.className = cls; c.style.opacity = '1'; G.calloutT = G.clock; }
function toFlight() {
  G.state = 'up'; G.st = 0; G.ft = 0; G.plan = S.flightPlan(G.last.peak); G.pickups = 0; G.luckMult = 1; G.zonesSeen = []; G.bannerZone = -1; G.view = 'flight'; setBody('flight'); G.camLag = 0.5;
  pickups.forEach((p) => { p.userData.collected = false; p.userData.pop = -1; p.visible = true; p.userData.parts.box.visible = true; p.scale.setScalar(1); });
  eggG.scale.setScalar(EGG_FLIGHT()); trail.scale.setScalar(1.25); trail.material.uniforms.w.value = aspect > 1 ? 0.8 : 0.42; if (PLANT === 'thintrail') trail.scale.x *= 0.15; trail.visible = true; SFX.whoosh(0); G.eggX = 0; G.camY = G.eggY = 0.5; G.alt = 0; eggG.position.set(0, 0.5, 0);
}
function landing() {
  G.state = 'crack'; G.st = 0; G.landedAt = G.clock; G.cracks++; G.flashes++; G.shells++; setBody('crack'); G.view = 'toss'; G.shake = 0.15;
  eggG.visible = false; trail.visible = false; crack.position.set(LAND.x, 0.097, LAND.z); crack.visible = true; crack.scale.setScalar(0.1); G.crackT = 0;
  if (shell) shell.scene.remove(shell.mesh); shell = shellBurst(scene, new THREE.Vector3(LAND.x, 0.4, LAND.z), G.vrng); $('flash').style.opacity = '1'; G.flashT = 0; SFX.crack(); zones.root.visible = true;
}
const penView = makePenView(yard.pen, scene);
const reveal = makeReveal({ petScene, camera, rngFn: G.vrng, $, H: ecoJ.hatch, D: petsJ, sfx: SFX, getAspect: () => aspect });
const toast = (txt) => { $('toast').textContent = txt; G.toastT = G.clock; };
// THE HATCH: the luck the throw earned (G.luckPeak) and whether it got above Moonside decide the odds; then the roll, the fill, the two hops into the pen
function goHatch() {
  G.state = 'hatch'; G.st = 0; setBody('hatch'); $('toss').disabled = true;
  const luck = G.luckPeak || 1, above = !!(G.plan && G.plan.peakAlt >= 4), rng = mulberry32(ODDS.hatchSeed(HSEED, G.throws));
  const res = ODDS.roll(petsJ, rng, luck, above, PLANT), D = petsJ.pets.find((p) => p.id === res.id); res.name = D.name;
  let vals = ODDS.rollValues(petsJ, rng, res.n, ecoJ.hatch.rollCount), times = ODDS.rollTimes(ecoJ.hatch.rollCount, ecoJ.hatch.rollDur);
  if (PLANT === 'noroll') { vals = [res.n]; times = [0]; }                 // the plant: it jumps straight to the result
  const pet = makePet(res.id, res.gold, D.size); pet.born = G.clock;
  G.hatch = { phase: 'reveal', res, D, pet, luck, above, hopT: 0 };
  reveal.start(G.clock, res, pet, vals, times);
}
function startHop() {
  const H = G.hatch; H.phase = 'hop'; H.hopT = 0; const pet = H.pet; scene.add(pet.root); H.S = pet.root.position.clone(); H.S0 = pet.root.scale.x; H.slot = PEN.slotFor(G.penPets, petsJ.penCap);
  H.T = penView.slotWorld(H.slot); H.door = penView.doorWorld(); H.T0 = pet.size * H.D.dispScale; pet.root.rotation.y = 0; pet.silhouette(false);
}
function landInPen() {
  const H = G.hatch, pet = H.pet; const entry = { id: H.res.id, name: H.D.name, gold: H.res.gold, earn: H.D.earn, born: G.clock, obj: pet };
  const { slot, replaced } = PEN.addPet(G.penPets, entry, petsJ.penCap); pet.root.position.copy(penView.slotWorld(slot)); pet.root.scale.setScalar(H.T0); penView.objs[slot] = pet;
  if (replaced) { replaced.obj.dying = G.clock; G.dying.push(replaced.obj); toast(`${H.D.name} replaced ${replaced.name}`); }
  SFX.land(); G.landedPenAt = G.clock; reveal.finish(); G.hatch = null; G.lastPet = entry; goGround();
}

// ---------------------------------------------------------------- the one step (fixed 1/60 s, real or held clock)
const DT = 1 / 60;
function step(dt) {
  G.clock += dt; G.st += dt; const E = ecoJ;
  // the day's lights and the sky follow the altitude
  const alt = G.state === 'up' || G.state === 'down' ? G.alt : 0;
  switch (G.state) {
    case 'ground': {
      const q = G.eggPop = Math.min(1, (G.eggPop || 0) + dt / 0.35); eggG.scale.setScalar(0.1 + 0.9 * q);
      poseHug(bo, G.clock);
      if (G.auto) { G.autoWait -= dt; if (G.autoWait <= 0) goMeter(); }
      break; }
    case 'train': {
      G.curlT += dt; poseCurl(bo, G.curlT); const n = Math.floor(G.curlT / E.curlPeriodS);
      if (n > G.curlN) { G.curlN = n; gainXp(E.xpPerCurl); }
      break; }
    case 'meter': {
      G.mt += dt; poseHug(bo, G.clock);
      if (G.mt >= 0) { if (G.auto && G.mt >= G.autoTarget * (meterJ.periodS / 2) && !G.autoDone) { G.autoDone = true; tapMeter(); } }
      if (G.mt > meterJ.autoGiveUpS) tapMeter();
      break; }
    case 'heave': {
      const t = G.st, eg = poseHeave(bo, t); eggG.scale.setScalar(1); eggG.position.copy(bo.root.localToWorld(eg.clone()));
      if (t >= HEAVE_S) toFlight();
      break; }
    case 'up': case 'down': flightStep(dt); break;
    case 'crack': {
      if (G.st > E.crackHoldS) goHatch(); break; }
    case 'hatch': {
      const H = G.hatch;
      if (H.phase === 'reveal') { if (reveal.update(G.clock, dt) === 'done') startHop(); }
      else {
        reveal.update(G.clock, dt); H.hopT += dt; const T = E.hatch.hopDur * 2, u = clamp(H.hopT / T), seg = u < 0.5 ? 0 : 1, k = seg === 0 ? u * 2 : (u - 0.5) * 2, A0 = seg === 0 ? H.S : H.door, B0 = seg === 0 ? H.door : H.T, h = seg === 0 ? 1.1 : 0.5;
        const e = easeInOut(k), pr = H.pet.root; pr.position.lerpVectors(A0, B0, k); pr.position.y += h * 4 * k * (1 - k); const s0 = seg === 0 ? H.S0 : lerp(H.S0, H.T0, 0.9), s1 = seg === 0 ? lerp(H.S0, H.T0, 0.9) : H.T0, sq = 1 + 0.12 * Math.sin(k * Math.PI);
        pr.scale.set(lerp(s0, s1, e) / sq, lerp(s0, s1, e) * sq, lerp(s0, s1, e) / sq); H.pet.update(G.clock, 1);
        if (u >= 1) landInPen();
      }
      break; }
  }
  // Bo after the throw: arms stay up while the egg is away
  if (G.state === 'up' || G.state === 'down' || G.state === 'crack') poseHeave(bo, HEAVE_S + 0.3);
  if (G.state === 'hatch') poseHug(bo, G.clock);
  if (shell) { shell.update(dt); if (shell.done) shell = null; }
  puffs.update(dt); if (G.flashT != null) { G.flashT += dt; $('flash').style.opacity = String(Math.max(0, 1 - G.flashT / 0.2)); if (G.flashT > 0.2) G.flashT = null; }
  if (crack.visible) { G.crackT += dt; crack.scale.setScalar(Math.min(1, 0.3 + G.crackT / 0.15 * 0.7)); }
  if (G.state === 'ground' || G.state === 'meter') { if (crack.visible && G.state === 'meter') crack.visible = crack.visible; }
  if (G.state === 'ground' && crack.visible && G.st > 0.9) crack.visible = true;
  G.shake = Math.max(0, G.shake - dt);
  // the egg held: it wobbles in the hands
  if (G.state === 'ground' || G.state === 'meter') { const e = poseHug(bo, G.clock); const w = G.state === 'meter' ? 0.12 : 0.05; eggG.position.copy(bo.root.localToWorld(e.clone())); eggG.rotation.set(0.04 * Math.sin(G.clock * 3.1), G.clock * 0.3, w * Math.sin(G.clock * 7.3)); }
  // meter and banner DOM
  if (G.state === 'meter') { const p = G.mt < 0 ? 0 : S.markerAt(G.mt); $('marker').style.bottom = p * 100 + '%'; const sp = easeInOut(clamp((G.mt + meterJ.springInS) / meterJ.springInS)); $('meter').style.transform = `scale(${0.4 + 0.6 * sp})`; $('meter').style.transformOrigin = '0 50%'; G.marker = p; }
  const cal = $('callout'), ct = G.clock - G.calloutT; cal.style.opacity = ct < 0.9 ? 1 : 0; cal.style.setProperty('--pop', pop(ct));
  const bt = G.clock - G.bannerT; $('banner').style.setProperty('--pop', pop(bt));
  // the pen: every pet earns $/s all the time; the standing pets bob with their own move; a replaced pet shrinks away; the sign and the cash text follow
  const rate = PLANT === 'noearn' ? 0 : PEN.rateOf(G.penPets); G.cash += rate * dt; G.rate = rate;
  G.penPets.forEach((p, i) => { if (p.obj && p.obj.root.parent === scene && !(G.hatch && G.hatch.pet === p.obj)) p.obj.update(G.clock, 1); });
  for (let i = G.dying.length - 1; i >= 0; i--) { const o = G.dying[i], k = (G.clock - o.dying) / 0.35; o.root.scale.setScalar(Math.max(0.001, o.root.scale.x * (1 - Math.min(1, dt / 0.35 * 2)))); if (k >= 1) { scene.remove(o.root); G.dying.splice(i, 1); } }
  const cs = PEN.fmtMoney(G.cash), rs = PEN.fmtRate(rate); if ($('cashv').textContent !== cs) $('cashv').textContent = cs; if ($('ratev').textContent !== '+' + rs) $('ratev').textContent = '+' + rs; penView.setRate(rate);
  $('toast').style.opacity = String(clamp(1 - (G.clock - G.toastT - 1.6) / 0.4) * (G.clock - G.toastT < 2.1 ? 1 : 0));
  G.dimV = (G.state === 'hatch' || G.hatch) && PLANT !== 'nodim' ? reveal.dimAt(G.clock) : 1;
  tickDom();
}
function gainXp(n) {
  G.xp += n; G.xpFloats++; const s = screenOf(new THREE.Vector3(TRAIN_AT.x + 0.4, 1.4, 0.3)); FLOAT('+' + n + ' XP', s.x - 20 + (G.xpFloats % 3) * 18, s.y, '#8aff6a'); SFX.coin();
  const need = S.xpToNext(G.level); if (G.xp >= need) { G.xp -= need; G.level++; FLOAT('LEVEL UP!', innerWidth * 0.5, innerHeight * 0.35, '#ffd23c'); callout('LEVEL ' + G.level, 'good'); }
  $('lvlv').textContent = G.level; $('strv').textContent = strength(); $('xpbar').firstElementChild.style.width = (G.xp / S.xpToNext(G.level) * 100) + '%';
}
function flightStep(dt) {
  const P = G.plan; G.ft += dt;
  if (G.state === 'up') { G.alt = S.altUp(P, G.ft); if (G.ft >= P.up) { G.state = 'down'; G.ft = 0; G.alt = P.peakAlt; } }
  else { G.alt = S.altDown(P, G.ft); if (PLANT === 'stuck' && G.alt < 2.9) G.alt = Math.max(G.alt, 2.9 - 0.0); if (G.ft >= P.down && PLANT !== 'stuck') { G.alt = 0; } }
  G.eggY = 0.5 + G.alt * ZH; const prevCam = G.camY;
  if (PLANT === 'drift') G.camLag += (G.eggY - G.camLag) * Math.min(1, dt * 3); else G.camLag = G.eggY;
  const camY = G.camLag; G.speedU = Math.abs(camY - prevCam) / dt; G.camY = camY;
  // zone / banner
  const zi = S.zoneOfAlt(PLANT === 'stuckzone' ? Math.min(G.alt, 2.99) : G.alt);
  const m = Math.pow(10, S.logOfAlt(PLANT === 'stuckzone' ? Math.min(G.alt, 2.99) : G.alt));
  if (m >= zonesJ.bannerFromM && zi !== G.bannerZone) { G.bannerZone = zi; G.bannerT = G.clock; $('zname').textContent = zonesJ.zones[zi].name; if (!G.zonesSeen.length || G.zonesSeen[G.zonesSeen.length - 1] !== zi) G.zonesSeen.push(zi); SFX.tick(); }
  const sub = S.subTier(PLANT === 'stuckzone' ? Math.min(G.alt, 2.99) : G.alt); [...$('pills').children].forEach((el, j) => el.classList.toggle('on', j <= sub));
  G.distM = m; $('dist').textContent = S.fmtDist(m); G.unit = S.unitOf(m);
  // pickups (climb only)
  pickups.forEach((p) => { const u = p.userData; if (u.collected) { if (u.pop >= 0) { u.pop += dt; const k = u.pop / 0.4; p.scale.setScalar(1 + 1.8 * Math.sin(clamp(k) * 1.6)); u.parts.box.visible = k < 0.25; u.parts.lab.material.opacity = 1 - clamp(k); if (k >= 1) p.visible = false; } return; }
    u.parts.rays.material.uniforms.t.value = G.clock; const dy = u.yb - camY; p.visible = Math.abs(dy) < 14; if (!p.visible) return; const k = smooth(0, 7, dy); p.position.set(u.side * 2.4 * k, u.yb, 0.6); p.rotation.y = Math.sin(G.clock * 2 + u.yb) * 0.4; p.rotation.z = Math.sin(G.clock * 3 + u.yb) * 0.08;
    if (G.state === 'up' && camY >= u.yb - 0.25) { u.collected = true; u.pop = 0; G.pickups++; G.luckMult *= 2; p.position.set(0, u.yb, 0.6); const s = screenOf(new THREE.Vector3(0, camY, 0)); FLOAT('x2 LUCK!', innerWidth * 0.5, innerHeight * 0.3, '#7dff6a', 1.7); SFX.coin(); } });
  // luck
  G.luckBase = PLANT === 'flatluck' ? 1 : S.luckBase(G.alt); if (G.state === 'up') { G.luck = G.luckBase * G.luckMult; G.luckPeak = G.luck; } else G.luck = G.luckPeak || G.luck; $('luckv').textContent = (G.luck >= 10 ? Math.round(G.luck) : G.luck.toFixed(2)) + 'X';
  // the egg punches a cloud layer: a puff burst
  const sh = zones.zs[1].shelves; if (sh && G.state === 'up') for (let k = 0; k < sh.length; k++) { const y = sh[k]; if (prevCam < y && camY >= y) { puffs.burst(new THREE.Vector3(0, camY, 0.5), 22, 7); G.puffN++; SFX.tick(); } }
  eggG.position.set(0, G.eggY, 0); eggG.rotation.set(0.1 * Math.sin(G.clock * 5), G.clock * 4, 0.12 * Math.sin(G.clock * 3)); SFX.log;
  // the end of the fall: cut to the yard and drop the last bit
  if (G.state === 'down' && G.alt < 0.03 && !G.dropping) { G.dropping = { y: G.eggY, v: 8 }; G.view = 'toss'; setBody('ground'); document.body.classList.remove('ground'); document.body.classList.add('flight'); eggG.scale.setScalar(1); trail.visible = false; }
  if (G.dropping) { const d = G.dropping; d.v += 26 * dt; d.y -= d.v * dt; const k = clamp(1 - (d.y - 0.46) / 3); G.eggY = d.y; eggG.position.set(LAND.x * k, d.y, LAND.z * k); G.camY = 0.5; if (d.y <= 0.46) { G.dropping = null; G.alt = 0; landing(); } }
  if (G.state === 'down' && PLANT !== 'stuck') { /* fall ends through the drop above */ }
}

// ---------------------------------------------------------------- camera per view, resize, render
const CAMS = { toss: { pos: new THREE.Vector3(0.05, 3.0, 5.5), look: new THREE.Vector3(0.05, 0.6, -0.5) }, train: { pos: new THREE.Vector3(1.25, 1.5, 3.2), look: new THREE.Vector3(1.25, 1.2, -1.7) } };
const DBG = Q.get('cam') ? Q.get('cam').split(',').map(Number) : null;
function placeCamera() {
  let v = G.state === 'train' ? 'train' : G.view;
  if (v === 'flight') { camera.position.set(0, G.camY, CAM_Z); camera.lookAt(0, G.camY, 0); }
  else { const c = CAMS[v]; camera.position.copy(c.pos); camera.lookAt(c.look); if (DBG) { camera.position.set(DBG[0], DBG[1], DBG[2]); camera.lookAt(DBG[3], DBG[4], DBG[5]); } if (G.shake > 0) { const k = G.shake / 0.15; camera.position.x += Math.sin(G.clock * 90) * 0.06 * k; camera.position.y += Math.cos(G.clock * 77) * 0.05 * k; } }
  camera.updateMatrixWorld(true);
}
function applyWorld() {
  const flight = G.view === 'flight'; const alt = flight ? G.alt : 0;
  applyAlt(sky, lights, fog, alt, PLANT);
  grade.uniforms.sat.value = gradeSat(alt) * (PLANT === 'grey' ? 0.6 : 1); dimPass.uniforms.dim.value = G.dimV;
  const inFlight = G.state === 'up' || G.state === 'down';
  zones.update({ alt: flight ? G.alt : 0, camY: flight ? G.camY : 0.5, t: G.clock, dt: DT, rand: G.vrng, speedU: G.speedU || 0 });
  // yard visible until altitude is high; zones visible by altitude (done inside)
  yard.group.visible = !flight || G.alt < 0.9;
  bo.root.visible = (!flight || G.alt < 0.7) && G.state !== 'train'; yard.pen.visible = true; yard.train.visible = true;
  // shadows only matter in the yard views
  renderer.shadowMap.enabled = !flight;
  bloom.strength = flight ? 0.55 + 0.35 * smooth(0.5, 3, G.alt) : 0.4; bloom.threshold = flight ? 0.85 : 1.0;
  // TRAIN: Bo cuts to the yellow pad and curls; the dumbbell rides his hand
  if (G.state === 'train') { bo.root.visible = true; bo.root.position.copy(TRAIN_AT); eggG.visible = false; dumbbell.visible = true; const hp = handPos(bo); dumbbell.position.copy(hp); dumbbell.rotation.set(0, 0.2, 0.0); }
  else { bo.root.position.copy(BO_HOME); dumbbell.visible = false; if (G.state === 'ground' || G.state === 'meter' || G.state === 'heave') eggG.visible = true; }
  if (trail.visible) trail.position.set(eggG.position.x, eggG.position.y - 0.25, -0.05);
  trail.material.uniforms.t.value = G.clock; trail.material.uniforms.amp.value = 1;
  const k = inFlight ? clamp(G.speedU / 60) * (G.state === 'down' ? 0.4 : 1) : 0; speed.draw(inFlight && G.view === 'flight', k, G.clock);
  sky.visible = true;
}
let aspect = 0.46;
function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, MAXDPR); aspect = w / h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h);
  camera.aspect = aspect; camera.updateProjectionMatrix(); zones.setAspect(aspect); speed.resize(w, h, dpr); bloom.setSize(w * dpr, h * dpr);
  // turned: a wider picture shows more of the yard at the sides; keep Bo's height the same
}
addEventListener('resize', resize); resize();
function render() { placeCamera(); applyWorld(); placeCamera(); composer.render(); if (reveal.active && G.hatch && G.hatch.phase === 'reveal') { renderer.autoClear = false; renderer.clearDepth(); renderer.render(petScene, camera); renderer.autoClear = true; } }

// ---------------------------------------------------------------- input: the REAL handlers
const onTapStage = (e) => { if (G.state === 'meter') { tapMeter(); } };
$('toss').addEventListener('pointerdown', (e) => { e.preventDefault(); if (PLANT === 'deadtoss') return; if (G.state === 'ground') goMeter(); });
$('auto').addEventListener('pointerdown', (e) => { e.preventDefault(); G.auto = !G.auto; $('auto').classList.toggle('on', G.auto); G.autoWait = 0.5; });
$('meter').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tapMeter(); });
stageEl.addEventListener('pointerdown', onTapStage); $('fx').addEventListener('pointerdown', onTapStage);
document.body.addEventListener('pointerdown', (e) => { if (G.state === 'meter' && !e.target.closest('#auto,#toss')) tapMeter(); });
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
// the read-only mirror: a wall may READ this, never call into the game
Object.defineProperty(window, '__egg', { get() {
  placeCamera();
  const eggScreen = (G.view === 'flight' && eggG.visible) ? screenOf(eggG.position) : null;
  const tailW = G.view === 'flight' ? screenOf(new THREE.Vector3(eggG.position.x, eggG.position.y - 3.2 * trail.scale.y, eggG.position.z)) : null;
  const txt = (id) => document.getElementById(id).textContent;
  const vis = (id) => { const e = document.getElementById(id); return +getComputedStyle(e).opacity > 0.05 && getComputedStyle(e).display !== 'none'; };
  return { state: G.state, view: G.view, clock: G.clock, marker: G.state === 'meter' ? (G.mt < 0 ? 0 : S.markerAt(G.mt)) : null, meterT: G.mt, level: G.level, xp: G.xp, strength: strength(), auto: G.auto, alt: G.alt, distM: G.distM, unit: G.unit, plan: G.plan, last: G.last, peakM: G.last && G.last.peak,
    luck: G.luck, luckBase: G.luckBase, luckMult: G.luckMult, pickups: G.pickups, cracks: G.cracks, flashes: G.flashes, shells: G.shells, crackVisible: crack.visible, landedAt: G.landedAt, tossEnabledAt: G.tossEnabledAt, tossEnabled: !$('toss').disabled && document.body.classList.contains('ground'), throws: G.throws, puffs: G.puffN, xpFloats: G.xpFloats,
    zonesSeen: G.zonesSeen.map((i) => zonesJ.zones[i].name), zname: txt('zname'), bannerVisible: vis('banner'), dist: txt('dist'), luckText: txt('luckv'), taplabel: txt('taplabel'), taplabelClass: $('taplabel').className, callout: txt('callout'), calloutShown: vis('callout'),
    pillsOn: [...$('pills').children].filter((e) => e.classList.contains('on')).length, eggScreen, tailScreen: tailW, eggBottomY: eggScreen ? screenOf(new THREE.Vector3(eggG.position.x, eggG.position.y - 0.46 * eggG.scale.x, 0)).y : null, trailVisible: trail.visible, trailLenFrac: tailW && eggScreen ? (tailW.y - eggScreen.y) / innerHeight : 0, plant: PLANT, held: HELD, late: LATE, speedU: G.speedU,
    sfx: SFX.sfxLog().length, vw: innerWidth, vh: innerHeight, camY: G.camY, floaters: document.querySelectorAll('#floaters .fl').length, hudOverlap: null,
    cash: G.cash, rate: G.rate || 0, cashText: txt('cashv'), rateText: txt('ratev'), signText: penView.signText, penCount: G.penPets.length, penIds: G.penPets.map((p) => p.id), penGold: G.penPets.map((p) => !!p.gold), penNames: G.penPets.map((p) => p.name), penBorn: G.penPets.map((p) => p.born), landedPenAt: G.landedPenAt, lastPet: G.lastPet && { id: G.lastPet.id, gold: G.lastPet.gold, earn: G.lastPet.earn },
    toastText: txt('toast'), toastShown: vis('toast'), dim: G.dimV, hatchPhase: G.hatch ? G.hatch.phase : null, hatch: reveal.info(), silScreen: reveal.silScreen(), penSlotsInView: G.penPets.map((p, i) => { const q = penView.slotWorld(i).clone().project(camera); return { x: (q.x * 0.5 + 0.5) * innerWidth, y: (-q.y * 0.5 + 0.5) * innerHeight }; }), signScreen: (() => { const q = yard.pen.localToWorld(new THREE.Vector3(0, 1.7, -1.7)).project(camera); return { x: (q.x * 0.5 + 0.5) * innerWidth, y: (-q.y * 0.5 + 0.5) * innerHeight }; })() };
} });
window.__layers = () => (G.view === 'flight' ? zones.visibleLayers(camera, aspect) : []);
window.__bounds = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
setBody('ground'); goGround(); $('strv').textContent = strength(); $('lvlv').textContent = G.level; $('xpbar').firstElementChild.style.width = '0%';
if (FILM) document.body.classList.add('film');
render(); document.body.dataset.ready = '1'; window.__ready = true;
// the platform's boot signal: declared on the first PAINTED frame (the platform paints the loading surface until it reads ok)
requestAnimationFrame(() => requestAnimationFrame(() => { window.__MOSA_BOOT = window.__MOSA_BOOT || {}; window.__MOSA_BOOT.ok = true; }));
