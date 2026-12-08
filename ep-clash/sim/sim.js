// STILTWATER RAID - the sim. Pure ES module: runs in Node and the browser. No three.js, no DOM, no Math.random,
// no Date / performance: the only clock is the integer tick (20 Hz), the only randomness is the seeded mulberry32.
// Architecture idea (sim apart from presentation, fixed 20 Hz, replay from recorded inputs): the README idea of
// Sir-Teo/web-coc, read as an IDEA only. Pathfinding: EasyStar.js 0.4.4 (MIT), vendored, sync mode.
// Targeting and combat rules are OURS ("an approximation, tuned by footage"): DESIGN.md section 6.
import EasyStar from '../vendor/easystarjs/easystar.mjs';
import { RULES } from './rules.js';
import { makeRng } from './rng.js';

const T_FREE = 0, T_BLOCK = 1, T_WALL = 2, T_TARGET = 3;
const EPS = 1e-9;

export function rectDist(px, pz, s) {
  const dx = Math.max(s.x - px, 0, px - (s.x + s.w));
  const dz = Math.max(s.z - pz, 0, pz - (s.z + s.h));
  return Math.sqrt(dx * dx + dz * dz);
}
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const ctr = (s) => ({ x: s.x + s.w / 2, z: s.z + s.h / 2 });

