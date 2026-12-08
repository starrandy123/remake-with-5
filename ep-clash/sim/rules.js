// STILTWATER RAID - the ONE source of every number (DESIGN.md section 7). Pure data, no logic.
// All values are OURS: first tuning, ratios from the public feel sources in FEASIBILITY.md section 1, none of them
// any other game's numbers. Re-measured against footage; changes are noted on the line they change.
// TUNED 7 Dec (OURS, the sim author): DESIGN section 7's first numbers gave a NAIVE spread three stars in 36 s (the raiders' damage
// is ~15x what five defenses can answer). The raiders keep the DESIGN ratios; the village got tougher: every building's hit
// points x3.75 (hearth 7500 ...) and every defense's damage x1.25 (30 / 35 / 50). Palisade segments stay 900. With that, a
// naive spread earns 0-2 stars and the planned raid (replays/demo_raid.json) three: measured by tests/r1_replays.test.js.
// Units: tile = 1 world unit. Speeds in tiles/s, ranges in tiles, times in seconds (converted to ticks by the sim).

export const RULES = {
  hz: 20,                 // fixed sim ticks per second
  scoutSeconds: 30,       // scouting clock before the battle starts by itself
  battleSeconds: 180,     // battle clock, from the first landing (or scout end)
  deploy: {
    margin: 1.0,          // no landing within this many tiles of a building's footprint (or on one)
    landable: ['.'],      // terrain chars you may land on: '.' sand flats. ',' mud (the island) and '~' water are refused
  },
  pathing: {
    wallCost: 12,         // OURS: tile cost of a wall tile (a plain tile = 1): a detour of ~11 tiles beats hacking a wall
    diagonals: true,
    cornerCutting: false,
  },
  // raiders: hp, dmg per hit, every (s), range, speed, perTap, army (how many you bring)
  troops: {
    brute:    { hp: 110, dmg: 22, every: 1.0, range: 0.6, speed: 1.6, perTap: 3, army: 21, prefers: 'nearest', air: false },
    slinger:  { hp: 44,  dmg: 18, every: 1.0, range: 3.5, speed: 2.4, perTap: 3, army: 21, prefers: 'nearest', air: false,
                projectile: { kind: 'stone', speed: 16 } },
    bulwark:  { hp: 900, dmg: 48, every: 2.0, range: 1.0, speed: 1.2, perTap: 1, army: 4,  prefers: 'defenses', air: false },
    breacher: { hp: 50,  dmg: 30, every: 0,   range: 0.6, speed: 2.4, perTap: 1, army: 6,  prefers: 'wall', air: false,
                blast: { wallMult: 40, splash: 1.5, splashWallFactor: 0.5 } },   // splashWallFactor 0.5 = OURS: a blast opens its own
                                                                                 // segment, only dents the neighbours
  },
  // defenses: hit points live with the buildings below. every in seconds. projectile speed in tiles/s.
  defenses: {
    bolt_post:   { dmg: 30, every: 0.8, range: 9,  deadZone: 0, ground: true, air: false, splash: 0,   projectile: { kind: 'harpoon', speed: 30 } },
    watch_spire: { dmg: 35, every: 1.0, range: 10, deadZone: 0, ground: true, air: true,  splash: 0,   projectile: { kind: 'dart',    speed: 26 } },
    lobber:      { dmg: 50, every: 5.0, range: 11, deadZone: 4, ground: true, air: false, splash: 1.5, projectile: { kind: 'pot',     speed: 9  } },
  },
  // hit points of every non-wall model (DESIGN x3.75, see the tuning note above); the footprint here must equal base.json (wall B1 checks it)
  buildings: {
    hearth:     { hp: 7500, w: 4, h: 4 },
    bolt_post:  { hp: 2250, w: 3, h: 3 },
    watch_spire:{ hp: 2250, w: 3, h: 3 },
    lobber:     { hp: 2250, w: 3, h: 3 },
    smokehouse: { hp: 1700, w: 3, h: 3 },
    cottage:    { hp: 1500, w: 3, h: 3 },
    net_loft:   { hp: 1300, w: 3, h: 3 },
    boat_shed:  { hp: 1900, w: 3, h: 3 },
    cistern:    { hp: 1100,  w: 2, h: 2 },
    salt_pan:   { hp: 950,  w: 3, h: 3 },
  },
  wall: { hp: 900 },        // one palisade segment (two tiles long); walls never count for razed %
  stars: { half: 50 },      // star 1 at >= 50 % razed, star 2 when the Hearth falls, star 3 at 100 %
  hearthModel: 'hearth',
  deadLingerTicks: 20,      // a fallen raider stays in the snapshot this long (for the renderer's tumble)
  maxReplayTicks: 20000,
};

export default RULES;
