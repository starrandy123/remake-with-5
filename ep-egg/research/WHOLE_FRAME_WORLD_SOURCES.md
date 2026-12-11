# The whole-frame world: sources (10 Dec 2026, 14:30 round)
SAID HONESTLY: the rule is research before code. This round the measuring and the proven-stack look were done first, but the sources are WRITTEN DOWN after the first build pass (the code came back from the check against his frames with them). Nothing was downloaded: no new files came from the internet; every algorithm below is written out from the published source named, and everything else is three.js / three.quarks already on disk.

## What was looked for first, on this disk
- `<proven-stack>` (the vendored stack): three, three.quarks 0.17.1, FastNoiseLite (CPU, MIT; has cellular noise) and `examples/painted-ronin/src/noise3d.js`. NO GLSL noise, no Worley shader. FastNoiseLite is CPU-side (it would need a texture bake of the sphere); the zones are animated in the fragment shader, so the published GLSL algorithms below are written out instead. Named, not re-fetched.
- `game/vendor/` and `node_modules` of proven-stack: no `glsl-noise`, `glsl-worley`, `webgl-noise`.

## Algorithms (written from the published algorithm, licence recorded)
1. 3D simplex noise `snoise(vec3)`: Ian McEwan (Ashima Arts) and Stefan Gustavson, "webgl-noise", MIT licence, https://github.com/ashima/webgl-noise. Used in the plasma web (ridged: 1 - |noise|, raised to a power: electric filaments), the planet horizon's bands and the Kaleido's swirl. Code: `game/src/glsl.js` SIMPLEX3.
2. 3D cellular (Worley) noise: Steven Worley, "A Cellular Texture Basis Function" (SIGGRAPH 1996); the 3x3x3-neighbour search as in Stefan Gustavson's "Cellular noise" (webgl-noise, MIT) and his "Procedural textures in GLSL" (2011). The F1/F2 distances give the thin cell borders (F2 - F1 small), the F1 minimum gives the white seed in each cell, the winning cell's id gives its hue. Our loop and our hash. `game/src/glsl.js` WORLEY3.
3. Hash: Dave Hoskins, "Hash without Sine" (shadertoy 4djSRW, MIT): `hash33` and the trail's `h13`.
4. HSV to RGB: Sam Hocevar, lolengine.net (WTFPL): the cell fills.
5. Merging many boxes into one mesh: `mergeGeometries` from three/addons BufferGeometryUtils (three.js, MIT): the city (3 draw calls), the fence, the block clouds, the airliner.
6. Strip ribbons widened in the vertex shader perpendicular to the view (the standard "camera-facing ribbon" technique, as in three.quarks' own trail shader): the dome of arcs.
7. three.quarks 0.17.1 (MIT, vendored in game/vendor/quarks): the burst's streaks, core, ground ring, specks, the new white puff at his feet and the sparkle fountain.

## What the original's frames show, and what we made of it (kinds only; names, art and pictures are ours)
research/FRAME_ELEMENTS_world.json is the measurement (their stills read by game/tools/world_measure.mjs, the same ruler used on ours):
- the city behind him: glass towers with window grids, stone towers with blue windows, white steel truss towers (city.js);
- the release: thin bright arcs arching over him from the ground (fx.js makeArcs), turf cubes and dirt chunks, a white puff at his feet;
- the climb: the trail is a straight column of flickering blocks (cyan, magenta, blue) with a glowing ring at the egg (fx.js makeTrail), a few long near-vertical streaks (fx.js makeSpeedLines);
- the zones: block clouds + a block airliner + saucers; deep space with a red-orange planet horizon below; a violet plasma web; a giant rainbow cell sphere with white rays, shrinking as the egg climbs (their 144M ly fills the frame, 920M ly is a ball about 0.6 H); a glitch world of magenta-black checker slabs, colour bars, green equaliser bars and pixel squares.
Said where ours differs: the cell borders are WHITE thin lines (their picture shows white borders; the brief said dark); the arcs are measured at release +0.05 s because their dome is on screen for 0.13 s only (the cut to the climb is before +0.15 s).
