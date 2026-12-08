# TOOLS: every tool and library, with version, licence and what it did here

All were used as shipped and pinned. Licences are as recorded in CREDITS.md and `vendor/*/LICENSE`; the rows rest on those files and on the projects' own pages. STUDY-ONLY references are not linked on purpose: nothing from a clone of the original was opened, copied or run.

| Tool | Version | Licence | What it did here |
|---|---|---|---|
| Claude (Opus 5.5 lead, Sonnet 5.5 builders) | Opus 5.5 / Sonnet 5.5 | n/a | The lead designed, briefed, read each result at full size and sent corrections; the builders researched, wrote and tested. Claude also read the footage's frames into the beat table that became the walls and the feel numbers. |
| Forma (github.com/wrong-nebula/forma, npm `forma-3d`) | 0.4.5 | GPL-3.0-or-later | BUILD TIME ONLY: turned our `.forma` source (27 models, parts in build order) into GLB with `--strict --critique --scene`. Its code is not vendored, linked or shipped; the game ships only the exported geometry (GPL FAQ on program output, recorded in CREDITS.md; our reading, not legal advice). |
| three.js | r187 (0.187.0) | MIT | All rendering; the shaders for water, cloth and the raiders; screenshots in the viewer. https://threejs.org |
| three.quarks | 0.18.0 | MIT | Smoke, dust billows, sparks, muzzle stars, glows and fire. https://github.com/Alchemist0823/three.quarks |
| EasyStar.js | 0.4.4 (bundles heap 0.2.6, MIT) | MIT | The sim's grid A*: sync mode, diagonals, walls at a tile cost. https://github.com/prettymuchbryce/easystarjs |
| ZzFX | 1.4.0 | MIT | Every sound, synthesised from our own parameter rows. https://github.com/KilledByAPixel/ZzFX |
| vite | 6.4.6 | MIT | Dev server, film pages and the static build for upload. https://vite.dev |
| Sofia Sans Extra Condensed (latin subset) | variable, 700 | SIL OFL 1.1 | The HUD's condensed face (not a chunky cartoon one). OFL text in `vendor/fonts/`. |
| Playwright (headless Chromium and WebKit) | laptop install | Apache-2.0 | The browser walls (G1-G3, X1, C1, H1), every capture on the manual clock, the touch walks and the platform's runner. Never shipped. https://playwright.dev |
| Node.js | 26 | MIT | Runs the sim, the tests (`node --test`), the walls and the capture scripts. |
| ffmpeg | laptop install | LGPL/GPL by build | Encodes the mp4 reels from OUR OWN PNG frames; on the footage it cropped and measured only our own screenshots, never the stream. https://ffmpeg.org |
| The NotesMosaic MCP tools and runner | live service | the service's terms | `get_rules`, bundle upload, `playtest_game` / `get_playtest` (Chromium and WebKit), the phone weigh, the bridge's documented sandbox-database calls for the harbour stretch. |
| tools/*.mjs, sim/*.js (ours) | this pack | ours | The sim, the walls, the capture scripts, `find_stretch.mjs`. |

## Tried and dropped
**@three.ez/instanced-mesh 0.3.16 (MIT, https://github.com/three-ez/instanced-mesh)**: installed, pinned and licensed, then NOT used. On three r187 a spike (`tools/_spike_instanced.html`) first threw "Can not resolve #include <instanced_color_vertex>" (worked round only by excluding it from vite's pre-bundle) and then drew 0 calls. The raiders, walls and debris use plain `THREE.InstancedMesh` with our own instanced attributes instead (the raiders' vertex shader needs them anyway). CREDITS.md and rights.json say it is installed and licensed but not used in the shipped game.

## Read for ideas only, never linked, never run
Public clone and study repositories of the original were NOT opened (the design note says the architecture idea "sim apart from presentation, fixed 20 Hz, replay from recorded inputs" was taken as an idea from a project's README description only; no code, data or art). Public wiki pages and two public replay videos were read for numbers and timing (credited in `research/REFERENCE_READ.md`; the videos were watched in a paused player and never downloaded).

## What does not ship
Forma's code, Playwright, ffmpeg, vite's dev server, the research frames, the footage. The bundle holds our game code, the exported GLBs, our synthesised sound presets, the font, three.js, three.quarks, EasyStar.js, and CREDITS.md with the licences.
