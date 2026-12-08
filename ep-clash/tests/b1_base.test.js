// B1: the Stiltwater base is what DESIGN section 8 says: 40x40, 16 buildings of the ten models, an inner ring SEALED, an outer arc with ONE
// two-tile gap on the north-east, everything on land, footprints equal to the rules table (the ONE source of sizes and hp).
import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE, RULES } from './helpers.mjs';

const N = BASE.size;
const wallTiles = (w) => Array.from({ length: w.len }, (_, i) => (w.dir === 'h' ? [w.x + i, w.z] : [w.x, w.z + i]));

function flood(start, blocked) {
  const seen = new Set([start.join(',')]); const q = [start];
  while (q.length) {
    const [x, z] = q.shift();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, k = nx + ',' + nz;
      if (nx < 0 || nz < 0 || nx >= N || nz >= N || seen.has(k) || blocked.has(k) || BASE.terrain[nz][nx] === '~') continue;
      seen.add(k); q.push([nx, nz]);
    }
  }
  return seen;
}
const wallSet = (prefix) => new Set(BASE.walls.filter((w) => w.id.startsWith(prefix)).flatMap(wallTiles).map((t) => t.join(',')));

test('B1 40x40, 16 buildings of the ten models, about fifty palisade segments', () => {
  assert.equal(N, 40); assert.equal(BASE.terrain.length, 40); assert.ok(BASE.terrain.every((r) => r.length === 40));
  assert.equal(BASE.buildings.length, 16);
  const models = {}; for (const b of BASE.buildings) models[b.model] = (models[b.model] || 0) + 1;
  assert.deepEqual(models, { hearth: 1, lobber: 1, watch_spire: 2, bolt_post: 2, smokehouse: 2, cottage: 3, net_loft: 2, salt_pan: 1, cistern: 1, boat_shed: 1 });
  assert.ok(BASE.walls.length >= 40 && BASE.walls.length <= 60, 'walls: ' + BASE.walls.length);
  assert.ok(BASE.walls.every((w) => w.len === 2));
  assert.equal(BASE.ascii.length, 40);
});

test('B1 footprints equal the rules table, everything stands on land, nothing overlaps', () => {
  const used = new Map();
  for (const b of BASE.buildings) {
    assert.deepEqual([b.w, b.h], [RULES.buildings[b.model].w, RULES.buildings[b.model].h], b.id + ' footprint');
    for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) {
      assert.notEqual(BASE.terrain[z][x], '~', b.id + ' stands in water');
      assert.ok(!used.has(x + ',' + z), `${b.id} overlaps ${used.get(x + ',' + z)}`); used.set(x + ',' + z, b.id);
    }
  }
  for (const w of BASE.walls) for (const [x, z] of wallTiles(w)) {
    assert.notEqual(BASE.terrain[z][x], '~', w.id + ' in water');
    assert.ok(!used.has(x + ',' + z), `${w.id} overlaps ${used.get(x + ',' + z)}`); used.set(x + ',' + z, w.id);
  }
  const hearth = BASE.buildings.find((b) => b.model === 'hearth');
  assert.ok(Math.abs(hearth.x + 2 - 20) <= 4 && Math.abs(hearth.z + 2 - 20) <= 4, 'the Hearth is at the centre');
});

test('B1 the INNER ring is sealed: nothing can walk from the Hearth to the outside without a wall falling', () => {
  const hearth = BASE.buildings.find((b) => b.model === 'hearth');
  const blocked = new Set(BASE.walls.flatMap(wallTiles).map((t) => t.join(',')));
  for (const b of BASE.buildings) for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(x + ',' + z);
  const reach = flood([hearth.x, hearth.z + hearth.h], blocked);       // the tile south of the Hearth
  assert.ok(reach.size > 10 && reach.size < 80, 'the sealed pocket is small: ' + reach.size);
  assert.ok(![...reach].some((k) => { const [x] = k.split(',').map(Number); return x < 15 || x > 24; }), 'the inner pocket leaks');
  assert.ok(!reach.has('0,0') && !reach.has('3,19'));
});

test('B1 the OUTER arc has exactly ONE two-tile gap, on the north-east, and it is the only way in', () => {
  const outer = BASE.walls.filter((w) => w.id.startsWith('out_'));
  // a full ring of 10 + 10 + 8 + 8 = 36 segments, one missing
  assert.equal(outer.length, 35);
  const wallsOutIn = new Set([...wallSet('out_'), ...wallSet('in_')]);
  const blocked = new Set(wallsOutIn);
  for (const b of BASE.buildings) for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) blocked.add(x + ',' + z);
  const reach = flood([3, 19], blocked);                                  // from the west flats
  assert.ok(reach.has('24,12') && reach.has('25,12'), 'the gap tiles must lead into the band between the rings');
  assert.ok(reach.has('11,15'), 'the whole band is reachable through the gap');
  assert.ok(!reach.has('20,19'), 'the inner pocket stays sealed');
  // close the gap: the band is no longer reachable from outside
  const gap = ['24,11', '25,11']; for (const g of gap) blocked.add(g);
  const reach2 = flood([3, 19], blocked);
  assert.ok(!reach2.has('24,12') && !reach2.has('11,15'), 'with the gap closed the outer ring must be a full seal');
  const [gx, gz] = [24.5, 11]; assert.ok(gx > 20 && gz < 20, 'north-east');
});
