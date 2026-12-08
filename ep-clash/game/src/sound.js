// Sound: ZzFX (MIT, Frank Force) presets of our own. Nothing from any other game. Started after the first tap (browsers need a gesture).
let Z = null, ready = false, muted = false; const last = {};
export const PRESETS = {
  harpoon: [1.1, .05, 95, .005, .03, .16, 4, 1.7, -9, 0, 0, 0, 0, .25, 0, .15, 0, .6, .04],
  dart: [.45, .05, 1500, .01, .04, .12, 0, 1.4, -26, 0, 0, 0, 0, 0, 0, 0, 0, .5, .05],
  pot: [1.2, .05, 58, .02, .1, .34, 4, 2, -3, 0, 0, 0, 0, .55, 0, .1, 0, .7, .1],
  stone: [.7, .1, 260, 0, .02, .08, 4, 2.3, 0, 0, 0, 0, 0, .8, 0, .6, 0, .5, .02],
  sling: [.35, .1, 520, 0, .02, .06, 0, 1.3, 14, 0, 0, 0, 0, 0, 0, 0, 0, .5, .02],
  splinter: [.8, .1, 520, .005, .02, .11, 4, 1.8, 0, 0, 0, 0, 0, 1.1, 0, .4, .05, .6, .02],
  thud: [.9, .1, 130, .005, .03, .12, 4, 1.4, -4, 0, 0, 0, 0, .3, 0, .2, 0, .6, .03],
  boom: [2, .05, 38, .01, .15, .75, 4, 3, -5, 0, 0, 0, 0, .6, 0, .4, 0, .7, .2],
  crumble: [1.5, .05, 75, .02, .22, .55, 4, 2.5, -2, 0, 0, 0, 0, .9, 0, .5, 0, .8, .1],
  chime: [1, 0, 880, .01, .16, .6, 0, 1, 0, 0, 220, .06, 0, 0, 0, 0, 0, .8, .1],
  puff: [.5, .2, 280, .01, .05, .14, 4, 1.2, -10, 0, 0, 0, 0, .7, 0, 0, .02, .4, .03],
  refuse: [.6, 0, 150, 0, .05, .12, 3, 1.5, -3, 0, 0, 0, 0, 0, 0, 0, 0, .6, .02],
  tap: [.4, 0, 700, 0, .01, .04, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, .6, 0],
  fanfare: [1, 0, 523, .02, .25, .5, 0, 1, 0, 0, 262, .09, 0, 0, 0, 0, 0, .8, .1],
};
export async function startSound() {
  if (ready || muted) return; try { Z = await import('zzfx'); Z.ZZFX.volume = 0.28; if (Z.ZZFX.audioContext.state === 'suspended') await Z.ZZFX.audioContext.resume(); ready = true; seaBed(); } catch (e) { /* no audio: silent */ }
}
export function mute(v) { muted = v; }
export function play(name, vol = 1) {
  if (!ready || muted) return; const now = performance.now(); if (last[name] && now - last[name] < 45) return; last[name] = now;
  try { const p = PRESETS[name].slice(); p[0] *= vol; Z.zzfx(...p); } catch (e) { /* ignore */ }
}
function seaBed() {   // a low sea hush and the odd gull, built from ZzFX samples, looped at low volume
  try { const A = Z.ZZFX; const s = A.buildSamples(.5, 0, 90, 1.2, 2, 1.2, 4, 0, 0, 0, 0, 0, 0, 1.4, 0, 0, 0, 1, 0, .3, 400); const src = A.playSamples([s], 0.22, 1, 0, true); void src; } catch (e) { /* ignore */ }
  const gull = () => { play('dart', .0); try { Z.zzfx(.12, .2, 1400 + Math.random() * 400, .05, .1, .25, 0, 1, -6, 0, 0, 0, 0, 0, 0, 0, 0, .6, .04); } catch (e) { /* ignore */ } setTimeout(gull, 5000 + Math.random() * 7000); };
  setTimeout(gull, 3000);
}
