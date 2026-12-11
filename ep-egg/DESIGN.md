# SUNNY SIDE UP: the design (the orchestrator, Opus 5.5, 10 Dec 2026)

Episode "the egg" of "Can I remake this with just 5% of my Claude usage?". His word, 10 Dec: "Let's do the throw an egg into space."
- The original is **Throw An Egg Into Space** (Port Studioz, Roblox): 73-75K playing on 10 Dec, a 207K peak this December, 36M visits, released Nov 2026.
- It is credited in the reel and the description only. Nothing of its look, names, pets or sounds is in our game.
- The read is `research/REFERENCE_READ.md` (every interaction, with timestamps), `research/VIRAL_HOOKS.md`, `research/RESEARCH.md` (the tools), and `research/LIMITS.md` (against our record).
- The meter read seven_day 6 at 06:13 EST, the episode's start.

## 0. The honest limits, decided (RESEARCH.md test 6; his 10 Dec words: "we must be honest and know our limits")
- **Inside our record (done well before):** one clean verb, a reveal, a small arena, simple rigid bodies. That covers the meter, the throw, the climb, the crack, the odds roll and the pen.
- **The risk, kept small on purpose:**
  - **The sky ladder is art volume.** It gets FIVE zones done properly, never nine done thin.
  - **The body is the risk that sank Rob Run.** Our thrower is a rigid-part toy figure that never walks: it hugs, heaves and curls, three posed moves.
  - **The vivid look failed us before** (Rob Run grey). A tone wall measures it against the original's frames from the first build.
- **What is left out, and said so in the reel:** walking and carrying the pet (ours hops into the pen by itself), the other four zones, 111 pets, the trail shop, trading, leaderboards and multiplayer.

## 1. The experience in one sentence
One tap on a rainbow meter flings your egg straight up past the town, the clouds, the edge of space and the Moon, while a counter explodes from metres to light years. Then it falls back, cracks, and rolls the odds on the pet inside.

## 2. The name and the cast (ours)
- **SUNNY SIDE UP.** The idiom is an egg, and the game is UP.
- **The thrower, "Bo".** A chunky toy figure about 1.1 m tall:
  - its head is as wide as its shoulders, with a backwards cap, round dot eyes and a grin;
  - short legs, mitten hands, and rigid parts joined at the shoulders, elbows and hips, like a real toy;
  - it never walks. Its three moves:
    - **hug:** the egg at the chest, with a slow breathing bob;
    - **heave:** a squat, then arms straight up, 0.30 s, with the egg leaving at the top;
    - **curl:** one arm, the dumbbell up and down.
  - Silhouette test: the egg it holds is as big as its body.
- **The egg.** A cream shell with soft brown freckles, its shape a true egg profile (not a sphere). It wobbles while held.
- **The pets:** eight originals, each a chunky toy creature with a face (§6).

## 3. The world: Egg Town, then five zones up (all data: `data/zones.json`)
- **Egg Town, the ground.**
  - A square yard of bright green checker grass with soft rounded bumps (our tile, not studs), and a white-ringed launch PAD at its centre.
  - The PEN is a low white picket fence with a sign, and the TRAIN spot is a yellow pad with a dumbbell.
  - Behind the yard, a skyline of blue glass towers. A warm sun, soft shadows and a blue sky.
- **The climb.** Each zone is a painted, layered backdrop that scrolls past the egg. Each has a banner name, three sub-tier pills (I, II, III) and its own luck. The units change as the number gets absurd, the joke the original lands too.

| # | zone (ours) | display range | what passes the egg | sky |
|---|---|---|---|---|
| 1 | Rooftops | 30 m - 1 km | glass tower tops with antennas, a flock of birds, a window cleaner's cradle | bright blue |
| 2 | Cloud Shelf | 1 - 80 km | thick cumulus layers the egg punches through (a puff burst), a hot-air balloon, a blimp | blue to pale |
| 3 | The Thin Blue | 80 - 400 km | the blue thins to black, stars fade in, the Earth's curve below with a glowing rim, a satellite | indigo to black |
| 4 | Moonside | 400,000 km - 0.5 light years | the Moon passes HUGE (cratered, lit from one side), the Earth small behind it, an astronaut flag | black and stars |
| 5 | The Fizz | 0.5 - 900 light years | a purple-pink space full of rising soda bubbles and cyan forked lightning, the stars stretched into streaks | violet |

