// W5 the Lobber cannot hit inside its 4-tile dead zone. W6 a ground-only defense ignores an air target.
// W7 splash hits two adjacent troops, not a third outside the radius.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mini, dummyRules, makeSim, RULES } from './helpers.mjs';

const lobberBase = () => mini({ buildings: [{ id: 'lob', model: 'lobber', x: 10, z: 10 }] });   // centre 11.5, 11.5
const shots = (h, id) => h.of('shot').filter((e) => e.src && e.src.id === id);

test('W5 a troop 3 tiles from the Lobber is never shot at', () => {
  const h = makeSim(lobberBase(), { rules: dummyRules() });
  assert.equal(h.sim.deploy('dummy', 14.5, 11.5).ok, true);       // 3.0 from the centre
  h.step(400);
  assert.equal(shots(h, 'lob').length, 0, 'the Lobber fired inside its dead zone');
  assert.equal(h.of('hit').length, 0);
});

test('W5 the same troop at 5 tiles is shot, and the dead zone ends at exactly 4', () => {
  let h = makeSim(lobberBase(), { rules: dummyRules() });
  h.sim.deploy('dummy', 16.5, 11.5);                              // 5.0
  h.step(400);
  assert.ok(shots(h, 'lob').length >= 3, 'the Lobber must fire every 5 s at a troop outside the dead zone');
  assert.equal(shots(h, 'lob')[0].kind, 'pot');
  h = makeSim(lobberBase(), { rules: dummyRules() });
  h.sim.deploy('dummy', 15.5, 11.5);                              // exactly 4.0: outside the dead zone
  h.step(60);
  assert.ok(shots(h, 'lob').length >= 1);
});

test('W5 the Lobber range is 11 tiles', () => {
  const h = makeSim(mini({ size: 40, buildings: [{ id: 'lob', model: 'lobber', x: 10, z: 10 }] }), { rules: dummyRules() });
  h.sim.deploy('dummy', 11.5 + 11.5, 11.5);                       // 11.5 away: out of range
  h.step(200);
  assert.equal(shots(h, 'lob').length, 0);
});

test('W6 a ground-only Bolt Post never shoots an air target; a Watch Spire does', () => {
  const post = makeSim(mini({ buildings: [{ id: 'post', model: 'bolt_post', x: 10, z: 10 }] }), { rules: dummyRules() });
  post.sim.deploy('gull', 16.5, 11.5); post.step(300);
  assert.equal(shots(post, 'post').length, 0, 'a ground-only defense shot an air target');
  const spire = makeSim(mini({ buildings: [{ id: 'spire', model: 'watch_spire', x: 10, z: 10 }] }), { rules: dummyRules() });
  spire.sim.deploy('gull', 16.5, 11.5); spire.step(300);
  assert.ok(shots(spire, 'spire').length >= 5);
  assert.ok(spire.of('hit').some((e) => e.dst.kind === 'troop' && e.dmg === RULES.defenses.watch_spire.dmg));
});

test('W6 the Bolt Post does shoot a ground troop in range (control)', () => {
  const post = makeSim(mini({ buildings: [{ id: 'post', model: 'bolt_post', x: 10, z: 10 }] }), { rules: dummyRules() });
  post.sim.deploy('dummy', 16.5, 11.5); post.step(300);
  assert.ok(shots(post, 'post').length >= 5);
});

test('W7 splash hits two adjacent troops and not a third outside the radius', () => {
  const h = makeSim(lobberBase(), { rules: dummyRules() });
  // A is the nearest to the Lobber, so it is the aim point; B is 1.0 from A (inside 1.5); C is 3 from A (outside)
  h.sim.deploy('dummy', 17.5, 11.5);    // id 1 = A, 6.0 from the Lobber
  h.sim.deploy('dummy', 18.5, 11.5);    // id 2 = B
  h.sim.deploy('dummy', 17.5, 14.5);    // id 3 = C: sqrt(0 + 9) = 3.0 from A, 6.7 from the Lobber (also in range)
  h.step(130);                          // the first pot lands, the second is in the air
  const hp = Object.fromEntries(h.sim.snapshot().troops.map((t) => [t.id, t.hp]));
  assert.equal(hp[1], 1e6 - 2 * RULES.defenses.lobber.dmg, 'A should have taken two pots');
  assert.equal(hp[2], hp[1], 'B (adjacent) must take the same splash');
  assert.equal(hp[3], 1e6, 'C (outside the radius) must be untouched');
});
