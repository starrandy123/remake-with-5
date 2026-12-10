export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeOutBack = (x) => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const pop = (t) => (t >= 0.25 ? 1 : t < 0.15 ? 0.6 + 0.55 * (t / 0.15) : 1.15 - 0.15 * ((t - 0.15) / 0.10)); // 0.6 -> 1.15 -> 1.0 in 0.25 s
export { mulberry32 } from './rng.js';
