# SUNNY SIDE UP: credits and sources (phase 1 and phase 2)
Credited in the reel and the description only: the original is "Throw An Egg Into Space" (Port Studioz, Roblox). Nothing of its look, names, pets or sounds is in this game.

| what | source | licence |
|---|---|---|
| three.js 0.187.0 (game/vendor/three, STACK.lock.json) | github.com/mrdoob/three.js | MIT |
| post-processing (EffectComposer, RenderPass, UnrealBloomPass, ShaderPass, OutputPass, MaskPass, Pass; CopyShader, LuminosityHighPassShader, OutputShader) | copied from three 0.187.0's own examples/jsm, from the same pinned release, copied from ep-clash's installed copy (no extra download) | MIT |
| GLTFLoader, BufferGeometryUtils | three 0.187.0 addons | MIT |
| ZzFX 1.4.0 (game/vendor/zzfx) | github.com/KilledByAPixel/ZzFX | MIT |
| Fredoka (game/assets/fonts) | Google Fonts | OFL |
| the models: Bo, egg, pad, train pad, pen, tower, satellite, balloon, blimp, moon, astro, dumbbell | OURS, written as forma sources in forma/assets/*.forma, built by forma-3d 0.4.5 (the same tool as "Sculta 0.4.6", renamed): `forma/build_all.sh` | the tool is GPL-3.0; its licence does not reach its output, the .forma sources and GLBs are ours |
| game/src/debris.js | OURS, from ep2-snipe/game/src/debris.js, restyled (the studded brick became an egg-shell shard) | ours |
| game/src/rng.js | OURS, ep2-snipe/game/src/rng.js (mulberry32), unchanged | ours |
| tools/player_walk.mjs, tools/walls_drive_the_player.py | OURS, shared with the other episodes' checks | ours |
| the eight pets (Pip, Ribbit, Dash, Wad, Lune, Orbit, Comet, Fizzle): forma/assets/pet_*.forma, built to game/assets/pet_*.glb | OURS, forma-3d 0.4.5 (`forma/build_all.sh`); every face is geometry (eye spheres, catch-light spheres, mouth tube, never a texture) | the tool is GPL-3.0; its licence does not reach its output |
| game/src/reveal.js (the hatch: roll, silhouette, rays, confetti, fill pop) | OURS, restyled from ep2-snipe/game/src/reveal.js: the roll-then-land cadence with a punch per value, the radial ray wedges (a canvas gradient, additive, turning) and the landing confetti. Nothing of Snipe's capsule, bricks or labels is in it. The dim, the silhouette, the rarity words, the clover, the fill pop and the pet hops are new | ours |
| game/src/pen.js (the pen economy), game/src/penview.js (slots, sign, pets standing in the pen) | OURS, the idea (a fixed pen, pets earn by rarity, a full pen swaps its weakest) from ep2-snipe/game/src/pen.js; rewritten for 7 slots and $/s | ours |
| game/src/odds.js (the odds), game/src/pets.js (the pets in three.js, their idle bob and personal move, the gold material) | OURS. Chance = weight x luck^exponent over the sum, so the shown "1 in N" is the real odds at that luck. The gold's reflections come from a tiny gradient room put through three's PMREMGenerator (no downloaded map) | ours |
| game/src/lineup.js, game/tools/*.mjs (look2, lineup_shot, film_hatch, weigh_play) | OURS, film and capture tools | ours |
| weight measurement | our own platform weighing kit (not in this repo), used as it is; game/tools/weigh_play.mjs is a script for the same kit that plays a whole throw first | ours |

## What is new code, and said so
- The altitude-keyed sky layers (game/src/zones.js, sky.js): one continuous world stacked by altitude, the camera and the egg climbing through it, so every item passes at the speed its depth gives (parallax). research/RESEARCH.md section 2 found no open example of this; it is written from three.js's perspective camera and instancing, nothing copied.
- The rest (the meter, the closed-form height, the trail shader, the HUD) is written for this game from the footage read in research/REFERENCE_READ.md; the numbers are DESIGNED (data/economy.json says so).
- Procedural pictures (checker grass, Earth, the crack decal, the gift-box label) are canvas code, ours. No AI-made image, model or video anywhere.

## Phase 2 numbers that are DESIGNED, said so
- data/pets.json: the odds weights come from the design's "base odds" (1/N each), normalised; luck exponents per rarity and the luck cap (40) are ours; earnings per pet are ours. The original's odds and rates are unknown.
- data/economy.json `hatch`: the dim steps (value x0.57 then x0.42) are measured from the original's frames (research/LOOK_READ.md); the timing of the roll (12 values in 1.8 s) is the design's.

## Not used, said so
- No music: Walzer is not on disk and a download needs the creator's yes. Sound is ZzFX only.

## The original, credited only
The comparison footage in the reel (two creators' videos of the original) is not in this repository; its titles, channels and links are in README.md. Nothing of it ships.
