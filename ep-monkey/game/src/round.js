// HAND OVER FIST: round.js. The round: TAP TO START -> "GET TO THE TOP" 1 s -> the clock from 1:00 -> ESCAPED (Mo stands in the shrine for
// 0.5 s) / SURVIVED (60 s) / CAUGHT -> TAP TO GO AGAIN (restart in under 1 s, no reload).
export const ROUND = { seconds: 60, shrineHold: 0.5, bannerSecs: 1.0 };
export function createRound(layout, plant = '') {
  const sh = layout.shrine, dx = plant === 'noshrine' ? 400 : 0;       // plant: the win zone moved off the map
  const S = { phase: 'ready', t: 0, shrineT: 0, result: null, resultAt: null };
  return {
    S,
    start() { S.phase = 'running'; S.t = 0; S.shrineT = 0; S.result = null; S.resultAt = null; },
    reset() { S.phase = 'ready'; S.t = 0; S.shrineT = 0; S.result = null; S.resultAt = null; },
    inShrine(p) { return p.x > sh.min[0] + dx && p.x < sh.max[0] + dx && p.z > sh.min[2] && p.z < sh.max[2] && p.y > 9.1 && p.y < 12; },
    // fixed step. Returns 'escaped' | 'survived' | null on the step that ends the round
    update(dt, moPos, caught) {
      if (S.phase !== 'running') return null;
      S.t += dt;
      if (caught) return this.finish('caught');
      if (this.inShrine(moPos)) S.shrineT += dt; else S.shrineT = 0;
      if (S.shrineT >= ROUND.shrineHold) return this.finish('escaped');
      if (S.t >= ROUND.seconds) return this.finish('survived');
      return null;
    },
    finish(r) { S.phase = 'result'; S.result = r; S.resultAt = S.t; return r; },
    timeLeft: () => Math.max(0, ROUND.seconds - S.t),
  };
}
