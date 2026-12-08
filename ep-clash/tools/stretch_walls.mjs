// The four walls of the stretch (DESIGN section 15): your harbour, a friend's raid.
//   node tools/stretch_walls.mjs --prove     each wall: a real SOURCE EDIT applied to a temp copy of the tree -> must go RED, then the real tree -> GREEN;
//                                            one JSON line per wall appended to reel/capture/C6_prove.jsonl (same shape as tools/prove.mjs; the file is only appended to)
//   node tools/stretch_walls.mjs --run       the real tree only
//   S-L1 layout round trip: save -> load gives the same base hash                       (plant: the save drops a building's rot)
//   S-L2 a drop that seals the Hearth is refused                                         (plant: the path check skipped)
//   S-R1 a stored raid replays to the same end hash and stars as the live raid           (plant: the 3rd deploy dropped from the stored list)
//   S-R2 the owner's list shows the row a friend's raid wrote                            (plant: the raid written to the raider's personal store, not the shared one)
//   S-R3 two writers never erase each other (a raid survives the owner's re-save)        (plant: back to the app.save snapshot)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath, pathToFileURL } from 'node:url';
const EP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(EP, 'reel/capture/C6_prove.jsonl');
const RO = (f) => JSON.parse(fs.readFileSync(path.join(EP, f), 'utf8'));
const FILES = ['game/src/layout.js', 'game/src/store.js', 'game/src/raids.js'];

async function mods(root) { const u = (f) => import(pathToFileURL(path.join(root, f)).href + '?v=' + Math.random().toString(36).slice(2)); return { L: await u('game/src/layout.js'), S: await u('game/src/store.js'), R: await u('game/src/raids.js'), sim: await u('sim/sim.js'), rep: await u('sim/replay.js') }; }
const layoutWith = (L, base, moves) => { const lay = L.layoutOf(base); for (const [id, x, z] of moves) { const b = lay.buildings.find((q) => q.id === id); b.x = x; b.z = z; } return lay; };

