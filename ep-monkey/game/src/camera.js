// HAND OVER FIST: camera.js. Third person by default (the lead's 7 Dec amendment: 4.2 m behind, 2.6 m above Mo, looking at a point 1.2 m ahead of
// him at 1.0 m height, FOV 62), so Mo reads at phone size with WALL A, the column and the temple behind him. On a climb the camera rises on a
// soft spring and is never below the body. [c] or the eye button: first person (eye in Mo's head, FOV 95, only arms and mittens in view).
// A sphere cast keeps it out of the stone, and a capsule test keeps it out of the Idol's body (round 3). Trauma-squared shake on hard landings and the
// Idol's pounding and footsteps. Round 3: first person = eye 0.5 m behind and 0.25 m above the head point, 15 degrees down on the flat and easing to 25 up on
// a wall, portrait vertical FOV capped at 90 (plant=fpwide restores the STOP 1 eye: 0.25 behind, 12 down, vertical FOV up to 112). THE CATCH SHOT
// (setShot): a fixed camera on the Idol's right, three-quarter side view, 3.5 m from the pair at 1.4 m height, cut to on the grab and held until a restart.
export function createCamera(THREE, world, aspect = 9 / 16, plant = '') {
  const cam = new THREE.PerspectiveCamera(62, aspect, 0.1, 160);
  const S = { shot: null, fp: false, trauma: 0, t: 0, pos: new THREE.Vector3(0, 3, -20), look: new THREE.Vector3(), fov: 62, started: false, yawLag: 0, wall: 0, wallFp: 0, near: 0 };
  const OLD = plant === 'fpwide';
  const C = { back: 4.6, up: 3.0, lookAhead: 3.0, lookY: 1.6, wallBack: 1.0, wallUp: 1.0, nearBack: 1.5, nearUp: 1.0, nearRange: 8, nearLook: 0.3, fov: 62, fpFov: 95, fpBehind: OLD ? 0.25 : 0.6, fpUp: OLD ? 0.15 : 0.8, fpPitchFlat: OLD ? 0.21 : 0.8, fpPitchWall: OLD ? -0.66 : -0.4, fpMaxV: OLD ? 112 : 90, fpUpWall: OLD ? 0.15 : 0.0, fpBehindWall: OLD ? 0.25 : 0.65, idolR: 1.3 };
  { const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('fpcam'); if (q) { const a = q.split(',').map(Number); [C.fpBehind, C.fpUp, C.fpPitchFlat, C.fpPitchWall, C.fpMaxV, C.fpUpWall, C.fpBehindWall] = a; } }   // tuning hook: ?fpcam=behind,up,pitchFlat,pitchWall,maxV
  const v = new THREE.Vector3(), d = new THREE.Vector3();
  // never inside the Idol's body: a vertical capsule r 1.3 from its feet to 3.6 m (its head). Inside it, the camera is pulled toward Mo to the capsule's edge on his side, so the Idol is behind the lens and never between it and him
  function keepOut(p, avoid, B) {
    const dx = p.x - avoid.x, dz = p.z - avoid.z, dh = Math.hypot(dx, dz);
    if (dh < C.idolR && p.y < avoid.y + 3.6 && p.y > avoid.y - 0.5) { const k = dh > 1e-4 ? C.idolR / dh : 1, ux = dh > 1e-4 ? dx : 1, uz = dh > 1e-4 ? dz : 0; let done = false;
      for (let t = 0.02; t <= 1 && !done; t += 0.02) { const qx = p.x + (B.x - p.x) * t, qz = p.z + (B.z - p.z) * t; if (Math.hypot(qx - avoid.x, qz - avoid.z) >= C.idolR + 0.02) { p.x = qx; p.z = qz; done = true; } }
      if (!done) { p.x = avoid.x + ux * k; p.z = avoid.z + uz * k; if (dh <= 1e-4) p.x = avoid.x + C.idolR; } }
  }
  function update(dt, B, yaw, pitch, mo, onWall = false, avoid = null, ahead = false) {
    S.wall += ((onWall ? 1 : 0) - S.wall) * (1 - Math.exp(-dt * 3));
    S.wallFp += (((onWall || ahead) ? 1 : 0) - S.wallFp) * (1 - Math.exp(-dt * 7));       // the first-person eye starts easing up the moment a wall is within reach
    { const dI = avoid ? Math.hypot(avoid.x - B.x, avoid.z - B.z) : 99, want = onWall && dI < C.nearRange && plant !== 'nonear' ? 1 : 0; S.near += (want - S.near) * (1 - Math.exp(-dt * 3)); }   // round 3b: on a wall with the Idol inside 8 m the camera eases a further 1.5 m back and 1.0 m up and pitches down toward the wall's base, so the near miss is seen
    S.t += dt; S.trauma = Math.max(0, S.trauma - dt * 1.4);
    const f = { x: Math.sin(yaw), z: Math.cos(yaw) };
    let shakeX = 0, shakeY = 0, roll = 0; const sh = S.trauma * S.trauma;
    if (sh > 0) { shakeX = Math.sin(S.t * 63) * 0.22 * sh; shakeY = Math.sin(S.t * 71 + 2) * 0.22 * sh; roll = Math.sin(S.t * 49) * 0.05 * sh; }
    if (S.shot) {                                                                       // the catch shot: fixed, nothing follows Mo, no shake (the frame the solve fitted is the frame that is drawn)
      const j = S.shot.jit || { x: 0, y: 0, z: 0 }; cam.fov = S.fov = S.shot.fov; cam.position.set(S.shot.pos.x + j.x, S.shot.pos.y + j.y, S.shot.pos.z + j.z); cam.lookAt(S.shot.look.x, S.shot.look.y, S.shot.look.z); if (S.shot.roll) cam.rotateZ(S.shot.roll); cam.updateProjectionMatrix(); S.started = true; return;   // H3: in the hold the shot rolls up to 4 degrees and shakes up to 5 cm (main.js fits the frame with that allowance)                                   // no roll in the shot: the horizon stays level
    }
    if (S.fp && S.holdEye) {                                                            // H3: held in the fist, first person: Mo's eye (his head), looking at the Idol's face, the view shaking and tilting with every shake
      const h = S.holdEye, hf = 2 * Math.atan(Math.tan(C.fpFov * Math.PI / 360) / Math.max(cam.aspect, 0.5)) * 180 / Math.PI; cam.fov = S.fov = cam.aspect < 1 ? Math.min(C.fpMaxV, hf) : C.fpFov;
      cam.position.set(h.pos.x + Math.sin(S.t * 57) * 0.05 * h.k, h.pos.y + Math.sin(S.t * 71 + 1) * 0.05 * h.k, h.pos.z + Math.sin(S.t * 43 + 2) * 0.03 * h.k); cam.lookAt(h.look.x, h.look.y, h.look.z); cam.rotateZ(h.roll); cam.updateProjectionMatrix(); S.started = true; return;
    }
    if (S.fp) {
      const hf = 2 * Math.atan(Math.tan(C.fpFov * Math.PI / 360) / Math.max(cam.aspect, 0.5)) * 180 / Math.PI; cam.fov = S.fov = cam.aspect < 1 ? Math.min(C.fpMaxV, hf) : C.fpFov;   // 95 degrees across a landscape screen; the same width on a portrait one, capped
      const e = mo.eye(), pp = pitch + C.fpPitchFlat + C.fpPitchWall * S.wallFp;   // down on the flat so the plants are seen; up on a wall so the lip and the reaching hands fill the view
      const bh = C.fpBehind + (C.fpBehindWall - C.fpBehind) * S.wallFp, up = C.fpUp + (C.fpUpWall - C.fpUp) * S.wallFp;   // on a wall the eye drops toward the head so the reaching hand is above it
      cam.position.set(e.x - f.x * bh + shakeX, e.y + up + shakeY, e.z - f.z * bh);   // behind and above the head point
      cam.lookAt(e.x + f.x * 4 * Math.cos(pp), e.y + up - Math.sin(pp) * 4, e.z + f.z * 4 * Math.cos(pp)); cam.rotateZ(roll); cam.updateProjectionMatrix(); S.started = true; return;
    }
    cam.fov = S.fov = C.fov; const E = S.ease;
    const bk = C.back + C.wallBack * S.wall + C.nearBack * S.near, up = C.up + C.wallUp * S.wall + C.nearUp * S.near;   // on a wall: ease back and up so the lip is in frame
    const want = new THREE.Vector3(B.x - f.x * bk, B.y + up + pitch * 2.2, B.z - f.z * bk);
    if (!S.started) { S.pos.copy(want); S.started = true; }
    const kh = 1 - Math.exp(-dt * 9), kv = 1 - Math.exp(-dt * 4);             // horizontal tight, vertical soft
    S.pos.x += (want.x - S.pos.x) * kh; S.pos.z += (want.z - S.pos.z) * kh; S.pos.y += (want.y - S.pos.y) * kv;
    S.pos.y = Math.max(S.pos.y, B.y + 0.6);                                   // never below the body
    // keep the camera out of the stone: cast from Mo's chest toward the camera
    v.set(B.x, B.y + 0.5, B.z); d.copy(S.pos).sub(v);
    const hit = world.cast({ x: v.x, y: v.y, z: v.z }, 0.25, { x: d.x, y: d.y, z: d.z });
    let p = hit && hit.frac < 1 ? v.clone().addScaledVector(d, Math.max(0.15, hit.frac)) : S.pos.clone(), eu = 1;
    if (E) {                                                                          // H3: after a tear-free the camera ORBITS Mo from the shot to the follow position over E.dur s (never a cut): the way round (left or right) with the Idol least in the line between it and Mo is taken once, its radius and height ease with it
      const wrapA = (a) => { a %= 2 * Math.PI; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a; }, pol = (q) => ({ a: Math.atan2(q.x - B.x, q.z - B.z), r: Math.hypot(q.x - B.x, q.z - B.z), y: q.y });
      const gp = p.clone(); if (avoid && plant !== 'camInIdol') keepOut(gp, avoid, B); const goal = pol(gp); if (!E.a0) { E.a0 = pol(E.pos); const d = wrapA(goal.a - E.a0.a), alts = [d, d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI];
        const cost = (arc) => { let c = 0; for (let k = 0; k <= 12; k++) { const a = E.a0.a + arc * k / 12, r = E.a0.r + (goal.r - E.a0.r) * k / 12, qx = B.x + Math.sin(a) * r, qz = B.z + Math.cos(a) * r, dx = qx - B.x, dz = qz - B.z, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((avoid.x - B.x) * dx + (avoid.z - B.z) * dz) / l2)); c += Math.max(0, C.idolR + 0.6 - Math.hypot(B.x + dx * t - avoid.x, B.z + dz * t - avoid.z)); } return c + Math.abs(arc) * 0.05; };
        E.sgn = cost(alts[0]) <= cost(alts[1]) ? Math.sign(alts[0] || 1) : Math.sign(alts[1] || 1); }
      if (!E.g) E.g = { a: goal.a, r: goal.r, y: goal.y }; { const kk = 1 - Math.exp(-dt * 6); E.g.a += wrapA(goal.a - E.g.a) * kk; E.g.r += (goal.r - E.g.r) * kk; E.g.y += (goal.y - E.g.y) * kk; }   // the follow position jumps when stone pulls it in: the goal is smoothed, so the orbit never does
      goal.a = E.g.a; goal.r = E.g.r; goal.y = E.g.y;
      E.t += dt; const u = Math.min(1, E.t / E.dur); eu = u * u * (3 - 2 * u); const TAU = 2 * Math.PI, arcNow = E.sgn > 0 ? ((goal.a - E.a0.a) % TAU + TAU) % TAU : -(((E.a0.a - goal.a) % TAU + TAU) % TAU), a1 = E.a0.a + arcNow * eu, r1 = E.a0.r + (goal.r - E.a0.r) * eu, y1 = E.a0.y + (goal.y - E.a0.y) * eu;
      p = new THREE.Vector3(B.x + Math.sin(a1) * r1, y1, B.z + Math.cos(a1) * r1); cam.fov = S.fov = E.fov + (C.fov - E.fov) * eu;
      if (u >= 1 && Math.abs(wrapA(pol(gp).a - E.g.a)) * goal.r < 0.03 && Math.abs(pol(gp).r - E.g.r) < 0.03) S.ease = null;
    }
    if (avoid && plant !== 'camInIdol') {                                      // the pull out of the Idol's capsule grows at once and fades over about 0.4 s, so the Idol walking off never snaps the camera
      const pp = p.clone(); keepOut(pp, avoid, B); const tx = pp.x - p.x, tz = pp.z - p.z, o = S.off || (S.off = { x: 0, z: 0 });
      if (Math.hypot(tx, tz) >= Math.hypot(o.x, o.z) - 1e-6 || plant === 'snapback') { o.x = tx; o.z = tz; } else { const k = 1 - Math.exp(-dt * 6); o.x += (tx - o.x) * k; o.z += (tz - o.z) * k; }
      p.x += o.x; p.z += o.z;
    }
    cam.position.set(p.x + shakeX, p.y + shakeY, p.z);
    S.look.set(B.x + f.x * C.lookAhead, B.y - 0.45 + C.lookY, B.z + f.z * C.lookAhead); if (E) S.look.lerpVectors(E.look, S.look, eu);
    if (S.near > 0.001 && avoid) { const k = S.near; S.look.x += (B.x + (avoid.x - B.x) * C.nearLook - S.look.x) * k; S.look.z += (B.z + (avoid.z - B.z) * C.nearLook - S.look.z) * k; S.look.y += ((avoid.y + B.y + 1.3) / 2 - S.look.y) * k; }   // pitched down and turned toward the Idol: the look point sits between Mo and the wall's base, so Mo, the wall's foot and the Idol's head are all in the frame
    cam.lookAt(S.look); cam.rotateZ(roll); cam.updateProjectionMatrix();
  }
  return { cam, update, S, C, toggle() { S.fp = !S.fp; return S.fp; }, setHoldEye(h) { S.holdEye = h || null; }, setFp(b) { S.fp = !!b; }, addTrauma(x) { S.trauma = Math.min(1, S.trauma + x); }, resize(a) { cam.aspect = a; cam.updateProjectionMatrix(); }, snap() { S.started = false; }, release(plant) { const sh = S.shot; if (sh && plant !== 'snapback') S.ease = { pos: cam.position.clone(), look: new THREE.Vector3(sh.look.x, sh.look.y, sh.look.z), fov: cam.fov, t: 0, dur: 1.5 }; S.shot = null; S.started = false; }, setShot(sh) { S.shot = sh || null; S.started = false; } };
}