- Past 900 light years the counter keeps climbing, with K, M and B suffixes, inside The Fizz. That is the "number going absurd" hook, carried without a sixth zone.

## 4. The loop, beat by beat (every one is a requirement)
1. **TOSS.**
   - Bo stands on the pad hugging the egg. The big orange TOSS! pill pulses at the bottom centre, with an AUTO toggle beside it.
   - A tap on the pill, or the space key, starts the throw.
2. **The meter.**
   - A vertical rainbow bar (red at the bottom, through orange, yellow, green and blue, to purple at the top) appears at Bo's right, with "TAP!" above it.
   - A white marker runs up and down it, one round trip every 2.4 s (from the footage, low confidence; `data/meter.json`).
   - The top 12% is the sweet zone. A tap in it shows PERFECT! with a star burst. A tap within 40 ms of the very top shows FRAME PERFECT!, worth +20% height.
   - A tap anywhere else throws weaker, by where it lands on the bar.
3. **The heave.** Bo squats and heaves, the egg leaves the hands at the top of the arms, and the cut goes to the flight at 0.30 s.
4. **The flight.**
   - The camera is side-on and locked: the egg sits at the screen's centre with a long trail below it, magenta fading to cyan, and radial speed lines.
   - A thin horizontal line crosses the screen at the egg, with the live distance just above it.
   - The zone banner at the top swaps as each zone is passed, and its pills fill.
   - At the top right, the egg panel shows the luck multiplier rising with height.
   - "x2 LUCK" gift boxes float into the egg's path and are collected with a pop.
   - A top throw climbs for about 10 s and falls for about 2.5 s back down through the layers.
5. **The crack.** The egg lands on the yard with a white flash, a dark crack decal, a short screen shake and a burst of shell pieces.
6. **The roll.**
   - The yard dims and a black SILHOUETTE of the pet stands up out of the shell.
   - Above it, "1 in N" rolls through about 12 values in 1.8 s, slowing, with a tick per value. Then it lands on the real odds with the rarity word in its colour.
   - Odds of 1 in 100 or rarer add LUCKY! with gold rays.
   - The silhouette fills with colour in a pop. The pet's name shows, and "GOLD!" when it is the gold mutation.
7. **To the pen.**
   - The pet hops in two arcs into the pen and stands there bobbing.
   - The pen's sign reads "Your Pen $X/s". Cash ticks up at the bottom left, with the green rate beside it.
   - The pen holds 7 pets; an eighth replaces the weakest, said with a small toast.
8. **TRAIN (the one upgrade).**
   - Hold the TRAIN button: Bo steps onto the yellow pad (a cut, not a walk) and curls the dumbbell.
   - Each curl floats "+XP" numbers. Each level adds +5 Strength.
   - Strength multiplies the next throw's height.
9. **AUTO** throws again by itself with an average tap. It is for idle play and the walk tests.

## 5. The numbers (DESIGNED, said so: the original's formula is unknown; `data/economy.json`)
- **Height.** peak = a closed-form curve of (the meter score x Strength). It is monotone in both, and the counter shown is a monotone map of the peak.
  - A fresh player's PERFECT first throw peaks at about 55 m, inside Rooftops (the original's first throw read 54.6 m, FoltynPlays 0:12).
- **Progress.** Cloud Shelf after about 2 minutes of throws and training, The Thin Blue at about 5, Moonside at about 9, The Fizz at about 14. All are measured by the walls on a scripted player.
- **Luck.** Luck = the zone's base luck (1.0, 1.6, 3, 8, 25) x the pickups collected (x2 each). The rarity odds shift with luck.
- **The save for the film.** `?save=late` starts at a level where a PERFECT throw reaches The Fizz. It is the filmed run, matching the original's late-game footage, and the walls use it too.

