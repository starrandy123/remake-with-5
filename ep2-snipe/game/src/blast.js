// the blast: the shot moment of the original, rebuilt from its frames (research/blast): a hard cut to a LOW SIDE camera on our own rancher firing to the left
// (white starburst, navy speed wedges, streaks: an impact frame that shivers), a whip pan to the left, the spinning claw VORTEX with the LUCK banner, and a die that
// tumbles in it and lands on 1 ("x1" pops). The rancher and the die are Forma assets; the starburst, wedges, streaks and vortex are seeded 2D drawings on a
// screen-space canvas (like the slash). Everything is a function of the clock the caller passes in; nothing here reads the real time.
import * as THREE from 'three';
import { mulberry32 } from './rng.js';
import { clamp01, easeInOut, easeOutBack } from './debris.js';

const D2R = THREE.MathUtils.degToRad;
export const BLAST_LEN = 1.85;                       // fire -> the capsule drops
const RANCHER_AT = new THREE.Vector3(0.2, 0, -0.5);  // on the firing line, facing down the canyon (-z)
const CAM_AT = new THREE.Vector3(-1.9, 0.45, -0.5); // low, on the left side: the shooter ends up right of centre, firing to the left
const VORTEX = { x: 0.30, y: 0.60, r: 0.275 };       // fractions of the frame: centre, radius as a fraction of the height
const DIE_T0 = 0.85, DIE_LAND = 1.62, X1_AT = 1.68;

