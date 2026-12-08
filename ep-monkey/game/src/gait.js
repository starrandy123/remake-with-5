// HAND OVER FIST: gait.js, the one piece that is ours (DESIGN 4). It replaces the VR controllers: the move input sets a heading, and each beat
// the next arm REACHES (a cast from its shoulder finds a floor, a wall face or a ledge top), PLANTS through the port (hands.js), then PULLS back
// and down to under the shoulder while the port moves the body. Nothing here moves the body: it only says where each hand wants to be,
// as an offset from the body (off[i], in world axes), and the port does the physics. Arms alternate; at most one arm reaches at a time.
// Leap: both hands slam down and back in 0.12 s, and the port's push-off (velocity history x jumpMultiplier) throws Mo.
import { V } from './physics.js';

export const GAIT = {                    // every tuned number lives here (PROGRESS_B2.md says why each is what it is)
  rate: 2.2, sprintRate: 3.2,            // pulls per second (REFERENCE_READ: about 2 pulls/s)
  reachDur: 0.09, sprintReachDur: 0.07,
  shoulderX: 0.66, shoulderY: 0.21,      // the glb's shoulders (x +-0.66, y 0.66 on a rump-origin model; the chest sphere centre is y 0.45)
  groundAhead: 0.95, groundDown: 0.85, inset: 0.03, handR: 0.12,
  groundEnd: [0.55, -0.42, -0.30],       // [lateral (x side), y, z forward] of the pull's end under the shoulder
  climbUp: 0.9, wallEnd: [0.50, -0.15, 0.40], topEnd: [0.55, -0.50, -0.10], topSlow: 2.0, lipBeat: 0.0,
  wallRayLen: 1.15, wallLat: 0.25, wallNear: 0.85, reachMax: 1.25,
  rest: [0.60, -0.15, 0.75],
  leapWind: [0.55, 0.30, 0.25], leapWindDur: 0.07, leapSlamDur: 0.12, leapSlamEnd: [0.55, -1.05, 0.25], leapBack: 0.9, leapFollowDur: 0.12,
  wallLeapEnd: [0.50, -0.15, 1.15],
  liftDur: 0.22, turnRate: 9,
  staminaSecs: 4, staminaRefill: 3, staminaMin: 0.25,
};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeInOut = (s) => s * s * (3 - 2 * s), easeOut = (s) => 1 - (1 - s) * (1 - s);
const rot = (fy, x, y, z) => ({ x: x * Math.cos(fy) + z * Math.sin(fy), y, z: -x * Math.sin(fy) + z * Math.cos(fy) });   // Mo's model axes -> world (model +x is Mo's LEFT)
const angDiff = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

