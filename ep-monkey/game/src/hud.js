// HAND OVER FIST: hud.js. The HUD is DOM over the canvas, six hues, nothing over anything: timer top centre, a gold arrow and the distance to
// the shrine under it, the stamina bar bottom centre, the pads in the bottom corners (the LEAP button right with SPRINT above it), the result
// card centred. Every element that can be seen carries class "hud-box"; the touch_hud wall reads their rectangles (no two overlap, all inside the
// safe area, upright and turned). A pad's glyph is its own content, so the PULL hint never makes a second box.
const GOLD = '#F2A33A', TEAL = '#2F5A5E', CREAM = '#FFEBC8';
export const GO_AGAIN_GUARD_MS = 450;                       // the ONE source: main.js's anti-accidental-tap guard and the card's TAP TO GO AGAIN prompt both read it
export function createHud({ plant = '', touch = false } = {}) {
  const css = document.createElement('style');
  css.textContent = `
  :root{--m:10px}
  #hud{position:fixed;inset:0;pointer-events:none;font:800 16px/1.1 system-ui,-apple-system,Segoe UI,sans-serif;color:${CREAM};user-select:none;-webkit-user-select:none;z-index:5}
  #hud .hud-box{position:absolute;box-sizing:border-box;text-shadow:0 2px 0 ${TEAL},0 0 8px ${TEAL};display:none}
  #timer{top:calc(env(safe-area-inset-top,0px) + var(--m));left:50%;transform:translateX(-50%);font-size:34px;letter-spacing:1px;padding:2px 14px;min-width:110px;text-align:center;color:${CREAM}}
  #goal{top:calc(env(safe-area-inset-top,0px) + var(--m) + 46px);left:50%;transform:translateX(-50%);display:none;align-items:center;gap:8px;font-size:16px;color:${GOLD};padding:2px 10px;white-space:nowrap}
  #goal i{display:inline-block;width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:18px solid ${GOLD};transform-origin:50% 60%}
  #stam{bottom:calc(env(safe-area-inset-bottom,0px) + 8px);left:50%;transform:translateX(-50%);width:120px;height:10px;border-radius:5px;background:rgba(47,90,94,.55);border:2px solid ${CREAM};overflow:hidden;padding:0}
  #stam b{display:block;height:100%;width:100%;background:${GOLD};transform-origin:left;border-radius:4px}
  .pad{border-radius:50%;border:3px solid rgba(255,235,200,.55);background:rgba(47,90,94,.28);display:none;align-items:center;justify-content:center;font-size:15px;letter-spacing:1px;pointer-events:none;text-align:center}
  #padL{left:calc(env(safe-area-inset-left,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 26px);width:112px;height:112px}
  #btnLeap{right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 26px);width:112px;height:112px;pointer-events:auto;border-color:${GOLD};color:${GOLD};font-size:18px}
  #btnSprint{right:calc(env(safe-area-inset-right,0px) + 30px);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);width:80px;height:80px;pointer-events:auto;font-size:13px}
  #eye{top:calc(env(safe-area-inset-top,0px) + var(--m));right:calc(env(safe-area-inset-right,0px) + var(--m));width:44px;height:44px;border-radius:50%;border:3px solid rgba(255,235,200,.7);background:rgba(47,90,94,.4);pointer-events:auto;font-size:20px;align-items:center;justify-content:center;display:none}
  .pad.pulse,#padL.pulse,#btnLeap.pulse{animation:pl 0.9s ease-in-out infinite}
  @keyframes pl{50%{transform:scale(1.08);border-color:${GOLD}}}
  #nub{position:absolute;width:44px;height:44px;border-radius:50%;background:rgba(255,235,200,.35);left:34px;top:34px}
  #banner{top:30%;left:50%;transform:translate(-50%,-50%);font-size:40px;text-align:center;color:${GOLD};white-space:nowrap;padding:6px 16px}
  #card{top:42%;left:50%;transform:translate(-50%,-50%);text-align:center;padding:18px 28px;border-radius:18px;background:rgba(47,90,94,.78);border:3px solid ${GOLD};min-width:240px}
  #card h1{margin:0 0 10px;font-size:40px;color:${GOLD};letter-spacing:2px} #card p{margin:0;font-size:20px;color:${CREAM}}
  #start{top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;padding:14px 26px;border-radius:16px;background:rgba(47,90,94,.6);border:3px solid ${GOLD};pointer-events:auto}
  #start h1{margin:0;font-size:34px;color:${GOLD};letter-spacing:2px;animation:pl 1.2s ease-in-out infinite} #start p{margin:8px 0 0;font-size:13px;color:${CREAM};font-weight:700}
  #card.above{top:17%}
  #mash{top:17%;left:50%;transform:translate(-50%,-50%);text-align:center;padding:8px 20px;border-radius:16px;background:rgba(47,90,94,.78);border:3px solid ${GOLD};min-width:200px}
  #mash h1{margin:0;font-size:30px;color:${GOLD};letter-spacing:2px;animation:pl .5s ease-in-out infinite} #mash p{margin:4px 0 0;font-size:15px;color:${CREAM}}
  @media (max-height:520px){#mash{top:30%;padding:4px 14px} #mash h1{font-size:22px} #mash p{font-size:12px;margin:2px 0 0}}
  #btnLeap{position:absolute} #btnLeap b{font-weight:800} #btnLeap .ring{position:absolute;inset:-9px;border-radius:50%;pointer-events:none;opacity:0;background:conic-gradient(${GOLD} calc(var(--p,0)*360deg),rgba(255,235,200,.16) 0);-webkit-mask:radial-gradient(circle,transparent 62%,#000 64%);mask:radial-gradient(circle,transparent 62%,#000 64%)}
  #btnLeap.mashing .ring{opacity:1} #btnLeap.mashing{animation:pl .35s ease-in-out infinite}
  #fear{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:4;background:radial-gradient(ellipse 75% 70% at 50% 50%,rgba(214,70,30,0) 45%,rgba(222,96,34,.55) 82%,rgba(242,163,58,.85) 100%)}
  #title{display:none}`;
  document.head.appendChild(css);
  const hud = document.createElement('div'); hud.id = 'hud';
  hud.innerHTML = `<div id="timer" class="hud-box">1:00</div><div id="goal" class="hud-box"><i></i><span>0 m</span></div>
   <div id="stam" class="hud-box"><b></b></div><div id="padL" class="pad hud-box"><div id="nub"></div></div>
   <div id="btnLeap" class="pad hud-box"><span class="ring"></span><b>LEAP</b></div><div id="btnSprint" class="pad hud-box">SPRINT</div><button id="eye" class="hud-box" aria-label="camera">&#128065;</button>
   <div id="mash" class="hud-box"><h1>MASH LEAP!</h1><p></p></div><div id="banner" class="hud-box">GET TO THE TOP</div><div id="card" class="hud-box"><h1></h1><p style="visibility:hidden;opacity:0">TAP TO GO AGAIN</p></div>
   <div id="start" class="hud-box"><h1>TAP TO START</h1><p>${touch ? 'left thumb moves  -  right thumb looks' : 'WASD move  -  SHIFT sprint  -  SPACE leap  -  C camera'}</p></div>`;
  document.body.appendChild(hud);
  const fear = document.createElement('div'); fear.id = 'fear'; document.body.appendChild(fear);          // the gold-red screen-edge vignette: not a hud-box (a screen-wide overlay is no element's rival)
  const $ = (id) => hud.querySelector('#' + id), show = (id, on, disp = 'block') => { $(id).style.display = on ? disp : 'none'; };
  const els = { timer: $('timer'), goal: $('goal'), stam: $('stam'), padL: $('padL'), leap: $('btnLeap'), sprint: $('btnSprint'), eye: $('eye'), banner: $('banner'), card: $('card'), start: $('start'), mash: $('mash') };
  if (plant === 'hudstack') { els.timer.style.top = 'auto'; els.timer.style.bottom = 'calc(env(safe-area-inset-bottom,0px) + 4px)'; }   // plant: the timer drawn over the stamina bar
  let cardShownMs = 0, promptOn = false;
  const fmt = (s) => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const api = {
    els, touch, fear,
    vignette(op) { fear.style.opacity = String(Math.max(0, Math.min(1, op)).toFixed(3)); },
    mode(phase, o = {}) {                                   // 'ready' | 'banner' | 'running' | 'result'
      const cp = els.card.querySelector('p');                  // the prompt keeps its line (the card never jumps) but is hidden, so innerText is empty, until a tap would count
      const showP = (on, fade) => { cp.style.transition = fade ? 'opacity 120ms ease-out' : 'none'; cp.style.visibility = on ? 'visible' : 'hidden'; if (fade && on) requestAnimationFrame(() => { cp.style.opacity = '1'; }); else cp.style.opacity = on ? '1' : '0'; };
      if (phase !== 'result') { cardShownMs = 0; promptOn = false; showP(false, false); }
      else { if (!cardShownMs) { cardShownMs = performance.now(); promptOn = plant === 'promptearly'; showP(promptOn, false); }
        if (!promptOn && performance.now() - cardShownMs > GO_AGAIN_GUARD_MS) { promptOn = true; showP(true, true); } }
      show('start', phase === 'ready'); show('banner', phase === 'banner'); show('card', phase === 'result'); if (phase === 'result' || phase === 'ready') api.mash(0, 8, false);
      const live = phase === 'banner' || phase === 'running';
      show('timer', phase !== 'ready' || true); els.timer.style.display = 'block';
      show('stam', live || phase === 'ready'); els.goal.style.display = live ? 'flex' : 'none';
      for (const k of ['padL', 'leap', 'sprint']) els[k].style.display = touch && phase !== 'result' ? 'flex' : 'none';
      els.eye.style.display = 'flex';
      if (phase === 'result') { els.card.querySelector('h1').textContent = o.text || ''; els.card.classList.toggle('above', !!o.above); }
    },
    mash(n, need, on) {                                     // H3: MASH LEAP! above the pair, and the ring round the LEAP button fills with the presses
      show('mash', on); if (on) els.mash.querySelector('p').textContent = n + ' / ' + need + (touch ? '  -  tap LEAP' : '  -  press SPACE');
      els.leap.style.setProperty('--p', String(Math.min(1, n / need))); els.leap.classList.toggle('mashing', !!on);
    },
    set({ timeLeft, dist, bearing, stamina }) {
      els.timer.textContent = fmt(timeLeft);
      els.goal.querySelector('span').textContent = Math.round(dist) + ' m'; els.goal.querySelector('i').style.transform = `rotate(${bearing}rad)`;
      els.stam.firstElementChild.style.transform = `scaleX(${Math.max(0, Math.min(1, stamina))})`;
    },
    pulse(on) { for (const k of ['padL', 'leap']) els[k].classList.toggle('pulse', !!on); els.padL.firstElementChild.style.display = on ? 'none' : 'block'; if (on) { els.padL.childNodes[1] ? 0 : 0; } api.pullHint(on); },
    pullHint(on) { let t = els.padL.querySelector('.pull'); if (!t) { t = document.createElement('span'); t.className = 'pull'; t.style.cssText = 'position:absolute;text-align:center;line-height:1;color:' + GOLD; els.padL.appendChild(t); } t.innerHTML = on ? '&#9660;<br>PULL' : ''; },
    padAt(x, y, dx, dy, active) { const n = els.padL.firstElementChild; if (!active) { n.style.transform = 'none'; return; } n.style.transform = `translate(${dx * 30}px,${dy * 30}px)`; },
    boxes() {                                               // for the touch_hud wall
      const out = []; for (const el of hud.querySelectorAll('.hud-box')) { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); if (cs.display === 'none' || r.width === 0) continue; out.push({ id: el.id, x: r.x, y: r.y, w: r.width, h: r.height }); }
      const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:env(safe-area-inset-top,0px);left:env(safe-area-inset-left,0px);right:env(safe-area-inset-right,0px);bottom:env(safe-area-inset-bottom,0px);visibility:hidden'; document.body.appendChild(probe);
      const sr = probe.getBoundingClientRect(); probe.remove();
      return { boxes: out, safe: { x: sr.x, y: sr.y, w: sr.width, h: sr.height }, viewport: { w: innerWidth, h: innerHeight } };
    },
  };
  return api;
}