// ---------------------------------------------------------------------------------------------------- the walls
export const WALLS = {
  'S-L1': { words: 'Save your harbour, load it again: the same village, to the tile.',
    plants: [{ desc: 'the save drops every building\'s rot (game/src/store.js)', file: 'game/src/store.js', find: '({ id: b.id, type: b.type, x: b.x, z: b.z, rot: b.rot })', replace: '({ id: b.id, type: b.type, x: b.x, z: b.z })' }],
    async run(root) { const { L, S } = await mods(root); const base = RO('sim/base.json');
      const moved = layoutWith(L, base, [['salt_pan', 28, 7], ['cottage_e', 31, 19]]);
      for (const [id, x, z] of [['salt_pan', 28, 7], ['cottage_e', 31, 19]]) assert.ok(L.validateDrop(base, L.layoutOf(base), id, x, z).ok, `the fixture drop of ${id} must itself be legal`);
      const world = S.createMemoryWorld(); const owner = S.memoryStore(world, { id: 'u_owner', name: 'Mira' }); const friend = S.memoryStore(world, { id: 'u_friend', name: 'Tove' });
      const saved = await owner.saveHarbour(moved, L.hashLayout(moved), '2026-12-07T20:00:00.000Z'); assert.ok(saved.ok, 'saveHarbour answered not ok: ' + saved.reason);
      await friend.refresh(); const loaded = friend.harbourOf('u_owner'); assert.ok(loaded, 'a friend cannot read the owner\'s harbour');
      assert.equal(L.hashLayout(loaded.layout), L.hashLayout(moved), 'layout hash differs after the round trip');
      assert.equal(L.hashBase(L.applyLayout(base, loaded.layout)), L.hashBase(L.applyLayout(base, moved)), 'base hash differs after the round trip');
      assert.notEqual(L.hashBase(L.applyLayout(base, moved)), L.hashBase(L.applyLayout(base, L.layoutOf(base))), 'the moved layout must be a different base than the authored one');
      const anon = S.memoryStore(world, null); const r = await anon.saveHarbour(moved, 'x', 'y'); assert.equal(r.ok, false, 'a visitor without an account must not be able to save a harbour'); assert.equal(r.reason, 'sign_in');
      return 'saved, read by a friend, same layout hash ' + L.hashLayout(loaded.layout) + ' and same base hash'; } },
  'S-L2': { words: 'You cannot wall in the Hearth: that drop springs back.',
    plants: [{ desc: 'the path check skipped in validateDrop (game/src/layout.js)', file: 'game/src/layout.js', find: "  if (!hearthReachable(trial)) return { ok: false, reason: 'sealed' };\n", replace: '' }],
    async run(root) { const { L } = await mods(root); const real = RO('sim/base.json');
      // the authored village, real rules: a legal drop passes, the three other refusals refuse
      const lay = L.layoutOf(real); assert.ok(L.hearthReachable(real), 'the authored village must reach its Hearth');
      assert.equal(L.validateDrop(real, lay, 'salt_pan', 28, 7).ok, true); assert.equal(L.validateDrop(real, lay, 'cottage_w1', 16, 18).reason, 'overlap'); assert.equal(L.validateDrop(real, lay, 'cottage_w1', 2, 13).reason, 'off_island'); assert.equal(L.validateDrop(real, lay, 'cottage_w1', 10, 15).reason, 'palisade');
      // the sealing case. With the authored palisade no legal drop can wall the Hearth in (the palisade tiles are passable and the island is a thin band), so the
      // wall runs the SAME validateDrop on the same village with the palisade cleared and every dry tile buildable: the Hearth at (13,5) with seven houses round it
      // and the eighth (cottage_w1) parked at home; its drop into the last gap seals the Hearth.
      const base = { ...real, walls: [] }; const ring = [['net_loft_n1', 11, 2], ['net_loft_n2', 14, 2], ['smokehouse_s', 11, 9], ['boat_shed', 14, 9], ['cottage_e', 10, 5], ['salt_pan', 10, 8], ['cottage_w2', 17, 5]];
      const part = layoutWith(L, base, [['hearth', 13, 5], ...ring]); const trial = layoutWith(L, base, [['hearth', 13, 5], ...ring, ['cottage_w1', 17, 8]]);
      assert.equal(L.hearthReachable(L.applyLayout(base, part)), true, 'the fixture before the last drop must still reach the Hearth');
      assert.equal(L.hearthReachable(L.applyLayout(base, trial)), false, 'the fixture after the last drop must be sealed');
      const v = L.validateDrop(base, part, 'cottage_w1', 17, 8, { zone: 'land' }); assert.equal(v.ok, false, 'the sealing drop was ACCEPTED'); assert.equal(v.reason, 'sealed');
      const ok = L.validateDrop(base, part, 'cottage_w1', 6, 13, { zone: 'land' }); assert.equal(ok.ok, true, 'a drop that leaves the Hearth reachable must pass: ' + ok.reason);
      return 'sealing drop refused (sealed); a legal drop, an overlap, the sea and the palisade behave'; } },
  'S-R1': { words: 'Watch a raid back: the same stars, the same ending, frame for frame.',
    plants: [{ desc: 'the 3rd deploy dropped from the stored list (game/src/raids.js)', file: 'game/src/raids.js', find: 'deploys: rec.deploys.map((d) => ({ ...d }))', replace: 'deploys: rec.deploys.filter((_, i) => i !== 2).map((d) => ({ ...d }))' }],
    async run(root) { const { L, S, R, sim: SIM } = await mods(root); const base = RO('sim/base.json'); const demo = RO('sim/replays/demo_raid.json');
      const layout = layoutWith(L, base, [['salt_pan', 28, 7]]); const b2 = L.applyLayout(base, layout);
      // the LIVE raid: the taps go through the recorder, a tap at a time, the sim steps between them (the browser game's loop)
      const sim = SIM.createSim({ base: b2, seed: demo.seed }); const rec = new R.RaidRecorder(); const list = demo.deploys.map((d, i) => ({ ...d, i })).sort((a, b) => a.t - b.t || a.i - b.i); let k = 0;
      while (sim.phase !== 'over' && sim.tick < 20000) { while (k < list.length && list[k].t <= sim.tick) { const d = list[k++]; rec.deploy(sim, d.type, d.x, d.z, d.count == null ? {} : { count: d.count }); } sim.step(); }
      const snap = sim.snapshot(); const live = { stars: snap.stars.filter(Boolean).length, pct: snap.pct, ticks: sim.tick, hash: sim.hash() };
      assert.ok(rec.deploys.length >= 20, 'the live raid recorded only ' + rec.deploys.length + ' taps');
      const world = S.createMemoryWorld(); const friend = S.memoryStore(world, { id: 'u_f', name: 'Tove' }); const owner = S.memoryStore(world, { id: 'u_o', name: 'Mira' });
      const row = R.makeRaidRow({ rec, seed: demo.seed, layout, result: live, owner: 'u_o', raider: 'Tove', at: '2026-12-07T20:30:00.000Z' }); assert.ok((await friend.addRaid(row)).ok);
      await owner.refresh(); const stored = owner.raidsOn('u_o')[0]; assert.ok(stored, 'the stored raid is not there to replay');
      const back = R.replayRow(base, JSON.parse(JSON.stringify(stored)));
      assert.equal(back.end.hash, live.hash, `replay hash ${back.end.hash} != live hash ${live.hash}`); assert.equal(back.end.stars, live.stars, 'replay stars differ'); assert.equal(back.end.pct, live.pct, 'replay pct differs');
      return `${rec.deploys.length} taps stored; replay = live: hash ${live.hash}, ${live.stars} stars, ${live.pct}%`; } },
  'S-R2': { words: 'Your friend raids; your list shows it.',
    plants: [{ desc: 'the raid written to the raider\'s personal store instead of the shared one (game/src/store.js)', file: 'game/src/store.js', find: "const ok = await this._put('raid:' + row.owner + ':' + rid, row);", replace: "const ok = await this.personal.set('raid:' + row.owner + ':' + rid, row);" }],
    async run(root) { const { L, S, R } = await mods(root); const base = RO('sim/base.json'); const layout = L.layoutOf(base);
      const world = S.createMemoryWorld(); const owner = S.memoryStore(world, { id: 'u_o', name: 'Mira' }); const friend = S.memoryStore(world, { id: 'u_f', name: 'Tove' });
      assert.deepEqual(owner.raidsOn('u_o'), [], 'the list must start empty');
      const rec = new R.RaidRecorder(); rec.deploys = [{ t: 0, type: 'brute', x: 3.5, z: 19.5 }];
      const row = R.makeRaidRow({ rec, seed: 1, layout, result: { stars: 2, pct: 77, ticks: 900, hash: 'abc' }, owner: 'u_o', raider: friend.me().name, at: '2026-12-07T21:00:00.000Z' });
      const w = await friend.addRaid(row); assert.ok(w.ok, 'the raid write was refused');
      await owner.refresh(); const rows = owner.raidsOn('u_o'); assert.equal(rows.length, 1, `the owner's list shows ${rows.length} raids, expected 1`);
      assert.equal(rows[0].raider, 'Tove'); assert.equal(rows[0].result.stars, 2); assert.equal(rows[0].result.pct, 77); assert.equal(R.dateWords(rows[0].at), '7 Dec');
      const other = S.memoryStore(world, { id: 'u_x', name: 'Other' }); await other.refresh(); assert.deepEqual(other.raidsOn('u_o').length, 1, 'a third person sees the same shared list');
      return 'the owner reads the friend\'s raid row: Tove, 2 stars, 77%, 7 Dec'; } },
  'S-R3': { words: 'Two people writing never erase each other: a friend\'s raid survives the owner saving again.',
    plants: [{ desc: 'back to the app.save way: the whole store written as ONE snapshot by whoever writes last (game/src/store.js)', file: 'game/src/store.js',
      edits: [{ find: 'async _put(key, value) { const ok = await this.kv.set(key, value);', replace: "async _put(key, value) { this.cache.set(key, clone(value)); const ok = await this.kv.set('app:snapshot', Object.fromEntries(this.cache));" },
        { find: 'const rows = await this.kv.query(prefix);', replace: "const snap = (await this.kv.query('app:snapshot'))[0]; const rows = snap ? Object.entries(snap.value).filter(([k]) => k.startsWith(prefix)).map(([key, value]) => ({ key, value })) : [];" }] }],
    async run(root) { const { L, S, R } = await mods(root); const base = RO('sim/base.json'); const lay1 = L.layoutOf(base); const lay2 = layoutWith(L, base, [['salt_pan', 28, 7]]);
      const world = S.createMemoryWorld(); const owner = S.memoryStore(world, { id: 'u_o', name: 'Mira' }); const friend = S.memoryStore(world, { id: 'u_f', name: 'Tove' });
      assert.ok((await owner.saveHarbour(lay1, L.hashLayout(lay1), '2026-12-07T20:00:00.000Z')).ok); await friend.refresh(); assert.ok(friend.harbourOf('u_o'), 'the friend cannot read the harbour');
      const rec = new R.RaidRecorder(); rec.deploys = [{ t: 0, type: 'brute', x: 3.5, z: 19.5 }];
      const row = R.makeRaidRow({ rec, seed: 1, layout: lay1, result: { stars: 1, pct: 40, ticks: 500, hash: 'h1' }, owner: 'u_o', raider: 'Tove', at: '2026-12-07T21:00:00.000Z' }); assert.ok((await friend.addRaid(row)).ok);
      // the owner (who has not read since) saves the harbour again with a house moved
      assert.ok((await owner.saveHarbour(lay2, L.hashLayout(lay2), '2026-12-07T22:00:00.000Z')).ok);
      await owner.refresh(); const raids = owner.raidsOn('u_o'); assert.equal(raids.length, 1, `after the owner saved again the list shows ${raids.length} raids, expected the friend's 1`); assert.equal(raids[0].raider, 'Tove');
      assert.equal(owner.harbourOf('u_o').hash, L.hashLayout(lay2), 'the owner\'s new harbour is not the one stored');
      await friend.refresh(); assert.equal(friend.harbourOf('u_o').hash, L.hashLayout(lay2), 'the friend does not see the new harbour'); assert.equal(friend.raidsOn('u_o').length, 1);
      return 'the friend\'s raid row and the owner\'s re-saved harbour are both listed, by both people'; } },
};

