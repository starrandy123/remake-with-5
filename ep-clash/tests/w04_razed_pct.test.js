// W4: razed % = HP-weighted share of fallen non-wall buildings; walls never count. W11: stars at 50 % / Hearth / 100 % exactly.
// W12: 100 % needs every building down.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mini, rulesWith, makeSim } from './helpers.mjs';

const five = () => mini({ buildings: [
  { id: 'hearth', model: 'hearth', x: 2, z: 2 }, { id: 'cottage', model: 'cottage', x: 10, z: 2 }, { id: 'net', model: 'net_loft', x: 16, z: 2 },
  { id: 'smoke', model: 'smokehouse', x: 2, z: 10 }, { id: 'boat', model: 'boat_shed', x: 10, z: 10 }],
  walls: [{ id: 'w1', x: 20, z: 20 }, { id: 'w2', x: 22, z: 20 }] });
const hp = (h, c, n, s, b) => rulesWith((r) => { Object.assign(r.buildings.hearth, { hp: h }); r.buildings.cottage.hp = c; r.buildings.net_loft.hp = n; r.buildings.smokehouse.hp = s; r.buildings.boat_shed.hp = b; });
const snap = (h) => h.sim.snapshot();
const kill = (h, id) => { h.sim.debug.kill(id); h.flush(); };

test('W4 razed % is the HP-weighted share, not the share of buildings', () => {
  const h = makeSim(five(), { rules: hp(100, 200, 200, 100, 400), debug: true });   // total 1000
  kill(h, 'boat');   assert.equal(snap(h).pct, 40); assert.equal(snap(h).pctExact, 40);
  kill(h, 'smoke');  assert.equal(snap(h).pct, 50);
  assert.deepEqual(h.of('pct').map((e) => e.pct), [40, 50]);
});

test('W4 palisade segments never count: every wall down, razed stays 0', () => {
  const h = makeSim(five(), { rules: hp(100, 200, 200, 100, 400), debug: true });
  kill(h, 'w1'); kill(h, 'w2');
  assert.equal(snap(h).pct, 0); assert.equal(h.of('wall_down').length, 2); assert.equal(h.of('pct').length, 0);
});

test('W11 star 1 comes at exactly 50 %, not at 49 and not later', () => {
  const three = mini({ buildings: [{ id: 'hearth', model: 'hearth', x: 2, z: 2 }, { id: 'cottage', model: 'cottage', x: 10, z: 2 }, { id: 'boat', model: 'boat_shed', x: 16, z: 2 }] });
  const h = makeSim(three, { rules: rulesWith((r) => { r.buildings.hearth.hp = 10; r.buildings.cottage.hp = 490; r.buildings.boat_shed.hp = 500; }), debug: true });
  kill(h, 'cottage');                                       // 49 %
  assert.equal(snap(h).pct, 49); assert.deepEqual(snap(h).stars, [false, false, false]);
  kill(h, 'hearth');                                        // 50 %: the half star AND the hearth star
  assert.equal(snap(h).pct, 50); assert.deepEqual(snap(h).stars, [true, true, false]);
});

test('W11 star 1 at exactly 50 with the Hearth still standing', () => {
  const h = makeSim(five(), { rules: hp(100, 200, 200, 100, 400), debug: true });
  kill(h, 'boat'); assert.deepEqual(snap(h).stars, [false, false, false]);      // 40 %
  kill(h, 'smoke'); assert.deepEqual(snap(h).stars, [true, false, false]);      // 50 %
  kill(h, 'hearth'); assert.deepEqual(snap(h).stars, [true, true, false]);      // the Hearth star is its own
  kill(h, 'cottage'); assert.deepEqual(snap(h).stars, [true, true, false]);
  kill(h, 'net'); assert.deepEqual(snap(h).stars, [true, true, true]);
  assert.deepEqual(h.of('star').map((e) => e.kind), ['half', 'hearth', 'all']);
  assert.equal(h.of('end')[0].stars, 3);
});

test('W11 the Hearth star is independent of the %: the Hearth alone falls, one star, 10 %', () => {
  const h = makeSim(five(), { rules: hp(100, 200, 200, 100, 400), debug: true });
  kill(h, 'hearth');
  assert.equal(snap(h).pct, 10); assert.deepEqual(snap(h).stars, [false, true, false]);
});

test('W12 100 % needs every building down: all but a sliver is 99 %, no third star, no end', () => {
  const h = makeSim(five(), { rules: hp(100, 200, 200, 100, 1), debug: true });   // total 601 ... the last is 1 hp
  for (const id of ['hearth', 'cottage', 'net', 'smoke']) kill(h, id);
  assert.equal(snap(h).pct, 99); assert.equal(snap(h).stars[2], false);
  assert.equal(h.sim.phase, 'scout'); assert.equal(h.of('end').length, 0);
  kill(h, 'boat');
  assert.equal(snap(h).pct, 100); assert.equal(snap(h).stars[2], true);
  assert.equal(h.of('end')[0].reason, 'all_down'); assert.equal(h.of('end')[0].stars, 3);
});

test('W12 the palisade down and a building standing is not 100 %', () => {
  const h = makeSim(five(), { rules: hp(100, 200, 200, 100, 400), debug: true });
  for (const id of ['hearth', 'cottage', 'net', 'smoke', 'w1', 'w2']) kill(h, id);
  assert.equal(snap(h).pct, 60); assert.equal(snap(h).stars[2], false);
});
