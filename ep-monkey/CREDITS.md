# HAND OVER FIST: credits (B1, the look; append-only)

No AI-generated images, models or video anywhere in this game. Every mesh is written in code by us.

## Vendored libraries (game/vendor/, by ~/Documents/proven-stack/tools/stack.mjs, sha512-checked npm tarballs, each with its LICENSE; game/rights.json lists them)
| library | version | licence |
|---|---|---|
| three.js (+ addons GLTFLoader, OrbitControls) | 0.187.0 | MIT |
| Jolt Physics, JoltPhysics.js (memory fixed at 32 MB) | jolt-physics 1.1.1 | MIT |
| Recast & Detour, recast-navigation-js | @recast-navigation/core, generators, three, wasm 0.44.0 | MIT |
| three.quarks | three.quarks 0.17.1 + quarks.core 0.17.1 | MIT |
| ZzFX (Frank Force) | zzfx 1.4.0 | MIT |

## Tools (their output is ours)
- Forma (forma-3d 0.4.5, WASM, installed with --ignore-scripts; no install hooks): the ruin and the Idol. The .forma files are ours (forma/assets/*.forma; the ruin ones are generated from game/src/layout.js by game/tools/gen_ruin.mjs); the .glb files are our output.
- Blender 5.2.2 (GPL tool), headless, from our own script blender/mo.py: MO the ape. The tool is GPL; the script and the output are ours. Mo was built in Blender because Forma is weak on organic shapes (a Skin modifier on a stick skeleton, Subsurf 1, Decimate 0.5, flat shaded); the ruin and the Idol are Forma.
- game/tools/glbfix.mjs (ours): re-pivots the glbs to their joints and merges instances. Forma exports Y-up already (Forma (x,y,z) is glb (x,z,-y)).
- Playwright Chromium and ffmpeg: filming only.

## Method sources
GorillaLocomotion (Another Axiom, MIT): the locomotion idea, ported by builder B2 (see its own notice). The original game that inspired the episode (Untitled Monkey Game) is credited in the reel only; nothing of its look, name or characters is in ours.
