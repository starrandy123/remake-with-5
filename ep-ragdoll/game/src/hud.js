// DUMMY RUN: the HUD (Builder B): the body chart, the red button, reset, slow-mo, the hint and the speech bubbles. Plain DOM + one SVG.
// createHUD(rootEl) -> { setZones, setStatus, say, placeBubble, onPress, onReset, onSlow, hint, setSlow, flashPress }
const ZONES = [['head', 'HEAD'], ['torso', 'TORSO'], ['armL', 'L ARM'], ['armR', 'R ARM'], ['legL', 'L LEG'], ['legR', 'R LEG']];

// health 0..100 -> green (>= 60) through yellow to red (< 20), blended so the chart moves smoothly
export function healthColor(v) {
  const g = [61, 220, 132], y = [242, 194, 48], r = [255, 77, 77], lerp = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const c = v >= 60 ? lerp(y, g, Math.min(1, (v - 60) / 30)) : v >= 20 ? lerp(r, y, (v - 20) / 40) : r;
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
export function zoneWord(v) { return v < 20 ? 'BROKEN' : v < 60 ? 'HURT' : 'OK'; }

export function createHUD(root) {
  root.classList.add('dr-hud');
  root.innerHTML = `
  <div class="dr-chart" aria-label="Body chart">
    <div class="dr-chart-head"><span class="dr-tag">DR-01</span><span class="dr-status" data-w="STABLE">STABLE</span></div>
    <div class="dr-chart-body">
      <svg class="dr-sil" viewBox="0 0 60 118" aria-hidden="true">
        <g stroke="#0b0e13" stroke-width="1.6" stroke-linejoin="round">
          <rect data-z="legL" x="31.5" y="66" width="10.5" height="48" rx="5"/>
          <rect data-z="legR" x="18" y="66" width="10.5" height="48" rx="5"/>
          <rect data-z="armL" x="44.5" y="26" width="9" height="38" rx="4.5"/>
          <rect data-z="armR" x="6.5" y="26" width="9" height="38" rx="4.5"/>
          <rect data-z="torso" x="17.5" y="24" width="25" height="42" rx="9"/>
          <circle data-z="head" cx="30" cy="12" r="10"/>
        </g>
      </svg>
      <div class="dr-rows">${ZONES.map(([k, n]) => `<div class="dr-row" data-z="${k}"><span class="dr-n">${n}</span><span class="dr-bar"><i></i></span><span class="dr-w">OK</span></div>`).join('')}</div>
    </div>
  </div>
  <div class="dr-bubble" hidden><span></span></div>
  <div class="dr-hint" hidden>PRESS IT</div>
  <div class="dr-dock">
    <button class="dr-small dr-reset" type="button">RESET</button>
    <button class="dr-red" type="button" aria-label="Press the red button"><span class="dr-ring"></span><span class="dr-cap"></span></button>
    <button class="dr-small dr-slow" type="button" aria-pressed="false">SLOW MO</button>
  </div>`;
  const $ = (s) => root.querySelector(s);
  const chart = $('.dr-chart'), status = $('.dr-status'), bubble = $('.dr-bubble'), bubbleText = bubble.querySelector('span'), hintEl = $('.dr-hint');
  const red = $('.dr-red'), resetB = $('.dr-reset'), slowB = $('.dr-slow');
  const rows = Object.fromEntries(ZONES.map(([k]) => [k, root.querySelector(`.dr-row[data-z="${k}"]`)]));
  const shapes = Object.fromEntries(ZONES.map(([k]) => [k, root.querySelector(`svg [data-z="${k}"]`)]));
  const cbs = { press: [], reset: [], slow: [] };
  const fire = (k) => { for (const f of cbs[k]) f(); };
  // a click carries mouse and touch alike (touch-action: manipulation removes the delay); pointerdown/up only animate
  red.addEventListener('click', (e) => { e.preventDefault(); flashPress(); fire('press'); });
  resetB.addEventListener('click', (e) => { e.preventDefault(); fire('reset'); });
  slowB.addEventListener('click', (e) => { e.preventDefault(); fire('slow'); });
  for (const b of [red, resetB, slowB]) { b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('contextmenu', (e) => e.preventDefault()); }

  function flashPress() { red.classList.remove('flash'); void red.offsetWidth; red.classList.add('flash'); setTimeout(() => red.classList.remove('flash'), 320); hint(false); }
  function setZones(z) {
    for (const [k] of ZONES) {
      const v = Math.max(0, Math.min(100, z[k] == null ? 100 : z[k])), col = healthColor(v);
      shapes[k].style.fill = col; const r = rows[k]; r.querySelector('i').style.width = v + '%'; r.querySelector('i').style.background = col;
      const w = zoneWord(v); const el = r.querySelector('.dr-w'); el.textContent = w; el.dataset.w = w; r.dataset.w = w;
    }
  }
  function setStatus(word) { status.textContent = word; status.dataset.w = word; chart.dataset.w = word; }
  let bt = 0;
  function say(text, ms = 1600) {
    if (!text) { bubble.hidden = true; until = 0; return; }
    bubbleText.textContent = text; bubble.hidden = false; bubble.classList.remove('in'); void bubble.offsetWidth; bubble.classList.add('in');
    until = ms > 0 ? performance.now() + ms : 0;
  }
  // the bubble's clock is the page's (performance.now), so a film that holds the clock gets the same bubbles a player does
  let until = 0; const watch = () => { if (until && performance.now() > until) { bubble.hidden = true; until = 0; } requestAnimationFrame(watch); }; requestAnimationFrame(watch);
  // keep the bubble over a screen point (x, y in CSS px of the root, the head's position), tail pointing down at it
  function placeBubble(x, y) {
    if (bubble.hidden) return;
    const W = root.clientWidth, w = bubble.offsetWidth, m = 8;
    const left = Math.max(m, Math.min(W - w - m, x - w / 2)), top = Math.max(m + 4, y - bubble.offsetHeight - 22);
    bubble.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    bubble.style.setProperty('--tail', Math.max(14, Math.min(w - 14, x - left)).toFixed(1) + 'px');
  }
  function hint(on) { hintEl.hidden = !on; }
  function setSlow(on) { slowB.classList.toggle('on', !!on); slowB.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  setZones({}); setStatus('STABLE');
  return {
    setZones, setStatus, say, placeBubble, hint, setSlow, flashPress,
    onPress: (f) => cbs.press.push(f), onReset: (f) => cbs.reset.push(f), onSlow: (f) => cbs.slow.push(f),
    el: { red, reset: resetB, slow: slowB, chart, bubble },
  };
}
