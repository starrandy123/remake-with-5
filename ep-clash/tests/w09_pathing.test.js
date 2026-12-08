// W9: troops path round when a gap exists and break a wall only when the way is sealed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mini, ringWalls, makeSim } from './helpers.mjs';

const pen = (skip) => mini({ size: 30, buildings: [{ id: 'target', model: 'cottage', x: 11, z: 11 }], walls: ringWalls('p', 9, 9, 16, 16, skip) });

test('W9 a sealed pen: the brute hacks the palisade, the wall falls, then it razes the cottage', () => {
  const h = makeSim(pen([]));
  h.sim.deploy('brute', 4.5, 13.5);
  h.until(() => h.of('building_down').length > 0, 3500);
  const wallHits = h.of('hit').filter((e) => e.dst.kind === 'wall');
  assert.ok(wallHits.length >= 10, 'a sealed way must be hacked through');
  assert.equal(h.of('wall_down').length >= 1, true);
  const firstWallDown = h.events.findIndex((e) => e.type === 'wall_down');
  const firstBuildingHit = h.events.findIndex((e) => e.type === 'hit' && e.dst.kind === 'building');
  assert.ok(firstWallDown < firstBuildingHit, 'the building was hit before the wall was down');
  assert.ok(h.of('building_down').some((e) => e.id === 'target'));
  const p = h.of('path').find((e) => e.troop === 1);
  assert.ok(p.wall, 'the first path of a sealed way reports the wall it crosses');
});

test('W9 a pen with a gap two tiles away: the brute walks round, no wall is ever hit', () => {
  const h = makeSim(pen(['p_w10']));          // the west segment at z10-11 is missing: a two-tile gap
  h.sim.deploy('brute', 4.5, 13.5);
  h.until(() => h.of('building_down').length > 0, 3500);
  assert.equal(h.of('hit').filter((e) => e.dst.kind === 'wall').length, 0, 'a wall was hit although a gap existed');
  assert.equal(h.of('wall_down').length, 0);
  assert.ok(h.of('building_down').some((e) => e.id === 'target'), 'the cottage must still fall');
  const p = h.of('path').find((e) => e.troop === 1);
  assert.equal(p.wall, null);
  assert.ok(p.pts.some(([x, z]) => x === 9.5 && z >= 10 && z <= 12), 'the path must go through the gap tiles at x9, z10-11');
});

test('W9 a gap on the far side of a big detour is NOT worth it: the wall cost is a finite price', () => {
  // pen with the only gap at the east side: the detour from the west is much longer than the price of a wall
  const h = makeSim(pen(['p_e10', 'p_e12', 'p_e14']));
  h.sim.deploy('brute', 4.5, 13.5);
  h.step(30 * 20);
  assert.ok(h.of('hit').some((e) => e.dst.kind === 'wall'), 'with a very long detour the brute should hack the nearer wall');
});

test('W9 a Slinger never needs the wall: it shoots over it from 3.5 tiles', () => {
  const h = makeSim(pen([]));
  h.sim.deploy('slinger', 4.5, 13.5);
  h.step(15 * 20);
  assert.equal(h.of('hit').filter((e) => e.dst.kind === 'wall').length, 0);
  assert.ok(h.of('hit').some((e) => e.dst.kind === 'building' && e.dst.id === 'target'), 'the slinger must be hitting the cottage over the palisade');
});