export function makeBlast({ scene, camera, A }) {
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  // ---- the rancher (Forma): legs, torso, head, hat on the body; arms + hands on a recoil group with our rifle
  const rancher = new THREE.Group(), armG = new THREE.Group(), arms = []; rancher.add(armG);
  const mat = (m) => { const c = m.clone(); return c; };
  for (const p of A.rancher.parts) {
    const mesh = new THREE.Mesh(p.geometry, mat(p.material)); mesh.castShadow = true;
    if (/^(arm|hand)_/.test(p.name)) { arms.push(p); armG.add(mesh); } else rancher.add(mesh);
  }
  // the shoulder pivot: the rear end of the arms; the rifle sits between the hands, its muzzle ahead
  const bb = new THREE.Box3(); for (const p of arms) bb.union(p.geometry.boundingBox);
  const hands = A.rancher.parts.filter((p) => /^hand_/.test(p.name)).map((p) => p.geometry.boundingBox.getCenter(new THREE.Vector3()));
  const mid = hands[0].clone().add(hands[1]).multiplyScalar(0.5);
  const pivot = new THREE.Vector3(0, mid.y, bb.min.z);
  let muzzleLocal = new THREE.Vector3(0, mid.y, mid.z + 0.9);
  if (A.rifle) {
    const rg = new THREE.Group(); const rs = A.rifle.size;
    for (const p of A.rifle.parts) { const g = p.geometry.clone(); g.translate(0, -rs.y / 2, 0); const m = new THREE.Mesh(g, mat(p.material)); m.castShadow = true; rg.add(m); }
    rg.rotation.y = -Math.PI / 2; rg.position.set(0, mid.y + 0.02, mid.z + rs.x * 0.32);
    armG.add(rg); muzzleLocal = new THREE.Vector3(0, mid.y + 0.02 + 0.03, mid.z + rs.x * 0.32 + rs.x / 2);
  }
  rancher.rotation.y = Math.PI; rancher.position.copy(RANCHER_AT); group.add(rancher);
  // ---- the die (Forma): body + pips, centred on its middle
  const die = new THREE.Group(); const dsz = A.die.size;
  for (const p of A.die.parts) { const g = p.geometry.clone(); g.translate(0, -dsz.y / 2, 0); const dm = mat(p.material); if (dm.emissive && /white/i.test(dm.name || '')) dm.emissive.setRGB(0.35, 0.35, 0.35); die.add(new THREE.Mesh(g, dm)); }
  die.visible = false; scene.add(die);
  // ---- overlays: the 2D canvas (burst, wedges, streaks, vortex) and the "x1"
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:3;display:none';
  document.body.appendChild(cv); const g2 = cv.getContext('2d');
  const x1 = document.createElement('div'); x1.textContent = '×1';
  x1.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:5;font-family:"Lilita One",sans-serif;font-size:6vh;line-height:1;color:#fff;opacity:0;-webkit-text-stroke:0.014em #111;paint-order:stroke fill;text-shadow:0 .05em 0 #111,.045em 0 0 #111,-.045em 0 0 #111,0 -.045em 0 #111';
  document.body.appendChild(x1);

  vBake = vBake || bakeVortex();       // the vortex is painted and blurred once, here
  let t0 = null; const dieSeed = mulberry32(777);
  const spinAxis = new THREE.Vector3(dieSeed() - 0.5, dieSeed() - 0.5, dieSeed() - 0.5).normalize(), spinAxis2 = new THREE.Vector3(dieSeed() - 0.5, 1, dieSeed() - 0.5).normalize();
  const dx = (dieSeed() - 0.5) * 0.12;
  const tmp = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();

  const api = {
    start(t) { t0 = t; },
    cameraActive(now) { return t0 != null && now >= t0 && now < t0 + BLAST_LEN; },
    // the scripted camera: the cut at +0, the whip pan to the left over +0.30..0.45, then held on the vortex
    applyCamera(now, baseFov) {
      const t = now - t0, e = easeInOut((t - 0.30) / 0.15);
      camera.fov = camera.aspect < 1 ? baseFov : 62; camera.updateProjectionMatrix();
      camera.position.copy(CAM_AT); camera.rotation.order = 'YXZ';
      camera.rotation.set(0.2, -Math.PI / 2 + 0.31 + e * D2R(40) + Math.max(0, t - 0.45) * 0.03, 0); camera.updateMatrixWorld(true);
    },
    update(now) {
      const t = t0 == null ? -1 : now - t0;
      const on = t >= 0 && t < BLAST_LEN;
      group.visible = on; die.visible = on && t >= DIE_T0;
      if (!on) { cv.style.display = 'none'; x1.style.opacity = '0'; return; }
      const W = innerWidth, H = innerHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      cv.style.display = 'block'; g2.clearRect(0, 0, W, H);
      // the die
      if (t >= DIE_T0) {
        const s = t - DIE_T0, ndcFloor = -(VORTEX.y * 2 - 1), ndcX = VORTEX.x * 2 - 1 + dx;
        let y;
        const arc = (t1, t2, h) => (t >= t1 && t < t2 ? ndcFloor + h * 4 * ((t - t1) / (t2 - t1)) * (1 - (t - t1) / (t2 - t1)) : null);
        if (t < 1.12) { const u = (t - DIE_T0) / (1.12 - DIE_T0); y = ndcFloor + (1 - u * u) * 0.95; }
        else y = arc(1.12, 1.34, 0.42) ?? arc(1.34, 1.50, 0.2) ?? arc(1.50, 1.60, 0.07) ?? ndcFloor;
        tmp.set(ndcX, y, 0.5).unproject(camera).sub(camera.position).normalize(); die.position.copy(camera.position).addScaledVector(tmp, 2.4);
        const k = 2.4, ang = (16 / k) * (1 - Math.exp(-k * s));
        q1.setFromAxisAngle(spinAxis, ang * 1.0).multiply(q2.setFromAxisAngle(spinAxis2, ang * 0.7));
        const land = easeInOut((t - 1.30) / (DIE_LAND - 1.30));
        const qf = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.28, -0.32, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));   // the glb's +y (Forma's +z, the 1) toward the camera
        die.quaternion.copy(q1).slerp(qf, land); die.scale.setScalar(0.4);
        if (t >= X1_AT) { const p = die.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(0)); const sp = p.clone().project(camera); const k2 = easeOutBack((t - X1_AT) / 0.2);
          x1.style.opacity = String(clamp01((t - X1_AT) / 0.05) * (1 - clamp01((t - 1.80) / 0.05))); x1.style.transform = `translate(${(sp.x * 0.5 + 0.5) * W}px,${(-sp.y * 0.5 + 0.5) * H - H * 0.07}px) translate(-50%,-50%) scale(${0.3 + 0.7 * k2})`; } else x1.style.opacity = '0';
      } else x1.style.opacity = '0';
      // recoil of the arms and the rifle
      const kick = t < 0.35 ? Math.pow(1 - t / 0.35, 2) : 0;
      armG.position.set(0, 0, -kick * 0.16);
      // the muzzle on the screen
      camera.updateMatrixWorld(true); const m = rancher.localToWorld(muzzleLocal.clone()); const mn = m.clone().project(camera);
      const mx = (mn.x * 0.5 + 0.5) * W, my = (-mn.y * 0.5 + 0.5) * H;
      const frame = Math.floor(t * 30 / 2);          // the impact frame is re-seeded every 2 frames: it shivers
      if (t < 0.55) {
        const a = t < 0.30 ? 1 : 1 - clamp01((t - 0.30) / 0.2);
        const R = H * (t < 0.30 ? 0.72 : 0.72 * (1 - 0.5 * clamp01((t - 0.3) / 0.25)));
        const cx = t < 0.30 ? Math.min(mx, W * 0.46) : mx, cy = t < 0.30 ? my : my;
        g2.globalAlpha = a; drawWedges(g2, cx, cy, W, H, frame * 7919 + 11); drawStreaks(g2, cx, cy, R, t, frame); drawBurst(g2, cx, cy, R, frame * 104729 + 3); g2.globalAlpha = 1;
        if (t >= 0.30 && t < 0.52) drawBullet(g2, cx, cy, W, clamp01((t - 0.30) / 0.1), 1 - clamp01((t - 0.40) / 0.12));
      }
      if (t >= 0.45) {
        const grow = easeOutBack((t - 0.45) / 0.14), fade = 1 - clamp01((t - 1.78) / 0.07);
        g2.globalAlpha = fade * clamp01((t - 0.45) / 0.05); drawVortex(g2, VORTEX.x * W, VORTEX.y * H, VORTEX.r * H * Math.max(grow, 0.01), t); g2.globalAlpha = 1;
        if (t >= DIE_T0) { const dp = die.position.clone().project(camera), px = (dp.x * 0.5 + 0.5) * W, py = (-dp.y * 0.5 + 0.5) * H, hr = H * 0.04; g2.save(); g2.globalCompositeOperation = 'destination-out'; const hg = g2.createRadialGradient(px, py, hr * 0.6, px, py, hr); hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = hg; g2.beginPath(); g2.arc(px, py, hr, 0, 7); g2.fill(); g2.restore(); }
      }
    },
  };
  return api;
}

