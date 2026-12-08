# Credits (the raid episode, STILTWATER RAID)

<!-- models:begin -->
## Models (ours, written in Forma 0.4.5)
Every mesh below is ours: written as code in the Forma language (one `.forma` file per model, palette header shared), evaluated with
`forma eval --strict --critique --scene` (every statement watertight, or rolled back and reported). No textures, no images, no downloaded or
AI-generated models; the only colours are the 19 palette entries of DESIGN.md section 4 (forma/palette.json, one `mat()` per key).
- **Forma** (github.com/wrong-nebula/forma, npm `forma-3d@0.4.5`, pinned), licence **GPL-3.0-or-later**. Used as a BUILD-TIME tool only: it is run on this
  laptop to turn our `.forma` source into `.glb` meshes. Its code is not vendored, linked or shipped; the game ships only the exported geometry.
  The GNU GPL FAQ entry on program output (https://www.gnu.org/licenses/gpl-faq.html#GPLOutput) says the output of a GPL program is not covered by the GPL
  unless the program copies its own code into the output; Forma writes only the geometry our source describes, no Forma code;
  the meshes are our own geometry from our own source. (Not legal advice; recorded as our reading.)
- Previews and screenshots: three.js 0.187.0 (MIT) + vite 6.4.6 (MIT) + Playwright (Apache-2.0), screenshots only.

| GLB | source | tris | parts | check |
|---|---|---|---|---|
| forma/out/boat_shed.glb | forma/src/boat_shed.forma (+ forma/src/_header.forma -> forma/assets/boat_shed.forma) | 666 | 5 | watertight (--strict) |
| forma/out/bolt_post.glb | forma/src/bolt_post.forma (+ forma/src/_header.forma -> forma/assets/bolt_post.forma) | 788 | 7 | watertight (--strict) |
| forma/out/breacher.glb | forma/src/breacher.forma (+ forma/src/_header.forma -> forma/assets/breacher.forma) | 586 | 14 | watertight (--strict) |
| forma/out/brute.glb | forma/src/brute.forma (+ forma/src/_header.forma -> forma/assets/brute.forma) | 500 | 11 | watertight (--strict) |
| forma/out/bulwark.glb | forma/src/bulwark.forma (+ forma/src/_header.forma -> forma/assets/bulwark.forma) | 600 | 14 | watertight (--strict) |
| forma/out/cistern.glb | forma/src/cistern.forma (+ forma/src/_header.forma -> forma/assets/cistern.forma) | 1344 | 5 | watertight (--strict) |
| forma/out/crate.glb | forma/src/crate.forma (+ forma/src/_header.forma -> forma/assets/crate.forma) | 58 | 2 | watertight (--strict) |
| forma/out/dart.glb | forma/src/dart.forma (+ forma/src/_header.forma -> forma/assets/dart.forma) | 56 | 3 | watertight (--strict) |
| forma/out/harpoon.glb | forma/src/harpoon.forma (+ forma/src/_header.forma -> forma/assets/harpoon.forma) | 118 | 3 | watertight (--strict) |
| forma/out/hearth.glb | forma/src/hearth.forma (+ forma/src/_header.forma -> forma/assets/hearth.forma) | 1426 | 14 | watertight (--strict) |
| forma/out/lantern.glb | forma/src/lantern.forma (+ forma/src/_header.forma -> forma/assets/lantern.forma) | 244 | 3 | watertight (--strict) |
| forma/out/lobber.glb | forma/src/lobber.forma (+ forma/src/_header.forma -> forma/assets/lobber.forma) | 1474 | 8 | watertight (--strict) |
| forma/out/net_loft.glb | forma/src/net_loft.forma (+ forma/src/_header.forma -> forma/assets/net_loft.forma) | 1440 | 4 | watertight (--strict) |
| forma/out/rowboat.glb | forma/src/rowboat.forma (+ forma/src/_header.forma -> forma/assets/rowboat.forma) | 422 | 3 | watertight (--strict) |
| forma/out/rubble_2.glb | forma/src/rubble_2.forma (+ forma/src/_header.forma -> forma/assets/rubble_2.forma) | 294 | 4 | watertight (--strict) |
| forma/out/rubble_3.glb | forma/src/rubble_3.forma (+ forma/src/_header.forma -> forma/assets/rubble_3.forma) | 482 | 4 | watertight (--strict) |
| forma/out/rubble_4.glb | forma/src/rubble_4.forma (+ forma/src/_header.forma -> forma/assets/rubble_4.forma) | 496 | 4 | watertight (--strict) |
| forma/out/salt_pan.glb | forma/src/salt_pan.forma (+ forma/src/_header.forma -> forma/assets/salt_pan.forma) | 268 | 4 | watertight (--strict) |
| forma/out/sling_stone.glb | forma/src/sling_stone.forma (+ forma/src/_header.forma -> forma/assets/sling_stone.forma) | 60 | 1 | watertight (--strict) |
| forma/out/slinger.glb | forma/src/slinger.forma (+ forma/src/_header.forma -> forma/assets/slinger.forma) | 598 | 12 | watertight (--strict) |
| forma/out/smokehouse.glb | forma/src/smokehouse.forma (+ forma/src/_header.forma -> forma/assets/smokehouse.forma) | 810 | 7 | watertight (--strict) |
| forma/out/stilt_cottage.glb | forma/src/stilt_cottage.forma (+ forma/src/_header.forma -> forma/assets/stilt_cottage.forma) | 704 | 9 | watertight (--strict) |
| forma/out/stone_pot.glb | forma/src/stone_pot.forma (+ forma/src/_header.forma -> forma/assets/stone_pot.forma) | 252 | 2 | watertight (--strict) |
| forma/out/wall_broken.glb | forma/src/wall_broken.forma (+ forma/src/_header.forma -> forma/assets/wall_broken.forma) | 132 | 2 | watertight (--strict) |
| forma/out/wall_post.glb | forma/src/wall_post.forma (+ forma/src/_header.forma -> forma/assets/wall_post.forma) | 68 | 3 | watertight (--strict) |
| forma/out/wall_segment.glb | forma/src/wall_segment.forma (+ forma/src/_header.forma -> forma/assets/wall_segment.forma) | 144 | 3 | watertight (--strict) |
| forma/out/watch_spire.glb | forma/src/watch_spire.forma (+ forma/src/_header.forma -> forma/assets/watch_spire.forma) | 1386 | 8 | watertight (--strict) |
Looks: forma/LINEUP.png (buildings, walls, rubble), forma/LINEUP_troops.png, forma/SILHOUETTES_64.png, forma/shots/. Pivots and build order: forma/out/pivots.json.
Round parts (helmet, keg, mallet head, heads, bell, chimneys, cistern, floats) are `revolve`d profiles with 10-20 segments or 12-sided cylinders: Forma handled them,
so no other tool (a three.js lathe) was needed.
<!-- models:end -->

## Code libraries (runtime and build; every one cleared by the brief, scanned, pinned, LICENCE copied to vendor/)
| library | version | licence | use | where |
|---|---|---|---|---|
| three.js | 0.187.0 | MIT | rendering | node_modules/three (npm) |
| three.quarks | 0.18.0 | MIT | smoke, dust, sparks, muzzle stars, glows, fire | vendor/three.quarks/ |
| @three.ez/instanced-mesh | 0.3.16 | MIT | installed and licence recorded; the raiders, walls and debris use `THREE.InstancedMesh` (see D_REPORT) | vendor/instanced-mesh/ |
| ZzFX | 1.4.0 (Frank Force) | MIT | all sound, our own presets in game/src/sound.js | vendor/zzfx/ |
| easystarjs | 0.4.4 | MIT | the sim's A* | vendor/easystarjs/ |
| vite | 6.4.6 | MIT | build | node_modules/vite |
| Playwright | (laptop install) | Apache-2.0 | screenshots and the browser walls only, never shipped | - |

## Font
Sofia Sans Extra Condensed (variable, latin subset), SIL Open Font License 1.1, found on disk (UnrealProjects/DrownedCity/reel/engine/fonts), copied to game/src/fonts/ and vendor/fonts/ with the OFL text. A condensed face, not a chunky cartoon one.
