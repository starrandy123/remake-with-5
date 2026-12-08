// Generates sim/base.json (the Stiltwater layout, DESIGN section 8) from the coordinates below.
// The coordinates ARE the design; the JSON is what the sim and the tests read. Run: node tools/make_base.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const N = 40;

// terrain: a rounded island (superellipse, p = 3) of mud inside a ring of sand flats, water beyond
const terrain = [];
for (let z = 0; z < N; z++) {
  let row = '';
  for (let x = 0; x < N; x++) {
    const dx = Math.abs(x - 19.5), dz = Math.abs(z - 19.5);
    const sand = (dx / 18.2) ** 3 + (dz / 18.2) ** 3 <= 1;
    const mud = (dx / 14.4) ** 3 + (dz / 14.4) ** 3 <= 1;
    row += mud ? ',' : sand ? '.' : '~';
  }
  terrain.push(row);
}

const buildings = [
  // inside the inner ring
  ['hearth', 'hearth', 16, 18, 4, 4],
  ['lobber', 'lobber', 21, 18, 3, 3],
  // the band between the rings, one in each corner quarter
  ['watch_spire_nw', 'watch_spire', 11, 12, 3, 3],
  ['bolt_post_ne', 'bolt_post', 26, 12, 3, 3],
  ['watch_spire_sw', 'watch_spire', 11, 25, 3, 3],
  ['smokehouse_se', 'smokehouse', 26, 25, 3, 3],
  // outside the palisade
  ['bolt_post_w', 'bolt_post', 6, 18, 3, 3],
  ['cottage_w1', 'cottage', 6, 12, 3, 3],
  ['cottage_w2', 'cottage', 6, 24, 3, 3],
  ['net_loft_n1', 'net_loft', 13, 7, 3, 3],
  ['net_loft_n2', 'net_loft', 17, 7, 3, 3],
  ['salt_pan', 'salt_pan', 30, 7, 3, 3],
  ['cottage_e', 'cottage', 31, 18, 3, 3],
  ['cistern', 'cistern', 31, 24, 2, 2],
  ['boat_shed', 'boat_shed', 17, 31, 3, 3],
  ['smokehouse_s', 'smokehouse', 24, 31, 3, 3],
].map(([id, model, x, z, w, h]) => ({ id, model, x, z, w, h }));

// palisade segments, two tiles long. dir 'h' covers (x..x+1, z), 'v' covers (x, z..z+1)
const walls = [];
function ring(name, x0, z0, x1, z1, skip) {
  for (let x = x0; x <= x1; x += 2) for (const z of [z0, z1]) {
    const id = `${name}_${z === z0 ? 'n' : 's'}${x}`;
    if (!skip.includes(id)) walls.push({ id, x, z, len: 2, dir: 'h' });
  }
  for (let z = z0 + 1; z <= z1 - 1; z += 2) for (const x of [x0, x1]) {
    const id = `${name}_${x === x0 ? 'w' : 'e'}${z}`;
    if (!skip.includes(id)) walls.push({ id, x, z, len: 2, dir: 'v' });
  }
}
ring('in', 15, 16, 24, 23, []);            // INNER ring: sealed (holds the Hearth and the Lobber)
ring('out', 10, 11, 29, 28, ['out_n24']);  // OUTER ring: ONE two-tile gap on the north-east (tiles x24-25 at z11)

const ascii = terrain.map((r) => r.split(''));
const letter = { hearth: 'H', bolt_post: 'B', watch_spire: 'S', lobber: 'L', smokehouse: 'K', cottage: 'C', net_loft: 'N', boat_shed: 'T', cistern: 'W', salt_pan: 'P' };
for (const b of buildings) for (let z = b.z; z < b.z + b.h; z++) for (let x = b.x; x < b.x + b.w; x++) ascii[z][x] = letter[b.model];
for (const w of walls) for (let i = 0; i < w.len; i++) ascii[w.dir === 'h' ? w.z : w.z + i][w.dir === 'h' ? w.x + i : w.x] = '#';

const base = {
  name: 'Stiltwater',
  size: N,
  legend: '~ water | . sand flats (landing) | , mud island | # palisade | H hearth B bolt_post S watch_spire L lobber K smokehouse C cottage N net_loft T boat_shed W cistern P salt_pan | x east, z south (north = low z)',
  ascii: ascii.map((r) => r.join('')),
  terrain,
  buildings,
  walls,
};
const line = (o) => '  ' + JSON.stringify(o);
const out = '{\n' + [
  ` "name": ${JSON.stringify(base.name)},`, ` "size": ${N},`, ` "legend": ${JSON.stringify(base.legend)},`,
  ' "ascii": [\n' + base.ascii.map(line).join(',\n') + '\n ],',
  ' "terrain": [\n' + terrain.map(line).join(',\n') + '\n ],',
  ' "buildings": [\n' + buildings.map(line).join(',\n') + '\n ],',
  ' "walls": [\n' + walls.map(line).join(',\n') + '\n ]',
].join('\n') + '\n}\n';
writeFileSync(join(here, '..', 'sim', 'base.json'), out);
console.log(base.ascii.join('\n'));
console.log('buildings', buildings.length, 'walls', walls.length);
