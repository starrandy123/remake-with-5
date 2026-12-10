// The odds, pure (no DOM, no three): which pet an egg holds, and the "1 in N" shown for it. Chance(pet) = weight x luck^luckExp[rarity], over the sum; the shown N is 1/chance, so it is the real odds at that luck.
// DESIGN.md section 5/6; the table is data/pets.json. Plant `flatodds`: every pet is equally likely and luck does nothing.
export function table(D, luck, aboveMoon, plant) {
  luck = Math.min(luck, D.luckCap || Infinity); const rows = D.pets.filter((p) => !p.minAlt || aboveMoon).map((p) => ({ id: p.id, rarity: p.rarity, w: plant === 'flatodds' ? 1 : (1 / p.baseN) * Math.pow(Math.max(1, luck), D.luckExp[p.rarity]) }));
  const z = rows.reduce((a, r) => a + r.w, 0); rows.forEach((r) => { r.p = r.w / z; r.n = Math.max(2, Math.round(1 / r.p)); }); return rows;
}
// one egg: the first draw is the gold mutation (1 in 20), the second picks the pet
export function roll(D, rng, luck, aboveMoon, plant) {
  const gold = rng() < D.gold.p, rows = table(D, luck, aboveMoon, plant), u = rng(); let a = 0, pick = rows[rows.length - 1];
  for (const r of rows) { a += r.p; if (u < a) { pick = r; break; } }
  return { id: pick.id, rarity: pick.rarity, p: pick.p, n: pick.n, gold };
}
export const hatchSeed = (seed, throwIndex) => ((seed >>> 0) * 1000 + throwIndex + 1) >>> 0;
// the word and colour a rolling "1 in N" shows while it spins (the band the N falls in)
export function rarityOfN(D, n) { let k = 'common'; for (const [key, r] of Object.entries(D.rarities)) if (n >= r.band) k = key; return k; }
// the 12 values the roll shows, slowing; the last is the real one. Distinct, log-spread, drawn from the rng.
export function rollValues(D, rng, finalN, count = 12) {
  const vals = []; const seen = new Set([finalN]);
  while (vals.length < count - 1) { const n = Math.max(2, Math.round(Math.exp(Math.log(2) + rng() * (Math.log(3000) - Math.log(2))))); if (!seen.has(n)) { seen.add(n); vals.push(n); } }
  vals.push(finalN); return vals;
}
export const rollTimes = (count = 12, dur = 1.8) => Array.from({ length: count }, (_, k) => dur * (1 - Math.pow(1 - k / (count - 1), 2.2)));   // the first at 0, the last at dur: gaps grow
