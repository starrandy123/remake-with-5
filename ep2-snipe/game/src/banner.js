// the top-centre banner (our words) and the biome pill, HTML in Lilita One. Driven only by the clock the caller passes in.
import { easeOutBack, clamp01 } from './debris.js';

const CLOVER = `<svg viewBox="0 0 40 40" width="100%" height="100%"><g fill="#3fdc4a" stroke="#0b4d1a" stroke-width="2.6" stroke-linejoin="round"><circle cx="13" cy="13" r="8.5"/><circle cx="27" cy="13" r="8.5"/><circle cx="13" cy="26" r="8.5"/><circle cx="27" cy="26" r="8.5"/></g><path d="M20 24 C20 31 17 35 12 38" fill="none" stroke="#0b4d1a" stroke-width="6" stroke-linecap="round"/><path d="M20 24 C20 31 17 35 12 38" fill="none" stroke="#3fdc4a" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const LEAF = `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M4 20 C4 9 11 4 21 4 C21 14 16 20 4 20 Z" fill="#4be05a" stroke="#0b4d1a" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 20 L14 10" stroke="#0b4d1a" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const STROKE = '-webkit-text-stroke:0.014em #0b2a12;paint-order:stroke fill;text-shadow:0 .05em 0 #0b2a12,.04em 0 0 #0b2a12,-.04em 0 0 #0b2a12,0 -.04em 0 #0b2a12,0 .1em .06em rgba(0,0,0,.35);';

const easeInOut2 = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
let root, luck, pill, t0 = null, t1 = null;
function build() {
  if (root) return;
  root = document.createElement('div');
  root.style.cssText = 'position:fixed;left:0;right:0;top:11vh;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:1.6vh;font-family:"Lilita One",sans-serif;z-index:5;';
  luck = document.createElement('div');
  luck.style.cssText = `display:flex;align-items:center;gap:1.6vh;font-size:7.4vh;line-height:1;color:#fff;opacity:0;${STROKE}`;
  luck.innerHTML = `<span style="width:6.6vh;height:6.6vh;display:block">${CLOVER}</span><span>LUCK ×1</span><span style="width:6.6vh;height:6.6vh;display:block;transform:scaleX(-1)">${CLOVER}</span>`;
  pill = document.createElement('div');
  pill.style.cssText = `display:flex;align-items:center;gap:1.1vh;padding:0.7vh 3.2vh;border-radius:2.4vh;background:rgba(40,28,22,.72);font-size:3.9vh;line-height:1.1;color:#fff;opacity:0;`;
  pill.innerHTML = `<span style="width:3.3vh;height:3.3vh;display:block">${LEAF}</span><span id="zonePill">Meadow</span><span style="width:3.3vh;height:3.3vh;display:block;transform:scaleX(-1)">${LEAF}</span>`;
  root.append(luck, pill); document.body.appendChild(root);
}
let big = false;
export function showBanner(now, zone = 'Meadow', opts = {}) { build(); root.querySelector('#zonePill').textContent = zone; t0 = now; t1 = null; big = !!opts.big; }
export function hideBanner(now) { if (t0 != null && t1 == null) t1 = now; }
export function updateBanner(now) {
  if (!root || t0 == null) return;
  // big: LUCK pops BIG in the centre, then shrinks and rises to the top by +0.45 s; the pill follows
  const dl = big ? 0.45 : 0.08, a = clamp01((now - t0) / (big ? 0.14 : 0.28)), b = clamp01((now - t0 - dl) / 0.28);
  const out = t1 == null ? 1 : 1 - clamp01((now - t1) / 0.2);
  luck.style.opacity = String(clamp01((now - t0) / 0.06) * out);
  if (big) { const e = easeInOut2((now - t0 - 0.18) / 0.27); luck.style.transform = `translateY(${(1 - e) * 36}vh) scale(${(1 + 1.4 * (1 - e)) * (0.4 + 0.6 * easeOutBack(a))})`; } else luck.style.transform = `scale(${0.4 + 0.6 * easeOutBack(a)})`;
  pill.style.opacity = String(clamp01((now - t0 - dl) / 0.1) * out); pill.style.transform = `scale(${0.5 + 0.5 * easeOutBack(b)})`;
}
