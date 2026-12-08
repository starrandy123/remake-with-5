// W1: the same replay twice gives the same hash; the sim has no wall clock and no unseeded randomness.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BASE, simDir, stripComments } from './helpers.mjs';
import { runReplay } from '../sim/replay.js';

const deploys = [];
for (let i = 0; i < 6; i++) deploys.push({ t: i * 15, type: 'brute', x: 3.5, z: 17.5 + i * 0.9 });
deploys.push({ t: 40, type: 'slinger', x: 3.5, z: 21.5 }, { t: 60, type: 'bulwark', x: 3.5, z: 14.5 }, { t: 80, type: 'breacher', x: 3.5, z: 25.5 });

test('W1 same replay twice gives the same end hash and the same events', () => {
  const a = runReplay({ base: BASE, seed: 7, deploys });
  const b = runReplay({ base: BASE, seed: 7, deploys });
  assert.equal(a.end.hash, b.end.hash, 'end hash differs between two runs of one replay');
  assert.deepEqual(a.events, b.events, 'event streams differ between two runs of one replay');
  assert.ok(a.events.length > 200, 'the replay must actually do something');
});

test('W1 the seed is the only input: another seed gives another raid', () => {
  const a = runReplay({ base: BASE, seed: 7, deploys });
  const c = runReplay({ base: BASE, seed: 8, deploys });
  assert.notEqual(a.end.hash, c.end.hash);
});

test('W1 the sim sources hold no Math.random, Date, performance or environment reads', () => {
  const bad = /Math\.random|\bDate\b|performance\.|process\.|require\(|crypto\.|setTimeout|setInterval|document\.|window\./;
  for (const f of readdirSync(simDir).filter((n) => n.endsWith('.js'))) {
    const code = stripComments(readFileSync(join(simDir, f), 'utf8'));
    assert.ok(!bad.test(code), `${f} reads a clock, randomness or the environment: ${code.match(bad)}`);
    assert.ok(!/from\s+['"]node:/.test(code), `${f} imports a node: module (the sim must run in a browser)`);
  }
});
