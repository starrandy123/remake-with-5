# Throw-an-egg remake: the open base and the tools (10 Dec 2026)
Licences and star counts read by `gh api` on 10 Dec. Nothing downloaded. Rule: an open implementation is used or ported with its licence recorded; new code only where none exists, said so.

## 1. Throw and flight: a ballistic-plus-altitude model beats a physics engine
What the original does (REFERENCE_READ 5-7): the flight is a number line. The egg stays screen-centred, the camera tracks it, a counter climbs exponentially (20 m, 19.9 km, 4.86K ly, 17.2M ly, 9.35B ly in ~10 s) and a zone background swaps at thresholds. There is no scene scale. So:
- **Throw = a designed curve, not a simulation.** altitude(t) = a closed-form rise (power x meter score x Strength) then a fall; the displayed number is a monotone map of altitude (log-spaced thresholds per zone). Write it as data: `zones[]` with thresholds, egg, luck, background. Fits better than Jolt because the original's numbers are not physical and a fixed-step solver would only add variance to a wall that must assert "perfect tap > bad tap > no tap".
- **JoltPhysics.js (MIT, 597 stars, pushed 21 Nov 2026, release 1.1.2; https://github.com/jrouwe/JoltPhysics.js)**: use only where physical bodies add feel: the egg's landing bounce and shell pieces, a pet's tumble out of the shell. Already vendored and walled in ep_ragdoll/ep_robrun. Optional, not the core.
- cannon-es (MIT, 2098 stars, last push Jan 2024): stale, not chosen.
- No "launch for height" physics base needed beyond that.

## 2. Faking huge altitude (sources)
- **Floating origin** (https://en.wikipedia.org/wiki/Floating_origin ; https://discourse.threejs.org/t/camera-and-floating-point-origin/51486): needed only when real coordinates grow large. We do not need it: the camera and egg stay at the origin and the world (layers) moves, which is the same trick the original uses (R).
- **Layered, height-keyed backdrops**: a sky dome whose colour ramps by altitude (blue -> deep blue -> black, stars fade in), plus billboard layers of parallax passing the egg (clouds, a voxel Earth, a satellite, a Moon, purple lightning planes, a glitch checker). A speed-line shader and a trail give the sensation of speed. I found no open example of altitude-keyed skies for three.js in the search (the search returned only floating-origin and precision threads); so this layer is NEW CODE, said so, built from the original's own seen zones. Our Snipe sky.js (23 lines) and ep_ragdoll shaders are the nearest.
- Doubles in JS cover 1e12 light years of display numbers; format with K/M/B/T/Qa/Qi suffixes (the original does the same).

## 3. Scene and tools
- **three.js** (MIT, 120,798 stars, pushed 10 Dec 2026): the scene, instanced voxel egg, trail ribbon, billboards. Vendored/pinned like ep_snipe.
- **Walzer** (https://github.com/DominikScholz/walzer, MIT, 669 stars, pushed 10 Dec 2026): "songs in a few lines of JavaScript", WASM engine ~350 KB gz, tracks grouped under an intensity key (`0.5: { keys }`) that fade in when the app calls `player.setIntensity(0..1)` (README read at source). Use: set intensity = altitude fraction, so the music thickens as the egg climbs; one song per ~3 zones. Risks: README says early stage and the language may change (pin an exact release); WASM + samples load size is untested on a phone (measure first). Fallback: ZzFX (already in our stack) for stings.
- Sketchbook (MIT, 1759 stars, last push Oct 2024) is a third-person character engine on cannon.js: a possible study source for the carrying/follow character but too big for this portion; not needed.

## 4. Closest open web games with a launch/throw-for-height loop
Searched GitHub (gh search: "learn to fly clone", "kitten cannon", "launch game height upgrades", "incremental egg hatch pets", "gacha egg hatch animation") and the web.
- PrashanthKumar0/kitten-cannon-remake: 4 stars, pushed Nov 2022, NO licence stated: cannot be used (all rights reserved), study only and I did not read its code.
- sownthunder/KittenCannon: GPL-3.0, 0 stars, unknown language: copyleft, not bundled.
- ZettaSimp/Learn-To-Clone, CaptainKeat/Web3_Learn_To_Fly_Clone: 0 stars, no licence, 2024.
- The egg-hatch/gacha searches returned nothing.
HONEST ANSWER: no good open implementation exists for this loop (no licensed, maintained, polished one). What we can study are the PUBLIC design facts of Learn to Fly / Kitten Cannon (a launch plus upgrade-between-launches loop), not their code. So the throw, zones, meter and economy are NEW CODE, built from the original's footage (credited, not copied) and from our own Snipe base.

## 5. Pets and hatching (open pattern)
No open egg-hatch UI found. But WE already built one: ep2_snipe/game/src/reveal.js (105 lines: a drop-in capsule, ray burst, ROLLING odds above it, size word pop, confetti, wobbles, burst into bricks, pet appears) and pen.js (86 lines: a pen with pets). The original's hatch is the same beats (silhouette + rolling odds + coloured reveal). Reuse, restyle: our own egg shell, silhouette-to-colour reveal instead of a capsule.

## 6. What Snipe already gives us (read at ep2_snipe/game/src)
animals.js (voxel animals), debris.js (brick burst), reveal.js, pen.js, hud.js, banner.js (big text pops), sky.js, sim.js, shot.js, play.js, config.js, tests/. Reusable as-is: the roll-then-reveal, the pen economy, the banner pop, the voxel pets, the debris burst for the shell. NOT reusable: a camera that locks to a vertical climb, altitude zone layers, the meter, the trail, the speed lines, the number formatter. Distance from Snipe: it is a SHOOT-AND-COLLECT on a flat map; ours is a one-tap vertical ascent with a changing world.

## 7. Licence table
| piece | licence | use |
|---|---|---|
| three.js | MIT | core |
| JoltPhysics.js 1.1.2 | MIT | optional landing/shell |
| Walzer | MIT | music by height, pin a release, measure on a phone |
| our Snipe code | ours | reuse |
| kitten-cannon-remake | none | do not use |
| KittenCannon (sownthunder) | GPL-3.0 | do not bundle |
