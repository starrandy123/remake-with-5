// W10: a Breacher dies on its blast and walls take x40.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mini, ringWalls, rulesWith, makeSim, RULES } from './helpers.mjs';

const pen = () => mini({ size: 30, buildings: [{ id: 'target', model: 'cottage', x: 11, z: 11 }], walls: ringWalls('p', 9, 9, 16, 16) });

test('W10 the Breacher picks the wall that seals the way, blasts it for 30 x 40, and is gone', () => {
  const h = makeSim(pen(), { rules: rulesWith((r) => { r.wall.hp = 3000; }) });
  h.sim.deploy('breacher', 4.5, 13.5);
  h.until(() => h.of('blast').length > 0, 600);
  assert.equal(h.of('retarget').find((e) => e.troop === 1).target.kind, 'wall', 'a Breacher goes for the wall on its path');
  assert.equal(h.of('blast').length, 1);
  const kill = h.of('troop_down').find((e) => e.id === 1);
  assert.ok(kill && kill.cause === 'blast', 'the Breacher must die on its own blast');
  assert.equal(h.sim.snapshot().troops.find((t) => t.id === 1).state, 'dead');
  const mult = RULES.troops.breacher.blast.wallMult;
  assert.equal(mult, 40);
  const wallHits = h.of('hit').filter((e) => e.dst.kind === 'wall');
  assert.equal(wallHits[0].dmg, RULES.troops.breacher.dmg * 40, 'the primary wall takes 30 x 40');
  assert.equal(wallHits[0].hp, 3000 - 1200);
  for (const e of wallHits.slice(1)) assert.equal(e.dmg, 1200 * RULES.troops.breacher.blast.splashWallFactor, 'neighbours take the splash share');
  h.step(100);
  assert.equal(h.of('blast').length, 1, 'a dead Breacher must not blast again');
});

test('W10 one Breacher opens a standard segment (900 hp) and does not hurt the cottage behind', () => {
  const h = makeSim(pen());
  h.sim.deploy('breacher', 4.5, 13.5);
  h.until(() => h.of('blast').length > 0, 600);
  assert.equal(h.of('wall_down').length >= 1, true);
  assert.equal(h.of('hit').filter((e) => e.dst.kind === 'building').length, 0);
});

test('W10 with no wall in the way the Breacher blasts the nearest building and dies', () => {
  const h = makeSim(mini({ buildings: [{ id: 'c', model: 'cottage', x: 12, z: 10 }] }));
  h.sim.deploy('breacher', 4.5, 11.5);
  h.until(() => h.of('blast').length > 0, 600);
  assert.equal(h.of('retarget').find((e) => e.troop === 1).target.id, 'c');
  assert.equal(h.of('troop_down')[0].cause, 'blast');
  assert.equal(h.of('hit').find((e) => e.dst.id === 'c').dmg, 30, 'buildings other than walls take the plain 30');
});
