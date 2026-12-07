# TOOLS: every tool and library, with licence and URL

All are open and were used as shipped. Licences are as recorded in the audit (AUDIT.md section 1) and CREDITS.md; the third-party rows rest on the base's own declarations and the named pages and were not re-checked at source beyond that.

| Tool | Used for | Licence | URL |
|---|---|---|---|
| Ultimate Crashout (z-brenner), commit 08b8d819 | The game base: sim, hitboxes, CPU, camera, pack format, validators. Forked, then reworked. | MIT code, CC0 for its original art; notices kept | https://github.com/z-brenner/ultimatecrashout |
| Super Bash Folds (its parent) | The base's origin | MIT | https://github.com/blancmathis/Super_Bash_Folds |
| Blender 5.2.2 (headless, Python) | Every art asset made from code: rig, fighters, weapons, clips, stage layers | GPL (the tool; our renders are ours) | https://www.blender.org |
| ZzFX v2.29 (tag, commit 676fd20), vendored unmodified | All sound, synthesised from parameter rows | MIT | https://github.com/KilledByAPixel/ZzFX |
| three.js (the base's runtime dependency) | Rendering in the base | MIT | https://threejs.org |
| Playwright (headless Chromium) | Screenshots, frame-stepped captures, phone-size weighing | Apache-2.0 | https://playwright.dev |
| Vitest | The rule walls | MIT | https://vitest.dev |
| Vite | The build | MIT | https://vite.dev |
| ffmpeg | Composing the stage pack, encoding review clips | LGPL/GPL by build | https://ffmpeg.org |
| Node.js v26 | Runner for walls and scripts | MIT | https://nodejs.org |
| Draco (vendored by the base) | Mesh decoder in the base | Apache-2.0 | https://github.com/google/draco |
| Public wiki pages (Sword, Hammer, Unarmed, Movement, Attacks, Weapons) | Read for numbers and the function of each move; nothing copied | Read only | https://brawlhalla.wiki.gg |
| Public 1v1 footage, watched in Chrome and frame-stepped | Timing and proportions only (jump, fall, spin rate) | Watched; short credited clips kept for the film; nothing ships | see research/REFERENCE_READ.md |
| tools/clip_track.py (ours, pure Python) | Measuring footage by frame difference | Ours | in the episode folder |
| art/contrast_check.py (ours, runs in Blender's Python for numpy) | Fighter versus stage contrast | Ours | in the episode folder |

The base's own audio (Kenney, qubodup, CC0) was removed in round 4B; every sound shipped is a ZzFX row.
