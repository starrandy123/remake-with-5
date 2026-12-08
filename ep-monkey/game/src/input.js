// HAND OVER FIST: input.js. Every input becomes ONE per-step record {mx, mz, sprint, leap, yaw, pitch}, quantised to 1/256.
// The game ONLY reads records, so a run replays and hashes. Sources: keyboard + mouse, touch (floating move pad, LEAP / SPRINT buttons,
// dragging the open screen turns the view: the port law, never a right stick), or a recorded array / a list of timed segments.
export const q256 = (v) => Math.round(v * 256) / 256;
export const rec = (o) => ({ mx: q256(o.mx || 0), mz: q256(o.mz || 0), sprint: o.sprint ? 1 : 0, leap: o.leap ? 1 : 0, yaw: q256(o.yaw || 0), pitch: q256(o.pitch || 0) });

// a route as timed segments: { segments:[{t, yaw, mx, mz, sprint, pitch}], leaps:[t,...] } -> a record per 1/60 s step
export function expandRoute(spec, steps = 3600) {
  if (Array.isArray(spec)) return spec;
  const out = [], segs = [...spec.segments].sort((a, b) => a.t - b.t), leaps = spec.leaps || [];
  for (let n = 0; n < steps; n++) {
    const t = n / 60; let s = segs[0]; for (const x of segs) if (x.t <= t + 1e-9) s = x;
    const leap = leaps.some((l) => t >= l - 1e-9 && t < l + 3 / 60);
    out.push(rec({ ...s, leap }));
  }
  return out;
}

export function createInput({ test = false } = {}) {
  const S = { keys: new Set(), yaw: 0, pitch: 0.0, touch: { mx: 0, mz: 0, leap: 0, sprint: 0 }, record: null, step: 0, fpToggle: false, anyPress: false, onFirst: null, latch: 0, presses: 0 };
  // B7: a key is read by its code, and by its key where the source sends no code (the Chrome tool's Space is key ' ' with an empty code). plant=nokeyfallback puts the code-only read back.
  const NOFB = new URLSearchParams(location.search).get('plant') === 'nokeyfallback', BYKEY = { ' ': 'Space', Spacebar: 'Space', w: 'KeyW', a: 'KeyA', s: 'KeyS', d: 'KeyD', c: 'KeyC', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', Left: 'ArrowLeft', Right: 'ArrowRight', Up: 'ArrowUp', Down: 'ArrowDown', Enter: 'Enter' };
  const codeOf = (e) => { if (e.code || NOFB) return e.code; const k = e.key; if (k === 'Shift') return e.location === 2 ? 'ShiftRight' : 'ShiftLeft'; return BYKEY[k] || (typeof k === 'string' && k.length === 1 ? BYKEY[k.toLowerCase()] : null) || (e.keyCode === 32 ? 'Space' : e.keyCode === 16 ? 'ShiftLeft' : '') || ''; };
  const key = (e0, d) => { const e = { code: codeOf(e0), repeat: e0.repeat, preventDefault: () => e0.preventDefault() }; if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight', 'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (d && e.code === 'Space' && !e.repeat) { S.latch = 1; S.presses++; }   // H3: every press of Space or tap of LEAP is seen by one record, however short
    if (d) { S.anyPress = true; if (e.code === 'KeyC' && !e.repeat) S.fpToggle = true; S.onFirst && S.onFirst(); } if (d) S.keys.add(e.code); else S.keys.delete(e.code); };
  addEventListener('keydown', (e) => key(e, true)); addEventListener('keyup', (e) => key(e, false));
  addEventListener('blur', () => S.keys.clear());
  const look = (dx, dy, k) => { S.yaw += dx * k; S.pitch = Math.max(-0.6, Math.min(1.0, S.pitch + dy * k)); };
  addEventListener('mousemove', (e) => { if (document.pointerLockElement) look(e.movementX, e.movementY, 0.0025); });
  addEventListener('mousedown', () => { S.anyPress = true; S.onFirst && S.onFirst(); const c = document.querySelector('canvas'); if (c && !test && !('ontouchstart' in window) && !document.pointerLockElement) { try { const pl = c.requestPointerLock?.(); pl && pl.catch && pl.catch(() => {}); } catch (_) {} } });   // a refused lock (no window focus) is no error for the player
  // touch: left half = floating move pad (where the thumb lands is its centre), right half open screen = look; buttons are HUD elements
  const pads = new Map();
  S.padHandlers = (ui) => {
    const down = (e) => {
      for (const t of e.changedTouches) {
        S.anyPress = true; S.onFirst && S.onFirst();
        const el = document.elementFromPoint(t.clientX, t.clientY);
        if (el && el.closest('#btnLeap')) { pads.set(t.identifier, { kind: 'leap' }); S.touch.leap = 1; S.latch = 1; S.presses++; }
        else if (el && el.closest('#btnSprint')) { pads.set(t.identifier, { kind: 'sprint' }); S.touch.sprint = 1; }
        else if (t.clientX < innerWidth * 0.5) { pads.set(t.identifier, { kind: 'move', x: t.clientX, y: t.clientY }); ui.padAt && ui.padAt(t.clientX, t.clientY, 0, 0, true); }
        else pads.set(t.identifier, { kind: 'look', x: t.clientX, y: t.clientY });
      }
      e.preventDefault();
    };
    const move = (e) => {
      for (const t of e.changedTouches) {
        const p = pads.get(t.identifier); if (!p) continue;
        if (p.kind === 'move') { let dx = (t.clientX - p.x) / 55, dy = (t.clientY - p.y) / 55; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } S.touch.mx = dx; S.touch.mz = -dy; ui.padAt && ui.padAt(p.x, p.y, dx, dy, true); }
        else if (p.kind === 'look') { look(t.clientX - p.x, t.clientY - p.y, 0.006); p.x = t.clientX; p.y = t.clientY; }
      }
      e.preventDefault();
    };
    const up = (e) => {
      for (const t of e.changedTouches) {
        const p = pads.get(t.identifier); if (!p) continue;
        if (p.kind === 'move') { S.touch.mx = 0; S.touch.mz = 0; ui.padAt && ui.padAt(0, 0, 0, 0, false); } else if (p.kind === 'leap') S.touch.leap = 0; else if (p.kind === 'sprint') S.touch.sprint = 0;
        pads.delete(t.identifier);
      }
    };
    addEventListener('touchstart', down, { passive: false }); addEventListener('touchmove', move, { passive: false });
    addEventListener('touchend', up); addEventListener('touchcancel', up);
  };
  // the next record. A recorded run wins; the live sources are read once per step.
  S.read = (dt = 1 / 60) => {
    if (S.record) { const r = S.record[Math.min(S.step++, S.record.length - 1)]; S.yaw = r.yaw; S.pitch = r.pitch; return r; }
    const k = S.keys; let mx = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0), mz = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0);
    if (k.has('ArrowLeft')) S.yaw -= 1.8 * dt; if (k.has('ArrowRight')) S.yaw += 1.8 * dt;
    mx += S.touch.mx; mz += S.touch.mz; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    return rec({ mx, mz, sprint: k.has('ShiftLeft') || k.has('ShiftRight') || S.touch.sprint, leap: ((l) => k.has('Space') || S.touch.leap || l)(S.latch ? (S.latch = 0, 1) : 0), yaw: S.yaw, pitch: S.pitch });
  };
  S.load = (arrOrSpec) => { S.record = arrOrSpec ? expandRoute(arrOrSpec) : null; S.step = 0; };
  S.idle = () => !S.keys.size && !S.touch.mx && !S.touch.mz && !S.touch.leap;
  return S;
}
