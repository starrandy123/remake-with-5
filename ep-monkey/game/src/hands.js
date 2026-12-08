// HAND OVER FIST: hands.js. A JavaScript/Jolt port of GorillaLocomotion's Player.cs (the locomotion Gorilla Tag uses).
//
// MIT License
//
// Copyright (c) 2021 Another-Axiom
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
//
// Ported to JavaScript/Jolt for HAND OVER FIST. Source: https://github.com/Another-Axiom/GorillaLocomotion at commit bc42e959cf3e69178f9147d89bd3ffeab1c432c4
// P = .../blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4/Player.cs  (line ranges below are that file's)
//
// HOW OURS DIFFERS FROM THE C# (said here, in PROGRESS_B2.md and in CREDITS):
//  1. The "head" is the body: Mo's chest sphere. The arm leash (maxArmLength) is taken from each SHOULDER, not from the head.
//  2. The hand target is not a VR controller: gait.js gives each hand an OFFSET from the body (off[i]); the world target is body + offset,
//     re-read after the body moves, exactly as a controller parented to the rig moves with it.
//  3. The hand cast sphere is Mo's mitten, r 0.12 (minimumRaycastDistance in the prefab is 0.05).
//  4. The rig move is applied to the Jolt body: the validity sweep (L173-L181) runs on the body sphere first, then SetPosition; velocity
//     goes through SetLinearVelocity. The body sweep slides along stone (slide factor 1), as a rigid body would; the C# capsule is resolved by Unity.
//  5. Gravity is 2.0x real (physics.js). The hand's own "down * 2 * 9.8 * dt * dt" term (L121) keeps the C# literal.
//  7. A hand that is already holding a face presses into THAT face with the C#'s small constant (2*9.8*dt^2), not straight down: on a floor it is
//     the same term, on a wall it is what keeps the hold (Gorilla Tag never hangs on walls; Mo does).
//  8. A held hand lets go only when the target has left its face by more than holdSlack (0.15 m): our body is a rigid ball with momentum, so it
//     overshoots a pinned hand by centimetres that a VR player's arm would absorb.
//  6. Slip is applied to a PINNED hand on every contact frame (the C# reads it on the first frame only): body movement is finalPosition - T
//     instead of last - T once the hand has been touching. For slip 0 (grip) the two are the same number; for the temple's polished face
//     (0.92) the hand slides and the body moves 8%: that face cannot be climbed.
import { V } from './physics.js';

export const DEFAULTS = {             // the prefab's values (RESEARCH 1.1), except where DESIGN 7 amends them
  velocityHistorySize: 8, maxArmLength: 1.32, unStickDistance: 1, velocityLimit: 0.4, maxJumpSpeed: 7.0, jumpMultiplier: 1.25,
  minimumRaycastDistance: 0.12, defaultSlideFactor: 0.03, defaultPrecision: 0.995, bodyCastRadius: 0.40, holdSlack: 0.15,
};

