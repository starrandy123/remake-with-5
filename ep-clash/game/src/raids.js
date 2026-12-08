// Raids: the recording of a live raid as an INPUT LIST, the stored row, and the "RAIDS ON YOUR HARBOUR" list with WATCH.
// A raid row is {v:1, layoutHash, layout, seed, deploys:[{t,type,x,z,count?}], retreatAt?, result:{stars,pct,ticks,hash}, owner, raider, at}.
// It IS a replay: the sim already runs {base, seed, deploys} to an end hash (sim/replay.js). `layout` rides the row so a watch is exact even
// after the owner has moved a house since (the hash of it is `layoutHash`). `t` is the sim tick at which the tap was accepted.
import { runReplay } from '../../sim/replay.js';
import { applyLayout, hashLayout } from './layout.js';

export class RaidRecorder {
  constructor() { this.deploys = []; this.retreatAt = null; }
  // the only door a live tap goes through: the sim decides, an accepted tap is written down as it was given
  deploy(sim, type, x, z, opts = {}) {
    const t = sim.tick; const r = sim.deploy(type, x, z, opts);
    if (r.ok) this.deploys.push(opts.count == null ? { t, type, x, z } : { t, type, x, z, count: opts.count });
    return r;
  }
  retreat(sim) { if (this.retreatAt == null) this.retreatAt = sim.tick; sim.retreat(); }
}

export function makeRaidRow({ rec, seed, layout, result, owner, raider, at }) {
  const row = { v: 1, layoutHash: hashLayout(layout), layout, seed, deploys: rec.deploys.map((d) => ({ ...d })), result: { stars: result.stars, pct: result.pct, ticks: result.ticks, hash: result.hash }, owner, raider, at };
  if (rec.retreatAt != null) row.retreatAt = rec.retreatAt;
  return row;
}

// play a stored row headless: the same end the live raid reached, or the row is not a replay
export function replayRow(base, row) {
  if (hashLayout(row.layout) !== row.layoutHash) throw new Error('raid row: its layout does not match its hash');
  return runReplay({ base: applyLayout(base, row.layout), seed: row.seed, deploys: row.deploys, retreatAt: row.retreatAt ?? null });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dateWords = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]}` : ''; };

// ---------------------------------------------------------------------------------------------------- the sail-pinned list (DOM; browser only)
const STAR = 'M10 1l2.6 5.6 6 .7-4.4 4.2 1.2 6L10 14.6 4.6 17.5l1.2-6L1.4 7.3l6-.7z';
export class RaidsPanel {
  constructor(el, { onWatch }) { this.el = el; this.onWatch = onWatch; this.speed = 1; }
  show(v) { this.el.classList.toggle('hidden', !v); }
  render(rows) {
    this.rows = rows; const el = this.el;
    el.innerHTML = `<h3 class="txt">Raids on your harbour</h3><div class="spd txt"><button data-s="1" class="${this.speed === 1 ? 'on' : ''}">x1</button><button data-s="2" class="${this.speed === 2 ? 'on' : ''}">x2</button></div><div class="rows"></div>`;
    const list = el.querySelector('.rows');
    if (!rows.length) list.innerHTML = '<div class="none txt">No raiders yet. Send the link.</div>';
    rows.slice(0, 5).forEach((r, i) => {
      const d = document.createElement('div'); d.className = 'row txt'; d.dataset.raid = i;
      const st = [0, 1, 2].map((k) => `<svg viewBox="0 0 20 20" class="${k < r.result.stars ? 'on' : ''}"><path d="${STAR}"/></svg>`).join('');
      d.innerHTML = `<span class="who">${esc(r.raider)}</span><span class="stars">${st}</span><b>${r.result.pct}%</b><span class="dt">${dateWords(r.at)}</span><button class="watch" data-i="${i}">Watch</button>`;
      list.appendChild(d);
    });
    for (const b of el.querySelectorAll('.spd button')) b.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.speed = +b.dataset.s; this.render(this.rows); });
    for (const b of el.querySelectorAll('.watch')) b.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.onWatch(this.rows[+b.dataset.i], this.speed); });
  }
}
// ---------------------------------------------------------------------------------------------------- HARBOURS TO RAID (the opening screen: other people's saved harbours)
export class HarboursPanel {
  constructor(el, { onRaid }) { this.el = el; this.onRaid = onRaid; this.key = ''; }
  show(v) { this.el.classList.toggle('hidden', !v); }
  render(rows) {
    const key = JSON.stringify(rows.map((r) => [r.owner, r.at])); if (key === this.key) return; this.key = key; this.rows = rows; const el = this.el;
    el.innerHTML = '<h3 class="txt">Harbours to raid</h3><div class="rows"></div>'; const list = el.querySelector('.rows');
    rows.slice(0, 3).forEach((r, i) => { const d = document.createElement('div'); d.className = 'row txt'; d.innerHTML = `<span class="who">${esc(r.name)}</span><span class="n">${r.layout.buildings.length} houses</span><span class="dt">${dateWords(r.at)}</span><button class="go" data-i="${i}">Raid</button>`; list.appendChild(d); });
    for (const b of el.querySelectorAll('.go')) b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); this.onRaid(this.rows[+b.dataset.i]); });
  }
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
