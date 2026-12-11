# SUNNY SIDE UP: credits and sources (phase 1 and phase 2)
Credited in the reel and the description only: the original is "Throw An Egg Into Space" (Port Studioz, Roblox). Nothing of its look, names, pets or sounds is in this game.

| what | source | licence |
|---|---|---|
| three.js 0.187.0 (game/vendor/three, STACK.lock.json) | github.com/mrdoob/three.js | MIT |
| post-processing (EffectComposer, RenderPass, UnrealBloomPass, ShaderPass, OutputPass, MaskPass, Pass; CopyShader, LuminosityHighPassShader, OutputShader) | copied from three 0.187.0's own examples/jsm, from the same pinned release already on disk in ep_clash/node_modules (no download) | MIT |
| three.quarks 0.17.1 + quarks.core 0.17.1 (game/vendor/quarks: the release burst and the shed sparkles) | github.com/Alchemist0823/three.quarks; the pinned, licensed copy the proven-stack already vendors (`proven-stack/examples/painted-ronin/vendor/quarks/`, copied from disk, not downloaded; its LICENSE files and STACK.lock.json sit beside it) | MIT |
| GLTFLoader, BufferGeometryUtils | three 0.187.0 addons | MIT |
| ZzFX 1.4.0 (game/vendor/zzfx) | github.com/KilledByAPixel/ZzFX | MIT |
| Fredoka (game/assets/fonts) | Google Fonts | OFL |
| the models: Bo, egg, pad, train pad, pen, tower, satellite, balloon, blimp, moon, astro, dumbbell | OURS, written as forma sources in forma/assets/*.forma, built by forma-3d 0.4.5 (the same tool as "Sculta 0.4.6", renamed): `forma/build_all.sh` | the tool is GPL-3.0; its licence does not reach its output, the .forma sources and GLBs are ours |
| game/src/debris.js | OURS, from ep2_snipe/game/src/debris.js, restyled (the studded brick became an egg-shell shard) | ours |
| game/src/rng.js | OURS, ep2_snipe/game/src/rng.js (mulberry32), unchanged | ours |
| player_walk.mjs, walls_drive_the_player.py | OURS, remake5/tools | ours |
| the eight pets (Pip, Ribbit, Dash, Wad, Lune, Orbit, Comet, Fizzle): forma/assets/pet_*.forma, built to game/assets/pet_*.glb | OURS, forma-3d 0.4.5 (`forma/build_all.sh`); every face is geometry (eye spheres, catch-light spheres, mouth tube, never a texture) | the tool is GPL-3.0; its licence does not reach its output |
| game/src/reveal.js (the hatch: roll, silhouette, rays, confetti, fill pop) | OURS, restyled from ep2_snipe/game/src/reveal.js: the roll-then-land cadence with a punch per value, the radial ray wedges (a canvas gradient, additive, turning) and the landing confetti. Nothing of Snipe's capsule, bricks or labels is in it. The dim, the silhouette, the rarity words, the clover, the fill pop and the pet hops are new | ours |
| game/src/pen.js (the pen economy), game/src/penview.js (slots, sign, pets standing in the pen) | OURS, the idea (a fixed pen, pets earn by rarity, a full pen swaps its weakest) from ep2_snipe/game/src/pen.js; rewritten for 7 slots and $/s | ours |
| game/src/odds.js (the odds), game/src/pets.js (the pets in three.js, their idle bob and personal move, the gold material) | OURS. Chance = weight x luck^exponent over the sum, so the shown "1 in N" is the real odds at that luck. The gold's reflections come from a tiny gradient room put through three's PMREMGenerator (no downloaded map) | ours |
| game/src/lineup.js, game/tools/*.mjs (look2, lineup_shot, film_hatch, weigh_play) | OURS, film and capture tools | ours |
| weight measurement | <ports_src>/_kit/weigh.mjs through _kit/drive.mjs with _kit/weigh_tally.js (our own kit), used as it is; game/tools/weigh_play.mjs is a script for the same kit that plays a whole throw first | ours |
| game/src/setpieces.js (round 4: the black hole, the plasma sphere, the orb field, the checker sphere, the block sun) and the Kaleido's fly-through in zones.js | OURS. Techniques named in research/SETPIECES_SOURCES.md: Musgrave's ridged noise (1994), Schlick's fresnel (1994), the James et al. black-hole construction (2015, drawn flat), a lat-long checker, a voxelised sphere shell; noise from glsl.js (Gustavson/McEwan, MIT). No download, no texture. | ours; techniques published |

## What is new code, and said so
- The altitude-keyed sky layers (game/src/zones.js, sky.js): one continuous world stacked by altitude, the camera and the egg climbing through it, so every item passes at the speed its depth gives (parallax). research/RESEARCH.md section 2 found no open example of this; it is written from three.js's perspective camera and instancing, nothing copied.
- The rest (the meter, the closed-form height, the trail shader, the HUD) is written for this game from the footage read in research/REFERENCE_READ.md; the numbers are DESIGNED (data/economy.json says so).
- Procedural pictures (checker grass, Earth, the crack decal, the gift-box label) are canvas code, ours. No AI-made image, model or video anywhere.

## Phase 2 numbers that are DESIGNED, said so
- data/pets.json: the odds weights come from the design's "base odds" (1/N each), normalised; luck exponents per rarity and the luck cap (40) are ours; earnings per pet are ours. The original's odds and rates are unknown.
- data/economy.json `hatch`: the dim steps (value x0.57 then x0.42) are measured from the original's frames (research/LOOK_READ.md); the timing of the roll (12 values in 1.8 s) is the design's.

## Not used, said so
- No music: Walzer is not on disk and a download needs the owner's yes. Sound is ZzFX only.

## The vfx and legs round (10 Dec 2026, on his word: "The vfx is terrible on our end and the character legs need better work")
- The burst (game/src/fx.js `makeBurst`) is three.quarks: stretched additive streaks, a core glow, a ground shock ring, sparkle specks; turf cubes and dirt chunks are our debris.js. The trail (`makeTrail`) is five thin additive ribbons plus a white core in our own shader, NOT quarks' Trail mode: a quarks trail keeps the emitter's world-space history and the camera rides the egg, so its on-screen length would follow the climb's speed; the sparkles it sheds are quarks. Research: research/VFX_AND_LEGS_SOURCES.md.
- Bo's legs (forma/assets/bo.forma, ours): thigh, knee, shin, sock, sneaker and sole as separate parts; knee and ankle pivots in game/src/bo.js; the wind-up and the drive are keyed in code.
- game/tools/edge.mjs and the release_burst wall's constant (the original's burst frame, measured once) are ours; the original's footage is read for timing, staging and colour only, never copied into the game.

## The whole-frame world (10 Dec 2026, "Literally you must reproduce all we see in the video frame at high quality!")
- game/src/city.js (ours): the towers, window sheets and truss lattices; three.js `mergeGeometries` (MIT). game/src/zones_world.js, game/src/glsl.js: block clouds, airliner, saucers, planet horizon, plasma web, The Kaleido, Dead Pixel (ours).
- GLSL written out from the published algorithms: 3D simplex noise (Ian McEwan / Ashima Arts and Stefan Gustavson, "webgl-noise", MIT, github.com/ashima/webgl-noise); Worley cellular noise (Steven Worley 1996; Stefan Gustavson's cellular noise, MIT); Dave Hoskins' "Hash without Sine" (MIT); Sam Hocevar's HSV to RGB (WTFPL). Full notes: research/WHOLE_FRAME_WORLD_SOURCES.md.
- fx.js: the dome of arcs (`makeArcs`), the blocky trail column, the speed streaks, the puff and the sparkle fountain are ours on three.js and three.quarks 0.17.1 (MIT).
- The original's footage was read for kinds, places, sizes and timing only (research/FRAME_ELEMENTS_world.json); nothing of it is in game/ or the public repo.

## Round 5 (10 Dec): the landing, the hatch framing, the orb field
- game/src/landing.js: ours. three.js (MIT, game/vendor/three) Sprite + AdditiveBlending + CanvasTexture + ShaderMaterial; Debris is ours (from ep2_snipe). No download. The ground-crack decal in yard.js is a projected quad (three's DecalGeometry is not vendored).
- game/src/setpieces.js orb shader: the simplex noise is game/src/glsl.js (Ashima Arts / Stefan Gustavson, MIT), as in round 4.
- Sources and the honest limits: research/ROUND5_SOURCES.md.
