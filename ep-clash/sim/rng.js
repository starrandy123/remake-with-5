// mulberry32 (public-domain tiny PRNG by Tommy Ettinger): the sim's ONLY source of randomness, seeded per raid.
export function makeRng(seed) {
  let a = seed >>> 0;
  return {
    next() {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    get state() { return a; },
  };
}
