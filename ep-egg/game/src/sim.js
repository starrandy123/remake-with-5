// pure rules of the throw: no DOM, no three. Numbers are in game/data/*.json (DESIGNED, said so there).
import { clamp, lerp } from './util.js';
export const Z = { meter: null, eco: null, zones: null, lift: null };
export function init(meter, eco, zones, lift) { Z.meter = meter; Z.eco = eco; Z.zones = zones; Z.lift = lift; Z.knots = zones.zones.map((z) => z.startLog10m).concat([zones.endLog10m]); }
export const strengthAt = (level) => Z.eco.baseStrength + Z.eco.perLevelStrength * level;
// the meter marker: 0 bottom .. 1 top, one round trip per periodS, starting at the bottom
// the late game's marker is faster: bottom to top in 1.04 s (the original's, read at 60 fps); plant `slowmeter` keeps the old 2.4 s round trip
export const periodOf = (level, plant) => (level >= Z.meter.lateFromLevel && plant !== 'slowmeter' ? Z.meter.periodLateS : Z.meter.periodS);
export function markerAt(t, level = 0, plant) { const u = (t / periodOf(level, plant)) % 1; return u < 0.5 ? u * 2 : 2 - u * 2; }
export const topTimes = (t, level = 0, plant) => { const P = periodOf(level, plant); return Math.abs((((t % P) + P) % P) - P / 2); }; // seconds from the nearest top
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
// THE ROCKET CURVE (a throw that gets above Moonside, alt >= 4): log10(metres) follows the table read off the original's lift-off (data/liftoff.json:
// t seconds after RELEASE, so the flight's own clock starts at burstS). Plant `slowclimb` keeps the old smooth curve.
const interp = (rows, t) => { if (t <= rows[0][0]) return rows[0][1]; for (let i = 1; i < rows.length; i++) if (t <= rows[i][0]) { const [t0, v0] = rows[i - 1], [t1, v1] = rows[i]; return v0 + (v1 - v0) * (t - t0) / (t1 - t0); } return rows[rows.length - 1][1]; };
const timeOfUp = (L) => { const U = Z.lift.up; if (L >= U[U.length - 1][1]) return U[U.length - 1][0]; for (let i = 1; i < U.length; i++) if (L <= U[i][1]) { const [t0, v0] = U[i - 1], [t1, v1] = U[i]; return t0 + (t1 - t0) * (L - v0) / (v1 - v0); } return U[U.length - 1][0]; };
const timeOfDown = (L) => { const D = Z.lift.down; if (L >= D[0][1]) return D[0][0]; for (let i = 1; i < D.length; i++) if (L >= D[i][1]) { const [t0, v0] = D[i - 1], [t1, v1] = D[i]; return t0 + (t1 - t0) * (L - v0) / (v1 - v0); } return D[D.length - 1][0]; };
export function flightPlan(peakM, plant) {
  const e = Z.eco, a = peakAlt(peakM);
  const plan = { peakM, peakAlt: a, up: e.climbBaseS + e.climbPerAltS * a, down: e.fallBaseS + e.fallPerAltS * a, rocket: false };
  if (a >= 4 && plant !== 'slowclimb') {
    const U = Z.lift.up, D = Z.lift.down, L = Math.min(Math.log10(Math.max(1, peakM)), U[U.length - 1][1]);   // the table's own peak is the ceiling of the display
    plan.rocket = true; plan.peakLog = L; plan.tPeak = timeOfUp(L); plan.tDown0 = timeOfDown(L);
    plan.up = plan.tPeak - Z.lift.burstS; plan.down = D[D.length - 1][0] - plan.tDown0;
  }
  return plan;
}
// the displayed height (log10 m) on the way up, ft = seconds since the cut to flight; and on the way down
export const rocketUpLog = (plan, ft) => Math.min(plan.peakLog, interp(Z.lift.up, ft + Z.lift.burstS));
export const rocketDownLog = (plan, ft) => Math.min(plan.peakLog, interp(Z.lift.down, plan.tDown0 + ft));
// altitude on the way up (ease 1-(1-u)^1.5) and down (accelerating)
export const altUp = (plan, t) => plan.peakAlt * (1 - Math.pow(1 - clamp(t / plan.up), 1.5));
export const altDown = (plan, t) => plan.peakAlt * (1 - Math.pow(clamp(t / plan.down), 2));
export function luckBase(alt) {
  const zs = Z.zones.zones; const i = Math.min(zs.length - 1, Math.floor(alt)); const next = i + 1 < zs.length ? zs[i + 1].luck : Z.zones.luckEnd;
  return lerp(zs[i].luck, next, alt - i);
}
// the zone list is read at runtime (zones.json grows: never a hardcoded five)
const lastZone = () => Z.zones.zones.length - 1;
export const zoneOfAlt = (alt) => Math.min(lastZone(), Math.max(0, Math.floor(alt)));
export const subTier = (alt) => Math.min(2, Math.floor((alt - Math.floor(Math.min(alt, lastZone() + 0.9999))) * 3));
// progress through the zone, 0..1 (the three pills fill as it is crossed)
export const zoneFrac = (alt) => Math.min(1, Math.max(0, alt - zoneOfAlt(alt)));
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