## 6. The pets (8, authored as code; `data/pets.json`)
| rarity | base odds | colour of the word | the pets |
|---|---|---|---|
| Common | 1 in 2 / 1 in 3 | white | Pip (a round chick, one tuft); Ribbit (a frog with a lily-pad hat) |
| Uncommon | 1 in 8 / 1 in 12 | green | Dash (a fox, big tail); Wad (a penguin with a scarf) |
| Rare | 1 in 40 | blue | Lune (a moon bunny, pale with crater spots) |
| Epic | 1 in 150 | purple | Orbit (a small space whale with a ring around it) |
| Legendary | 1 in 600 | orange | Comet (a dragon with a flame tail), HUGE size: 2.5x Bo |
| Mythic | 1 in 2,500 | rainbow | Fizzle (an axolotl made of soda bubbles), only above Moonside |

- GOLD is a mutation on any pet, 1 in 20: the pet is gold-tinted and earns x2.
- Each pet earns its own $/s by rarity.
- Pet faces: eyes and mouths are part of the model, never a texture decal.

## 7. Art direction (bright toy plastic, matching the original's saturation; no AI images, models or video anywhere)
- **Material:** lit toy plastic, flat-ish shading with a soft specular, soft shadows, light bloom on the trail, the pickups and the PERFECT! burst.
- **Palette:**

| use | colour |
|---|---|
| grass | #3FC94A / #36B541 |
| sky, top to horizon | #3D9BFF to #BFE6FF |
| towers | #2E7DFF glass, white frames |
| trail | #FF3DCB to #34E6FF |
| gold | #FFC93C |
| the TOSS pill | #FF8A1F |
| The Fizz | #6A2BD9 to #FF5FD2 |