export function createHands(world, body, params = {}, plant = '') {
  const P = { ...DEFAULTS, ...params };
  const hands = [0, 1].map(() => ({ free: 0, last: { x: 0, y: 0, z: 0 }, was: false, col: false, firstContact: false }));
  const hist = new Array(P.velocityHistorySize).fill(0).map(() => ({ x: 0, y: 0, z: 0 }));
  let histIdx = 0, avg = { x: 0, y: 0, z: 0 }, lastPos = body.pos(), lastHead = body.pos();
  const zero = { x: 0, y: 0, z: 0 };

  // L304-L342 CollisionsSphereCast. Returns { hit, final, hitInfo }
  function collisionsSphereCast(start, r, move, precision) {
    const L = V.len(move);
    const h = world.cast(start, r * precision, move.x === 0 && move.y === 0 && move.z === 0 ? zero : V.mul(V.norm(move), L + r * (1 - precision)));
    if (h) {
      let final = V.add(h.point, V.mul(h.normal, r));
      const toF = V.sub(final, start), lf = V.len(toF);
      const inner = world.cast(start, r * precision * precision, V.mul(V.norm(toF), lf + r * (1 - precision * precision)));
      let info = h;
      if (inner) { final = V.add(start, V.mul(V.norm(toF), Math.max(0, h.dist - r * (1 - precision * precision)))); info = inner; }
      else { const rr = world.ray(start, V.mul(V.norm(toF), lf + r * precision * precision * 0.999)); if (rr) { return { hit: true, final: V.copy(start), info: rr }; } }
      return { hit: true, final, info };
    }
    const rr = L > 1e-9 ? world.ray(start, V.mul(V.norm(move), L + r * precision * 0.999)) : null;       // anti-clipping check
    if (rr) return { hit: true, final: V.copy(start), info: rr };
    return { hit: false, final: zero, info: null };
  }
  // L258-L302 IterativeCollisionSphereCast. slipOverride (ours): the body sweep slides fully
  function iterativeCast(start, r, move, precision, singleHand, slipOverride, skipTouch) {
    const c1 = collisionsSphereCast(start, r * precision, move, precision);
    if (c1.hit) {
      const first = c1.final;
      const slip = slipOverride != null ? slipOverride : (c1.info.slip != null ? c1.info.slip : (!singleHand ? P.defaultSlideFactor : 0.001));   // L271-L272
      const target = V.add(start, move);
      const slide = V.mul(V.proj(V.sub(target, first), c1.info.normal), slip);                                                        // L273
      const c2 = collisionsSphereCast(first, r, slide, precision * precision);
      if (c2.hit) return { hit: true, end: c2.final, normal: c1.info.normal, slip };                                                                               // L274-L278
      const from3 = V.add(first, slide);
      const c3 = collisionsSphereCast(from3, r, V.sub(target, from3), precision * precision * precision);
      if (c3.hit) return { hit: true, end: c3.final, normal: c1.info.normal, slip };                                                                               // L279-L283
      return { hit: true, end: first, normal: c1.info.normal, slip };                                                                                              // L284-L291
    }
    if (skipTouch) return { hit: false, end: zero };
    const mv = V.norm(move);                                                                                                         // L292-L301: the "already touching" check
    const c4 = collisionsSphereCast(start, r * precision * 0.66, V.mul(mv, V.len(move) + r * precision * 0.34), precision * 0.66);
    if (c4.hit) return { hit: true, end: V.copy(start) };
    return { hit: false, end: zero };
  }

  // the world target of hand i: body + gait offset, leashed to maxArmLength from the shoulder (L78-L100, shoulder instead of head)
  function currentHand(i, B, g) {
    const S = V.add(B, g.shoulder[i]), T = V.add(B, g.off[i]), d = V.sub(T, S), l = V.len(d);
    return l < P.maxArmLength ? T : V.add(S, V.mul(V.norm(d), P.maxArmLength));
  }
  // body validity sweep (L173-L181), on the body sphere
  function sweepBody(B, move) {
    const l = V.len(move); if (l < 1e-7) return move;
    const it = iterativeCast(B, P.bodyCastRadius, move, P.defaultPrecision, false, 1.0);
    if (!it.hit) return move;
    return V.sub(it.end, B);
  }

  // L107-L256 Update. g = gait { off[2], shoulder[2] }. Returns nothing; reads/writes the body.
  function update(dt, g) {
    const B0 = body.pos();
    const col = [false, false], first = [zero, zero];
    const downTerm = { x: 0, y: -2 * 9.8 * dt * dt, z: 0 };
    for (let i = 0; i < 2; i++) {                                                                                                    // L121-L157 first pass
      const h = hands[i], T = currentHand(i, B0, g);
      if (plant === 'ghosthands') continue;
      if (h.free > 0) { h.free -= dt; h.last = world.overlap(T, P.minimumRaycastDistance - 0.02) ? h.last : T; continue; }   // ours: a hand that has just let go is free of the body for 0.1 s (it still stops at stone, it just cannot pin)
      const press = h.was && h.pin ? V.mul(h.pin.normal, -2 * 9.8 * dt * dt) : downTerm;              // deviation 7: a held hand presses INTO the face it holds (the C#'s constant down term only presses a floor)
      let want = V.sub(T, h.last);
      if (h.was && h.pin && plant !== 'nograb') { const al = V.dot(want, h.pin.normal); if (al > 0 && al < P.holdSlack) want = V.sub(want, V.mul(h.pin.normal, al)); }   // deviation 8: a grip: the target must leave the face by more than holdSlack to let go
      const it = iterativeCast(h.last, P.minimumRaycastDistance, V.add(want, press), P.defaultPrecision, true);
      if (it.hit && h.was && h.pin && h.pin.slip === 0 && plant !== 'nograb') it.end = V.copy(h.last);        // deviation 9: on a grip surface (slip 0) a held hand stays exactly where it is (the cast's own 10% leak down a wall is not a slide)
      if (it.hit) {
        first[i] = V.sub(it.end, T);                                        // L126-L133 (ours: it.end once pinned, deviation 6)
        body.setVel(zero); col[i] = true; if (it.normal) h.pin = { normal: it.normal, slip: it.slip };                                                                                            // L134, L154
      }
    }
    let move;                                                                                                                         // L161-L169 average or add
    if ((col[0] || hands[0].was) && (col[1] || hands[1].was)) move = V.mul(V.add(first[0], first[1]), 0.5); else move = V.add(first[0], first[1]);
    move = sweepBody(B0, move);                                                                                                       // L173-L181
    const B1 = V.add(B0, move); if (V.len(move) > 0) body.setPos(B1);                                                                 // L183-L186
    lastHead = B1;                                                                                                                    // L188
    const both = (col[0] || hands[0].was) && (col[1] || hands[1].was);
    for (let i = 0; i < 2; i++) {                                                                                                     // L190-L216 final hand positions
      const h = hands[i], T = currentHand(i, B1, g);
      if (plant === 'ghosthands' || h.free > 0) { if (plant === 'ghosthands') h.last = T; continue; }
      const it = iterativeCast(h.last, P.minimumRaycastDistance, V.sub(T, h.last), P.defaultPrecision, !both);
      if (it.hit) { h.last = it.end; col[i] = true; if (it.normal) h.pin = { normal: it.normal, slip: it.slip }; } else h.last = T;
    }
    // L366-L374 StoreVelocities: the average rig velocity over the last velocityHistorySize steps
    if (plant !== 'nopush') {
      const cur = V.mul(V.sub(body.pos(), lastPos), 1 / dt);
      histIdx = (histIdx + 1) % P.velocityHistorySize; const old = hist[histIdx];
      avg = { x: avg.x + (cur.x - old.x) / P.velocityHistorySize, y: avg.y + (cur.y - old.y) / P.velocityHistorySize, z: avg.z + (cur.z - old.z) / P.velocityHistorySize };
      hist[histIdx] = cur;
    }
    lastPos = body.pos();
    let pushed = null;
    if ((col[0] || col[1])) {                                                                                                          // L220-L233 the push-off, EVERY contact frame
      const m = V.len(avg);
      if (m > P.velocityLimit) { const v = m * P.jumpMultiplier > P.maxJumpSpeed ? V.mul(V.norm(avg), P.maxJumpSpeed) : V.mul(avg, P.jumpMultiplier); body.setVel(v); pushed = v; }
    }
    const Bn = body.pos();
    for (let i = 0; i < 2; i++) {                                                                                                       // L235-L249 unstick
      const h = hands[i], T = currentHand(i, Bn, g);
      if (col[i] && V.len(V.sub(T, h.last)) > P.unStickDistance) {
        const d = V.sub(T, Bn);
        if (!world.cast(Bn, P.minimumRaycastDistance * P.defaultPrecision, V.mul(V.norm(d), Math.max(0, V.len(d) - P.minimumRaycastDistance)))) { h.last = T; col[i] = false; }
      }
    }
    for (let i = 0; i < 2; i++) { hands[i].was = col[i]; hands[i].col = col[i]; if (!col[i]) hands[i].pin = null; }                                                      // L251-L255
    return { pushed, cols: col };
  }
  return {
    P, hands, update, avg: () => avg,
    reset(pos) {
      for (const h of hands) { h.last = { ...pos }; h.was = false; h.col = false; }
      hist.forEach((v) => { v.x = v.y = v.z = 0; }); avg = { x: 0, y: 0, z: 0 }; lastPos = { ...pos }; lastHead = { ...pos };
    },
  };
}