export function createGait(world, plant = '', G = GAIT) {
  const st = { fy: 0, beat: 0, next: 0, stamina: 1, exhausted: false, leap: null, prevLeap: false, idleT: 0, grounded: true, moving: 0, sprinting: false };
  const arms = [0, 1].map((i) => ({ i, side: i === 0 ? 1 : -1, phase: 'rest', t: 0, P: null, kind: 'ground', off0: null, offStart: null, E: null }));
  const off = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], shoulder = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }];
  const restOff = (i) => rot(st.fy, arms[i].side * (plant === 'tpose' ? 1.45 : G.rest[0]), plant === 'tpose' ? 0.0 : G.rest[1], plant === 'tpose' ? 0.05 : G.rest[2]);

  function chooseTarget(a, B) {
    const f = { x: Math.sin(st.fy), y: 0, z: Math.cos(st.fy) };
    const S = V.add(B, rot(st.fy, a.side * G.shoulderX, G.shoulderY, 0));
    const chest = V.add(B, { x: 0, y: 0.2, z: 0 });
    let hit = plant === 'nowall' ? null : world.ray(chest, V.mul(f, G.wallNear));
    if (hit && Math.abs(hit.normal.y) < 0.5) {                                                                  // a WALL within reach: the target is ON its face at the top of the reach
      const lat = rot(st.fy, a.side * G.wallLat, 0, 0), top = { x: hit.point.x - f.x * 0.5 + lat.x, y: S.y + G.climbUp, z: hit.point.z - f.z * 0.5 + lat.z };   // both hands aim at the face the chest sees, a hand's width either side of its centre (a column is narrower than Mo's shoulders)
      const h2 = world.ray(top, V.mul(f, 1.2));
      if (h2 && Math.abs(h2.normal.y) < 0.5) return { P: V.add(h2.point, V.mul(h2.normal, G.handR - G.inset)), kind: 'wall', n: h2.normal };
      const ahead = V.add(top, V.mul(f, hit.dist + 0.5)), h3 = world.ray(ahead, { x: 0, y: -(G.climbUp + 1.0), z: 0 });  // the wall is lower than the reach: its top face
      if (h3 && h3.normal.y > 0.5) { const yy = Math.min(S.y + G.climbUp, h3.point.y - 0.15), h4 = world.ray({ x: top.x, y: yy, z: top.z }, V.mul(f, 1.2));   // the lip is within reach: grip the face just under it
        if (h4 && Math.abs(h4.normal.y) < 0.5) return { P: V.add(h4.point, V.mul(h4.normal, G.handR - G.inset)), kind: 'lip', n: h4.normal }; }
    }
    const d = V.add(V.mul(f, G.groundAhead), { x: 0, y: -G.groundDown, z: 0 });
    const g = world.ray(S, d);
    if (g && g.dist <= G.reachMax && g.normal.y > 0.3) return { P: V.add(g.point, V.mul(g.normal, G.handR - G.inset)), kind: g.point.y > B.y + 0.7 ? 'top' : 'ground' };
    if (g && Math.abs(g.normal.y) < 0.5 && g.dist <= G.reachMax) {                                              // a face ahead whose top may be right here: mantle onto it
      const ab = V.add(V.add(g.point, V.mul(f, 0.5)), { x: 0, y: 0.8, z: 0 }), tp = world.ray(ab, { x: 0, y: -1.6, z: 0 });
      if (tp && tp.normal.y > 0.5 && tp.point.y > S.y - 0.35 && tp.point.y < S.y + 0.3) return { P: V.add(tp.point, V.mul(tp.normal, G.handR - G.inset)), kind: 'top' };
    }
    if (g && Math.abs(g.normal.y) < 0.5 && g.dist <= G.reachMax) return { P: V.add(g.point, V.mul(g.normal, G.handR - G.inset)), kind: 'face' };
    return { P: V.add(S, d), kind: 'air' };
  }
  const endFor = (a) => { if (a.kind === 'wall' || a.kind === 'lip') return { x: a.off0.x, y: G.wallEnd[1], z: Math.min(a.off0.z, G.wallEnd[2]) };   // a wall pull goes DOWN the face: the body climbs and stays against it
    const e = a.kind === 'wall' ? G.wallEnd : a.kind === 'top' ? G.topEnd : G.groundEnd; return rot(st.fy, a.side * e[0], e[1], e[2]); };

  // update(dt, rec, B, hands): hands = the port's state (planted flags and pinned points). Returns { off, shoulder, events }.
  function update(dt, rec, B, hands, active = true) {
    const events = [];
    const mag = Math.min(1, Math.hypot(rec.mx, rec.mz)); st.moving = active ? mag : 0;
    const down = world.cast(B, 0.40, { x: 0, y: -0.15, z: 0 }); st.grounded = !!down;
    for (let i = 0; i < 2; i++) shoulder[i] = rot(st.fy, arms[i].side * G.shoulderX, G.shoulderY, 0);
    // heading: the move input in the camera's yaw
    if (mag > 0.15 && active) {
      const fx = Math.sin(rec.yaw), fz = Math.cos(rec.yaw), rx = -Math.cos(rec.yaw), rz = Math.sin(rec.yaw);
      const dx = fx * rec.mz + rx * rec.mx, dz = fz * rec.mz + rz * rec.mx, heading = Math.atan2(dx, dz);
      const d = angDiff(st.fy, heading); st.fy += clamp(d, -G.turnRate * dt, G.turnRate * dt);
    }
    // stamina (4 s full, refills in 3 s)
    st.sprinting = active && rec.sprint && mag > 0.15 && !st.exhausted;
    if (st.sprinting) { st.stamina -= dt / G.staminaSecs; if (st.stamina <= 0) { st.stamina = 0; st.exhausted = true; } }
    else { st.stamina = Math.min(1, st.stamina + dt / G.staminaRefill); if (st.exhausted && st.stamina >= G.staminaMin) st.exhausted = false; }
    // leap
    const press = active && rec.leap && !st.prevLeap; st.prevLeap = !!rec.leap;
    if (press && !st.leap) {
      const pinnedWall = hands.some((h) => h.col && h.pin && Math.abs(h.pin.normal.y) < 0.5);
      if (st.grounded || pinnedWall || hands.some((h) => h.col)) {
        st.leap = { phase: 'wind', t: 0, kind: pinnedWall ? 'wall' : 'ground', from: null };
        if (st.leap.kind === 'wall') st.leap.phase = 'slam';
        events.push({ type: 'leap', kind: st.leap.kind });
      }
    }
    const f = { x: Math.sin(st.fy), y: 0, z: Math.cos(st.fy) };
    if (st.leap) {
      const L = st.leap; L.t += dt;
      for (let i = 0; i < 2; i++) {
        const a = arms[i], side = a.side;
        const W = rot(st.fy, side * G.leapWind[0], G.leapWind[1], G.leapWind[2]);
        const Ls = rot(st.fy, side * G.leapSlamEnd[0], G.leapSlamEnd[1], G.leapSlamEnd[2] - G.leapBack * st.moving);
        const Lw = rot(st.fy, side * G.wallLeapEnd[0], G.wallLeapEnd[1], G.wallLeapEnd[2]);
        if (!L.from) L.from = [V.copy(off[0]), V.copy(off[1])];
        if (L.phase === 'wind') { const s = clamp(L.t / G.leapWindDur, 0, 1); off[i] = V.lerp(L.from[i], W, easeOut(s)); if (i === 1 && L.t >= G.leapWindDur) { L.phase = 'slam'; L.t = 0; L.from = null; } }
        else if (L.phase === 'slam') {
          if (!L.from) L.from = [V.copy(off[0]), V.copy(off[1])];
          const s = clamp(L.t / G.leapSlamDur, 0, 1), end = L.kind === 'wall' ? Lw : Ls;
          const lead = L.kind === 'wall' ? 0 : 0.0;
          off[i] = V.lerp(L.from[i], end, easeInOut(Math.min(1, s + lead)));
          if (i === 1 && L.t >= G.leapSlamDur) { L.phase = 'follow'; L.t = 0; L.from = null; }
        } else {
          if (!L.from) L.from = [V.copy(off[0]), V.copy(off[1])];
          const s = clamp(L.t / G.leapFollowDur, 0, 1); off[i] = V.lerp(L.from[i], restOff(i), easeOut(s));
          if (i === 1 && L.t >= G.leapFollowDur) { st.leap = null; arms.forEach((x) => { x.phase = 'rest'; }); }
        }
        if (!st.leap) break;
      }
      return { off, shoulder, events, st };
    }
    // ROUND 3 (row 17, the climb sweep): two stalls were found frame by frame (PROGRESS_B3.md). (1) A wall met mid-beat waited for the next beat before the first
    // hand went up the face (up to 0.45 s of hanging against it, and a 9 cm sag at the stand): the first sight of a wall within reach fires the beat at once.
    // (3) see the pull. (2) After the LIP plant the body was already as high as that hand could lift it and waited a whole beat (0.5 s, +5 cm) for the mantling hand: a lip plant
    // brings the next beat forward to 0.15 s.
    if (mag > 0.15 && active && plant !== 'nowall' && plant !== 'stall') {
      const wh = world.ray(V.add(B, { x: 0, y: 0.2, z: 0 }), V.mul({ x: Math.sin(st.fy), y: 0, z: Math.cos(st.fy) }, G.wallNear)), wallNow = !!(wh && Math.abs(wh.normal.y) < 0.5);
      if (wallNow && !st.wallSeen && st.grounded) { const k = chooseTarget(arms[st.next], B).kind; if (k === 'wall' || k === 'lip') st.beat = Math.max(st.beat, 1); }   // only a wall that is a CLIMB (not the step across the gap)
      st.wallSeen = wallNow;
    } else if (!(mag > 0.15 && active)) st.wallSeen = false;
    st.wallT = (st.wallT ?? 99) + dt;
    // beats
    const sprint = st.sprinting, rate = sprint ? G.sprintRate : G.rate, period = 1 / rate, reachDur = sprint ? G.sprintReachDur : G.reachDur;
    if (mag > 0.15 && active) {
      st.beat += dt * rate; st.idleT = 0;
      if (st.beat >= 1) {
        let a = arms[st.next]; if (!(a.phase === 'rest' || a.phase === 'lift') && (arms[st.next ^ 1].phase === 'rest' || arms[st.next ^ 1].phase === 'lift')) a = arms[st.next ^ 1];   // the arm that is free reaches
        if (a.phase === 'rest' || a.phase === 'lift') {
          st.beat -= 1; st.next = a.i ^ 1;
          const tg = chooseTarget(a, B); Object.assign(a, { retry: 0, phase: 'reach', t: 0, P: tg.P, n: tg.n, kind: tg.kind, offStart: V.copy(off[a.i]), E: null, pullDur: period - reachDur });
          { const h = hands[a.i]; h.col = false; h.was = false; h.pin = null; }   // a hand that starts a reach lets go of what it held (a resting hand can be pinned on a wall it brushed)
          events.push({ type: 'reach', i: a.i, kind: tg.kind });
        } else st.beat = Math.min(st.beat, 1);
      }
    } else { st.beat = Math.min(st.beat, 0.999); st.idleT += dt; }
    for (const a of arms) {
      const i = a.i, h = hands[i];
      if ((a.phase === 'rest' || a.phase === 'lift') && (st.grounded || hands[i ^ 1].col)) { if (h.col) { h.col = false; h.was = false; h.pin = null; } h.free = Math.max(h.free || 0, 0.05); }   // a resting or lifting hand never pins: it stops at stone but does not hold
      if (a.phase === 'rest') { if (h.col && (st.grounded || hands[i ^ 1].col)) { h.col = false; h.was = false; h.pin = null; h.free = 0.10; }   // a resting hand does not hold: it only brushed the stone
        off[i] = V.lerp(off[i], restOff(i), 1 - Math.exp(-dt * 14)); }
      else if (a.phase === 'reach') {
        a.t += dt; const s = a.t / reachDur;
        if (a.kind === 'top') { const tt = a.t / (reachDur * 3), up = a.offStart.y + B.y, hy = a.P.y + 0.45;                // up the face first, over the lip, then down onto its top
          const A0 = V.add(B, a.offStart), U = { x: A0.x, y: Math.max(hy, A0.y), z: A0.z }, W = { x: a.P.x, y: hy, z: a.P.z }; let T;
          if (tt < 0.35) T = V.lerp(A0, U, easeOut(tt / 0.35)); else if (tt < 0.7) T = V.lerp(U, W, easeInOut((tt - 0.35) / 0.35)); else T = V.lerp(W, a.P, easeOut(Math.min(1, (tt - 0.7) / 0.3)));
          off[i] = V.sub(T, B); }
        else if ((a.kind === 'wall' || a.kind === 'lip') && a.n) { const tt = a.t / (reachDur * 2.2), A0 = V.add(B, a.offStart), A1 = V.add(A0, V.mul(a.n, 0.15)), Q = V.add(a.P, V.mul(a.n, 0.2)); let T;   // peel off the face, go up beside it, then in: never drag along the wall
          if (tt < 0.3) T = V.lerp(A0, A1, easeOut(tt / 0.3)); else if (tt < 0.8) T = V.lerp(A1, Q, easeInOut((tt - 0.3) / 0.5)); else T = V.lerp(Q, a.P, easeOut(Math.min(1, (tt - 0.8) / 0.2))); off[i] = V.sub(T, B); }
        else off[i] = V.lerp(a.offStart, V.sub(a.P, B), easeOut(s));
        if ((a.kind === 'wall' || a.kind === 'lip' || a.kind === 'top') && a.t < reachDur * (a.kind === 'top' ? 3 : 2.2) * 0.72) h.free = Math.max(h.free || 0, 0.04);   // on the way up the face the hand only travels: it may touch, it may not pin
        if (h.col && a.t > 0.015 && (a.kind === 'ground' || a.kind === 'air' || a.kind === 'face' || V.len(V.sub(h.last, a.P)) < 0.35)) {
          a.phase = 'pull'; a.t = 0; a.off0 = V.sub(h.last, B);
          a.E = endFor(a); off[i] = V.copy(a.off0);
          if (a.kind === 'wall' || a.kind === 'lip') st.wallT = 0;
          if (!st.grounded && a.kind !== 'wall' && st.wallT < 1.0 && plant !== 'stall') st.beat = Math.max(st.beat, 1 - G.lipBeat * rate);   // (2) hanging on the last holds of a CLIMB (a wall plant within the last second): the other arm goes at once
          events.push({ type: 'plant', i, kind: a.kind, at: V.copy(h.last), above: h.last.y - (B.y + G.shoulderY), speed: V.len(V.sub(V.sub(a.P, B), a.offStart)) / Math.max(reachDur, 1e-3) });
        } else if (s >= (a.kind === 'top' ? 3 : (a.kind === 'wall' || a.kind === 'lip') && a.n ? 2.2 : 1)) { a.phase = 'pull'; a.t = 0; a.off0 = V.copy(off[i]); a.E = endFor(a); }
      } else if (a.phase === 'pull') {
        // (3) a wall plant made on contact but 0.6 mm short of the face lost its grip on the very next tick (the held hand's cast reaches 5 mm) and Mo hung on the
        // other hand for a whole beat while the free hand slid down the face. A wall or lip hand that is not held 25 ms into its pull goes back up the face and plants again.
        if ((a.kind === 'wall' || a.kind === 'lip') && a.n && plant !== 'stall' && a.t > 0.02 && a.t < 0.06 && !h.col && !h.was && (a.retry || 0) < 3) {
          a.retry = (a.retry || 0) + 1; a.phase = 'reach'; a.offStart = V.copy(off[i]); a.t = reachDur * 2.2 * 0.45; events.push({ type: 'regrip', i }); continue;
        }
        a.t += dt; const s = clamp(a.t / (a.pullDur * (a.kind === 'top' ? G.topSlow : 1)), 0, 1);
        if (a.kind === 'top') { const mid = { x: a.off0.x, y: a.E.y, z: a.off0.z }; off[i] = s < 0.55 ? V.lerp(a.off0, mid, easeInOut(s / 0.55)) : V.lerp(mid, a.E, easeInOut((s - 0.55) / 0.45)); }   // up first, then over
        else off[i] = V.lerp(a.off0, a.E, easeInOut(s));
        const other = hands[i ^ 1].col && arms[i ^ 1].phase === 'pull';   // never let go of a hold unless the other hand holds, or Mo stands
        if (a.t >= a.pullDur * (a.kind === 'top' ? G.topSlow : 1) && (other || hands[i ^ 1].col || (st.grounded && a.t > a.pullDur * (a.kind === 'top' ? G.topSlow : 1) + 0.12))) { a.phase = 'lift'; a.t = 0; a.offStart = V.copy(off[i]); h.col = false; h.was = false; h.pin = null; h.free = 0.10; }
      } else if (a.phase === 'lift') {
        a.t += dt; const s = clamp(a.t / G.liftDur, 0, 1); off[i] = V.lerp(a.offStart, restOff(i), easeOut(s)); if (s >= 1) a.phase = 'rest';
      }
    }
    return { off, shoulder, events, st };
  }
  return {
    update, st, arms, off, shoulder,
    reset(B) { st.fy = 0; st.beat = 0; st.next = 0; st.stamina = 1; st.exhausted = false; st.leap = null; st.prevLeap = false; arms.forEach((a) => { a.phase = 'rest'; a.t = 0; }); for (let i = 0; i < 2; i++) { off[i] = restOff(i); shoulder[i] = rot(0, arms[i].side * G.shoulderX, G.shoulderY, 0); } },
    setFacing(fy) { st.fy = fy; for (let i = 0; i < 2; i++) off[i] = restOff(i); },
  };
}
