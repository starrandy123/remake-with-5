// FILM ONLY (capture C3): stage.html?assemble=1. Adds the yard's parts, then Bo's parts, in the order the game's own code builds them (BUILD_ORDER, from bo.js), one every STEP frames
// on a frame clock (window.__stage.frame(n) steps it, so it films headless). The game's own files are untouched by this page: it only imports them.
import * as THREE from 'three';
import { loadAll, A, whole } from './assets.js';
import { makeYard } from './yard.js';
import { makeBo, BUILD_ORDER, poseHug, EGG_CHEST } from './bo.js';
import { makeSky, makeLights, applyAlt } from './sky.js';
import { easeOutBack, clamp } from './util.js';
await loadAll(); await (document.fonts ? document.fonts.ready : 0);
const Q = new URLSearchParams(location.search), STEP = +(Q.get('step') || 9), W = +(Q.get('w') || 720), H = +(Q.get('h') || 1280);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); const fog = new THREE.FogExp2(0x3fa6ff, 0.003); scene.fog = fog; const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 400);
const sky = makeSky(); scene.add(sky); const lights = makeLights(scene); applyAlt(sky, lights, fog, 0);
const yard = makeYard(); const bo = makeBo(); poseHug(bo, 0);
bo.root.position.set(0.05, 0.08, 0); bo.root.rotation.y = 0.28; scene.add(bo.root);
// the build list: yard first, then each of Bo's parts in BUILD_ORDER, then the egg
const steps = [['ground', yard.ground], ['pad', yard.pad], ['pen', yard.pen], ['train_pad', yard.train]];
const partOf = new Map(); bo.root.traverse((o) => { if (o.isMesh) partOf.set(o.name, o); });
for (const n of BUILD_ORDER) steps.push([n, partOf.get(n)]);
const egg = whole('egg'); steps.push(['egg', egg]); scene.add(egg);
steps.forEach(([, o]) => { o.userData.base = o.scale.clone(); o.visible = false; }); scene.add(yard.group);
yard.group.children.forEach((c) => { c.visible = false; });
const shown = []; let frame = 0;
function render() {
  const f = frame; const t = f / 30;
  steps.forEach(([name, o], i) => { const k = (f - i * STEP) / 12; if (k <= 0) { o.visible = false; return; } o.visible = true; const s = k >= 1 ? 1 : easeOutBack(k); o.scale.copy(o.userData.base).multiplyScalar(Math.max(0.001, s)); });
  const ang = 0.25 * Math.sin(t * 0.35); camera.position.set(Math.sin(ang) * 6.2, 2.4, Math.cos(ang) * 6.2); camera.lookAt(0.05, 0.9, 0);
  const e = poseHug(bo, t); egg.position.copy(bo.root.localToWorld(e.clone())); egg.rotation.set(0, t * 0.3, 0.05 * Math.sin(t * 7));
  renderer.render(scene, camera);
}
window.__stage = { frame(n) { frame = n; render(); return { frame, shown: steps.filter(([, o]) => o.visible).length }; }, total: steps.length, STEP, names: steps.map((s) => s[0]), endFrame: steps.length * STEP + 24 };
render(); window.__ready = true;
