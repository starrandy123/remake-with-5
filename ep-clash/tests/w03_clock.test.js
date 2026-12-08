// W3: scout 30 s, battle 180.0 s of sim time, started by the first landing or by the end of the scout.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mini, rulesWith, makeSim } from './helpers.mjs';

const rules = rulesWith((r) => { r.buildings.cottage.hp = 1e9; });
const base = () => mini({ buildings: [{ id: 'c', model: 'cottage', x: 20, z: 12 }] });

test('W3 landing at tick 0: the battle ends at exactly 3600 ticks = 180.0 s', () => {
  const h = makeSim(base(), { rules });
  assert.equal(h.sim.deploy('brute', 3.5, 13.5).ok, true);
  h.step(3599);
  assert.equal(h.sim.phase, 'battle');
  assert.equal(h.sim.snapshot().clock.remaining, 0.05);
  assert.equal(h.of('end').length, 0, 'ended early');
  h.step(1);
  const end = h.of('end');
  assert.equal(end.length, 1);
  assert.equal(end[0].reason, 'time');
  assert.equal(end[0].battleTicks, 3600);
  assert.equal(end[0].battleTicks / 20, 180);
});

test('W3 no landing: the scout runs 30 s, the battle starts by itself at tick 600 and ends at 4200', () => {
  const h = makeSim(base(), { rules });
  h.step(599);
  assert.equal(h.sim.phase, 'scout');
  assert.equal(h.sim.snapshot().clock.remaining, 0.05);
  h.step(1);
  assert.equal(h.sim.phase, 'battle');
  assert.equal(h.of('phase').filter((e) => e.phase === 'battle')[0].reason, 'scout_end');
  h.step(3599);
  assert.equal(h.of('end').length, 0);
  h.step(1);
  assert.equal(h.of('end')[0].tick, 4200);
  assert.equal(h.of('end')[0].battleTicks, 3600);
});

test('W3 a landing in the middle of the scout starts the battle clock at that tick', () => {
  const h = makeSim(base(), { rules });
  h.step(100);
  h.sim.deploy('brute', 3.5, 13.5);
  assert.equal(h.sim.phase, 'battle');
  h.step(3599); assert.equal(h.of('end').length, 0);
  h.step(1); assert.equal(h.of('end')[0].tick, 3700);
});

test('W3 after the end the sim refuses a landing and stays over', () => {
  const h = makeSim(base(), { rules });
  h.sim.deploy('brute', 3.5, 13.5); h.step(3600);
  assert.equal(h.sim.deploy('brute', 3.5, 13.5).reason, 'over');
  h.step(5); assert.equal(h.of('end').length, 1);
});

test('W3 retreat ends the battle at once', () => {
  const h = makeSim(base(), { rules });
  h.sim.deploy('brute', 3.5, 13.5); h.step(50);
  h.sim.retreat(); h.flush();
  assert.equal(h.sim.phase, 'over');
  assert.equal(h.of('end')[0].reason, 'retreat');
});
