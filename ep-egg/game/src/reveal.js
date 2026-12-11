// The hatch reveal: the yard dims, a black SILHOUETTE of the rolled pet stands up, the rarity word and "1 in N" roll through 12 values (slowing, a tick each), land on the real odds, then (LUCKY! for 1 in 100 or rarer: gold rays and a clover)
// the silhouette fills with colour in a pop, the name shows, GOLD! when gold. Driven by the game clock, never by CSS time.
// CREDIT: restyled from ep2_snipe/game/src/reveal.js (ours): the roll-then-land cadence with a punch on each value, the radial ray wedges (a canvas gradient, additive, slowly turning) and the landing confetti
// (the same Debris). The capsule, the voxel bricks and the Snipe labels are NOT here: the silhouette, the rarity words and colours, the clover, the fill pop and the dim are written for this game from research/LOOK_READ.md.
import * as THREE from 'three';
import { Debris } from './debris.js';
import { clamp, easeOutBack, easeOutCubic, lerp } from './util.js';
import { rarityOfN } from './odds.js';
import { makePet } from './pets.js';

const RAINBOW = (i, t) => `hsl(${Math.round((i * 52 + t * 140) % 360)},100%,62%)`;
const CONF = [0xff4d6d, 0xffd21f, 0x3fdc4a, 0x4db8ff, 0xc77dff, 0xffffff];
const commas = (n) => n.toLocaleString('en-US');
function raysTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.translate(256, 256);
  const grad = g.createRadialGradient(0, 0, 10, 0, 0, 256); grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.45, 'rgba(255,255,255,0.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; const N = 18; for (let i = 0; i < N; i++) { const a0 = (i / N) * Math.PI * 2, w = (Math.PI * 2 / N) * 0.33; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a0 - w, a0 + w); g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeReveal({ petScene, camera, rngFn, $, H, D, sfx, getAspect }) {
  const PLANT_SAMESIL = new URLSearchParams(location.search).get('plant') === 'samesil';   // plant samesil: one silhouette through the whole roll (the roll_variation wall reads it red)
  const PLANT_TINY = new URLSearchParams(location.search).get('plant') || '';   // plant tinyhatch: the labels stay small and the silhouette is half-size (the hatch_framing wall reads it red)
