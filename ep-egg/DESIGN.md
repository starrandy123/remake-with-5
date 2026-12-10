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
- 10 Dec 06:35 (orchestrator, from research/TONE_REF.json): the original's Moon zone measures DARK (sat 0.335, val 0.407: a big pixel Earth over a near-black field). Moonside is held to that frame with the same tolerances, so ours is a mostly black field with the Moon lit hard from one side, never a bright grey wash. The other five frames sit at sat 0.71-0.85, val 0.56-0.86: ours must be that hot. The original passes a late zone in about 0.1 s; ours holds each zone about 2 s so a viewer reads it (our choice, said so).
