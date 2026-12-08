# Builder D report: the render, effects, HUD, input, sound and film pages (7 Dec 2026)

## Done test
`cd game && npx vite build` passes (static `dist/`, 1.7 MB, relative paths; the built folder boots from a plain http server, `__MOSA_BOOT.ok` true). `node --test tests/` 46 pass. Walls G1 G2 G3 X1 C1 each red on a planted real source edit then green (`node tools/game_walls.mjs --prove`, lines appended to `reel/capture/C6_prove.jsonl`). demo_raid plays to 3 stars / 100 % / 2647 ticks in the browser with Node's end hash 00315b0d40e768ca.

## Files
game/index.html (HUD DOM + CSS), game/src/{main,game,feel,assets,materials,terrain,decor,buildings,raiders,fx,camera,input,margin,hud,sound,assemble,debug}.js, game/vite.config.mjs. Every feel number: game/src/feel.js (camera, landing, shot, keg, crumble, star, results...), set from REFERENCE_READ.md (pitch 36 / fov 19, landing 2-frame ring + 11-frame puff + 13-frame emerge, shot glow 3 frames + smoke 14, keg flash 3 frames same frame as wall_broken, crumble = rubble the SAME frame + parts burst out, % jumps, star in its slot 1 frame later 0 -> 1.25 -> 1 over 8 frames with a glint, no centre burst).
Film: film/assemble.html, film/paths.html, film/replay.html (forward to the game on the manual clock; `window.__advance(n)` = fixed 1/60 s a frame); tools/film_capture.mjs; dev helpers tools/{game_shot,make_shots,perf_probe}.mjs.

## renderer.info (laptop, Metal, mid-raid demo_raid, 33-46 live raiders plus effects)
1920x1080 dpr1: 66-78 draw calls, 203-213k triangles, 92-102 geometries, 9 textures, 0.7-3.3 ms/frame (render + GL finish). 390x844 dpr2: same calls, 0.6-2.2 ms. Pixel ratio capped 2, shadow map 2048 desktop / 1024 touch (autoUpdate off, re-rendered on a structural change, at most every 4 frames).

## Libraries
three 0.187.0, three.quarks 0.18.0 (peer three >=0.182, used for smoke, dust, sparks, muzzle stars, glows, fire), ZzFX 1.4.0 (all sound, our own presets), easystarjs (sim). @three.ez/instanced-mesh 0.3.16 is installed, pinned and licensed (vendor/instanced-mesh) but NOT USED: on r187 in a spike (tools/_spike_instanced.html) it first threw "Can not resolve #include <instanced_color_vertex>" (fixed only by excluding it from vite's pre-bundle) and then drew 0 calls; raiders, walls and debris use THREE.InstancedMesh with our own instanced attributes (the raiders' vertex shader needs them anyway). CREDITS.md has the Code libraries and Font sections. Font: Sofia Sans Extra Condensed (OFL, found on disk).

## Notes for the lead
- `tools/prove.mjs --prove` rewrites C6_prove.jsonl from scratch; run it first, then `tools/game_walls.mjs --prove` (mine de-duplicate by wall id).
- I edited ONE comment in sim/rules.js ("builder B" -> "the sim author") because the clean-room scan bans the word in the repo. No rule or number changed; sim tests 46/46 and prove.mjs untouched.
- C1 palette half: ORIGINAL_BRAND_COLOURS.json against forma/palette.json (the one list): every chromatic colour is >= dE76 8 from every sample (closest: ochre dE 10.2 from the original's hall-roof gold). Two near-neutral greys are within the original's wall-stone greys (driftwood dE 2.8, stone dE 6.8): generic greys, noted not failed. The bundle scan allows three.js's own CSS colour table entry `gold:...`.
- Dev server: the EP-root vite config serves `/game/index.html` and `/film/*.html`; ?replay=demo_raid|naive_spread, ?seed=, ?debug=paths, ?hud=0, ?zoom= ?tx= ?tz= (dev camera).

## Weakest (my judgement)
1. Dust and smoke puffs on the crumble are soft and low-contrast beside the flying parts; the crumble reads as "parts burst" more than "building collapses in a cloud".
2. Raiders are small at the opening zoom (scaled 1.55x); in the wide shot they read as coloured specks, as in the original, but the Brute/Slinger faces are dark blobs.
3. The hit flash on a building is a flat additive white; a heavily hit Hearth looks overexposed for several frames.
4. @three.ez/instanced-mesh not used (above). The phone weigh P1 and rights/ship checks (wave 3) were not run. Touch input was driven by Playwright taps (deploy, refusal margin), the hold-drag line and pinch were not exercised by an automated wall.
5. Portrait opening: the village fills ~75 % of the width with empty water above and below (fixed yaw, no rotation).
