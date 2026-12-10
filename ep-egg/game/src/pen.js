// The pen economy, pure. CREDIT: the idea (a fixed-size pen, pets earn by rarity, a full pen swaps its weakest) is from ep2_snipe/game/src/pen.js (ours); rewritten for this game's 7 slots and $/s.
export const earnOf = (pet) => pet.earn * (pet.gold ? 2 : 1);
export const rateOf = (pets) => pets.reduce((a, p) => a + earnOf(p), 0);
// add a pet; a full pen replaces its weakest (the lowest $/s, the oldest on a tie). Returns { slot, replaced }.
export function slotFor(pets, cap) {
  if (pets.length < cap) return pets.length;
  let w = 0; for (let i = 1; i < pets.length; i++) { const a = earnOf(pets[i]), b = earnOf(pets[w]); if (a < b || (a === b && pets[i].born < pets[w].born)) w = i; }
  return w;
}
export function addPet(pets, pet, cap) {
  const slot = slotFor(pets, cap), replaced = slot < pets.length ? pets[slot] : null; pets[slot] = pet; return { slot, replaced };
}
const SUF = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
export function fmtMoney(x) { x = Math.floor(x); for (const [v, s] of SUF) if (x >= v) return '$' + (x / v).toFixed(x / v >= 100 ? 0 : 2).replace(/\.?0+$/, '') + s; return '$' + x.toLocaleString('en-US'); }
export const fmtRate = (r) => { for (const [v, s] of SUF) if (r >= v) return '$' + (r / v).toFixed(1).replace(/\.0$/, '') + s + '/s'; return '$' + (Number.isInteger(r) ? r : r.toFixed(1)) + '/s'; };