const rays = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: raysTexture(), color: 0x69ff55, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false, toneMapped: false, side: THREE.DoubleSide }));
  rays.renderOrder = -1; rays.visible = false; petScene.add(rays);
  let R = null, confetti = null;
  const rollEl = $('roll'), wordEl = $('rword'), oddsEl = $('rodds'), luckyEl = $('lucky'), nameEl = $('pname');
  const setWord = (txt, rar, t) => { const col = D.rarities[rar].color; if (col === 'rainbow') { wordEl.innerHTML = [...txt].map((c, i) => `<span style="color:${RAINBOW(i, t)}">${c}</span>`).join(''); } else { wordEl.textContent = txt; wordEl.style.color = col; } };
  const layout = () => { const h = innerHeight; rollEl.style.setProperty('--h', h + 'px'); };
  const api = {
    get active() { return !!R; },
    // vals: the numbers the roll shows (the last is real); times: when each appears after rollAt
    start(clock, res, pet, vals, times) {
      layout(); const asp = getAspect(); const d = 4.0, vH = 2 * d * Math.tan(camera.fov * Math.PI / 360), vW = vH * asp;
      const ndcY = 1 - 2 * H.silCenterY;                                                              // the silhouette's centre on screen
      const dir = new THREE.Vector3(0, ndcY, 0.5).unproject(camera).sub(camera.position).normalize();
      const centre = camera.position.clone().addScaledVector(dir, d);
      // each pet that stands in the roll gets its own fit into the SAME box (so the framing never moves): a uniform multiplier on its own size, its feet on the box's foot
      const fit = (p) => { const big = p.size > 1.5, fitH = (big ? H.silHBig : H.silH) * vH * (PLANT_TINY === 'tinyhatch' ? 0.5 : 1), fitW = (big ? H.silWBig : H.silW) * vW;
        const mult = Math.min(fitH / p.height, fitW / p.width) * 1; const feet = centre.clone(); feet.y -= (p.height * mult) / 2;
        p.root.scale.setScalar(p.size * mult); p.root.position.copy(feet); p.root.rotation.y = 0.0; p.silhouette(true); petScene.add(p.root); p.root.visible = false; return { pet: p, mult, base: p.size * mult, feet }; };
      const fin = fit(pet), mult = fin.mult, feet = fin.feet;
      // the roll's other silhouettes: at each value a different pet, one whose rarity is the word shown when there is one, never the same shape twice in a row
      const items = { [pet.id]: fin }, seq = []; let prev = null; const used = new Set();
      for (let k = 0; k < vals.length; k++) {
        if (k === vals.length - 1 || PLANT_SAMESIL) { seq.push(pet.id); continue; }
        const rar = rarityOfN(D, vals[k]), all = D.pets.map((q) => q.id).filter((id) => id !== prev);
        const pick = all.filter((id) => D.pets.find((q) => q.id === id).rarity === rar && !used.has(id))[0] || all.filter((id) => !used.has(id) && id !== pet.id)[0] || all.filter((id) => D.pets.find((q) => q.id === id).rarity === rar)[0] || all[0];
        used.add(pick); prev = pick; seq.push(pick); }
      if (seq.length > 1 && seq[seq.length - 2] === pet.id) seq[seq.length - 2] = D.pets.map((q) => q.id).find((id) => id !== pet.id && id !== seq[seq.length - 3]);   // the last decoy is never the real pet
      for (const id of new Set(seq)) if (!items[id]) { const q = D.pets.find((x) => x.id === id); items[id] = fit(makePet(id, false, q.size)); }
      const lucky = res.n >= H.luckyN;
      R = { items, seq, cur: items[seq[0]], swapAt: -9, t0: clock, res, pet, vals, times, mult, base: pet.size * mult, feet, vW, vH, d, lucky, k: -1, filled: false, fillAt: H.rollAt + H.rollDur + (lucky ? H.fillAfterLuckyS : H.fillAfterS), shown: [], lastTick: -9, doneAt: 0, confettiDone: false, rolling: true };
      R.endAt = R.fillAt + H.holdAfterFillS; R.dimBack = R.endAt;
      rollEl.classList.remove('big', 'final'); rollEl.style.display = 'block'; wordEl.style.opacity = oddsEl.style.opacity = '0'; luckyEl.style.opacity = '0'; nameEl.style.opacity = '0'; wordEl.textContent = ''; oddsEl.textContent = ''; document.getElementById('pgold').style.display = 'none';
      return R;
    },
    // the dim factor on the whole picture (1 = none): value drops about 45%, then about 58% (LOOK_READ), back to 1 at the end
    dimAt(clock) {
      if (!R) return 1; const t = clock - R.t0, r = H.dimRamp;
      if (t >= R.dimBack) return lerp(H.dim2, 1, clamp((t - R.dimBack) / H.dimRamp));                      // back to full as the pet starts its hop
      const a = lerp(1, H.dim1, easeOutCubic(clamp((t - H.dim1At) / r)));                                  // the roll: value x0.55 (about 45% down)
      return lerp(a, H.dim2, easeOutCubic(clamp((t - R.fillAt) / r)));                                     // the reveal (the fill): value x0.42 (about 58% down)
    },
    update(clock, dt) {
      if (!R) return 'idle'; const t = clock - R.t0, pet = R.pet, fs = Math.max(innerHeight, 1);
      // the silhouette stands up out of the shell
      const cur = R.cur, cp = cur.pet; const punch = 1 + 0.14 * (1 - easeOutCubic(clamp((clock - R.swapAt) / 0.1)));   // a scale punch on each swap, 0.1 s of the game clock
      if (t >= H.riseAt && !R.filled) { cp.root.visible = true; const u = clamp((t - H.riseAt) / H.riseDur); const s = easeOutBack(u); cp.root.scale.setScalar(Math.max(0.001, cur.base * s * (u >= 1 ? punch : 1))); cp.root.position.set(cur.feet.x, cur.feet.y - (1 - easeOutCubic(u)) * R.vH * 0.12, cur.feet.z); }
      cp.update(clock, 1.5);
      // the roll
      const tr = t - H.rollAt; let k = -1; if (tr >= 0) { for (let i = 0; i < R.times.length; i++) if (tr >= R.times[i] - 1e-9) k = i; }
      if (k !== R.k && k >= 0) {
        R.k = k; if (R.seq[k] !== R.cur.pet.id) { R.cur.pet.root.visible = false; R.cur = R.items[R.seq[k]]; R.cur.pet.root.visible = t >= H.riseAt; R.swapAt = clock; } const n = R.vals[k], fin = k === R.vals.length - 1; const rar = fin ? R.res.rarity : rarityOfN(D, n); R.lastN = n; R.lastRar = rar; R.lastAt = clock; R.shown.push(`1 in ${commas(n)}`);
        oddsEl.textContent = `1 in ${commas(n)}`; R.word = D.rarities[rar].word; R.wordRar = rar; wordEl.style.opacity = oddsEl.style.opacity = '1'; sfx.rollTick(k, fin); if (fin) R.landedAt = clock;
        if (fin && R.lucky) { sfx.lucky(); R.luckyAt = clock; }
      }
      if (R.word) { setWord(R.word, R.wordRar, clock); const age = clock - R.lastAt, fin = R.k === R.vals.length - 1, big = R.k >= R.vals.length - 4 && PLANT_TINY !== 'tinyhatch', punch = 1 + (fin ? 0.45 : 0.22) * (1 - easeOutCubic(age / (fin ? 0.3 : 0.12)));
        rollEl.classList.toggle('big', big); rollEl.classList.toggle('final', fin && big); wordEl.style.opacity = big && !fin ? '0' : '1';   // the last values show "1 in N" BIG on its own, the landing brings the (smaller) word back above it
        wordEl.style.transform = `translateX(-50%) scale(${fin && big ? 1 + (punch - 1) * 0.5 : punch})`; oddsEl.style.transform = `translateX(-50%) scale(${(big ? 1.8 : 1) * (1 + (punch - 1) * 0.7)})`; }
      // LUCKY! with gold rays and a clover
      if (R.luckyAt != null) { const a = clock - R.luckyAt; luckyEl.style.opacity = '1'; luckyEl.style.transform = `translateX(-50%) scale(${0.6 + 0.55 * Math.min(1, a / 0.15) - 0.15 * clamp((a - 0.15) / 0.1)})`;
        rays.visible = true; const g = easeOutBack(clamp(a / 0.4)); const sz = R.vH * 0.95; rays.scale.setScalar(Math.max(0.001, sz * g)); rays.rotation.z = a * 0.5;
        const c = R.feet.clone(); c.y += R.vH * H.silH * 0.5; c.addScaledVector(camera.position.clone().sub(c).normalize(), -0.9); rays.position.copy(c); rays.quaternion.copy(camera.quaternion); rays.rotateZ(a * 0.5); }
      // the silhouette fills with colour in a pop (0.9 -> 1.1 -> 1.0)
      if (t >= R.fillAt) {
        if (!R.filled) { R.filled = true; pet.silhouette(false); R.filledAt = clock; sfx.fill(); nameEl.style.opacity = '1'; document.getElementById('pn').textContent = R.res.name; document.getElementById('pgold').style.display = R.res.gold ? 'inline' : 'none';
          const items = [], c = pet.root.position.clone(); c.y += R.vH * H.silH * 0.5;
          for (let i = 0; i < 40; i++) { const a = rngFn() * Math.PI * 2, sp = 1.5 + rngFn() * 2.5; items.push({ p: c.clone(), v: new THREE.Vector3(Math.cos(a) * sp * 1.6, 2.5 + rngFn() * 3.5, Math.sin(a) * sp * 0.3), w: new THREE.Vector3(rngFn() * 14 - 7, rngFn() * 14 - 7, rngFn() * 14 - 7), s: 0.05 + rngFn() * 0.05, c: CONF[i % CONF.length], fadeAt: 0.7, life: 1.2 }); }
          const geo = new THREE.BoxGeometry(1, 0.55, 0.06); confetti = new Debris(petScene, { geo, mat: new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), unit: 1 }, items, { gravity: 9, bounce: 0.2, floorY: -50 }); }
        const u = (clock - R.filledAt) / H.popDur, s = u < 0.4 ? lerp(0.9, 1.1, easeOutCubic(u / 0.4)) : u < 1 ? lerp(1.1, 1.0, (u - 0.4) / 0.6) : 1; pet.root.scale.setScalar(R.base * s);
        const nu = clamp((clock - R.filledAt) / 0.25), np = nu < 0.6 ? 0.6 + 0.55 * (nu / 0.6) : 1.15 - 0.15 * ((nu - 0.6) / 0.4); nameEl.style.transform = `translateX(-50%) scale(${np})`;
        if (R.res.gold && !R.goldSfx) { R.goldSfx = true; sfx.gold(); } if (rays.visible && clock - R.filledAt > 0.45) rays.visible = false;
      }
      if (confetti) { confetti.update(dt); if (confetti.done) confetti = null; }
      return t >= R.endAt ? 'done' : 'roll';
    },
    info() { return R ? { shown: R.shown.slice(), k: R.k, text: oddsEl.textContent, word: R.word, wordRar: R.wordRar, n: R.res.n, filled: R.filled, lucky: R.lucky, luckyShown: R.luckyAt != null, name: R.filled ? R.res.name : '', gold: R.res.gold, id: R.res.id, rarity: R.res.rarity, landedAt: R.landedAt, filledAt: R.filledAt, t0: R.t0, base: R.base, petShown: R.cur.pet.id } : null; },
    silScreen() { if (!R) return null; const c = R.pet.root.position.clone(); c.y += R.pet.height * (R.pet.root.scale.x / R.pet.size) * 0.5; const p = c.project(camera); return { x: (p.x * 0.5 + 0.5) * innerWidth, y: (-p.y * 0.5 + 0.5) * innerHeight }; },
    finish() { rollEl.style.display = 'none'; nameEl.style.opacity = '0'; luckyEl.style.opacity = '0'; rays.visible = false; wordEl.textContent = ''; oddsEl.textContent = ''; for (const it of Object.values(R.items)) if (it.pet !== R.pet) petScene.remove(it.pet.root); const r = R; R = null; return r; },
    hideLabels() { nameEl.style.opacity = '0'; rollEl.style.display = 'none'; },
  };
  return api;
}
