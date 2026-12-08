// The HUD: a DOM overlay. Sailcloth panels with rope edging, bone text with a tar outline, Sofia Sans Extra Condensed (OFL, already on disk).
import { FEEL, fr } from './feel.js';
const TYPES = ['brute', 'slinger', 'bulwark', 'breacher'];
const NAMES = { brute: 'Brute', slinger: 'Slinger', bulwark: 'Bulwark', breacher: 'Breacher' };
const SVGNS = 'http://www.w3.org/2000/svg';
function starPath(R = 46, r = 28, inner = 11) {
  const pts = []; for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 8; const rad = k % 2 ? inner : (k % 4 === 0 ? R : r); pts.push([50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad]); }
  return 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
}
const STAR_D = starPath();
function starSVG(on) {
  return `<svg viewBox="0 0 100 100"><path class="off" d="${STAR_D}"/><g class="onw"><path class="on" d="${STAR_D}"/><circle class="hub" cx="50" cy="50" r="6" fill="#241913" opacity="0"/></g><path class="glint" d="${STAR_D}"/></svg>`;
}
export const fmt = (s) => { s = Math.max(0, Math.ceil(s - 1e-6)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export class Hud {
  constructor(game) {
    this.g = game; this.$ = (id) => document.getElementById(id); this.pops = [null, null, null]; this.on = [false, false, false];
    const defs = document.createElementNS(SVGNS, 'svg'); defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.style.position = 'absolute';
    defs.innerHTML = '<defs><linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7DE8F"/><stop offset="0.55" stop-color="#D9A23E"/><stop offset="1" stop-color="#9B6E22"/></linearGradient></defs>';
    document.body.appendChild(defs);
    const slots = this.$('starSlots'); for (let i = 0; i < 3; i++) { const d = document.createElement('div'); d.className = 'slot'; d.innerHTML = starSVG(); slots.appendChild(d); }
    this.slots = [...slots.children];
    const tray = this.$('tray'); this.tags = {};
    for (const t of TYPES) { const b = document.createElement('button'); b.className = 'tag'; b.dataset.type = t; b.innerHTML = `<img alt="${NAMES[t]}"><b class="txt">${NAMES[t]}</b><span class="txt">x0</span>`; tray.appendChild(b); this.tags[t] = b;
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); game.selectType(t); }); }
    // SOUND THE RETREAT only takes a tap inside its own painted box (a finger near it goes to the world: the browser's touch snap hands the event to the button, and it is handed on), then asks; the raid runs on underneath
    const rb = this.$('retreat'), ask = (v) => { this.$('endConfirm').classList.toggle('hidden', !v); this.$('endScrim').classList.toggle('hidden', !v); };
    this.askEnd = ask;
    rb.addEventListener('pointerdown', (e) => { const r = rb.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { if (game.input) game.input.down(e); return; } e.stopPropagation(); ask(true); });
    this.$('endYes').addEventListener('pointerdown', (e) => { e.stopPropagation(); ask(false); game.retreat(); });
    this.$('endNo').addEventListener('pointerdown', (e) => { e.stopPropagation(); ask(false); });
    this.$('endScrim').addEventListener('pointerdown', (e) => { e.stopPropagation(); ask(false); });
    this.$('again').addEventListener('pointerdown', (e) => { e.stopPropagation(); game.again(); });
    this.hintT = 0;
    const st = this.$('start'); const go = (e) => { e.stopPropagation(); game.userGesture(); }; st.addEventListener('pointerdown', go); st.addEventListener('click', go);
    const hud = this.$('hud'); const cr = (v) => (e) => { e.stopPropagation(); this.$('credits').classList.toggle('hidden', !v); hud.classList.toggle('cr-open', v); };
    this.$('creditsBtn').addEventListener('pointerdown', cr(true)); this.$('creditsClose').addEventListener('pointerdown', cr(false));
  }
  // every painted HUD box that can sit over the world while raiding (CSS px), measured as it is when SHOWN, even when it is hidden at this moment: tray, razed, clock, retreat, hint
  paintedBoxes() { const out = [];
    for (const id of ['razed', 'clock', 'tray', 'retreat', 'hint']) { const el = this.$(id); if (!el) continue; const was = el.classList.contains('hidden'), tr = el.style.transition;
      if (was) { el.style.transition = 'none'; el.classList.remove('hidden'); } const r = el.getBoundingClientRect(); if (was) { el.classList.add('hidden'); el.style.transition = tr; }
      if (r.width > 2 && r.height > 2) out.push({ id, x: r.x, y: r.y, w: r.width, h: r.height }); }
    return out; }
  setPortraits(map) { for (const t of TYPES) if (map[t]) this.tags[t].querySelector('img').src = map[t]; }
  setSelected(t) { for (const k of TYPES) this.tags[k].classList.toggle('sel', k === t); }
  setPct(p) { this.$('pctN').textContent = String(p); this.$('barFill').style.width = p + '%'; }
  setClock(label, text, low) { this.$('clockLbl').textContent = label; this.$('clockT').textContent = text; this.$('clock').classList.toggle('low', !!low); }
  setArmy(army, per) { for (const t of TYPES) { const n = army[t] ?? 0; this.tags[t].querySelector('span').textContent = '×' + n; this.tags[t].classList.toggle('empty', n <= 0); } }
  showTray(v, instant) { const tr = this.$('tray'); if (instant) { tr.style.transition = 'none'; } tr.classList.toggle('hidden', !v); if (instant) { void tr.offsetWidth; tr.style.transition = ''; } this.$('retreat').classList.toggle('hidden', !v); }
  showHint(v) { this.$('hint').classList.toggle('hidden', !v); this.$('hint').classList.remove('fade'); }
  fadeHint() { this.$('hint').classList.add('fade'); }
  say(text) { const h = this.$('hint'); if (this.hint0 == null) this.hint0 = h.textContent; h.textContent = text; this.showHint(true); this.sayT = 2.6; }
  showStart(v) { this.$('start').classList.toggle('hidden', !v); }
  starPop(i) { this.on[i] = true; this.pops[i] = { t: 0 }; }
  setStars(arr) { arr.forEach((v, i) => { if (!v) { this.on[i] = false; this.pops[i] = null; this._starScale(i, 0, 0); } else if (!this.on[i]) this.starPop(i); }); }
  _starScale(i, s, glint) { const sv = this.slots[i]; const on = sv.querySelector('.on'); on.style.transform = `scale(${s})`; sv.querySelector('.hub').setAttribute('opacity', s > 0.5 ? 0.9 : 0); const g = sv.querySelector('.glint'); g.style.opacity = glint; g.style.transform = `scale(${1 + (1 - glint) * 1.4})`; }
  update(dt) {
    for (let i = 0; i < 3; i++) { const p = this.pops[i]; if (!p) continue; p.t += dt; const K = FEEL.star, T = fr(K.growFrames); const k = Math.min(1, p.t / T);
      const e = (x) => x * x * (3 - 2 * x); const s = k < 0.6 ? K.overshoot * e(k / 0.6) : K.overshoot - (K.overshoot - 1) * e((k - 0.6) / 0.4);
      const gl = p.t < K.glintSeconds ? Math.max(0, 1 - p.t / K.glintSeconds) * 0.9 : 0; this._starScale(i, p.t >= T ? 1 : s, gl); if (p.t > K.glintSeconds && p.t >= T) this.pops[i] = null; }
    if (this.sayT > 0) { this.sayT -= dt; if (this.sayT <= 0) { this.$('hint').textContent = this.hint0; if (this.g.spent > 0) this.fadeHint(); } }
    if (this.hintT > 0) { this.hintT -= dt; if (this.hintT <= 0) this.fadeHint(); }
  }
  showResults(r) {
    const hr = this.$('resHarbour'); if (hr) { hr.textContent = r.harbour || ''; hr.classList.toggle('hidden', !r.harbour); }
    this.$('resTitle').textContent = r.title; this.$('resPct').textContent = r.pct; this.$('resTime').textContent = fmt(r.seconds); this.$('resSpent').textContent = r.spent;
    const rs = this.$('resStars'); rs.innerHTML = ''; for (let i = 0; i < 3; i++) { const d = document.createElement('div'); d.className = 'slot'; d.style.width = d.style.height = 'calc(var(--u) * 11)'; d.innerHTML = starSVG(); rs.appendChild(d); const on = d.querySelector('.on'); on.style.transform = r.stars[i] ? 'scale(1)' : 'scale(0)'; d.querySelector('.hub').setAttribute('opacity', r.stars[i] ? 0.9 : 0); }
    this.showTray(false); this.showHint(false); this.askEnd(false); this.$('results').classList.remove('hidden');
  }
  hideResults() { this.$('results').classList.add('hidden'); }
}
