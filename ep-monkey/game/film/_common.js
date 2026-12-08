// Film-only helpers (never loaded by the game). Everything runs on a FRAME CLOCK: window.__step(n) advances n frames, never wall time.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { setupLook, makeMaterials, materialFor } from '../src/look.js';
export { THREE };
export const ease = (t) => { t = Math.min(Math.max(t, 0), 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };   // easeOutBack: settles with a tiny overshoot
export function stage(canvasW, canvasH, { phone = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(canvasW, canvasH);
  const scene = new THREE.Scene(); const rig = setupLook(THREE, renderer, scene, { phone }); const cam = new THREE.PerspectiveCamera(40, canvasW / canvasH, 0.1, 500);
  return { renderer, scene, rig, cam, M: makeMaterials(THREE) };
}
export const loadGlb = (url) => new Promise((res, rej) => new GLTFLoader().load(url, (g) => res(g.scene), undefined, rej));
export function dress(root, M, family) { root.traverse((o) => { if (o.isMesh) { o.material = materialFor(o.name, M, family, o.material && o.material.name); o.castShadow = true; o.receiveShadow = true; } }); }
export function meshesInOrder(root) { const out = []; root.traverse((o) => { if (o.isMesh) out.push(o); }); return out; }
// the frame clock: calls draw(frame) for the current frame; __step(n) moves the clock and draws
export function clock(draw, total) { let f = 0; window.__frame = () => f; window.__total = total; window.__step = (n = 1) => { f += n; draw(f); return f; }; window.__reset = () => { f = 0; draw(0); }; window.__MOSA_BOOT = { ok: true }; draw(0); }
