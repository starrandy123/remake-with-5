# THE LIFT-OFF, read off the original (10 Dec 2026)

Source: reel/source_original/yt1_351-366.mp4 (4K, 60 fps, = yt1 351-366 s). Read with ffmpeg by path only: every frame below was extracted and LOOKED AT (a 0.05 s sheet for the first 0.85 s after release, a 0.25 s sheet for the rest, a 60 fps run for the marker and the burst). Nothing of the original is copied; only timing and staging.

Clock: release = the burst's first frame = file 1.567 s (60 fps frame 94); the brief's t = 1.55 is used as zero, so rows are "seconds after 1.55 s in the file". (A caution for the next reader: ffmpeg `fps=4` with `-ss` is not frame-exact; every row here was cross-checked against a frame-exact `-ss` extraction.)

## The meter (file 0-1.55 s)
- The white marker sweeps the bar bottom to top. Frames counted at 60 fps (marker centre, 960x540 scale): frame 0 y=362 (bar bottom 407, top 145), then 3.5 px/frame rising to 5.5 px/frame, tap at frame 45 (0.75 s) with the marker at y=171. Travel done in 0.75 s = 191 of 262 px; the first 45 px (about 14 frames) are before the clip starts and the last 20 px about 3 frames. **Bottom to top = about 62 frames = 1.04 s.** Ours must read 1.04 s +-10% (0.94-1.14).
- After the tap: "TAP!" turns into "PERFECT!" under the bar, a gold star burst at the bar's top, the bar turns to a full rainbow. The thrower winds up for about 0.8 s more (ours heaves in 0.3 s; the bar stays up through the burst).
- The bar is fat: about 58 px wide at 960 (the thrower's shirt is about 85 px), about 262 px tall = 1.16 x the thrower's height.

## The burst
- Pale (value > 0.85, sat < 0.35) share of the game picture per frame: 1.550 s 0.06, 1.567 0.17, 1.583 0.34, 1.600 0.49, **1.617 0.59**, 1.633 0.52, 1.650 0.47, 1.667 0.44, 1.683 0.14, 1.700 0.12, 1.717 0.04. **The dome is on for 1.567-1.69 = about 0.12 s, peak 59%, at least 40% for 0.1 s**; the egg and the thrower are visible inside it, the bar stays in view. Then the hard cut to flight at release+0.14.

## The counter (seconds after release; the climb)
Machine-readable copy: game/data/liftoff.json. "partly hidden" = a digit under his face-cam overlay or motion blur; the wall only uses "exact" rows.

| t | counter | metres | log10 m | note |
|---|---|---|---|---|
| 0.15 | 160.6 m | 161 | 2.206 | first flight frame: the camera is high, towers below, egg small, bar still at the right |
| 0.20 | 481.2 m | 481 | 2.682 | bar shrunk, drifting down |
| 0.25 | 937.6 m | 938 | 2.972 | |
| 0.30 | 1.37 km | 1.37e3 | 3.137 | blimp, mushroom cloud |
| 0.35 | 3.45 km | 3.45e3 | 3.538 | planes |
| 0.40 | 9.90 km | 9.9e3 | 3.996 | "Cloud Kingdom" |
| 0.45 | 29.15 km | 2.92e4 | 4.465 | |
| 0.50 | 86.88 km | 8.69e4 | 4.939 | "Edge of Space": satellites, UFOs, luck gift boxes |
| 0.55 | 248.61 km | 2.49e5 | 5.396 | Earth top left |
| 0.60 | 708.10 km | 7.08e5 | 5.850 | |
| 0.65 | 539 LIGHT YRS | 5.1e18 | 18.708 | blurred, read off the 10 fps strip; "The Universe" has begun |
| 0.70 | 666 LIGHT YRS | 6.3e18 | 18.799 | "The Universe": purple, streaks, motion blur |
| 0.75 | 882 LY | 8.34e18 | 18.921 | |
| 0.80 | 1.23K LY | 1.16e19 | 19.066 | |
| 0.85 | 1.61K LY | 1.52e19 | 19.183 | |
| 1.10 | 6.99K LY | 6.61e19 | 19.820 | |
| 1.35 | 28.6K LY | 2.71e20 | 20.432 | |
| 1.60 | 106K LY | 1.00e21 | 21.001 | |
| 1.85 | 372K LY | 3.52e21 | 21.546 | |
| 2.10 | 1.11M LY | 1.05e22 | 22.021 | "The Multiverse" starts |
| 2.35 | 4.07M LY | 3.85e22 | 22.586 | blurred |
| 2.60 | 7.68M LY | 7.27e22 | 22.861 | |
| 2.85 | 14.1M LY | 1.33e23 | 23.125 | |
| 3.10 | 25.2M LY | 2.38e23 | 23.377 | |
| 3.35 | 43.8M LY | 4.14e23 | 23.617 | |
| 3.60 | 74.1M LY | 7.01e23 | 23.846 | |
| 3.85 | 122M LY | 1.15e24 | 24.062 | |
| 4.10 | 197M LY | 1.86e24 | 24.270 | |
| 4.35 | 309M LY | 2.92e24 | 24.466 | |
| 4.60 | 472M LY | 4.47e24 | 24.650 | |
| 4.85 | 711M LY | 6.73e24 | 24.828 | |
| 5.10 | 1.09B LY | 1.03e25 | 25.013 | blurred (zone change to "The Glitch") |
| 5.35 | 1.48B LY | 1.40e25 | 25.146 | partly hidden |
| 5.60 | 2.36B LY | 2.23e25 | 25.349 | partly hidden |
| 5.85 | 3.46B LY | 3.27e25 | 25.515 | partly hidden |
| 6.10 | 4.79B LY | 4.53e25 | 25.656 | partly hidden |
| 6.35 | 7.35B LY | 6.95e25 | 25.842 | |
| 6.60 | 9.15B LY | 8.66e25 | 25.937 | |
| 6.85 | 11.2B LY | 1.06e26 | 26.025 | |
| 7.10 | 13.3B LY | 1.26e26 | 26.100 | |
| 7.35 | 15.6B LY | 1.48e26 | 26.169 | |
| 7.60 | 23.6B LY | 2.23e26 | 26.349 | |
| 7.85 | 24.9B LY | 2.36e26 | 26.372 | |
| 8.10 | 25.8B LY | 2.44e26 | 26.388 | |
| **8.35** | **26.1B LY** | 2.47e26 | 26.393 | **PEAK: the climb is 8.35 s long** |

The shape: 160 m at +0.15, km by +0.3, light years by +0.7, about x4 per 0.25 s up to 1.6 s (x1.3 per 0.05 s), then x1.7 per 0.25 s at 3 s, x1.5 at 4.5 s, flattening into the peak at 26 billion light years.

## The fall (the counter comes back down: 4.5 s)
| t | counter | log10 m |
|---|---|---|
| 8.60 | 24.9B LY | 26.372 |
| 8.85 | 21.1B LY | 26.300 |
| 9.10 | 16B LY | 26.180 |
| 9.35 | 10.9B LY | 26.013 |
| 9.60 | 6.63B LY | 25.797 |
| 9.85 | 3.59B LY | 25.531 |
| 10.10 | 1.74B LY | 25.216 |
| 10.35 | 754M LY | 24.853 |
| 10.60 | 26.5M LY | 23.399 |
| 10.85 | 7.18M LY | 22.832 |
| 11.10 | 1.74M LY | 22.216 |
| 11.35 | 204K LY | 21.286 |
| 11.60 | 13.9K LY | 20.119 |
| 11.85 | 810 LY | 18.884 |
| 12.10 | 21.3M km | 10.328 |
| 12.35 | 19,807 km | 7.297 |
| 12.60 | 12.69 km | 4.103 |
| 12.85 | the ground: crack, shards, white flash | 0 |
The clip ends 13.45 s after release with the egg cracked in the yard.

## Staging, beat by beat
- 0.0-1.55 wide 16:9 shot: thrower full body centre-left (his centre at 0.42 of a 16:9 crop, feet near the bottom, 54% of the frame tall), the fat rainbow bar right of him at 0.67; TAP! then PERFECT! under it.
- +0.02 to +0.14 the cyan-white dome, egg inside, bar still in view.
- +0.15 camera high, towers BELOW, egg small in the upper middle, fat braided rainbow trail (pink, cyan, purple strands twisting, sparkles) wider than the egg hanging under it, bar still on the right at +0.15 and smaller at +0.20.
- Whole flight: ONE thin white line across the frame at about 0.17-0.35 of the picture height, the number big just above it centred on the egg; zone name big at the top left with its icon and three stage pills (I II III) under it; the luck badge at the top right.
- Zones are flashes: Skyline to +0.28, Cloud Kingdom +0.28-0.46, Edge of Space +0.46-0.62, The Universe from +0.65 (0.1 s each for the early ones), then The Multiverse 2.1, The Glitch 5.1; on the way down all of them again in reverse inside the last 2 s.

## How ours is held to it (the build of 10 Dec)
- Data: game/data/liftoff.json (the rows above as log10 metres, linear in between); the late climb (a throw above Moonside) follows it, so ours reads 1.37 km at +0.30 s, 1.23K light years at +0.80 s, 26.1B at +8.35 s, then falls on the table's fall rows to the crack at +12.85 s. The zone knots moved to match the footage's own flashes (Rooftops 0, Cloud Shelf 1 km, The Thin Blue 10 km, Moonside 150 km, The Fizz 100 light years): each is on screen 0.12-0.15 s, The Fizz for the rest.
- Walls (game/tests/walls.mjs): liftoff_curve (23 rows within a factor of 2, plant slowclimb), release_burst (82% of the frame pale at +0.05 s, plant noburst), meter_sweep (1.04 s +-10%, plant slowmeter), zones_flash (every zone at least 3 frames at 30 fps, in order, plant skipzone).
- The pairs and strips: reel/capture/c8/PAIRS.md, reel/capture/c8/mkstrips.py; both aligned on the release frame (the original's is frame 94 at 60 fps).
