// the capsule reveal: a studded voxel capsule drops in (squash-bounce), a ray burst spins behind it, the odds ROLL above it, the size word pops in
// below, confetti on landing, three wobbles, then the capsule bursts into its own bricks and the pet appears (onPop).
import * as THREE from 'three';
import { Debris, brickOf, clamp01, easeOutCubic, easeInOut, easeOutBack } from './debris.js';

const KINDS = {
  chick: { ticks: [2, 3, 5], final: 3, size: 'BIG' },
  fox: { ticks: [3, 8, 20], final: 12, size: 'HUGE' },
};
const CONFETTI = ['#ff4d6d', '#ffd21f', '#3fdc4a', '#4db8ff', '#c77dff'];
const T = { land: 0.7, roll: [0.75, 1.15, 1.55], final: 1.95, size: 2.25, wobble: 2.4, pop: 3.8 };
let ctx = null;
export function initReveal(c) { ctx = { ...c, brick: brickOf(c.brickAsset) }; }

const OUTLINE = '-webkit-text-stroke:0.014em #111;paint-order:stroke fill;text-shadow:0 .05em 0 #111,.045em 0 0 #111,-.045em 0 0 #111,0 -.045em 0 #111,0 .1em .06em rgba(0,0,0,.4);';
function labelEl(css) { const d = document.createElement('div'); d.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;font-family:"Lilita One",sans-serif;line-height:1;white-space:nowrap;letter-spacing:.04em;word-spacing:.12em;z-index:3;opacity:0;${OUTLINE}${css}`; document.body.appendChild(d); return d; }

export function playReveal(kind, at, t0, onPop, opts = null) {
  const { scene, camera, rng, brick } = ctx, K = opts || KINDS[kind], vox = ctx.vox[kind], v = vox.voxel;
  // the capsule: one InstancedMesh of the brick, base on the floor
  const im = new THREE.InstancedMesh(brick.geo, brick.mat, vox.cells.length);
  const m = new THREE.Matrix4(), col = new THREE.Color(), cellPos = [];
  vox.cells.forEach(([i, j, k, hex], n) => { m.compose(new THREE.Vector3(i * v, j * v, k * v), new THREE.Quaternion(), new THREE.Vector3(v * brick.unit, v * brick.unit, v * brick.unit)); im.setMatrixAt(n, m); im.setColorAt(n, col.set(hex)); cellPos.push([i * v, j * v, k * v, hex]); });
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.position.y = v / 2;
  const cap = new THREE.Group(); cap.add(im); cap.visible = false; scene.add(cap);
  // the rays: ~20 soft wedges, white at the centre fading to clear at the tips (a canvas radial gradient), additive, facing the camera, turning slowly,
  // over one soft round glow behind the capsule
  const rays = new THREE.Group(); const spin = new THREE.Group(); rays.add(spin);
  const rayTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.translate(256, 256);
    const grad = g.createRadialGradient(0, 0, 10, 0, 0, 256); grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.45, 'rgba(255,255,255,0.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; const N = 20;
    for (let i = 0; i < N; i++) { const a0 = (i / N) * Math.PI * 2, w = (Math.PI * 2 / N) * 0.36; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a0 - w, a0 + w); g.closePath(); g.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const glowTex = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128); grad.addColorStop(0, 'rgba(255,255,255,0.9)'); grad.addColorStop(0.5, 'rgba(255,255,255,0.35)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const planeMat = (map, op) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const rm = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), planeMat(rayTex, 0.85)); spin.add(rm);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), planeMat(glowTex, 0.8)); glow.position.z = 0.02; rays.add(glow);
  const centre = new THREE.Vector3(at.x, 1.28, at.z);
  const toCam = camera.position.clone().sub(centre).setY(0).normalize();
  rays.position.copy(centre).addScaledVector(toCam, -0.9); rays.visible = false; scene.add(rays);
  rays.lookAt(camera.position.x, rays.position.y, camera.position.z);
  // labels (world-anchored HTML)
  const odds = labelEl('font-size:min(9.2vh,12vw);color:#fff;'), sizeEl = labelEl('font-size:min(7.6vh,10vw);color:#a9d8ff;');
  sizeEl.textContent = K.size;
  const anchor = (el, wp, scale) => { const p = wp.clone().project(camera); const x = (p.x * 0.5 + 0.5) * innerWidth, y = (-p.y * 0.5 + 0.5) * innerHeight; el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${scale})`; };
  let oddsText = '', oddsT0 = -9, oddsBig = false, confetti = null, pop = null, popped = false, landed = false;
  const fx = { done: false, popped: false, update(now, dt) {
    const tr = now - t0;
    if (tr < 0 || fx.done) return;
    // capsule motion
    let y = 0, sy = 1, sxz = 1, rz = 0;
    if (tr < T.land) { const u = tr / T.land; y = 3 * (1 - u * u); sy = 1.08; sxz = 0.96; }
    else if (tr < 0.9) { const s = 0.2 * (1 - easeOutCubic((tr - 0.7) / 0.2)); sy = 1 - s; sxz = 1 + 0.75 * s; }
    else if (tr < 1.2) { const u = (tr - 0.9) / 0.3; y = 0.55 * 4 * u * (1 - u); sy = 1 + 0.06 * Math.sin(u * Math.PI); sxz = 1 - 0.03 * Math.sin(u * Math.PI); }
    else if (tr < 1.32) { const s = 0.1 * (1 - easeOutCubic((tr - 1.2) / 0.12)); sy = 1 - s; sxz = 1 + 0.6 * s; }
    else if (tr < 1.55) { const u = (tr - 1.32) / 0.23; y = 0.2 * 4 * u * (1 - u); }
    else if (tr < 1.65) { const s = 0.05 * (1 - easeOutCubic((tr - 1.55) / 0.1)); sy = 1 - s; sxz = 1 + 0.6 * s; }
    if (tr >= T.wobble && tr < T.pop) { const u = tr - T.wobble; rz = 0.2 * Math.sin(u / 0.4 * Math.PI * 2) * (1 - 0.2 * u / 1.2); }
    if (!popped) { cap.visible = true; cap.position.set(at.x, at.y + y, at.z); cap.scale.set(sxz, sy, sxz); cap.rotation.z = rz; }
    // landing: confetti
    if (tr >= T.land && !landed) {
      landed = true; const items = [];
      for (let i = 0; i < 44; i++) {
        const a = rng() * Math.PI * 2, sp = 2 + rng() * 3.5;
        items.push({ p: new THREE.Vector3(at.x, at.y + 1.4, at.z), v: new THREE.Vector3(Math.cos(a) * sp, 3 + rng() * 4, Math.sin(a) * sp), w: new THREE.Vector3(rng() * 16 - 8, rng() * 16 - 8, rng() * 16 - 8), s: 0.07 + rng() * 0.06, c: CONFETTI[i % 5], fadeAt: 1.0, life: 1.5 });
      }
      confetti = new Debris(scene, brick, items, { gravity: 9, bounce: 0.3 });
    }
    // rays: scale in from 0 at landing, spin, vanish at the pop
    if (tr >= T.land && !popped) {
      rays.visible = true; const g = easeOutBack((tr - T.land) / 0.35) * (0.95 + 0.03 * Math.sin(tr * 5));
      rays.scale.setScalar(Math.max(g, 0.0001)); spin.rotation.z = THREE.MathUtils.degToRad(12) * (tr - T.land);
    } else if (popped) { const f = 1 - clamp01((tr - T.pop) / 0.25); rays.scale.setScalar(Math.max(0.0001, 0.95 * f)); if (f <= 0) rays.visible = false; }
    // the odds ROLL
    const ticks = [...T.roll.map((t, i) => [t, K.ticks[i], false]), [T.final, K.final, true]];
    for (const [t, n, big] of ticks) if (tr >= t && oddsT0 < t0 + t - 1e-6) { oddsT0 = t0 + t; oddsText = `[1 in ${n}]`; oddsBig = big; odds.textContent = oddsText; }
    if (oddsText && !popped) {
      const age = now - oddsT0, k = oddsBig ? 0.5 : 0.25, dur = oddsBig ? 0.28 : 0.12;
      const punch = 1 + k * (1 - easeOutCubic(age / dur));
      odds.style.opacity = '1'; anchor(odds, new THREE.Vector3(at.x, at.y + 2.56 + 0.55 + y * 0.3, at.z), punch);
    }
    if (tr >= T.size && !popped) { const a = clamp01((tr - T.size) / 0.22); sizeEl.style.opacity = String(clamp01(a * 3)); anchor(sizeEl, new THREE.Vector3(at.x, at.y - 0.1, at.z), 0.5 + 0.5 * easeOutBack(a)); }
    // the POP: the capsule bursts into its own bricks
    if (tr >= T.pop && !popped) {
      popped = true; cap.visible = false; odds.style.opacity = '0'; sizeEl.style.opacity = '0';
      const items = [], c = new THREE.Vector3(at.x, at.y + 1.25, at.z);
      for (const [x, yy, z, hex] of cellPos) {
        const p = new THREE.Vector3(x, yy + v / 2, z).add(new THREE.Vector3(at.x, at.y, at.z));
        const out = p.clone().sub(c).setY(0).normalize().multiplyScalar(2.2 + rng() * 2.8); if (!isFinite(out.x)) out.set(0, 0, 0);
        items.push({ p, v: new THREE.Vector3(out.x, 2.5 + rng() * 3.5 + (yy / 2.5) * 2, out.z), w: new THREE.Vector3(rng() * 18 - 9, rng() * 18 - 9, rng() * 18 - 9), s: v * (0.85 + rng() * 0.15), c: hex, fadeAt: 0.55, life: 1.0 });
      }
      pop = new Debris(scene, brick, items, { gravity: 12, bounce: 0.3 });
      fx.popped = true; if (onPop) onPop();
    }
    if (confetti) confetti.update(dt);
    if (pop) { pop.update(dt); if (pop.done && !rays.visible) { fx.done = true; scene.remove(cap, rays); odds.remove(); sizeEl.remove(); } }
  } };
  return fx;
}
