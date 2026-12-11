# Round 5 sources (10 Dec): the landing, the hatch framing, the orb field, the counter colour, the trail root

Research came before code: the original's frames were read first (REQUIREMENTS_FROM_FRAMES.md D1-D4, sheet2fps_yt2_11-20.png, full-size frames of yt2_11-20.mp4 at 4 fps); the proven tools are the ones already vendored.

| Piece | Proven source (read at source) | Licence | What we took |
|---|---|---|---|
| Ground cracks (D1) | three.js `DecalGeometry` (examples/jsm/geometries/DecalGeometry.js) is the proven way to project a crack texture on a surface. It is NOT in game/vendor and a download needs the owner's yes, so a flat projected quad (a PlaneGeometry with a CanvasTexture, polygonOffset, depthWrite off) is used: the turf is flat here, so a decal on a flat plane and a quad are the same picture. | MIT (three.js) | the decal technique (polygonOffset + transparent texture); crack lines are ours (a recursive random walk with branching that thins as it goes, drawn on a canvas) |
| Egg sitting, sparks, bolts, glow, rays (D2/D3) | three.js `Sprite` + `SpriteMaterial` with `AdditiveBlending` (billboards), `CanvasTexture`, `ShaderMaterial` (game/vendor/three). Sparks and bolts are re-thrown every 0.07 s from the game clock. The ray-wedge canvas is ours from ep2_snipe reveal.js. | MIT | the sprite/additive pattern; every texture is drawn by us on a canvas |
| Light cracks on the shell (D3) | A `ShaderMaterial` on an ellipsoid child of the egg: an equirect canvas of jagged lines, revealed from the front-centre outward by a uniform (the common "dissolve by distance" fragment pattern) | MIT | the reveal-by-distance idea; the texture is ours |
| Shell chunks | `Debris` (game/src/debris.js, ours, from ep2_snipe): gravity, bounce, tumble, shrink | ours | big pale boxes instead of 12 small shards |
| Orb look (B8) | the same fresnel-rim + ridged simplex noise as the round 4 orbs (the noise is game/src/glsl.js: Ashima/Gustavson simplex, MIT); sharpened ridges (pow 22/30) and a rim ramp so the core is dark and the filaments and the rim glow | MIT | thin filaments on a near-black core, rim x1.9 |
| Frame measurements | pixel reads of the original's frames (never copied into game/): research/FRAME_ELEMENTS_hatch.json | n/a | sizes in picture heights, positions as fractions |
| Counter colour | the original's frames (white until near the best line); factor 3 on a log scale = log10(3) = 0.48 | n/a | red-orange from L >= log10(best) - 0.63, full at -0.48 |

Nothing was downloaded. Nothing was decompiled. The original's names, art and captions are not used; the egg, Bo, the cracks and every effect are ours.

## What the original shows that ours still does not (honest list)
- Their egg is a pale blue-white VOXEL egg; ours is the smooth tar-coloured egg of the earlier rounds (the model was not part of this round).
- Their thrower is a blocky character taller than the egg; Bo is 1.42 m beside a 1.5 m egg.
- Their shell breaks into large voxel halves that lie on the turf; ours breaks into 16 pale boxes that fall and fade.
