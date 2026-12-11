// SUNNY SIDE UP: the whole-frame HUD (DESIGN.md 14:07): the zone title + pills, the egg card, the best line and tile, the x2 luck badges, the strength badge, the boosters card, the bottom bar
// (TRIPLE TOSS, DETAILS, CANCEL) and the details panel. Every drawing is ours, in SVG/CSS (no downloaded icon set, no copied picture). EVERY control works by a tap:
//   booster  : the next throw is x100 luck, the stock goes down (saved in localStorage, starts at 3)     triple : the landing rolls three hatches (main.js chains them)
//   cancel   : stops the meter, back to the ground, nothing spent                                          details: a short panel that closes
// The numbers live in game/data/* and research/FRAME_ELEMENTS_hud.json; this file holds no game rule except those four controls' state. The game clock drives every animation (held clock = film = player).
import { clamp, lerp, easeInOut } from './util.js';

const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* private mode */ } } };

// ---- the drawings (viewBox 48 unless said), all original shapes
const CLOVER = (id = '') => `<svg viewBox="0 0 48 48"><defs><radialGradient id="cl${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b6ff7a"/><stop offset="1" stop-color="#1fb83a"/></radialGradient></defs><g fill="url(#cl${id})" stroke="#0b4d1a" stroke-width="2.4" stroke-linejoin="round"><circle cx="17" cy="17" r="10.5"/><circle cx="31" cy="17" r="10.5"/><circle cx="17" cy="30" r="10.5"/><circle cx="31" cy="30" r="10.5"/></g><path d="M26 33 Q30 42 37 45" stroke="#0b4d1a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 33 Q30 42 37 45" stroke="#2fd24a" stroke-width="1.8" fill="none" stroke-linecap="round"/><g fill="#ffffffaa"><ellipse cx="13" cy="12" rx="3.5" ry="2"/><ellipse cx="27" cy="12" rx="3.5" ry="2"/></g></svg>`;
const ARM = `<svg viewBox="0 0 48 48"><g stroke="#4a2800" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M7 38 C3 31 6 22 13 20 L15 12 C16 8 22 7 24 11 L26 17 C34 14 43 19 44 28 C45 37 38 44 28 44 L16 44 C12 44 9 42 7 38 Z" fill="#ffc933"/><path d="M26 17 C31 19 34 24 33 30" fill="none" stroke="#c98a00"/><circle cx="19" cy="14" r="5.5" fill="#ffd95a"/></g><ellipse cx="29" cy="27" rx="5" ry="3.2" fill="#fff6c8" opacity=".75"/></svg>`;
const GEAR = `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="none" stroke="#12327a" stroke-width="12" stroke-dasharray="7.2 6.4"/><circle cx="24" cy="24" r="17" fill="none" stroke="#5aa8ff" stroke-width="8.5" stroke-dasharray="7.2 6.4"/><circle cx="24" cy="24" r="13" fill="#3b82f6" stroke="#12327a" stroke-width="2.6"/><circle cx="24" cy="24" r="5.5" fill="#0d1f4d"/><path d="M14 18 Q18 11 26 11" stroke="#bfe0ff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const TROPHY = `<svg viewBox="0 0 48 48"><g stroke="#6a1010" stroke-width="2.4" stroke-linejoin="round"><path d="M14 9 H34 V20 C34 28 29 31 24 31 C19 31 14 28 14 20 Z" fill="#ffd23c"/><path d="M14 12 H8 C8 21 11 24 15 24 M34 12 H40 C40 21 37 24 33 24" fill="none"/><rect x="21" y="31" width="6" height="7" fill="#ffb21f"/><rect x="14" y="38" width="20" height="5" rx="1.5" fill="#ffd23c"/></g><path d="M18 13 V20" stroke="#fff7c8" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const GIFT = `<svg viewBox="0 0 120 136"><defs><radialGradient id="pbg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#e6f6ff"/><stop offset="1" stop-color="#8fd0ff"/></radialGradient></defs>
<circle cx="60" cy="58" r="50" fill="url(#pbg)" stroke="#ff7a2a" stroke-width="7"/><circle cx="60" cy="58" r="50" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 7" opacity=".9"/>
<g stroke="#5a1010" stroke-width="3" stroke-linejoin="round"><rect x="36" y="52" width="48" height="36" rx="3" fill="#ff3b3b"/><rect x="31" y="42" width="58" height="14" rx="3" fill="#ff5a5a"/><rect x="54" y="42" width="12" height="46" fill="#ffd23c"/><path d="M60 42 C48 26 36 36 48 42 Z M60 42 C72 26 84 36 72 42 Z" fill="#ffd23c"/></g>
<g transform="translate(78 14) scale(.62)">${CLOVER('pb').replace('<svg viewBox="0 0 48 48">', '').replace('</svg>', '')}</g>
<g transform="translate(24 66)" stroke="#2a2a44" stroke-width="2.6" stroke-linejoin="round"><path d="M10 40 C2 38 2 30 6 27 L12 12 C13 7 20 8 20 13 L19 24 C26 22 33 25 31 32 C30 40 22 44 10 40 Z" fill="#fff"/></g></svg>`;
const EGG = (a, b, c) => `<svg viewBox="0 0 48 48"><defs><radialGradient id="eg${a.slice(1)}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><path d="M24 4 C34 4 40 20 40 29 C40 38 33 44 24 44 C15 44 8 38 8 29 C8 20 14 4 24 4 Z" fill="url(#eg${a.slice(1)})" stroke="${c}" stroke-width="2.4"/><g fill="${c}" opacity=".5"><rect x="16" y="22" width="5" height="5" rx="1"/><rect x="27" y="15" width="5" height="5" rx="1"/><rect x="26" y="30" width="5" height="5" rx="1"/><rect x="15" y="33" width="4" height="4" rx="1"/></g><ellipse cx="18" cy="14" rx="3.2" ry="5" fill="#fff" opacity=".55" transform="rotate(-18 18 14)"/></svg>`;
// zone icons: one drawn shape per known zone id, a planet for any id the zone list adds later
const ZI = {
  rooftops: '<rect x="10" y="14" width="16" height="30" fill="#ffb86b"/><rect x="26" y="24" width="12" height="20" fill="#ff9a3d"/><g fill="#fff6c8"><rect x="13" y="18" width="4" height="4"/><rect x="19" y="18" width="4" height="4"/><rect x="13" y="26" width="4" height="4"/><rect x="19" y="26" width="4" height="4"/><rect x="29" y="28" width="4" height="4"/></g><rect x="17" y="8" width="2" height="6" fill="#fff"/>',
  cloudshelf: '<path d="M12 36 C6 36 6 26 13 26 C13 18 25 16 28 23 C35 20 42 27 38 34 C37 37 35 36 33 36 Z" fill="#fff" stroke="#4a7ad8" stroke-width="2.4" stroke-linejoin="round"/>',
  thinblue: '<circle cx="24" cy="26" r="17" fill="#4d9bff" stroke="#1a3d9c" stroke-width="2.4"/><path d="M9 28 Q24 14 39 28" fill="none" stroke="#bfe0ff" stroke-width="3"/><circle cx="34" cy="14" r="4" fill="#fff3a0"/>',
  moonside: '<path d="M32 6 A18 18 0 1 0 42 30 A14 14 0 1 1 32 6 Z" fill="#e8e8ff" stroke="#6a6ac8" stroke-width="2.4" stroke-linejoin="round"/><circle cx="20" cy="26" r="2.6" fill="#b9b9ee"/><circle cx="26" cy="36" r="2" fill="#b9b9ee"/>',
  fizz: '<circle cx="18" cy="30" r="9" fill="#ff6ad8" stroke="#7a1a8a" stroke-width="2.4"/><circle cx="32" cy="18" r="7" fill="#b76aff" stroke="#4a1a8a" stroke-width="2.4"/><circle cx="33" cy="35" r="5" fill="#6ad8ff" stroke="#1a4a8a" stroke-width="2.4"/><circle cx="15" cy="27" r="2.4" fill="#fff" opacity=".8"/>',
  kaleido: '<circle cx="24" cy="26" r="17" fill="#2fe0c0" stroke="#0a4a6a" stroke-width="2.4"/><g fill="none" stroke="#fff" stroke-width="2.2"><path d="M24 9 V43 M7 26 H41 M12 14 L36 38 M36 14 L12 38"/></g><g fill="#ff3dcb"><circle cx="24" cy="26" r="4.5"/></g><circle cx="32" cy="18" r="3" fill="#ffe11f"/>',
  deadpixel: '<g stroke="#0a2a0a" stroke-width="2"><rect x="9" y="9" width="13" height="13" fill="#5dff3d"/><rect x="22" y="22" width="13" height="13" fill="#ff3dcb"/><rect x="22" y="9" width="13" height="13" fill="#10150f"/><rect x="9" y="22" width="13" height="13" fill="#ffffff"/><rect x="35" y="35" width="7" height="7" fill="#27c6ff"/></g>',
};
const PLANET = '<circle cx="24" cy="26" r="14" fill="#c77dff" stroke="#4a1a8a" stroke-width="2.4"/><ellipse cx="24" cy="26" rx="21" ry="6" fill="none" stroke="#ffe08a" stroke-width="3" transform="rotate(-18 24 26)"/>';
const zoneSvg = (id) => `<svg viewBox="0 0 48 48">${ZI[id] || PLANET}</svg>`;
// per-zone colours (pills, chips, egg tint) and the egg of that height; any zone the list adds later gets a hue from its index
const ZC = { rooftops: ['#ff9a3d', '#ffd2a0', '#ffb86b'], cloudshelf: ['#4db8ff', '#bfe9ff', '#7fd0ff'], thinblue: ['#4d7bff', '#b7c9ff', '#6f93ff'], moonside: ['#9d9dff', '#e0e0ff', '#c2c2ff'], fizz: ['#ff3dcb', '#ffb0ea', '#ff6ad8'], kaleido: ['#1fd6b4', '#a8fff0', '#2fe0c0'], deadpixel: ['#4dff3d', '#b6ffa8', '#7fff6a'] };
const EGGN = { rooftops: ['Tar Egg', '#ffe9c8', '#d9a35a', '#7a4a10'], cloudshelf: ['Puff Egg', '#f4fbff', '#9ad4ff', '#2c6fb0'], thinblue: ['Azure Egg', '#bcd0ff', '#3f66e8', '#122a7a'], moonside: ['Crater Egg', '#f4f4ff', '#a8a8e8', '#3a3a8a'], fizz: ['Fizz Egg', '#ffc2ee', '#d03db8', '#6a1070'], kaleido: ['Prism Egg', '#d6fff6', '#1fc9a8', '#0a5a6a'], deadpixel: ['Static Egg', '#d9ffd0', '#34c82a', '#10400a'] };
const zcol = (z, i) => ZC[z.id] || (() => { const h = (i * 67 + 20) % 360; return [`hsl(${h},95%,60%)`, `hsl(${h},95%,85%)`, `hsl(${h},95%,70%)`]; })();
const eggOf = (z, i) => EGGN[z.id] || [z.name.replace(/^The /, '') + ' Egg', '#ffffff', zcol(z, i)[0], '#222'];

