// W2: a landing is refused inside the margin around buildings, on water, on the island, on a wall; nothing is spent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, createSim, RULES } from './helpers.mjs';

test('W2 refused inside one tile of a building, no troop lost, no army spent', () => {
  const sim = createSim({ base: BASE });
  // bolt_post_w occupies x6-8, z18-20; the sand tile x5 is 0.5 from it
  const r = sim.deploy('brute', 5.5, 19.5);
  assert.equal(r.ok, false); assert.equal(r.reason, 'margin');
  assert.equal(sim.snapshot().army.brute, RULES.troops.brute.army);
  assert.equal(sim.snapshot().troops.length, 0);
  assert.equal(sim.phase, 'scout', 'a refused tap must not start the battle clock');
  assert.deepEqual(sim.step(), [], 'a refusal raises no deploy event');
});

test('W2 allowed exactly at the margin, one tile out', () => {
  const sim = createSim({ base: BASE });
  const r = sim.deploy('brute', 5.0, 19.5);        // distance to the footprint = 1.0, not inside it
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('W2 refused on water, on the mud island, on a palisade tile, outside the map, and with no army left', () => {
  const sim = createSim({ base: BASE });
  assert.equal(sim.deploy('brute', 0.5, 0.5).reason, 'water');
  assert.equal(sim.deploy('brute', 19.5, 14.5).reason, 'island');   // mud between the rings
  assert.equal(sim.deploy('brute', 40.5, 19.5).reason, 'bounds');
  assert.equal(sim.deploy('nope', 3.5, 19.5).reason, 'type');
  for (let i = 0; i < 7; i++) assert.equal(sim.deploy('bulwark', 3.5, 19.5).ok, i < 4);
  assert.equal(sim.deploy('bulwark', 3.5, 19.5).reason, 'army');
});

test('W2 every building keeps a clear ring: sweep the whole map, no accepted landing within 1 tile of any building', () => {
  for (let ix = 0; ix < 80; ix++) for (let iz = 0; iz < 80; iz++) {
    const x = ix * 0.5 + 0.25, z = iz * 0.5 + 0.25;
    const sim = createSim({ base: BASE });
    const r = sim.deploy('brute', x, z);
    if (!r.ok) continue;
    for (const b of BASE.buildings) {
      const dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dz = Math.max(b.z - z, 0, z - (b.z + b.h));
      assert.ok(Math.hypot(dx, dz) >= 1 - 1e-9, `landing accepted at ${x},${z} inside the margin of ${b.id}`);
    }
  }
});
