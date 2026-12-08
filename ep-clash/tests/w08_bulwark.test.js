// W8: the Bulwark ignores non-defenses while a defense stands, and only then goes for the rest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mini, rulesWith, makeSim } from './helpers.mjs';

test('W8 a Bulwark walks past a nearer cottage to the Bolt Post; the cottage is untouched until the post falls', () => {
  const base = mini({ size: 36, buildings: [{ id: 'cottage', model: 'cottage', x: 8, z: 10 }, { id: 'post', model: 'bolt_post', x: 26, z: 10 }] });
  const rules = rulesWith((r) => { r.buildings.bolt_post.hp = 100; r.buildings.cottage.hp = 5000; });
  const h = makeSim(base, { rules });
  assert.equal(h.sim.deploy('bulwark', 3.5, 11.5).ok, true);
  h.until(() => h.of('building_down').some((e) => e.id === 'cottage'), 3500);
  const retargets = h.of('retarget').filter((e) => e.troop === 1);
  assert.equal(retargets[0].target.id, 'post', 'the first target of a Bulwark must be a defense, not the nearest building');
  const postDown = h.events.findIndex((e) => e.type === 'building_down' && e.id === 'post');
  assert.ok(postDown > 0, 'the post must fall');
  const before = h.events.slice(0, postDown).filter((e) => e.type === 'hit' && e.src.kind === 'troop');
  assert.ok(before.length >= 3);
  assert.ok(before.every((e) => e.dst.id === 'post'), 'the Bulwark hit something that is not a defense while a defense stood');
  const after = h.events.slice(postDown).filter((e) => e.type === 'retarget' && e.troop === 1);
  assert.equal(after[0].target.id, 'cottage', 'with no defense left it takes the nearest building');
});

test('W8 other raiders take the nearest building, defense or not', () => {
  const base = mini({ size: 36, buildings: [{ id: 'cottage', model: 'cottage', x: 8, z: 10 }, { id: 'post', model: 'bolt_post', x: 26, z: 10 }] });
  const h = makeSim(base);
  h.sim.deploy('brute', 3.5, 11.5); h.step(2);
  assert.equal(h.of('retarget').filter((e) => e.troop === 1)[0].target.id, 'cottage');
});
