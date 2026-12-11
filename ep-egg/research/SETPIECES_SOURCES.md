# Set pieces (round 4, 10 Dec): the proven techniques each one is built from

The kinds, places and moments come from the original's frames (research/REQUIREMENTS_FROM_FRAMES.md B4, B5, B7-B10, read by the orchestrator). The art is ours: nothing of theirs is copied. Every shader is written for this game from a published technique; nothing was downloaded.

| piece | technique and where it is published | what we took |
|---|---|---|
| B5 black hole with a lensed accretion ring (`game/src/setpieces.js` BH_FS) | O. James, E. von Tunzelmann, P. Franklin, K. Thorne, "Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar", Classical and Quantum Gravity 32 (2015); the flat screen-space "Gargantua" shaders on Shadertoy that follow it | the construction only: a black disc, a thin white-hot photon ring just outside it, a tilted ellipse band for the disc with streaks along the orbit, a second image of the far side of the disc bent over the top, a brighter approaching side (the Doppler beaming the paper describes). Drawn as 2D art, not ray-traced. |
| B7 plasma sphere, B8 orbs (PS_FS, ORB_FS) | Musgrave's ridged multifractal (F. K. Musgrave, "Procedural fractal terrains", in Ebert et al., Texturing and Modeling, 1994/2003): 1 - abs(noise); Schlick's fresnel approximation (C. Schlick, "An inexpensive BRDF model for physically-based rendering", 1994): 1 - n.v | lightning = the ridge of 3D simplex noise at four octaves (the simplex is glsl.js, McEwan/Gustavson "webgl-noise", MIT), a rim that grows toward the limb (orange on the plasma sphere, one of four hues on each orb) |
| B8 many orbs at once | three.js InstancedMesh with per-instance attributes (three.js 0.187.0, MIT) | one draw call for 72 orbs, a colour and a seed per instance |
| B9 the Kaleido's fly-through (`zones.js` kaleido, `zones_world.js` makeKaleido) | the sphere already built from Worley cells (S. Worley 1996, via Gustavson's "Cellular noise", MIT) | the sphere now comes from far away toward the camera, the camera passes inside its shell (DoubleSide, no rim from inside) and it recedes in front again |
| B10 checker sphere (CHK_FS) | the standard latitude-longitude checker (floor(lon*n) + floor(lat*m) mod 2) | plus per-row horizontal tears (a hash of the row and a stepped clock, the usual "glitch slice" trick) and a green-cyan fringe |
| B4 block sun and block moon (`voxelSphere`) | a voxelised sphere: the cells of the integer grid whose distance from the centre is within one cell of the radius (the standard midpoint/shell voxelisation), drawn with three.js InstancedMesh | 3.7k cubes for the sun, 0.8k for the moon, per-cube colour from a hash and a limb ramp (yellow centre, orange, red limb), a dark-red backdrop quad and an additive glow plane |

Licences: three.js MIT, webgl-noise MIT, the papers are techniques not code. Nothing here needs attribution beyond game/CREDITS.md.

## What does not match theirs, and why
- Their sphere/hole are painted with textures; ours are procedural (no download, no texture memory), so the filament pattern differs.
- Their pieces come at the counter heights of THEIR zones; ours sit at the same counter heights in OUR zones (the Fizz holds the black hole, the plasma sphere and the orbs; the Kaleido's approach starts in the Fizz's last stretch). The checker sphere is at the entry of our Dead Pixel (10B light years) where theirs is at 1.96B, because our glitch zone starts later in the counter.
- Our sun is in the Moonside band and shows only when the counter passes 3.4M km on the way down (on the way up the counter jumps over Moonside in four frames, as theirs does).