export function createSim({ base, rules = RULES, seed = 1, debug = false }) {
  const R = rules;
  const HZ = R.hz;
  const scoutTicks = Math.round(R.scoutSeconds * HZ);
  const battleLen = Math.round(R.battleSeconds * HZ);
  const N = base.size;
  const rng = makeRng(seed);

  let tick = 0;
  let phase = 'scout';
  let battleStart = -1;
  let ended = null;
  let nextTroopId = 1, nextProjId = 1;
  let pending = [];            // events raised between steps (deploy, retreat)
  let events = pending;        // the list events are pushed to

  // ---- the world --------------------------------------------------------------------------------------------
  const nav = [];              // nav[z][x]: 0 free, 1 blocked (water / building), 2 wall
  const wallAt = [];           // wallAt[z][x]: wall object or null
  for (let z = 0; z < N; z++) {
    nav.push([]); wallAt.push([]);
    for (let x = 0; x < N; x++) { nav[z].push(base.terrain[z][x] === '~' ? T_BLOCK : T_FREE); wallAt[z].push(null); }
  }
  const buildings = base.buildings.map((b, i) => {
    const def = R.defenses[b.model] || null;
    return { idx: i, kind: 'building', id: b.id, model: b.model, x: b.x, z: b.z, w: b.w, h: b.h,
      maxHp: R.buildings[b.model].hp, hp: R.buildings[b.model].hp, alive: true, def, cd: 0, target: null, lastShot: -1 };
  });
  const walls = base.walls.map((w, i) => ({
    idx: i, kind: 'wall', id: w.id, dir: w.dir, len: w.len, x: w.x, z: w.z,
    w: w.dir === 'h' ? w.len : 1, h: w.dir === 'h' ? 1 : w.len, maxHp: R.wall.hp, hp: R.wall.hp, alive: true,
  }));
  for (const b of buildings) forTiles(b, (x, z) => { nav[z][x] = T_BLOCK; });
  for (const w of walls) forTiles(w, (x, z) => { nav[z][x] = T_WALL; wallAt[z][x] = w; });
  const byId = new Map();
  for (const s of buildings) byId.set(s.id, s);
  for (const s of walls) byId.set(s.id, s);

  const totalHpBase = buildings.length;
  let pct = 0, pctExact = 0;
  const stars = [false, false, false];
  const army = {};
  for (const k of Object.keys(R.troops)) army[k] = R.troops[k].army;
  const troops = [];
  const projectiles = [];

  function forTiles(s, fn) { for (let z = s.z; z < s.z + s.h; z++) for (let x = s.x; x < s.x + s.w; x++) fn(x, z); }
  const emit = (e) => { e.tick = tick; events.push(e); };

  // ---- pathfinding (EasyStar, sync) --------------------------------------------------------------------------
  const easy = new EasyStar.js();
  easy.enableSync();
  if (R.pathing.diagonals) easy.enableDiagonals();
  if (!R.pathing.cornerCutting) easy.disableCornerCutting();
  easy.setGrid(nav);                       // the live array: mutated in place, never re-set
  easy.setAcceptableTiles([T_FREE, T_WALL, T_TARGET]);
  easy.setTileCost(T_FREE, 1);
  easy.setTileCost(T_BLOCK, 1);
  easy.setTileCost(T_WALL, R.pathing.wallCost);
  easy.setTileCost(T_TARGET, 1);
  easy.setIterationsPerCalculation(Number.MAX_VALUE);

  // A path from the troop's tile to the footprint of `s` (a building: its tiles are opened as the goal; a wall: its own
  // tiles). Returns {tiles, firstWall}: tiles stops one step before the footprint; firstWall = the first wall met.
  function makePath(t, s) {
    const sx = clamp(Math.floor(t.x), 0, N - 1), sz = clamp(Math.floor(t.z), 0, N - 1);
    const gx = clamp(sx, s.x, s.x + s.w - 1), gz = clamp(sz, s.z, s.z + s.h - 1);
    if (s.kind === 'building') forTiles(s, (x, z) => { nav[z][x] = T_TARGET; });
    let found = null;
    easy.findPath(sx, sz, gx, gz, (p) => { found = p; });
    easy.calculate();
    if (s.kind === 'building') forTiles(s, (x, z) => { nav[z][x] = T_BLOCK; });
    if (found === null) return null;
    const tiles = [];
    let firstWall = null;
    for (let i = 1; i < found.length; i++) {
      const p = found[i];
      if (p.x >= s.x && p.x < s.x + s.w && p.y >= s.z && p.y < s.z + s.h) break;
      if (!firstWall && wallAt[p.y][p.x]) firstWall = wallAt[p.y][p.x];
      tiles.push({ x: p.x + 0.5, z: p.y + 0.5 });
    }
    return { tiles, firstWall };
  }

  // ---- damage, falling, razed %, stars --------------------------------------------------------------------------
  function recount() {
    const w = (b) => b.maxHp;              // razed % is HP-weighted
    let fallen = 0, total = 0, remaining = 0;
    for (const b of buildings) { total += w(b); if (!b.alive) fallen += w(b); else remaining++; }
    pctExact = fallen * 100 / total;
    const np = Math.floor(pctExact);
    if (np !== pct) { pct = np; emit({ type: 'pct', pct, exact: pctExact }); }
    if (pct >= R.stars.half && !stars[0]) { stars[0] = true; emit({ type: 'star', n: 0, kind: 'half' }); }
    if (remaining === 0 && !stars[2]) { stars[2] = true; emit({ type: 'star', n: 2, kind: 'all' }); }
    return remaining;
  }

  function fall(s, cause) {
    s.alive = false; s.hp = 0;
    if (s.kind === 'wall') {
      forTiles(s, (x, z) => { nav[z][x] = T_FREE; wallAt[z][x] = null; });
      emit({ type: 'wall_down', id: s.id, x: s.x, z: s.z, w: s.w, h: s.h, dir: s.dir, cause });
      for (const t of troops) if (t.block === s) { t.block = null; if (t.alive && t.primary && t.primary.alive) repath(t); }
      return;
    }
    forTiles(s, (x, z) => { nav[z][x] = T_FREE; });   // rubble is walkable
    emit({ type: 'building_down', id: s.id, model: s.model, x: s.x, z: s.z, w: s.w, h: s.h, cause });
    const remaining = recount();
    if (s.model === R.hearthModel && !stars[1]) { stars[1] = true; emit({ type: 'star', n: 1, kind: 'hearth' }); }
    if (remaining === 0) finish('all_down');
  }

  function hurt(s, amount, src, cause) {
    if (!s.alive) return;
    s.hp -= amount;
    emit({ type: 'hit', src, dst: { kind: s.kind, id: s.id }, dmg: amount, hp: Math.max(0, s.hp) });
    if (s.hp <= 0) fall(s, cause || 'hack');
  }

  function hurtTroop(t, amount, src) {
    if (!t.alive) return;
    t.hp -= amount;
    emit({ type: 'hit', src, dst: { kind: 'troop', id: t.id }, dmg: amount, hp: Math.max(0, t.hp) });
    if (t.hp <= 0) kill(t, 'shot');
  }

  function kill(t, cause) {
    t.hp = 0; t.alive = false; t.state = 'dead'; t.deadTick = tick;
    emit({ type: 'troop_down', id: t.id, kind: t.type, x: t.x, z: t.z, cause });
  }

  function finish(reason) {
    if (ended) return;
    phase = 'over';
    const starsN = stars.filter(Boolean).length;
    ended = { reason, stars: starsN, pct, tick, battleTicks: battleStart < 0 ? 0 : tick - battleStart };
    emit({ type: 'phase', phase: 'over' });
    emit({ type: 'end', ...ended, hash: hash() });
  }

  // ---- raiders -------------------------------------------------------------------------------------------------
  function nearestPoint(t, s) { return { x: clamp(t.x, s.x, s.x + s.w), z: clamp(t.z, s.z, s.z + s.h) }; }

  function chooseTarget(t) {
    const live = buildings.filter((b) => b.alive);
    if (!live.length) return false;
    const defs = live.filter((b) => b.def);
    const pool = t.def.prefers === 'defenses' && defs.length ? defs : live;
    const order = pool.map((b) => ({ b, d: rectDist(t.x, t.z, b) })).sort((a, c) => a.d - c.d || a.b.idx - c.b.idx);
    for (const { b } of order) {
      const p = makePath(t, b);
      if (!p) continue;
      if (t.def.prefers === 'wall' && p.firstWall) {
        // the first wall on the A* path to the nearest building: roll the keg there
        const cut = p.tiles.findIndex((q) => wallAt[Math.floor(q.z)][Math.floor(q.x)] === p.firstWall);
        t.primary = p.firstWall; t.path = p.tiles.slice(0, cut); t.pi = 0;
      } else {
        t.primary = b; t.path = p.tiles; t.pi = 0;
      }
      t.block = null;
      emit({ type: 'retarget', troop: t.id, target: { kind: t.primary.kind, id: t.primary.id } });
      emit({ type: 'path', troop: t.id, target: t.primary.id, len: t.path.length, pts: t.path.map((q) => [q.x, q.z]), wall: p.firstWall ? p.firstWall.id : null });
      return true;
    }
    return false;
  }

  function repath(t) {
    const p = makePath(t, t.primary);
    if (!p) return;
    t.path = p.tiles; t.pi = 0;
    emit({ type: 'path', troop: t.id, target: t.primary.id, len: t.path.length, pts: t.path.map((q) => [q.x, q.z]), wall: p.firstWall ? p.firstWall.id : null });
  }

  function face(t, tx, tz) {
    const dx = tx - t.x, dz = tz - t.z, d = Math.sqrt(dx * dx + dz * dz);
    if (d > EPS) { t.fx = dx / d; t.fz = dz / d; }
  }

  function moveToward(t, tx, tz, maxd) {
    const dx = tx - t.x, dz = tz - t.z, d = Math.sqrt(dx * dx + dz * dz);
    if (d <= EPS) return 0;
    face(t, tx, tz);
    if (d <= maxd) { t.x = tx; t.z = tz; return d; }
    t.x += dx / d * maxd; t.z += dz / d * maxd;
    return maxd;
  }

  function detonate(t, s) {
    const b = t.def.blast;
    const bx = t.x, bz = t.z;
    emit({ type: 'blast', troop: t.id, x: bx, z: bz, radius: b.splash });
    kill(t, 'blast');
    const src = { kind: 'troop', id: t.id };
    for (const o of buildings.concat(walls)) {
      if (!o.alive || rectDist(bx, bz, o) > b.splash + EPS) continue;
      const f = o === s ? 1 : b.splashWallFactor;
      const mult = o.kind === 'wall' ? b.wallMult : 1;
      hurt(o, t.def.dmg * mult * f, src, 'blast');
    }
  }

  function strike(t, s) {
    t.state = 'attack';
    face(t, s.x + s.w / 2, s.z + s.h / 2);
    if (t.def.blast) { detonate(t, s); return; }
    if (t.cd > 0) return;
    t.cd = Math.round(t.def.every * HZ);
    const src = { kind: 'troop', id: t.id };
    if (t.def.projectile) {
      const c = ctr(s);
      const dist = Math.sqrt((c.x - t.x) ** 2 + (c.z - t.z) ** 2);
      const travel = Math.max(1, Math.ceil(dist / t.def.projectile.speed * HZ));
      projectiles.push({ id: nextProjId++, kind: t.def.projectile.kind, owner: 'troop', srcId: t.id, from: { x: t.x, z: t.z },
        to: { x: c.x, z: c.z }, start: tick, arrive: tick + travel, dmg: t.def.dmg, splash: 0, target: s });
      emit({ type: 'shot', src, from: { x: t.x, z: t.z }, to: { x: c.x, z: c.z }, kind: t.def.projectile.kind, travelTicks: travel, target: s.id });
    } else {
      hurt(s, t.def.dmg, src, 'hack');
    }
  }

  function actTroop(t) {
    if (!t.alive) return;
    if (t.cd > 0) t.cd--;
    if (!t.primary || !t.primary.alive) {
      t.block = null; t.primary = null;
      if (tick >= t.retryAt) chooseTarget(t);
      if (!t.primary) { t.retryAt = tick + HZ; t.state = 'idle'; return; }
    }
    const P = t.primary;
    const range = t.def.range;
    t.px = t.x; t.pz = t.z;
    if (rectDist(t.x, t.z, P) <= range + EPS) { strike(t, P); return; }
    let remaining = t.def.speed / HZ;
    let moved = false;
    while (remaining > EPS) {
      if (t.block && t.block.alive) {
        if (rectDist(t.x, t.z, t.block) <= range + EPS) { strike(t, t.block); return; }
        const q = nearestPoint(t, t.block);
        const used = moveToward(t, q.x, q.z, Math.min(remaining, Math.max(0, rectDist(t.x, t.z, t.block) - range + 1e-6)));
        remaining -= used; moved = true; if (used <= EPS) break;
        continue;
      }
      t.block = null;
      if (t.pi < t.path.length) {
        const wp = t.path[t.pi];
        const w = wallAt[Math.floor(wp.z)][Math.floor(wp.x)];
        if (w && w.alive) { t.block = w; continue; }
        const used = moveToward(t, wp.x, wp.z, remaining);
        remaining -= used; moved = true;
        if (Math.abs(t.x - wp.x) < EPS && Math.abs(t.z - wp.z) < EPS) t.pi++;
        if (rectDist(t.x, t.z, P) <= range + EPS) break;
      } else {
        const q = nearestPoint(t, P);
        const used = moveToward(t, q.x, q.z, Math.min(remaining, Math.max(0, rectDist(t.x, t.z, P) - range + 1e-6)));
        remaining -= used; moved = true; break;
      }
    }
    if (rectDist(t.x, t.z, P) <= range + EPS) { /* arrived; strikes next tick */ }
    t.state = moved ? 'move' : 'idle';
  }

  // ---- defenses and projectiles ----------------------------------------------------------------------------------
  function valid(b, t) {
    const def = b.def;
    const c = ctr(b);
    const d = Math.sqrt((t.x - c.x) ** 2 + (t.z - c.z) ** 2);
    if (d > def.range + EPS) return false;
    if (d < def.deadZone) return false;
    if (t.def.air && !def.air) return false;
    if (!t.def.air && !def.ground) return false;
    return true;
  }

  function actDefense(b) {
    if (!b.alive || !b.def) return;
    if (b.cd > 0) b.cd--;
    let tg = b.target;
    if (tg && (!tg.alive || !valid(b, tg))) tg = null;
    if (!tg) {
      let best = null, bd = Infinity;
      const c = ctr(b);
      for (const t of troops) {
        if (!t.alive || !valid(b, t)) continue;
        const d = (t.x - c.x) ** 2 + (t.z - c.z) ** 2;
        if (d < bd) { bd = d; best = t; }
      }
      tg = best;
      if (tg) emit({ type: 'retarget', defense: b.id, target: { kind: 'troop', id: tg.id } });
    }
    b.target = tg;
    if (!tg || b.cd > 0) return;
    const c = ctr(b), def = b.def;
    const dist = Math.sqrt((tg.x - c.x) ** 2 + (tg.z - c.z) ** 2);
    const travel = Math.max(1, Math.ceil(dist / def.projectile.speed * HZ));
    projectiles.push({ id: nextProjId++, kind: def.projectile.kind, owner: 'defense', srcId: b.id, from: { x: c.x, z: c.z },
      to: { x: tg.x, z: tg.z }, start: tick, arrive: tick + travel, dmg: def.dmg, splash: def.splash, target: def.splash ? null : tg });
    emit({ type: 'shot', src: { kind: 'defense', id: b.id }, from: { x: c.x, z: c.z }, to: { x: tg.x, z: tg.z }, kind: def.projectile.kind, travelTicks: travel, target: tg.id });
    b.lastShot = tick;
    b.cd = Math.round(def.every * HZ);
  }

  function landProjectiles() {
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (p.arrive > tick) continue;
      projectiles.splice(i, 1); i--;
      const src = { kind: p.owner, id: p.srcId };
      if (p.owner === 'troop') {
        if (p.target.alive) hurt(p.target, p.dmg, src, 'hack');
      } else if (p.splash > 0) {
        const r2 = p.splash * p.splash;
        for (const t of troops) {
          if (!t.alive || t.def.air) continue;
          const d2 = (t.x - p.to.x) ** 2 + (t.z - p.to.z) ** 2;
          if (d2 <= r2 + EPS) hurtTroop(t, p.dmg, src);
        }
      } else if (p.target.alive) {
        hurtTroop(p.target, p.dmg, src);
      }
    }
  }

  // ---- the public surface ----------------------------------------------------------------------------------------
  function deploy(type, x, z, opts = {}) {
    if (phase === 'over') return { ok: false, reason: 'over' };
    const def = R.troops[type];
    if (!def) return { ok: false, reason: 'type' };
    if (army[type] <= 0) return { ok: false, reason: 'army' };
    const tx = Math.floor(x), tz = Math.floor(z);
    if (!(x >= 0 && z >= 0 && tx < N && tz < N)) return { ok: false, reason: 'bounds' };
    const ch = base.terrain[tz][tx];
    if (ch === '~') return { ok: false, reason: 'water' };
    if (!R.deploy.landable.includes(ch)) return { ok: false, reason: 'island' };
    for (const b of buildings) if (rectDist(x, z, b) < R.deploy.margin) return { ok: false, reason: 'margin' };
    if (wallAt[tz][tx]) return { ok: false, reason: 'margin' };
    const count = Math.min(opts.count == null ? def.perTap : opts.count, army[type]);
    army[type] -= count;
    const saved = events; events = pending;
    for (let i = 0; i < count; i++) {
      const jx = count > 1 ? (rng.next() - 0.5) * 0.6 : 0, jz = count > 1 ? (rng.next() - 0.5) * 0.6 : 0;
      const t = { id: nextTroopId++, type, def, x: clamp(x + jx, tx + 0.05, tx + 0.95), z: clamp(z + jz, tz + 0.05, tz + 0.95),
        px: 0, pz: 0, fx: 1, fz: 0, hp: def.hp, maxHp: def.hp, alive: true, state: 'idle', primary: null, block: null,
        path: [], pi: 0, cd: 0, retryAt: 0, deadTick: -1 };
      t.px = t.x; t.pz = t.z;
      troops.push(t);
      emit({ type: 'deploy', id: t.id, kind: type, x: t.x, z: t.z });
    }
    if (phase === 'scout') { phase = 'battle'; battleStart = tick; emit({ type: 'phase', phase: 'battle', reason: 'landing' }); }
    events = saved;
    return { ok: true, count };
  }

  function retreat() {
    if (phase === 'over') return;
    const saved = events; events = pending;
    finish('retreat');
    events = saved;
  }

  function step() {
    const out = pending;
    pending = []; events = out;
    if (phase === 'over') { events = pending; return out; }
    tick++;
    if (phase === 'scout' && tick >= scoutTicks) { phase = 'battle'; battleStart = tick; emit({ type: 'phase', phase: 'battle', reason: 'scout_end' }); }
    if (phase === 'battle') {
      if (tick - battleStart >= battleLen) { finish('time'); events = pending; return out; }
      for (const t of troops) actTroop(t);
      if (phase === 'over') { events = pending; return out; }
      for (const b of buildings) actDefense(b);
      landProjectiles();
      if (phase === 'battle') {
        const spent = Object.values(army).every((n) => n <= 0);
        if (spent && !troops.some((t) => t.alive) && !projectiles.some((p) => p.owner === 'troop')) finish('spent');
      }
    }
    events = pending;
    return out;
  }

  // ---- snapshot and hash -----------------------------------------------------------------------------------------
  function snapshot() {
    const remaining = phase === 'scout' ? (scoutTicks - tick) / HZ : phase === 'battle' ? (battleLen - (tick - battleStart)) / HZ : 0;
    return {
      clock: { tick, phase, remaining, battleStart },
      pct, pctExact, stars: stars.slice(), army: { ...army }, armyLeft: Object.values(army).reduce((a, b) => a + b, 0),
      buildings: buildings.map((b) => ({ id: b.id, model: b.model, x: b.x, z: b.z, w: b.w, h: b.h, hp: b.hp, maxHp: b.maxHp, alive: b.alive,
        isDefense: !!b.def, target: b.target ? b.target.id : null, lastShot: b.lastShot, cdTicks: b.cd })),
      walls: walls.map((w) => ({ id: w.id, x: w.x, z: w.z, w: w.w, h: w.h, len: w.len, dir: w.dir, hp: w.hp, maxHp: w.maxHp, alive: w.alive })),
      troops: troops.filter((t) => t.alive || tick - t.deadTick <= R.deadLingerTicks).map((t) => {
        const o = { id: t.id, type: t.type, px: t.px, pz: t.pz, x: t.x, z: t.z, facing: Math.atan2(t.fz, t.fx), fx: t.fx, fz: t.fz,
          state: t.state, hp: t.hp, maxHp: t.maxHp, target: t.primary ? { kind: t.primary.kind, id: t.primary.id } : null,
          deadAge: t.alive ? 0 : tick - t.deadTick };
        if (debug) o.dbg = { path: t.path.slice(t.pi).map((q) => [q.x, q.z]), block: t.block ? t.block.id : null };
        return o;
      }),
      projectiles: projectiles.map((p) => {
        const tgt = p.target && p.target.alive && p.owner === 'defense' ? { x: p.target.x, z: p.target.z } : p.to;
        return { id: p.id, kind: p.kind, owner: p.owner, from: p.from, to: tgt, progress: Math.min(1, (tick - p.start) / (p.arrive - p.start)) };
      }),
      end: ended,
    };
  }

  function hash() {
    const q = (v) => Math.round(v * 1024);
    const parts = [tick, phase, battleStart, rng.state, pct, ended ? ended.reason : '-'];
    for (const k of Object.keys(army)) parts.push(army[k]);
    for (const b of buildings) parts.push(b.hp, b.cd, b.target ? b.target.id : 0);
    for (const w of walls) parts.push(w.hp);
    for (const t of troops) parts.push(t.id, t.type, q(t.x), q(t.z), t.hp, t.state, t.cd, t.pi, t.primary ? t.primary.id : '-');
    for (const p of projectiles) parts.push(p.id, p.arrive);
    const s = parts.join(',');
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 + c + 0x9e3779b9, 0x85ebca6b) >>> 0; h2 ^= h2 >>> 13;
    }
    return h1.toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  const sim = { deploy, step, retreat, snapshot, hash, rules: R, base, get tick() { return tick; }, get phase() { return phase; } };
  if (debug) {
    sim.debug = {
      kill(id) { const s = byId.get(id); if (s && s.alive) { const saved = events; events = pending; fall(s, 'debug'); events = saved; } },
      troops, buildings, walls,
      paths() { return troops.filter((t) => t.alive).map((t) => ({ id: t.id, target: t.primary ? t.primary.id : null, block: t.block ? t.block.id : null, path: t.path.slice(t.pi).map((q) => [q.x, q.z]) })); },
    };
  }
  return sim;
}