function drawBurst(g, cx, cy, R, seed) {
  const r = mulberry32(seed); g.save();
  // an overexposed soft bloom: a big radial glow, white core to clear
  g.globalCompositeOperation = 'lighter';
  let gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.95); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.7, 'rgba(235,245,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R * 0.95, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-over';
  // ragged spikes: very uneven length and width, the longest thin and to the left
  g.shadowColor = 'rgba(150,205,255,0.9)'; g.shadowBlur = R * 0.06; g.fillStyle = '#fff';
  const n = 15 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, left = Math.cos(a) < -0.3, fat = r() < 0.3;
    const len = R * (fat ? 0.35 + r() * 0.35 : left ? 0.9 + r() * 0.9 : 0.4 + r() * 0.7), hw = fat ? 0.16 + r() * 0.14 : 0.03 + r() * 0.06;
    const b0 = R * 0.14;
    g.beginPath(); g.moveTo(cx + Math.cos(a - hw) * b0, cy + Math.sin(a - hw) * b0); g.lineTo(cx + Math.cos(a + (r() - 0.5) * 0.06) * len, cy + Math.sin(a + (r() - 0.5) * 0.06) * len); g.lineTo(cx + Math.cos(a + hw) * b0, cy + Math.sin(a + hw) * b0); g.closePath(); g.fill();
  }
  for (let i = 0; i < 5; i++) { const a = r() * Math.PI * 2, len = R * (0.25 + r() * 0.22), hw = 0.22 + r() * 0.16, b0 = R * 0.04; g.beginPath(); g.moveTo(cx + Math.cos(a - hw) * b0, cy + Math.sin(a - hw) * b0); g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.lineTo(cx + Math.cos(a + hw) * b0, cy + Math.sin(a + hw) * b0); g.closePath(); g.fill(); }   // short FAT spikes: the white fills about 40% of the frame
  g.restore();
}
function drawWedges(g, cx, cy, W, H, seed) {
  // 5-7 thin dark-navy slashes, mostly up into the sky
  const r = mulberry32(seed), n = 5 + Math.floor(r() * 3); g.save(); g.fillStyle = '#14205c';
  for (let i = 0; i < n; i++) { const up = i < n - 1, a = up ? -Math.PI * (0.15 + r() * 0.7) : r() * Math.PI * 2, hw = 0.012 + r() * 0.022, len = Math.max(W, H) * (0.5 + r() * 0.7);
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - hw) * len, cy + Math.sin(a - hw) * len); g.lineTo(cx + Math.cos(a + hw) * len, cy + Math.sin(a + hw) * len); g.closePath(); g.fill(); }
  g.restore();
}
function drawStreaks(g, cx, cy, R, t, frame) {
  const r = mulberry32(4242); g.save(); g.lineCap = 'round'; g.strokeStyle = '#fff';
  for (let i = 0; i < 28; i++) { const oy = (r() - 0.5) * R * 0.9, ox = (r() - 0.5) * R * 0.4, sl = (r() - 0.5) * 0.35, sp = 2.5 + r() * 4, len = R * (0.12 + r() * 0.3), w = 2 + r() * 4;
    const d = sp * R * t * 1.2, x = cx + ox - d, y = cy + oy + sl * d; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len, y - sl * len); g.stroke(); }
  g.restore();
}
function drawBullet(g, cx, cy, W, grow, fade) {
  g.save(); g.globalAlpha *= fade; const x1 = cx - (cx - W * 0.04) * grow, h = 22;
  const gr = g.createLinearGradient(cx, 0, x1, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(120,200,255,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(x1, cy + 2); g.lineTo(cx, cy + h); g.closePath(); g.fill(); g.restore();
}
// ---- the vortex texture, painted and blurred ONCE at init (a JS box blur on ImageData, not ctx.filter, so phones and WebKit match Chromium)
const VB = 300;            // the baked radius in px
let vBake = null;
function boxBlur(img, r, passes) {
  const { width: w, height: h, data } = img, tmp = new Float32Array(data.length), src = new Float32Array(data);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) for (let c = 0; c < 4; c++) { let acc = 0; const row = y * w * 4 + c;
      for (let x = -r; x <= r; x++) acc += src[row + Math.min(w - 1, Math.max(0, x)) * 4];
      for (let x = 0; x < w; x++) { tmp[row + x * 4] = acc / (2 * r + 1); acc += src[row + Math.min(w - 1, x + r + 1) * 4] - src[row + Math.max(0, x - r) * 4]; } }
    for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { let acc = 0; const col = x * 4 + c;
      for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w * 4 + col];
      for (let y = 0; y < h; y++) { src[y * w * 4 + col] = acc / (2 * r + 1); acc += tmp[Math.min(h - 1, y + r + 1) * w * 4 + col] - tmp[Math.max(0, y - r) * w * 4 + col]; } }
  }
  for (let i = 0; i < data.length; i++) data[i] = Math.max(0, Math.min(255, src[i]));
  return img;
}
function taperArc(o, rad, a0, a1, w, tone, al) {      // an arc whose width tapers to nothing at its tail
  const n = 10; o.lineCap = 'round';
  for (let j = 0; j < n; j++) { const s = a0 + (a1 - a0) * (j / n), e = a0 + (a1 - a0) * ((j + 1) / n); o.strokeStyle = `rgba(${tone[0]},${tone[1]},${tone[2]},${al})`; o.lineWidth = Math.max(0.6, w * (1 - j / n)); o.beginPath(); o.arc(0, 0, rad * (1 - 0.1 * (j / n)), s, e + 0.01); o.stroke(); }
}
function bakeVortex() {
  const S = Math.ceil(VB * 2.4), cv = document.createElement('canvas'); cv.width = cv.height = S; const o = cv.getContext('2d'), r = mulberry32(31337);
  const gauss = () => (r() + r() + r() - 1.5) / 1.5;
  const TONES = [[255, 255, 255], [255, 255, 255], [214, 218, 228], [196, 201, 214], [140, 146, 162], [20, 32, 92]];
  const soft = document.createElement('canvas'); soft.width = soft.height = S; const so = soft.getContext('2d'); so.translate(S / 2, S / 2);
  for (let k = 0; k < 150; k++) {                              // dense streaks, thick at the crescent's back (the left), mixed tones
    const rad = VB * (0.3 + r() * 0.72), c = Math.PI + gauss() * 0.5, span = 0.5 + r() * 1.3, tone = TONES[Math.floor(r() * TONES.length)];
    taperArc(so, rad, c - span * 0.5, c + span * 0.5, 3 + r() * 12, tone, 0.65 + r() * 0.35);
  }
  so.setTransform(1, 0, 0, 1, 0, 0);
  const img = boxBlur(so.getImageData(0, 0, S, S), 2, 2); so.putImageData(img, 0, 0);
  o.drawImage(soft, 0, 0);
  o.save(); o.translate(S / 2, S / 2);
  for (let k = 0; k < 11; k++) {                               // ragged claw tips trailing into the centre and to the right
    const a = Math.PI * (0.62 + r() * 0.76), r0 = VB * (0.15 + r() * 0.3), r1 = VB * (0.7 + r() * 0.3), tone = TONES[Math.floor(r() * 5)];
    const pts = []; for (let j = 0; j <= 14; j++) { const u = j / 14, ang = a + u * (0.5 + r() * 0.05), rr = r1 + (r0 - r1) * u; pts.push([Math.cos(ang) * rr, Math.sin(ang) * rr]); }
    o.lineCap = 'round'; for (let j = 0; j < 14; j++) { o.strokeStyle = `rgba(${tone[0]},${tone[1]},${tone[2]},0.85)`; o.lineWidth = Math.max(0.8, (7 + r() * 14) * (1 - j / 14)); o.beginPath(); o.moveTo(pts[j][0], pts[j][1]); o.lineTo(pts[j + 1][0], pts[j + 1][1]); o.stroke(); }
  }
  // the dark-navy rim along the outer left edge, tapering at both ends
  const A0 = Math.PI * 0.62, A1 = Math.PI * 1.38, m = 18;
  for (let j = 0; j < m; j++) { const u = j / m, w = VB * 0.075 * Math.sin(Math.PI * (u + 0.5 / m)); o.strokeStyle = '#14205c'; o.lineWidth = Math.max(1, w); o.lineCap = 'round'; o.beginPath(); o.arc(0, 0, VB * 1.04, A0 + (A1 - A0) * u, A0 + (A1 - A0) * (u + 1 / m) + 0.01); o.stroke(); }
  o.restore();
  return cv;
}
function drawVortex(g, cx, cy, R, t) {
  vBake ||= bakeVortex(); const S = vBake.width, k = R / VB;
  g.save(); g.translate(cx, cy); g.rotate(t * 0.35); g.scale(k, k); g.drawImage(vBake, -S / 2, -S / 2); g.restore();
}
