// E1: EasyStar.js 0.4.4 is vendored (MIT, licence kept), imports as an ES module, and in sync mode one calculate() finishes the search.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import EasyStar from '../vendor/easystarjs/easystar.mjs';
import { mini, makeSim } from './helpers.mjs';

const vendor = join(dirname(fileURLToPath(import.meta.url)), '..', 'vendor', 'easystarjs');

test('E1 the vendored package carries its licence and version record', () => {
  assert.ok(/MIT License/.test(readFileSync(join(vendor, 'LICENSE'), 'utf8')));
  const v = readFileSync(join(vendor, 'VERSION.txt'), 'utf8');
  assert.ok(/easystarjs 0\.4\.4/.test(v) && /sha256 [0-9a-f]{64}/.test(v) && /heap 0\.2\.6/.test(v));
  assert.ok(existsSync(join(vendor, 'easystar-0.4.4.js')));
});

test('E1 sync mode: one calculate() call finishes a whole 40x40 search, diagonals on, corners not cut', () => {
  const g = Array.from({ length: 40 }, () => Array(40).fill(0));
  for (let z = 0; z < 39; z++) g[z][20] = 1;                                  // a long wall with one opening at the bottom
  const e = new EasyStar.js(); e.enableSync(); e.enableDiagonals(); e.disableCornerCutting();
  e.setGrid(g); e.setAcceptableTiles([0]); e.setIterationsPerCalculation(Number.MAX_VALUE);
  let path; e.findPath(2, 2, 38, 2, (p) => { path = p; });
  e.calculate();
  assert.ok(path && path.length > 40, 'the path must come back from ONE calculate()');
  assert.ok(path.some((p) => p.y === 39), 'it goes round the wall through the opening');
  for (let i = 1; i < path.length; i++) {            // no step cuts a blocked corner
    const a = path[i - 1], b = path[i];
    if (a.x !== b.x && a.y !== b.y) assert.equal(g[a.y][b.x] + g[b.y][a.x], 0, 'corner cut at ' + JSON.stringify(a));
  }
});

test('E1 the sim gets its path in the same tick as the landing is acted on (no async wait)', () => {
  const h = makeSim(mini({ buildings: [{ id: 'c', model: 'cottage', x: 14, z: 10 }] }));
  h.sim.deploy('brute', 3.5, 11.5);
  h.step(1);
  const p = h.of('path').filter((e) => e.troop === 1);
  assert.equal(p.length, 1, 'the first step after a landing must carry the troop\'s path');
  assert.ok(p[0].len > 5);
  assert.ok(h.sim.snapshot().troops[0].x > 3.5, 'and the troop is already moving');
});
