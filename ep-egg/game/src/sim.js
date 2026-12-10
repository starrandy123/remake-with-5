// pure rules of the throw: no DOM, no three. Numbers are in game/data/*.json (DESIGNED, said so there).
import { clamp, lerp } from './util.js';
export const Z = { meter: null, eco: null, zones: null };
export function init(meter, eco, zones) { Z.meter = meter; Z.eco = eco; Z.zones = zones; Z.knots = zones.zones.map((z) => z.startLog10m).concat([zones.endLog10m]); }
export const strengthAt = (level) => Z.eco.baseStrength + Z.eco.perLevelStrength * level;
// the meter marker: 0 bottom .. 1 top, one round trip per periodS, starting at the bottom
export function markerAt(t) { const m = Z.meter, u = (t / m.periodS) % 1; return u < 0.5 ? u * 2 : 2 - u * 2; }
export const topTimes = (t) => { const P = Z.meter.periodS; return Math.abs((((t % P) + P) % P) - P / 2); }; // seconds from the nearest top
export function scoreOf(p, plant) {
  const m = Z.meter; if (plant === 'flatmeter') return 1;
  const sweet = 1 - m.sweetFrac; if (p >= sweet) return 1;
  return Math.max(m.minScore, Math.pow(p / sweet, m.curvePower));
}
export const isSweet = (p) => p >= 1 - Z.meter.sweetFrac;
export function peakMeters(score, strength, frame, plant) {
  const e = Z.eco; const s = plant === 'nostrength' ? e.baseStrength : strength;
  let H = e.baseMeters * Math.exp(e.expRate * (score * s / e.baseStrength - 1));
  if (frame && plant !== 'noframe') H *= e.frameBonus; return H;
}
// altitude coordinate: 0..5, zone i = [i, i+1], piecewise-linear in log10(metres)
export function altOfLog(L) { const k = Z.knots; if (L <= k[0]) return 0; for (let i = 0; i < k.length - 1; i++) if (L <= k[i + 1]) return i + (L - k[i]) / (k[i + 1] - k[i]); return k.length - 1; }
export function logOfAlt(a) { const k = Z.knots; const i = Math.min(k.length - 2, Math.max(0, Math.floor(a))); return lerp(k[i], k[i + 1], a - i); }
export const peakAlt = (m) => altOfLog(Math.max(0, Math.log10(Math.max(1, m))));
export function flightPlan(peakM) {
  const e = Z.eco, a = peakAlt(peakM);
  return { peakM, peakAlt: a, up: e.climbBaseS + e.climbPerAltS * a, down: e.fallBaseS + e.fallPerAltS * a };
}
// altitude on the way up (ease 1-(1-u)^1.5) and down (accelerating)
export const altUp = (plan, t) => plan.peakAlt * (1 - Math.pow(1 - clamp(t / plan.up), 1.5));
export const altDown = (plan, t) => plan.peakAlt * (1 - Math.pow(clamp(t / plan.down), 2));
export function luckBase(alt) {
  const zs = Z.zones.zones; const i = Math.min(zs.length - 1, Math.floor(alt)); const next = i + 1 < zs.length ? zs[i + 1].luck : Z.zones.luckEnd;
  return lerp(zs[i].luck, next, alt - i);
}
export const zoneOfAlt = (alt) => Math.min(4, Math.max(0, Math.floor(alt)));
export const subTier = (alt) => Math.min(2, Math.floor((alt - Math.floor(Math.min(alt, 4.9999))) * 3));
export const xpToNext = (level) => Z.eco.xpToNextBase + Z.eco.xpToNextPerLevel * level;
const comma = (x, d) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const suffix = (x) => (x >= 1e9 ? comma(x / 1e9, 2) + 'B' : x >= 1e6 ? comma(x / 1e6, 2) + 'M' : x >= 1e3 ? comma(x / 1e3, 2) + 'K' : comma(x, 2));
// the monotone display map: m, then km, then K/M/B km, then light years, then K/M/B light years
export function fmtDist(m) {
  const LY = 9.4607e15;
  if (m < 1000) return comma(m, 2) + ' m';
  if (m < 1e9) return comma(m / 1000, 2) + ' km';
  if (m < LY * 0.001) return suffix(m / 1000) + ' km';
  const ly = m / LY; return (ly < 1000 ? comma(ly, 2) : suffix(ly)) + ' LIGHT YRS';
}
export const unitOf = (m) => (m < 1000 ? 'm' : m < LYS() ? 'km' : 'ly'); const LYS = () => 9.4607e15 * 0.001;
