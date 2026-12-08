// HAND OVER FIST: sfx.js. ZzFX (Frank Force, MIT, 1.4.0, vendored): every sound is a parameter list, nothing downloaded. All sound starts
// after the first tap (a browser will not start audio before one). Thuds pitch by impact speed; a "hoo!" on big leaps; the Idol's grind,
// growl and pound.
import { ZZFX, zzfx } from 'zzfx';
let on = false, cur = '';
export const log = [];                                                      // every call is logged (name, volume) so a wall can read what the approach cues did, audio or not
export const sfx = {
  start() { on = true; try { ZZFX.volume = 0.32; ZZFX.audioContext.resume?.(); } catch {} },
  play(p, name = '') { log.push({ name: name || cur, vol: p[0] }); if (log.length > 4000) log.shift(); if (on) try { zzfx(...p); } catch {} },
  thud(speed = 4) { const k = Math.min(1, speed / 10); this.play([0.9, 0.05, 150 - 90 * k + Math.random() * 12, 0, 0.02 + 0.03 * k, 0.12 + 0.12 * k, 4, 1.6, -4, 0, 0, 0, 0, 0.4, 0, 0.25, 0, 0.7, 0.04]); },
  slap(speed = 4) { const k = Math.min(1, speed / 10); this.play([0.5, 0.1, 260 - 80 * k, 0, 0.01, 0.07, 4, 2, -9, 0, 0, 0, 0, 0.3, 0, 0.1, 0, 0.6, 0.02]); },
  hoo(power = 1) { this.play([0.55, 0, 240 + 60 * power, 0.03, 0.12, 0.28, 0, 1.2, 4, 0.5, 0, 0, 0, 0, 0, 0, 0.02, 0.8, 0.1]); },
  land(speed = 6) { const k = Math.min(1, speed / 10); this.play([1.0, 0.05, 80 - 40 * k, 0, 0.04, 0.2 + 0.1 * k, 4, 2.4, -6, 0, 0, 0, 0, 0.6, 0, 0.35, 0, 0.7, 0.05]); },
  grind() { this.play([0.8, 0, 55, 0.1, 0.7, 0.5, 3, 2.5, 0, 0, 0, 0, 0, 1.6, 0, 0.1, 0.1, 0.9, 0.08]); },
  growl() { this.play([1.0, 0, 70, 0.08, 0.5, 0.6, 2, 3, -1, 0, 0, 0, 0.08, 1.2, 8, 0.1, 0, 0.9, 0.1]); },
  pound() { this.play([1.2, 0, 45, 0, 0.05, 0.4, 4, 3, -3, 0, 0, 0, 0, 0.8, 0, 0.5, 0, 0.8, 0.05]); },
  // the Idol's footstep: a low stone thud at the Idol's step rate; v = 0..1 from the distance (the caller makes it silent past 15 m)
  step(v) { this.play([1.1 * v, 0, 52 + Math.random() * 6, 0, 0.03, 0.16, 4, 2.6, -5, 0, 0, 0, 0, 0.5, 0, 0.3, 0, 0.75, 0.04], 'step'); },
  crack() { this.play([1.3, 0, 180, 0, 0.01, 0.22, 4, 3.2, -12, 0, 0, 0, 0, 1.8, 0, 0.55, 0, 0.45, 0.03]); },   // H3: the stone crack when an ape tears free
  win() { this.play([0.8, 0, 523, 0.02, 0.2, 0.4, 0, 1, 0, 0, 120, 0.12, 0, 0, 0, 0, 0.05, 0.9, 0.1]); },
};
for (const k of ['thud', 'slap', 'hoo', 'land', 'grind', 'growl', 'pound', 'crack', 'win']) { const f = sfx[k]; sfx[k] = function (...a) { cur = k; const r = f.apply(this, a); cur = ''; return r; }; }
