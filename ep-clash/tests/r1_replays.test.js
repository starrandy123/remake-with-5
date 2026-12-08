// R1: the two replays for the film. The planned raid earns three stars, the naive spread one or two. Replays are inputs only (t in ticks).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE, RULES, simDir } from './helpers.mjs';
import { runReplay } from '../sim/replay.js';

const load = (n) => JSON.parse(readFileSync(`${simDir}/replays/${n}.json`, 'utf8'));
const demo = load('demo_raid'), naive = load('naive_spread');
const run = (rp, seed = rp.seed) => runReplay({ base: BASE, seed, deploys: rp.deploys });

test('R1 replay files are inputs only and spend a legal army', () => {
  for (const rp of [demo, naive]) {
    assert.ok(Number.isInteger(rp.seed) && Array.isArray(rp.deploys));
    const used = {};
    for (const d of rp.deploys) { assert.ok(Number.isInteger(d.t) && d.t >= 0 && RULES.troops[d.type]); used[d.type] = (used[d.type] || 0) + RULES.troops[d.type].perTap; }
    for (const [k, n] of Object.entries(used)) assert.ok(n <= RULES.troops[k].army, `${k}: ${n} > ${RULES.troops[k].army}`);
    assert.equal(run(rp).refused.length, 0, 'no tap of a stored replay may be refused');
  }
});

test('R1 the planned raid: three stars, every building down, inside the clock, breachers spent on the inner ring', () => {
  const r = run(demo);
  assert.equal(r.end.stars, 3); assert.equal(r.end.pct, 100); assert.equal(r.end.reason, 'all_down');
  assert.ok(r.end.battleTicks < 3600 - 200, 'it must win with time to spare, not on the last tick');
  const blasts = r.events.filter((e) => e.type === 'blast');
  assert.ok(blasts.length >= 4, 'the Breachers go off');
  const innerOpened = r.events.filter((e) => e.type === 'wall_down' && e.id.startsWith('in_') && e.cause === 'blast');
  assert.ok(innerOpened.length >= 1, 'the Breachers must open the inner ring');
  assert.deepEqual(r.events.filter((e) => e.type === 'star').map((e) => e.kind).sort(), ['all', 'half', 'hearth']);
});

test('R1 the planned raid is not a one-seed fluke: seeds 1-8 all take the Hearth and at least 80 %', () => {
  for (let s = 1; s <= 8; s++) {
    const r = run(demo, s);
    assert.ok(r.end.stars >= 2 && r.end.pct >= 80, `seed ${s}: ${r.end.stars} stars ${r.end.pct} %`);
  }
});

test('R1 the naive spread earns one or two stars, never three, never none', () => {
  for (let s = 1; s <= 4; s++) { const r = run(naive, s); assert.ok(r.end.stars >= 1 && r.end.stars <= 2, `seed ${s}: ${r.end.stars}`); }
});

test('R1 both replays reproduce their own hash', () => {
  for (const rp of [demo, naive]) assert.equal(run(rp).end.hash, run(rp).end.hash);
});
