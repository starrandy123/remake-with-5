// The refusal: the no-landing margin shown as a dashed bone tide-line for 1.5 s, with a rust ripple at the finger.
import * as THREE from 'three';
import { FEEL } from './feel.js';
export class Margin {
  constructor(scene, base, rules) {
    this.base = base; this.rules = rules; const S = 24, N = base.size; this.S = S;
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = N * S; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthWrite: false, opacity: 0 });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(N, N), this.mat); this.mesh.rotation.x = -Math.PI / 2; this.mesh.position.set(N / 2, 0.24, N / 2); this.mesh.renderOrder = 2; this.mesh.visible = false; scene.add(this.mesh); this.t = 0;
  }
  draw(snap) {
    const N = this.base.size, S = this.S, x = this.cv.getContext('2d'), M = this.rules.deploy.margin; x.clearRect(0, 0, N * S, N * S);
    const G = 2, n = N * G; const ok = new Uint8Array(n * n);
    const wallT = new Set(); for (const w of snap.walls) if (w.alive) { const dx = w.dir === 'h' ? 1 : 0, dz = w.dir === 'h' ? 0 : 1; for (let i = 0; i < w.len; i++) wallT.add((w.z + dz * i) * N + w.x + dx * i); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const px = (i + 0.5) / G, pz = (j + 0.5) / G, tx = Math.floor(px), tz = Math.floor(pz); let land = this.base.terrain[tz][tx] === '.' && !wallT.has(tz * N + tx);
      if (land) for (const b of snap.buildings) { if (!b.alive) continue; const dx = Math.max(b.x - px, 0, px - (b.x + b.w)), dz = Math.max(b.z - pz, 0, pz - (b.z + b.h)); if (Math.hypot(dx, dz) < M) { land = false; break; } }
      ok[j * n + i] = land ? 1 : 0; }
    // faint rust tint over the refused tiles that are sand (so the margin reads), then the dashed tide line on every landable edge
    x.fillStyle = 'rgba(180,83,42,0.22)'; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!ok[j * n + i] && this.base.terrain[Math.floor(j / G)][Math.floor(i / G)] === '.') x.fillRect(i * S / G, j * S / G, S / G, S / G);
    // the landable sand itself gets a soft bone wash, so a player sees WHERE a raider may land before any tap (the mud island and the water stay bare)
    x.fillStyle = 'rgba(230,220,198,0.28)'; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (ok[j * n + i]) x.fillRect(i * S / G, j * S / G, S / G, S / G);
    x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#E6DCC6'; x.lineWidth = 3.4; x.setLineDash([7, 5]); x.shadowColor = '#241913'; x.shadowBlur = 3;
    x.beginPath(); const c = S / G;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = ok[j * n + i]; if (i + 1 < n && a !== ok[j * n + i + 1]) { x.moveTo((i + 1) * c, j * c); x.lineTo((i + 1) * c, (j + 1) * c); } if (j + 1 < n && a !== ok[(j + 1) * n + i]) { x.moveTo(i * c, (j + 1) * c); x.lineTo((i + 1) * c, (j + 1) * c); } }
    x.stroke(); this.tex.needsUpdate = true;
  }
  // HOLD: while a raid has had no landing yet (the scout, or a player's first look) the landing zone stays on the water; it lets go 0.6 s after the first landing.
  hold(on, snap) { if (on) { if (!this.holding) { this.holding = true; this.draw(snap); this.mesh.visible = true; } this.t = 0; this.mat.opacity = 0.9; } else if (this.holding) { this.holding = false; this.t = 0.6; } }
  show(snap) { this.draw(snap); this.t = FEEL.refusal.seconds; this.mesh.visible = true; }
  update(dt) { if (this.holding) return; if (this.t > 0) { this.t -= dt; const k = this.t / FEEL.refusal.seconds; this.mat.opacity = Math.min(1, k * 3) * 0.95; if (this.t <= 0) { this.mesh.visible = false; this.mat.opacity = 0; } } }
}
