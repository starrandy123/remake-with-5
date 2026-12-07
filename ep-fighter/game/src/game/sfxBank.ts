/**
 * The sound bank (round 4B): every sound of the game is a row of ZzFX parameters (https://github.com/KilledByAPixel/ZzFX, MIT, vendored at v2.29 in
 * vendor/zzfx/). The rows are OURS (written for this game, not the demo's presets and nothing from the base's Kenney samples): the parameters are
 *   [volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise,
 *    modulation, bitCrush, delay, sustainVolume, decay]      (shape 0 sine, 1 triangle, 2 saw, 3 tan, 4 noise)
 * Volumes are kept at or under 1.5 and the engine multiplies the master by 0.3, so a row never clips (wall SND synthesises every row and reads its peak).
 * A fighter's cry and the base's music are gone: a hit, a swing and a landing are the whole mix.
 */
export type ZzfxRow = readonly number[];

export const BANK = {
  // ---- hits, by strength ----
  hit_light: [1, 0.05, 240, 0, 0.01, 0.07, 4, 1.4, -12, 0, 0, 0, 0, 0.5, 0, 0, 0, 0.6, 0.02],
  hit_mid: [1.2, 0.05, 160, 0, 0.02, 0.12, 4, 1.8, -8, 0, 0, 0, 0, 0.55, 0, 0.05, 0, 0.65, 0.03],
  hit_heavy: [1.5, 0.05, 90, 0, 0.03, 0.22, 4, 2.2, -6, 0, 0, 0, 0, 0.65, 0, 0.12, 0, 0.7, 0.05],
  // ---- a whoosh per weapon ----
  whoosh_unarmed: [0.4, 0.1, 460, 0.01, 0.02, 0.08, 4, 1, 28, 6, 0, 0, 0, 2.2, 0, 0, 0, 0.5, 0.01],
  whoosh_cleaver: [0.55, 0.1, 340, 0.02, 0.04, 0.13, 4, 1, 24, 5, 0, 0, 0, 1.8, 0, 0, 0, 0.55, 0.01],
  whoosh_mallet: [0.75, 0.1, 190, 0.05, 0.07, 0.2, 4, 1, 12, 3, 0, 0, 0, 1.4, 0, 0, 0, 0.6, 0.02],
  // ---- the world ----
  pickup: [0.8, 0, 520, 0.01, 0.06, 0.14, 0, 1, 0, 0, 220, 0.05, 0, 0, 0, 0, 0, 0.8, 0.01],
  throw: [0.85, 0.05, 210, 0.01, 0.05, 0.16, 3, 1, 22, 2, 0, 0, 0, 0.3, 0, 0, 0, 0.6, 0.01],
  plant: [0.8, 0.05, 140, 0, 0.03, 0.2, 1, 1.3, -10, 0, 0, 0, 0, 0.2, 0, 0, 0.04, 0.7, 0.02],
  land: [0.7, 0.1, 110, 0, 0.02, 0.1, 4, 1, -6, 0, 0, 0, 0, 0.7, 0, 0, 0, 0.6, 0.01],
  land_heavy: [1.1, 0.05, 70, 0, 0.04, 0.26, 4, 2, -5, 0, 0, 0, 0, 0.7, 0, 0.08, 0.03, 0.7, 0.04],
  ko: [1.4, 0.05, 62, 0.02, 0.3, 0.55, 3, 3, -1.4, 0, 0, 0, 0, 0.35, 0, 0.12, 0.12, 0.65, 0.06],
  respawn: [0.8, 0, 300, 0.02, 0.1, 0.25, 0, 1, 8, 0, 160, 0.1, 0, 0, 0, 0, 0, 0.8, 0.02],
  dodge: [0.5, 0.1, 380, 0.01, 0.03, 0.1, 4, 1, 14, 0, 0, 0, 0, 1.2, 0, 0, 0, 0.5, 0.01],
  jump: [0.55, 0.05, 260, 0.01, 0.04, 0.1, 0, 1, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0.7, 0.01],
  air_jump: [0.6, 0.05, 340, 0.01, 0.04, 0.14, 0, 1, 20, 0, 100, 0.04, 0, 0, 0, 0, 0, 0.7, 0.01],
  chase_dodge: [0.7, 0.05, 520, 0.01, 0.05, 0.16, 1, 1, 30, 4, 140, 0.04, 0.05, 0.1, 0, 0, 0.02, 0.7, 0.01],
  air_jump_granted: [0.6, 0, 700, 0.01, 0.05, 0.16, 0, 1, 0, 0, 260, 0.06, 0, 0, 0, 0, 0, 0.75, 0.01],
  dash_jump: [0.7, 0.05, 280, 0.01, 0.05, 0.14, 4, 1, 40, 6, 0, 0, 0, 1.1, 0, 0, 0, 0.6, 0.01],
  shield: [0.7, 0.05, 420, 0.01, 0.05, 0.14, 1, 1, 0, 0, 0, 0, 0, 0.1, 40, 0, 0, 0.7, 0.01],
  clank: [0.9, 0.05, 780, 0, 0.02, 0.18, 1, 1.2, -30, 0, 0, 0, 0, 0.1, 80, 0.1, 0, 0.6, 0.01],
  // ---- the match: 3, 2, 1, GO and the end ----
  count_3: [1, 0, 330, 0.01, 0.08, 0.14, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.01],
  count_2: [1, 0, 392, 0.01, 0.08, 0.14, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.01],
  count_1: [1, 0, 494, 0.01, 0.08, 0.14, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.01],
  go: [1.3, 0, 660, 0.01, 0.22, 0.34, 1, 1, 0, 0, 330, 0.09, 0, 0, 0, 0, 0.02, 0.85, 0.02],
  victory: [1, 0, 440, 0.02, 0.3, 0.5, 1, 1, 0, 0, 220, 0.15, 0.2, 0, 0, 0, 0.1, 0.8, 0.04],
  ready: [0.9, 0, 520, 0.01, 0.06, 0.16, 1, 1, 0, 0, 180, 0.06, 0, 0, 0, 0, 0, 0.8, 0.01],
  // ---- the menus ----
  menu_move: [0.5, 0, 600, 0, 0.01, 0.05, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0],
  menu_confirm: [0.7, 0, 720, 0, 0.04, 0.12, 1, 1, 0, 0, 240, 0.05, 0, 0, 0, 0, 0, 0.8, 0.01],
  menu_back: [0.6, 0, 400, 0, 0.03, 0.1, 1, 1, -20, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.01],
  // ---- a sound per signature (DESIGN 13): bright and quick for Wren, heavy for Hob, each its own voice ----
  "sig:wren-cleaver:up_smash": [1.0, 0.04, 330, 0.01, 0.1, 0.22, 2, 1, 40, 6, 120, 0.07, 0, 0.3, 0, 0, 0, 0.7, 0.02],           // UPDRAFT: a rising saw
  "sig:wren-cleaver:forward_smash": [1.0, 0.04, 420, 0.01, 0.07, 0.24, 4, 1, 26, 4, 0, 0, 0, 1.6, 0, 0, 0.02, 0.6, 0.01],        // GALE CUT: wind
  "sig:wren-cleaver:down_smash": [1.0, 0.04, 380, 0.01, 0.12, 0.26, 4, 1, 10, 2, 0, 0, 0.09, 1.2, 0, 0, 0, 0.65, 0.02],          // WHIRL: a repeating swirl
  "sig:hob-cleaver:up_smash": [1.2, 0.04, 150, 0.02, 0.1, 0.3, 2, 1.4, 14, 0, 0, 0, 0, 0.5, 0, 0.05, 0, 0.7, 0.03],              // OVERHEAD CHOP
  "sig:hob-cleaver:forward_smash": [1.3, 0.04, 110, 0.01, 0.08, 0.34, 2, 1.8, -8, 0, 0, 0, 0, 0.6, 0, 0.08, 0, 0.7, 0.03],       // RUST CLEAVE: a low grind
  "sig:hob-cleaver:down_smash": [1.3, 0.04, 85, 0.02, 0.1, 0.4, 3, 2, -6, 0, -40, 0.1, 0, 0.7, 0, 0.1, 0.05, 0.65, 0.04],       // RIFT: a deep crack
  "sig:wren-mallet:up_smash": [1.0, 0.04, 260, 0.02, 0.14, 0.26, 1, 1, 16, 0, 0, 0, 0.11, 0.2, 0, 0, 0, 0.7, 0.02],              // PINWHEEL: a whirr
  "sig:wren-mallet:forward_smash": [1.2, 0.04, 540, 0.01, 0.14, 0.4, 1, 1, -14, 0, 300, 0.05, 0, 0.1, 30, 0, 0.04, 0.8, 0.02],  // SUNBURST: a bright burst
  "sig:wren-mallet:down_smash": [1.1, 0.04, 200, 0.01, 0.08, 0.3, 3, 1, 22, 0, -60, 0.12, 0, 0.5, 0, 0.05, 0.03, 0.65, 0.03],   // TUMBLE SMASH
  "sig:hob-mallet:up_smash": [1.3, 0.04, 120, 0.03, 0.12, 0.36, 2, 1.5, 30, 3, 0, 0, 0, 0.4, 0, 0.08, 0, 0.7, 0.03],             // SKYBREAKER: a huge upward swing
  "sig:hob-mallet:forward_smash": [1.5, 0.04, 58, 0.01, 0.12, 0.6, 4, 2.5, -4, 0, 0, 0, 0, 0.8, 0, 0.18, 0.08, 0.7, 0.06],       // GROUNDBREAKER: the biggest thud
  "sig:hob-mallet:down_smash": [1.3, 0.04, 100, 0.02, 0.16, 0.42, 3, 1.6, 0, 0, 0, 0, 0.12, 0.6, 0, 0.1, 0, 0.65, 0.04],        // QUAKE SPIN: a heavy rumble
  "sig:wren:up_smash": [0.9, 0.04, 440, 0.01, 0.06, 0.18, 1, 1, 50, 8, 0, 0, 0, 0.1, 0, 0, 0, 0.7, 0.01],                         // BACKFLIP KICK
  "sig:wren:forward_smash": [0.9, 0.04, 360, 0.01, 0.07, 0.2, 4, 1, 34, 0, 0, 0, 0.08, 0.9, 0, 0, 0, 0.6, 0.01],                 // SPINNING HOOK KICK
  "sig:wren:down_smash": [0.9, 0.04, 300, 0.01, 0.1, 0.22, 3, 1, 18, 0, 0, 0, 0.07, 0.5, 0, 0, 0, 0.65, 0.01],                   // BREAKDANCE SPIN
  "sig:hob:up_smash": [1.1, 0.04, 170, 0.01, 0.07, 0.22, 2, 1.2, 36, 4, 0, 0, 0, 0.4, 0, 0.04, 0, 0.7, 0.02],                    // RISING UPPERCUT
  "sig:hob:forward_smash": [1.2, 0.04, 130, 0.04, 0.2, 0.3, 4, 1.4, 10, 0, 0, 0, 0.1, 1.1, 0, 0.06, 0, 0.7, 0.03],                // SHOULDER CHARGE: a rushing
  "sig:hob:down_smash": [1.4, 0.04, 75, 0.01, 0.1, 0.5, 3, 2.2, -5, 0, 0, 0, 0, 0.7, 0, 0.14, 0.06, 0.7, 0.05],                  // STOMP: a flat boom
  // ---- recovery and ground pound, by weapon ----
  "rec:unarmed": [0.7, 0.05, 300, 0.01, 0.12, 0.2, 1, 1, 34, 4, 0, 0, 0.09, 0.1, 0, 0, 0, 0.7, 0.01],
  "rec:cleaver": [0.8, 0.05, 380, 0.01, 0.16, 0.24, 2, 1, 30, 4, 0, 0, 0.07, 0.2, 0, 0, 0, 0.7, 0.01],
  "rec:mallet": [0.9, 0.05, 220, 0.02, 0.18, 0.28, 2, 1.3, 20, 2, 0, 0, 0.1, 0.3, 0, 0.04, 0, 0.7, 0.02],
  "pound:unarmed": [0.7, 0.05, 520, 0.01, 0.1, 0.18, 4, 1, -40, -2, 0, 0, 0, 1.4, 0, 0, 0, 0.6, 0.01],
  "pound:cleaver": [0.8, 0.05, 600, 0.01, 0.12, 0.2, 4, 1, -46, -2, 0, 0, 0, 1.2, 0, 0, 0, 0.6, 0.01],
  "pound:mallet": [0.9, 0.05, 420, 0.02, 0.14, 0.24, 4, 1.2, -36, -2, 0, 0, 0, 1.0, 0, 0.04, 0, 0.65, 0.02],
} as const satisfies Record<string, ZzfxRow>;
export type SoundId = keyof typeof BANK;

/** The 18 signature heavies (DESIGN 13), each with its own row. */
export const SIGNATURE_IDS = (Object.keys(BANK) as SoundId[]).filter((k) => k.startsWith("sig:"));