- **Type:** Fredoka (OFL) heavy, white with a dark rounded outline. Big text pops scale from 0.6 to 1.15 to 1.0 in 0.25 s.
- **THE TONE WALL** (Rob Run's lesson):
  - Measure the mean saturation and value of six frames of ours (the yard, Rooftops, Cloud Shelf, The Thin Blue, Moonside, The Fizz).
  - Measure the original's frames at the matching moments, sampled in-page in Chrome by looking only, so nothing is downloaded. The original's numbers go into `research/TONE_REF.json`.
  - Ours sits within ±12% on saturation and ±10% on value, or the wall is red.
- **Sound** (ours, ZzFX, MIT): a rising whoosh whose pitch follows the height, the crack, the odds tick, a coin tick, the PERFECT! sting and the LUCKY! fanfare.
- **Music** (Walzer, MIT, pinned release): one song whose layers come in as the egg climbs (intensity = the height fraction). It is weighed on a phone before it stays.

## 8. The first five seconds (the game opens on this, and so does our side of the reel)
- 0.0 s: Bo on the pad hugging the egg, the towers behind, the TOSS! pill pulsing.
- 0.4 s: the tap, and the meter springs in.
- 1.3 s: the tap near the top: PERFECT! and the star burst.
- 1.6 s: the heave and the cut.
- 1.9-5.0 s: the egg rockets past the tower tops into the clouds, the counter racing and the Cloud Shelf banner landing.

In the reel, our first frame is the meter (LIMITS.md: open on the meter, end on the zone ladder, so it never reads as Snipe 2).

## 9. The HUD (read upright AND turned; no HUD over HUD)
- **On the ground:**
  - bottom centre: TOSS! and AUTO;
  - bottom left: cash with the green $/s;
  - left: TRAIN with the level and XP bar;
  - top right: Strength.
- **In flight,** everything collapses to:
  - the zone banner and its pills (top centre);
  - the distance line;
  - the luck panel (top right).
- **Portrait first** (the climb is vertical), and turned it still reads.

## 10. Technical approach (proven, pinned, vendored; no build step)
- **three.js**, the version ep2_snipe vendored. ES modules, the game laid out as data (zones, pets, economy, meter).
- **The flight is not a simulation** (RESEARCH.md §1). The camera and the egg stay at the origin and the layers move: a closed-form height and a monotone display map. No floating origin and no physics engine.
- **Reused from our own Snipe base** (ep2_snipe/game/src), restyled and said so in CREDITS:
  - debris.js for the shell;
  - reveal.js reworked into the silhouette roll;
  - pen.js;
  - banner.js for the pops.
- **The models are written as code** with Sculta (`sculta-3d` 0.4.6; the same tool as `forma-3d` 0.4.5 on disk, renamed 7 Dec). That covers Bo, the egg, the pets, the pad, the pen, the towers, the satellite and the Moon. The `.sculta` sources and the built GLBs are ours. The tool's GPL-3.0 does not reach its output, and that is recorded in CREDITS.
- **The altitude-keyed sky layers are NEW CODE.** No open example exists (RESEARCH.md §2), and that is said in CREDITS.
- **Phone:** inside the platform's weight (192 MB), every surface at or under 4096. Walked by taps (player_walk.mjs) upright and turned.

## 11. The bar
- **It reads as the original in one second:** the rainbow meter, PERFECT!, and the egg rocketing up with a number exploding.
- **It holds beside the original's footage at 1:1.** Every zone is a world, never a flat colour with a word on it. The pets have faces and personality. The look is as bright as theirs, by the tone wall.
- **A viewer plays the loop three times on a phone,** and each time something new is seen: a new zone, a new pet, LUCKY!.
- **Green checks are the floor, never the verdict.** The orchestrator judges the moving result at full size against the footage.

## Amendments
- 10 Dec 06:35 (from research/TONE_REF.json): the original's Moon zone measures DARK (sat 0.335, val 0.407: a big pixel Earth over a near-black field). Moonside is held to that frame with the same tolerances, so ours is a mostly black field with the Moon lit hard from one side, never a bright grey wash. The other five frames sit at sat 0.71-0.85, val 0.56-0.86: ours must be that hot. The original passes a late zone in about 0.1 s; ours holds each zone about 2 s so a viewer reads it (our choice, said so).
- 10 Dec 08:55 (on his word: "We need the lift off to be better and actually comparable with the frames of what is happening in the original!"). THE LIFT-OFF, read frame by frame from yt1 351.0-355.0 s (reel/source_original/yt1_351-366.mp4, 4K 60 fps; strips research/liftoff_original_10fps.png and _4fps.png; ours before: research/liftoff_ours_before_4fps.png). This REVERSES the 06:35 line "ours holds each zone about 2 s" for the late (PERFECT, high-strength) flight; the first throw at level 0 keeps its slower curve.
  The original, beat by beat (t = seconds into the file; release = 1.55):
  · 0.0-1.5 WIDE 16:9 SHOT: the thrower full body, centre-left, holding a big egg over his torso; the fat rainbow bar right of him, as tall as he is plus half, its top near the top fifth; a white marker bar sweeps the bar bottom to top in about 0.75 s; "TAP!" then "PERFECT!" UNDER the bar; a gold star bursts at the bar's top on PERFECT.
  · 1.6 THE BURST: a cyan-white shockwave dome erupts from the thrower and fills about 70% of the frame for about 0.1-0.15 s; the bar is still in view.
  · 1.7 already above the city, 234 m: the camera is high, the towers are BELOW, the egg is small in the upper middle with a FAT BRAIDED RAINBOW TRAIL (pink, cyan, purple strands, sparkling, wider than the egg) hanging below it; the bar still on the right for a beat.
  · 1.8 1.07 km (blimp, mushroom cloud) · 1.9 4.58 km (planes) · 2.0 41 km "Edge of Space" (satellites, UFOs, a cluster of rainbow gift boxes = luck) · 2.1 355 km (Earth top left) · 2.2 539 LIGHT YRS (purple, streaks, motion blur) · 2.3 1K · 2.4 1.79K · 2.75 5.37K · 3.0 21.2K · 3.25 82K · 3.5 286K · 3.75 956K ly, and on into the millions and billions by the clip's end.
  · Throughout the flight: the counter is ONE thin white line across the whole frame at about the top third, the number big just above it at the egg; the zone name big at top left with its icon and three stage pills (I II III) under it; the luck badge top right.
  So: the number reaches km within 0.3 s of release and light years within 0.7 s; each early zone is on screen about 0.1 s; the light-year climb is about x4 every 0.25 s. Ours (before): 1.19 m at release+0.2, 3.26 km at release+2.4, a thin pink beam, no burst, a close portrait framing.
  THE BAR, said so: ours reaches km by release+0.3 s and light years by release+0.8 s, then about x4 per 0.25 s (the read table is the target within a factor of 2 at each instant); the burst; the fat braided rainbow trail; the wide 16:9 framing for the comparison (filmed turned, the game's real landscape layout); the counter line and zone title as above. Our zones still each show (H2: the zones prove the number), as flashes like theirs.
- 10 Dec 10:25 (builder, the lift-off round, built to the 08:55 amendment): DONE as specced, with these numbers: the late climb follows game/data/liftoff.json (the table in research/LIFTOFF_READ.md), 8.35 s up to 26.1B light years and 4.5 s down; economy expRate 1.2 -> 1.577 so a level-36 PERFECT peaks there (a first PERFECT is still 55 m, and any throw below Moonside keeps the old slow curve); the zone knots moved to the footage's flashes (Rooftops, Cloud Shelf from 1 km, The Thin Blue from 10 km, Moonside from 150 km, The Fizz from 100 light years); from level 10 the meter sweeps bottom to top in 1.04 s (the original's, 62 frames at 60 fps); PERFECT! sits under the bar; the burst is a 0.133 s cyan-white dome (82% of the frame pale at +0.05 s); the flight HUD is the thin line at 35% of the height with the number above it, the egg at 46% (so egg_centred holds), the zone name top left with I II III pills, the luck badge top right; turned, the camera closes on the thrower for the throw (meter, heave, burst) and keeps the wide view for the yard and the pen. Walls changed with it: perfect_beats_bad (PERFECT! under the bar), the zone walls' second look at 33 ms not 100 ms, luck_by_height (the pickup ratio is read on the multiplier, the base moves between two frames), tone_match (INSTANTS moved to inside each zone's flash; tolerances and TONE_REF.json untouched). Added: liftoff_curve, release_burst, meter_sweep, zones_flash.
- 10 Dec 09:55 (orchestrator, on his word: "The vfx is terrible on our end and the character legs need better work"). Stills side by side: research/vfx_original_char_burst_trail.png (yt1 file 1.00 s, 1.62 s, 1.85 s) and research/vfx_ours_before_char_burst_trail.png (pair1 at the same offsets); Bo: research/bo_legs_before.png.
  WHAT IS WRONG, read off the frames:
  · THE BURST. Theirs is ENERGY: dozens of curved cyan-white light streaks fountaining up and out from the thrower like a dome of arcs, a glow at the core, turf cubes and dirt chunks blown up off the ground, sparkle specks, and the scene still readable through it. Ours is a flat white haze that fogs the frame. (My 08:55 line "fills 60-80% of the frame" and its wall asked for pale pixels and got fog: that bar is replaced below.)
  · THE TRAIL. Theirs is LIGHT: several thin glowing strands (magenta, pink, cyan, a white core) weaving loosely below the egg, long, fading down its length, additive over the sky, the egg itself glowing. Ours is an opaque pastel candy twist, a solid plastic corkscrew.
  · THE LEGS. Bo's legs are 0.28 m stubs (a quarter of his 1.15 m) in box shorts with flat red box shoes; behind the egg he reads as legless. The original's thrower stands on legs about 45% of his height, feet apart, in sneakers with white soles. And theirs winds up for about 0.8 s after the tap; ours throws in 0.3 s with no legs in the throw.
  THE BAR:
  · Burst = additive stretched light streaks + ground ring + turf/dirt debris + sparkles + a core glow, built on three.quarks 0.17.1 (MIT, proven-stack's vendored copy) with the game's bloom; the scene behind stays readable.
  · Trail = 4-6 thin additive ribbons + a white core + shed sparkles, loose weave, long, fading in width and alpha; the egg glows in flight. Never opaque.
  · Bo keeps his own toy look (our character, never theirs) with real legs: thigh, knee, shin, sneaker; legs about 40% of his height; a stance; a wind-up of about 0.8 s with the knees bending and the hips dropping, then the legs driving him up onto his toes at release.
- 10 Dec 12:40 (builder, the vfx and legs round, built to the 09:55 amendment): DONE. Burst = three.quarks 0.17.1 (about 120 stretched additive streaks, a core glow, a ground ring, 48 specks; debris.js turf and dirt cubes), the old haze dome removed (plant `haze`). Trail = five thin additive ribbons plus a white core in our own shader (not quarks' Trail mode, said why in CREDITS), quarks sparkles shed along it. Bo's legs are 0.553 m of 1.42 m (hip to sole 0.39, was 0.28), knee and ankle pivots, a 0.8 s wind-up (knees to 42 degrees, then the drive, heels up, a hop). The wind-up moved the release 0.5 s later in every throw (tap to release 0.3 -> 0.8 s, as the original's). Walls: release_burst replaced, trail_is_light, luck_labels_apart, no_earth_in_fizz, legs_proportion, windup_knees. To hold tone_match the trail's gain is eased to 0.62 in the two daylight zones and the flight bloom strength lowered (0.55/0.35 -> 0.40/0.25); no tolerance or reference moved.

### 14:07 THE WHOLE FRAME (his word: "Literally you must reproduce all we see in the video frame at high quality!")

Read at full size from yt1 351-366 s (research/frame_inventory_original_A.jpg = 0.6 / 1.62 / 1.9 / 2.4 s; _B.jpg = 3.5 / 6 / 10 / 13 s).
NOT the game and NOT reproduced: the YouTuber's edit, which is the "POV: Techy" caption, the cartoon reaction faces, the cat meme, the
zoom punches, and the Roblox system icons top-left. EVERYTHING ELSE in the frame is reproduced: same kind of element, same place, same
size (within 25% of its box as a fraction of the frame), same moment, as bright and as clean. Our names, our art, our characters (clean
room: kinds, placement, timing, never their names or pictures).

THE GROUND (0 - 1.55 s)
- G1 City behind: tall glass towers with window GRIDS (framed panes, lit ones warm) and WHITE STEEL TRUSS lattices (X-braced towers),
  a striped awning stall, a wooden pen fence left; dense, filling the upper 60% of the frame. Ours today: plain blue slabs.
- G2 Ground: bright green checker turf to the horizon. No round launch pad under him (theirs has none): the pad goes.
- G3 Him: centre-left, egg held at chest in both hands, a small pet floating at his shoulder, a sparkle fountain to the right.
- G4 Meter: right of centre, tall (about 55% of the game height), rounded, green-yellow-red gradient with DIAGONAL STRIPES, a rainbow
  cap, a fat white marker; "TAP!" below in big white with a black outline. On release the bar becomes full rainbow vertical stripes and
  the label "PERFECT!" in rainbow-gradient letters.
- G5 HUD: bottom-left the strength badge (flexed-arm icon, number) and the rebirth gear (xN); a bottom bar "TRIPLE TOSS [toggle]
  DETAILS" with "CANCEL" at the left while the meter runs; top-right a booster card (clover icon, "100x LUCK / TAP TO USE 1", "N LEFT",
  DETAILS). EVERY ONE WORKS by a tap: the booster gives the next throw x100 luck and counts down; TRIPLE TOSS rolls three hatches; CANCEL
  stops the meter; DETAILS opens a short panel. A control on screen that does nothing is a defect.

THE RELEASE (1.55 - 1.9 s)
- R1 A DOME OF LIGHT ARCS: cyan-white ribbons arching up and over him from the ground, filling the frame, a white bloom at the core.
- R2 Turf cubes (green blocks) and brown dirt chunks thrown out low; a white puff at his feet.

THE FLIGHT (1.9 s on)
- F1 Top centre: zone TITLE with its icon, huge on entry (about 45% of the frame wide), settling smaller; under it three pills I II III
  that fill as the zone passes, coloured per zone.
- F2 Top right: the egg card (egg icon, egg name, zone chip, rainbow gem + "1.17X LUCK (100x)").
- F3 The counter ("2.23 km", "1.36K LIGHT YRS") sitting on a full-width white line with tick ends; a RED best line with its tile
  (icon, "your best", the number) when a best exists; the counter text turns red-orange as it nears the best.
- F4 The x2 luck pickup is a round badge (gift + clover + tap hand, "x2 LUCK" pill) with white radial rays, left of centre.
- F5 The egg rises at centre, camera above it; its trail is a STRAIGHT, LONG column straight down to the bottom edge, cyan / magenta /
  blue, flickering blocky segments, a glowing ring at the egg. 4-6 long white speed streaks, nearly vertical, in parallax.
- F6 Zones, each a whole world, not a tint: sky (blue, block clouds, a block airliner, saucers) -> deep space (purple starfield, an
  orange-red planet horizon below) -> a VIOLET PLASMA WEB filling the frame (our Fizz) -> a GIANT RAINBOW CELL SPHERE with white radial
  rays (new, ours: "The Kaleido") -> a GLITCH world (magenta-black checker slabs, colour bars, green equaliser bars, pixel squares, dark
  green) (new, ours: "Dead Pixel"). Heights follow their clip: the sphere about 100M - 10B ly, the glitch from about 10B ly.
- F7 The egg changes into the zone's egg as it climbs (the card's icon and the egg in flight).

THE BAR: research/FRAME_ELEMENTS.json holds each element's box in their frame at its moment; ours, filmed at the same moment after the
release frame, is within 25% on every box, and the pairs are re-cut. A screenshot by eye is not the test; the walls read the boxes, the
controls by taps, and the new zones' colours.

### 15:40 THE WAY DOWN (his word: "Look at the frames of the original, analyze them and turn these into requirements. You see how the egg goes back down to earth and the effects follow it. It look like the effects have a straight line on the egg. Not good")

Read from their frames at release +7.5 to +12.85 s beside ours (research/descent_theirs_vs_ours_A.png / _B.png, left theirs, right ours).
My 14:07 line "a STRAIGHT, LONG column straight down" was WRONG and made it: ours is a rigid stick glued under the egg, the same going up
and coming down. Theirs is the egg's PATH:
- D1 THE TRAIL IS WHERE THE EGG HAS BEEN. It is emitted in world space from the egg's past positions, so it lags and bends with the egg.
  Going up it streams below the egg; after the peak (+8.35 s) the egg turns and falls, and within ~0.3 s the trail is ABOVE the egg,
  running from the egg up to the top edge, for the whole way down.
- D2 THE EGG SWAYS, THE TRAIL BENDS. Their egg drifts left and right of centre (about +-3-6% of the frame width, a slow 1-2 s
  wobble); the trail follows in soft S-curves, never a ruler line. Width about the egg's at the egg.
- D3 IT IS GLITCHY LIGHT, NOT A TUBE. Bands of magenta, cyan, green and white, with blocky rectangular fragments (ring pieces) shed
  around the egg that drift off and fade; the bands shift along the length.
- D4 ON THE WAY DOWN the egg sits at about 45-60% of the frame height with the trail above it; the zones pass in reverse, each title
  punching in again, the counter falling.
- D5 THE LANDING: at the crack (+12.85 s) the egg hits the ground in a white-cyan impact flash filling the frame, green turf and blocks
  thrown up, the ground zone's title in. Ours today is a pale yellow wash: wrong.
THE BAR: walls read the trail against the egg's own recorded path (bend follows the sway), the flip after the peak (trail above the egg
on the descent), and the landing frame's colour (white-cyan core, not yellow). trail_straight is retired: its rule was mine and wrong.

### 15:55 THE EGG NEVER PASSES THROUGH HIM (his word: "Also the egg is passing through the guys's body! Not good")

Read at release -0.3 / -0.15 / 0 / +0.05 / +0.12 s (research/throw_clip_theirs_vs_ours.png, theirs top). Theirs: the egg is held in
both hands IN FRONT of his chest, between him and the camera, through the whole wind-up; at release it rises in front of him and he
stays whole behind it. Ours: at -0.3 s the egg is hidden, at -0.15 s it covers his face, at 0 / +0.05 s it is inside his body.
- E1 THE HOLD: the egg in both hands in front of the chest through the wind-up and the squat, never hidden behind or inside him.
- E2 THE LAUNCH: it leaves from his hands and rises in front of his body; its volume never intersects his body or head at any frame.
- E3 THE FRAMING: theirs shows him about a third of the game height at -0.3 s with the city around; ours is closer: match it.