// ---------------------------------------------------------------------------------------------------- the runner
function tree(plant) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'stretch-')); fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}');
  fs.cpSync(path.join(EP, 'sim'), path.join(root, 'sim'), { recursive: true }); fs.cpSync(path.join(EP, 'vendor/easystarjs'), path.join(root, 'vendor/easystarjs'), { recursive: true });
  fs.mkdirSync(path.join(root, 'game/src'), { recursive: true }); for (const f of FILES) fs.copyFileSync(path.join(EP, f), path.join(root, f));
  if (plant) { const f = path.join(root, plant.file); let src = fs.readFileSync(f, 'utf8'); for (const e of (plant.edits || [plant])) { const n = src.split(e.find).length - 1; if (n !== 1) throw new Error(`plant anchor "${plant.desc}" matches ${n} times (must be exactly 1)`); src = src.replace(e.find, () => e.replace); } fs.writeFileSync(f, src); }
  return root;
}
async function once(id, plant) { const root = tree(plant); try { const msg = await WALLS[id].run(root); return { pass: true, msg }; } catch (e) { return { pass: false, msg: String(e && e.message || e).split('\n')[0].slice(0, 300) }; } finally { fs.rmSync(root, { recursive: true, force: true }); } }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), prove = args.includes('--prove'); const ids = args.filter((a) => WALLS[a]); const todo = ids.length ? ids : Object.keys(WALLS); let bad = 0;
  for (const id of todo) {
    const w = WALLS[id]; const reds = [];
    if (prove) for (const pl of w.plants) { const r = await once(id, pl); reds.push({ pl, r }); if (r.pass) { bad++; console.error(`${id}: PLANT "${pl.desc}" DID NOT GO RED (${r.msg})`); } }
    const g = await once(id, null); if (!g.pass) bad++;
    console.log(`${id}  ${prove ? 'red:' + reds.map((x) => (x.r.pass ? 'NOT-RED' : 'RED')).join(',') + '  ' : ''}green:${g.pass ? 'PASS' : 'FAIL'}  ${g.msg}`);
    if (prove && g.pass && reds.every((x) => !x.r.pass)) fs.appendFileSync(OUT, JSON.stringify({ wall: id, words: w.words, plant: reds[0].pl.desc, red: { pass: false, msg: reds[0].r.msg }, green: { pass: true, msg: g.msg }, extra_plants: [], all_plants_red: true, ts: new Date().toISOString() }) + '\n');
  }
  process.exit(bad ? 1 : 0);
}
