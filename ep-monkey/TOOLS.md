# TOOLS: every tool and library, with licence and URL

All are open and were used as shipped. Licences are as recorded in CREDITS.md and the game's rights.json; the third-party rows rest on the packages' own licence files (vendored beside the code) and the named pages, and were not re-checked at source beyond that.

| Tool | Used for | Licence | URL |
|---|---|---|---|
| GorillaLocomotion (Another-Axiom), commit bc42e959 | The arm locomotion, read at source and ported to JavaScript on Jolt as hands.js; its MIT notice is in the file header and CREDITS.md | MIT | https://github.com/Another-Axiom/GorillaLocomotion |
| JoltPhysics.js 1.1.1 (jolt-physics), and Jolt Physics (C++) | The body, the hand probes and the colliders; memory fixed at 32 MB | MIT | https://github.com/jrouwe/JoltPhysics.js |
| Recast & Detour via recast-navigation-js 0.44.0 | The Idol's navmesh and its path | MIT (the JS port); Zlib (Recast & Detour, C++) | https://github.com/isaac-mason/recast-navigation-js |
| three.js 0.187.0 (with the GLTFLoader and OrbitControls addons) | Rendering | MIT | https://threejs.org |
| three.quarks 0.17.1 | Dust puffs and the wake's falling dust | MIT | https://github.com/Alchemist0823/three.quarks |
| ZzFX 1.4.0 | All sound, synthesised from parameter rows | MIT | https://github.com/KilledByAPixel/ZzFX |
| three.js lines addons (LineMaterial, LineSegments2, LineSegmentsGeometry) | Needed by the navmesh drawing; copied unchanged from another of our vendored stacks, with the licence beside | MIT | https://threejs.org |
| Forma (forma-3d 0.4.5, WASM), installed with `--ignore-scripts` after its scripts were read | The ruin and the Idol, written as .forma files; we ship its output meshes and none of its code | GPL-3.0-or-later (run as a tool; our .forma files and the meshes are ours) | https://github.com/wrong-nebula/forma |
| Blender 5.2.2 (headless, our own Python script) | Mo the ape: a Skin modifier on a stick skeleton, Subsurf 1, Decimate, flat shading | GPL (the tool; the script and the output are ours) | https://www.blender.org |
| The series' vendoring tool (`stack.mjs`, from our proven-stack) | Vendoring the pinned libraries from hash-checked npm tarballs, each with its LICENSE and an import map; no CDN | Ours, local | not public |
| Playwright (headless Chromium) | The walls, stills and every film on a frame clock | Apache-2.0 | https://playwright.dev |
| ffmpeg | Encoding the clips | LGPL/GPL by build | https://ffmpeg.org |
| Node.js | Runner for the walls and scripts | MIT | https://nodejs.org |
| NotesMosaic (check_game, playtest_game in Chromium and WebKit, rights.json) | The private ship's checks | The platform's own | the platform |
| Untitled Monkey Game (The Real Verity, Roblox), public footage and the public game page | Watched and frame-stepped to read the controls and the feel; credited in the reel only. Nothing of its art, names, sounds, UI or code ships | Read only | credited videos: https://www.youtube.com/watch?v=6i-Tj4v0C1g, https://www.youtube.com/watch?v=m5yHlfuILnE, https://www.youtube.com/watch?v=zSOhQ_F1bFU; page: https://rowatcher.com/games/10777305926/untitled-monkey-game |

No AI-generated images, models or video anywhere in the game. Every mesh is written in code by us, and every sound is a ZzFX parameter list.

## Licences as read from the files in this folder (not from memory)
| Item | Licence file read | What it says |
|---|---|---|
| GorillaLocomotion | `GorillaLocomotion_LICENSE.txt` | MIT, Copyright (c) 2021 Another-Axiom |
| Jolt Physics.js | `game/vendor/jolt/LICENSE.txt` | MIT, Copyright (c) 2022-2024 Jorrit Rouwe |
| three.js and the lines addons | `game/vendor/three/LICENSE.txt`, `game/src/lines_shim/LICENSE.txt` | MIT, Copyright 2010-2026 three.js authors |
| recast-navigation-js (core, generators, three, wasm) | `game/vendor/recast/*.LICENSE.txt` | MIT, Copyright 2025 Isaac Mason. The Zlib licence of Recast & Detour (C++) is NOT in those files; it is stated in CREDITS.md from the upstream project, not read here |
| three.quarks and quarks.core | `game/vendor/quarks/*.LICENSE.txt` | MIT, Copyright (c) 2019 Forrest Sun (the CREDITS table names the package author's handle, Alchemist0823; the licence file says Forrest Sun) |
| ZzFX | `game/vendor/zzfx/LICENSE.txt` | MIT, Copyright (c) 2019 Frank Force |
| Forma (forma-3d 0.4.5) | its package's `LICENSE` and package.json | GPL-3.0-or-later. Run as a tool; its code is not in this repo, only our .forma sources and the .glb output |
| Blender | not shipped | GPL tool; `blender/mo.py` and its output are ours |
The vendored library code is included because the game runs from it; the Jolt build has its WebAssembly memory fixed at 32 MB for phones.
