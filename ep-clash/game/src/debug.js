// film/paths (C4): the sim's own A* paths and targets drawn on the 40x40 grid: every raider's remaining path and target line, the Bulwark's and one
// Breacher's highlighted, and a wall going SEALED (the path crosses it) -> BLOWN (the keg took it). A canvas overlay on the ground, drawn over everything.
import * as THREE from 'three';
const COL = { brute: '#B4532A', slinger: '#5D9C8A', bulwark: '#D9A23E', breacher: '#FF9A3C' };
export class DebugPaths {
  constructor(scene, base, size = 2048) {
    this.base = base; this.N = base.size; this.S = size / this.N; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = size; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(this.N, this.N), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); this.mesh.rotation.x = -Math.PI / 2; this.mesh.position.set(this.N / 2, 0.3, this.N / 2); this.mesh.renderOrder = 20; scene.add(this.mesh);
    this.blown = new Map(); this.hi = { bulwark: null, breacher: null };
  }
  update(snap, time) {
    const x = this.cv.getContext('2d'), S = this.S, N = this.N; x.clearRect(0, 0, N * S, N * S);
    // the grid and the closed tiles
    x.save(); x.beginPath(); for (let z = 0; z < N; z++) for (let q = 0; q < N; q++) if (this.base.terrain[z][q] !== '~') x.rect(q * S, z * S, S, S); x.clip();
    x.fillStyle = 'rgba(20,12,8,0.22)'; x.fillRect(0, 0, N * S, N * S);
    for (const b of snap.buildings) { x.fillStyle = b.alive ? 'rgba(92,95,102,0.72)' : 'rgba(60,50,42,0.5)'; x.fillRect(b.x * S, b.z * S, b.w * S, b.h * S); if (b.alive) { x.strokeStyle = 'rgba(230,220,198,0.55)'; x.lineWidth = 2; x.strokeRect(b.x * S + 1, b.z * S + 1, b.w * S - 2, b.h * S - 2); } }
    for (const w of snap.walls) { const dx = w.dir === 'h' ? w.len : 1, dz = w.dir === 'h' ? 1 : w.len; const fr = (a, b, c, d) => (w.dir === 'h' ? x.fillRect(a * S, (b + 0.27) * S, c * S, d * 0.46 * S) : x.fillRect((a + 0.27) * S, b * S, c * 0.46 * S, d * S)); if (w.alive) { x.fillStyle = 'rgba(200,92,46,0.95)'; fr(w.x, w.z, dx, dz); } else { x.fillStyle = 'rgba(111,214,188,0.5)'; fr(w.x, w.z, dx, dz); if (!this.blown.has(w.id)) this.blown.set(w.id, time); } }
    x.strokeStyle = 'rgba(230,220,198,0.2)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= N; i++) { x.moveTo(i * S, 0); x.lineTo(i * S, N * S); x.moveTo(0, i * S); x.lineTo(N * S, i * S); } x.stroke(); x.restore();
    const bc = new Map(snap.buildings.map((b) => [b.id, [b.x + b.w / 2, b.z + b.h / 2]])), wc = new Map(snap.walls.map((w) => [w.id, [w.x + (w.dir === 'h' ? w.len / 2 : 0.5), w.z + (w.dir === 'h' ? 0.5 : w.len / 2)]]));
    const live = snap.troops.filter((t) => t.state !== 'dead' && t.dbg);
    if (!this.hi.bulwark || !live.find((t) => t.id === this.hi.bulwark)) this.hi.bulwark = (live.find((t) => t.type === 'bulwark') || {}).id ?? null;
    if (!this.hi.breacher || !live.find((t) => t.id === this.hi.breacher)) this.hi.breacher = (live.find((t) => t.type === 'breacher') || {}).id ?? null;
    const hiIds = new Set([this.hi.bulwark, this.hi.breacher]);
    const draw = (t, strong) => {
      const col = COL[t.type]; const pts = [[t.x, t.z], ...t.dbg.path]; x.lineJoin = 'round'; x.lineCap = 'round'; const W = strong ? 17 : 13;
      x.strokeStyle = 'rgba(20,12,8,0.75)'; x.lineWidth = W + 7; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0] * S, p[1] * S) : x.moveTo(p[0] * S, p[1] * S))); x.stroke();
      x.strokeStyle = col; x.lineWidth = W; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0] * S, p[1] * S) : x.moveTo(p[0] * S, p[1] * S))); x.stroke();
      for (let i = 1; i < pts.length; i += 2) { x.fillStyle = '#241913'; x.beginPath(); x.arc(pts[i][0] * S, pts[i][1] * S, 13, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(pts[i][0] * S, pts[i][1] * S, 9, 0, 7); x.fill(); }
      const tg = t.target ? (t.target.kind === 'wall' ? wc.get(t.target.id) : bc.get(t.target.id)) : null;
      if (tg) { x.setLineDash([22, 14]); x.strokeStyle = '#E6DCC6'; x.lineWidth = 8; x.beginPath(); x.moveTo(t.x * S, t.z * S); x.lineTo(tg[0] * S, tg[1] * S); x.stroke(); x.setLineDash([]);
        const pulse = 0.5 + 0.5 * Math.sin(time * 6 + t.id), rr = (0.55 + 0.35 * pulse) * S; x.strokeStyle = col; x.lineWidth = 9; x.beginPath(); x.arc(tg[0] * S, tg[1] * S, rr, 0, 7); x.stroke(); x.strokeStyle = '#241913'; x.lineWidth = 3; x.beginPath(); x.arc(tg[0] * S, tg[1] * S, rr + 6, 0, 7); x.stroke(); }
      x.fillStyle = '#241913'; x.beginPath(); x.arc(t.x * S, t.z * S, 19, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(t.x * S, t.z * S, 14, 0, 7); x.fill();
      if (strong) { x.font = `800 ${Math.round(S * 0.7)}px 'Sofia Sans Extra Condensed', sans-serif`; x.fillStyle = '#E6DCC6'; x.strokeStyle = '#241913'; x.lineWidth = 6; const lbl = t.type.toUpperCase(); x.strokeText(lbl, t.x * S + 22, t.z * S - 20); x.fillText(lbl, t.x * S + 22, t.z * S - 20); }
    };
    for (const t of live) if (!hiIds.has(t.id)) draw(t, false); for (const t of live) if (hiIds.has(t.id)) draw(t, true);
    const sealed = new Set(live.map((t) => t.dbg.block).filter(Boolean)); for (const id of sealed) { const w = snap.walls.find((q) => q.id === id); if (w && w.alive) { const dx = w.dir === 'h' ? w.len : 1, dz = w.dir === 'h' ? 1 : w.len; const k = 0.6 + 0.4 * Math.sin(time * 7); x.save(); x.shadowColor = '#FF3A22'; x.shadowBlur = 40 + 20 * k; x.fillStyle = `rgba(255,70,40,${0.85 + 0.15 * k})`; x.fillRect(w.x * S - 6, w.z * S - 6, dx * S + 12, dz * S + 12); x.restore(); } }
    // sealed -> blown labels
    x.font = `800 ${Math.round(S * 0.7)}px 'Sofia Sans Extra Condensed', sans-serif`; x.textAlign = 'center';
    const label = (c, txt, col, dy) => { x.lineWidth = 6; x.strokeStyle = '#241913'; x.fillStyle = col; x.strokeText(txt, c[0] * S, c[1] * S + dy); x.fillText(txt, c[0] * S, c[1] * S + dy); };
    for (const t of live) if (t.dbg.block && wc.has(t.dbg.block) && hiIds.has(t.id)) { const w = snap.walls.find((q) => q.id === t.dbg.block); if (w && w.alive) { x.strokeStyle = '#F4EFE0'; x.lineWidth = 5; const dx = w.dir === 'h' ? w.len : 1, dz = w.dir === 'h' ? 1 : w.len; x.strokeRect(w.x * S - 3, w.z * S - 3, dx * S + 6, dz * S + 6); label(wc.get(t.dbg.block), 'SEALED', '#F4EFE0', -S * 0.6); } }
    for (const [id, t0] of this.blown) if (time - t0 < 3.5) label(wc.get(id), 'BLOWN', '#7FD6BC', -S * 0.6);
    x.textAlign = 'start'; this.tex.needsUpdate = true;
  }
}