export function makeHud({ $, G, S, Q, PLANT, zonesJ, hooks }) {
  const body = document.body, W = () => innerWidth, port = () => innerHeight > innerWidth;
  const H = { stock: store.get('ssu_boost', 3), armed: false, boosted: false, triple: !!store.get('ssu_triple', false), details: null, hatches: 0, taps: { booster: 0, triple: 0, cancel: 0, details: 0 } };
  if (PLANT === 'tinyhud') body.classList.add('tinyhud'); if (PLANT === 'hudpile') body.classList.add('hudpile');   // planted defects: a half-size HUD / a tile dropped on the egg card
  const qb = Q.get('best'); let best = qb != null && +qb > 0 ? +qb : store.get('ssu_best', 0);
  if (PLANT === 'nobest') best = 0;
  // ---- static drawings
  $('bclover').innerHTML = CLOVER('b'); $('bclover2').innerHTML = CLOVER('c'); $('armicon').innerHTML = ARM; $('gearicon').innerHTML = GEAR; $('besticon').innerHTML = TROPHY; $('lrow').querySelector('.gem');
  const pbHost = $('pbadges'); const PB = [];
  function ensureBadges(n) { while (PB.length < n) { const d = document.createElement('div'); d.className = 'pb'; d.innerHTML = '<div class="rays"></div>' + GIFT + '<div class="pill2">x2 LUCK</div>'; pbHost.appendChild(d); PB.push(d); } }
  // ---- the four controls
  const press = (id, fn) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(e); });
  const showDetails = (kind) => {
    H.details = kind; H.taps.details++;
    const T = { boost: ['100x LUCK BOOSTER', `Tap the card to use one. Your next throw rolls its hatch at 100 times the luck. ${H.stock} left. They are kept on this device.`], bar: ['TRIPLE TOSS', 'Switch it ON and the next landing rolls three hatches, one after the other, instead of one. You can switch it any time before the egg lands.'], str: ['STRENGTH', 'Every training level adds strength. More strength throws the egg higher. TRAIN on the yard to level up.'] }[kind];
    $('dtitle').textContent = T[0]; $('dtext').textContent = T[1]; $('details').classList.add('open');
  };
  const closeDetails = () => { H.details = null; $('details').classList.remove('open'); };
  press('bcard', () => { if (PLANT === 'deadbooster') return; if (H.armed || H.stock <= 0) { hooks.toast(H.armed ? 'Booster is ready for the next throw' : 'No boosters left'); return; } H.stock--; H.armed = true; store.set('ssu_boost', H.stock); H.taps.booster++; hooks.toast('x100 LUCK on your next throw'); });
  press('bleft', () => {}); $('bleft').classList.remove('hc');   // the count is a label, not a control
  press('bdetails', () => showDetails('boost')); press('tdetails', () => showDetails('bar')); press('strength', () => showDetails('str'));
  press('triple', () => { if (PLANT === 'deadtriple') return; H.triple = !H.triple; store.set('ssu_triple', H.triple); H.taps.triple++; });
  press('cancel', () => { if (PLANT === 'deadcancel') return; H.taps.cancel++; hooks.cancel(); });
  press('dclose', closeDetails); $('details').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.target.id === 'details') closeDetails(); });

  // ---- zone title: huge on entry, settling smaller within 0.6 s (game clock). The text and the pills are sized in real px so the layout follows.
  const TS = { zone: -1, ratio: 1 };
  function zoneSet(i) {
    const z = zonesJ.zones[i]; if (!z) return; const [c, c2, c3] = zcol(z, i), [en, e1, e2, e3] = eggOf(z, i);
    const r = document.documentElement.style; r.setProperty('--zc', c); r.setProperty('--zc2', c2); r.setProperty('--ec', e2); r.setProperty('--ec2', e1); r.setProperty('--ec3', e3 === '#222' ? c3 : c3);
    $('zicon').innerHTML = zoneSvg(z.id); $('eicon').innerHTML = EGG(e1, e2, e3); $('ename').textContent = en; $('echip').textContent = z.name; TS.zone = i; TS.ratio = 0;
  }
  const FR = () => (port() ? { te: 0.62, pe: 0.82, ps: 0.62 } : { te: 0.45, pe: 0.34, ps: 0.27 });
  function title() {
    const z = G.bannerZone; if (z < 0) return; if (z !== TS.zone) zoneSet(z);
    const f = FR(), t = Math.max(0, G.clock - G.bannerT), vw = W(), vh = innerHeight;
    // 0 -> 0.12 s: punch in (0.55 -> 1), hold to 0.22 s, settle (0.22 -> 0.57 s) to the small title (their settled font is the same size for every name; a long name is held under 20% of the width)
    const grow = t < 0.12 ? lerp(0.55, 1, easeInOut(t / 0.12)) : 1, settle = easeInOut(clamp((t - 0.22) / 0.35));
    const zn = $('zname'), root = document.documentElement.style;
    if (!TS.ratio) { $('zrow').style.setProperty('--tfs', '100px'); TS.ratio = zn.offsetWidth / 100 || 5; }
    let fsEntry = Math.min(f.te * vw / TS.ratio, (port() ? 0.12 : 0.22) * vh);
    if (!port()) { const u = vh * 0.013, room = 0.33 * vh - 4.5 * u - 0.02 * vh; fsEntry = Math.min(fsEntry, (room - 0.1 * f.pe * vw) / 1.1); }   // the punched title never reaches the counter's text (a short, wide screen caps it by its height)
    const  fsSettled = port() ? Math.min(0.06 * vw, 0.36 * vw / TS.ratio) : Math.min(0.05 * vh, 0.195 * vw / TS.ratio);
    let fs = lerp(fsEntry, fsSettled, settle) * grow; if ((TS.ratio + 1.4) * fs > 0.96 * vw) fs = 0.96 * vw / (TS.ratio + 1.4);   // the row (name + icon) always stays on the screen
    const pillsW = lerp(f.pe, f.ps, settle) * grow * vw;
    if (PLANT === 'flattitle') fs = fsSettled;   // the planted defect: no punch on entry
    $('zrow').style.setProperty('--tfs', fs + 'px'); root.setProperty('--pw', (pillsW - 2 * pillsW * 0.04 / 3) / 3 + 'px');
  }
  // ---- the counter, the best line + tile, the pills' fill
  function counter() {
    const L = Math.log10(Math.max(1, G.distM || 1)), Lb = Math.log10(Math.max(1, best)); let near = 0;
    if (best > 0 && (G.state === 'up' || G.state === 'down')) near = PLANT === 'earlyred' ? clamp((L / Lb - 0.8) / 0.18) : clamp((L - (Lb - 0.63)) / 0.15);   // round 5: white until the counter is within a factor of about 3 of the best (log10 3 = 0.48), then red-orange (theirs; plant earlyred: red from 80% of the best's log, +2 s into a late throw)
    const col = near > 0 ? `rgb(${Math.round(lerp(255, 255, near))},${Math.round(lerp(255, 96, near))},${Math.round(lerp(255, 58, near))})` : '#fff';
    const el = $('dist'); if (el.dataset.c !== col) { el.dataset.c = col; el.style.setProperty('--dc', col); }
    const hb = best > 0; body.classList.toggle('hasbest', hb); body.classList.toggle('bestbeaten', hb && G.distM >= best);
    if (hb) { const off = (G.distM >= best ? 0 : (port() ? -0.07 : -0.1)); document.documentElement.style.setProperty('--bo', off); const s = S.fmtDist(best); if ($('bestv').textContent !== s) { $('bestv').textContent = s; $('bestnum').textContent = s; } }
    G.nearBest = near;
  }
  function pills() {
    const a = G.alt; const f = S.zoneFrac(a), sub = S.subTier(a), ps = $('pills').children;
    for (let j = 0; j < ps.length; j++) { const fill = clamp(f * 3 - j); ps[j].firstElementChild.style.width = (fill * 100).toFixed(1) + '%'; }
  }
  // ---- the x2 luck pickups: the 3D crate is hidden from the camera (main.js), this badge is drawn where it would be
  // the x2 luck badge: ONE round badge that stands left of centre whenever an x2 is active (a pickup collected this flight) and stays until the egg lands (the crates themselves are not drawn)
  const XB = { n: 0, at: -9 };
  function pickups() {
    ensureBadges(1); const d = PB[0], on = G.view === 'flight' && (G.pickups || 0) > 0 && PLANT !== 'nobadge';
    if ((G.pickups || 0) > XB.n) XB.at = G.clock; XB.n = G.pickups || 0;
    if (!on) { d.style.display = 'none'; return; }
    const age = G.clock - XB.at, k = age < 0.4 ? 1 + 0.35 * Math.sin(clamp(age / 0.4) * Math.PI) : 1;
    d.style.display = 'block'; d.style.left = (port() ? 0.22 : 0.19) * W() + 'px'; d.style.top = (port() ? 0.52 : 0.64) * innerHeight + 'px'; d.style.opacity = 1;
    d.style.setProperty('--rot', (G.clock * 20) + 'deg'); d.style.transform = `scale(${(port() ? 0.9 : 1) * k})`;
  }
  // ---- per frame
  function update() {
    if (G.state === 'ground' || G.state === 'meter') H.maxD = 0; else if (G.state === 'up' || G.state === 'down') H.maxD = Math.max(H.maxD || 0, G.distM || 0);
    body.classList.toggle('rel', G.state === 'heave' || G.state === 'burst');
    body.classList.toggle('boosted', H.armed || H.boosted);
    const tl = $('taplabel'); const g = tl.textContent; if (tl.dataset.g !== g) tl.dataset.g = g;
    $('meter').classList.toggle('pf', tl.classList.contains('perfect') && G.state !== 'ground');
    $('bleftn').textContent = H.stock + (H.armed ? ' LEFT (ON)' : ' LEFT');
    const bc = $('bcard'); bc.style.opacity = H.stock <= 0 && !H.armed ? '.55' : '1';
    const tr = $('triple'); const on = H.triple; if (tr.getAttribute('aria-pressed') !== String(on)) { tr.setAttribute('aria-pressed', String(on)); tr.firstElementChild.textContent = on ? 'ON' : 'OFF'; }
    $('gearx').textContent = '(x' + (G.level + 1) + ')';
    title(); counter(); pills();
    const ls = G.luck >= 10 ? Math.round(G.luck) : (G.luck || 1).toFixed(2); $('luckv').textContent = ls + 'X';
  }
  return {
    update, pickups, closeDetails,
    boostNow() { const was = H.armed; H.armed = false; H.boosted = was; return was; },          // main.js: the throw that leaves takes the booster
    endThrow() { H.boosted = false; },
    tripleOn: () => H.triple,
    beat() { if (PLANT === 'nobest') return; if (H.maxD > best) { best = H.maxD; if (qb == null) store.set('ssu_best', best); } },
    hatched() { H.hatches++; },
    info() { return { hud: { stock: H.stock, armed: H.armed, boosted: H.boosted, triple: H.triple, details: H.details, hatches: H.hatches, taps: { ...H.taps }, best, nearBest: G.nearBest || 0 }, bannerT: G.bannerT, bannerZone: G.bannerZone }; },
  };
}
