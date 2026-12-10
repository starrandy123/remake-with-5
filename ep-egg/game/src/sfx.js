// ZzFX only (MIT, vendored). Ours: a whoosh whose pitch follows the height, the crack, the PERFECT! sting, a coin tick. No music (Walzer is not on disk; a download needs a yes).
import { zzfx, ZZFX } from '../vendor/zzfx/ZzFX.js';
let on = true; const log = [];
export const sfxLog = () => log;
export const mute = (m) => { on = !m; };
const play = (name, ...p) => { log.push(name); if (on) { try { zzfx(...p); } catch (e) { /* audio blocked until a gesture */ } } };
export const whoosh = (alt) => play('whoosh', 0.5, 0.05, 140 + alt * 90, 0.02, 0.18, 0.4, 4, 2.2, -6, 0, 0, 0, 0, 0.4);
export const crack = () => play('crack', 1.2, 0.05, 90, 0.01, 0.1, 0.35, 4, 1.8, -8, 0, 0, 0, 0, 3.5, 0, 0.5);
export const perfect = (frame) => play('perfect', 1, 0, frame ? 1200 : 800, 0.02, 0.2, 0.3, 1, 1.5, 0, 0, 350, 0.06, 0, 0, 0, 0.1);
export const tick = () => play('tick', 0.6, 0, 1500, 0, 0.02, 0.03, 0, 1.5);
export const coin = () => play('coin', 0.8, 0, 980, 0.01, 0.1, 0.2, 1, 1.3, 0, 0, 440, 0.05);
export const heave = () => play('heave', 0.7, 0, 200, 0.02, 0.1, 0.15, 2, 1.4, 20);
// phase 2: the roll's tick climbs with each value, a fanfare for LUCKY!, the fill pop, the gold chime, the hop's landing
export const rollTick = (i, fin) => play(fin ? 'rollfinal' : 'rolltick', fin ? 1 : 0.55, 0, 700 + i * 70, 0, fin ? 0.12 : 0.02, fin ? 0.25 : 0.04, fin ? 1 : 0, 1.4, 0, 0, fin ? 250 : 0, fin ? 0.05 : 0);
export const lucky = () => play('lucky', 1, 0, 1000, 0.02, 0.3, 0.4, 1, 1.6, 0, 0, 500, 0.08, 0, 0, 0, 0.2);
export const fill = () => play('fill', 1, 0, 300, 0.01, 0.12, 0.25, 2, 1.8, 20, 0, 0, 0, 0, 0, 0, 0.3);
export const gold = () => play('gold', 0.9, 0, 1500, 0.01, 0.2, 0.3, 0, 1.2, 0, 0, 600, 0.06, 0, 0, 0, 0.15);
export const land = () => play('land', 0.6, 0, 180, 0, 0.04, 0.08, 4, 1.2, -10);
