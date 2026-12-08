# STILTWATER RAID — the design (Opus lead, 7 Dec 2026)

"Can I remake Clash of Clans with less than 5% of my Claude usage?" One raid on one base, as our own original harbour village and raiders.
His words (7 Dec): "see if we can remake clash of clans with less than 5% with the high quality and all I asked for ... Bro the sniping one needs to
be the winning format and us breaking down and showing what's up". Standing (6 Dec): "find open source games and tools that will get us close ...
so we can do it well with no slop". Facts, numbers and sources: `scout/2026-12-07_remake5_clash/FEASIBILITY.md` (FEAS). This file is the design;
builders do not choose the concept.

## 1. The experience in one sentence
A three-minute raid on a phone: you land a crew of harbour raiders on the tidal flats of a stilt-house village, they storm it on their own (brutes
rush the nearest building, slingers pelt from range, a bulwark walks straight at the guns, breachers roll powder kegs into the palisade), the village
fights back with harpoons, flare darts and lobbed stone pots, buildings flash, shake, smoke and burst apart into the very parts they were built from,
and the razed % climbs while three brass compass stars pop at 50 %, at the Hearth, and at 100 %.

## 2. The first five seconds (what the opening frame must show)
0.0 s — The whole village under the fixed angled camera, late-afternoon sun, long shadows to the north-east. ALIVE before any tap: teal water laps
the stilts with a foam line, pennants ripple on the Hearth and the spires, chimney smoke curls from both smokehouses and the Hearth, two rowboats bob
at the south dock, two gulls circle. On touch, a small "TAP TO START" plate (the platform rule; it must never cover the village's centre).
~1.5 s — the tray slides up: four sailcloth tags (Brute ×21, Slinger ×21, Bulwark ×4, Breacher ×6), the Brute tag already chosen. A hint strip:
"Tap the sand to land your raiders". The scout clock reads 0:30 (the battle clock starts at the first landing or when the scout clock ends).
~3 s — one tap on the west flats: a sand-puff ring and THREE brutes pop in (a small squash-and-stretch), they turn and run at the nearest cottage.
~4.5 s — the west Bolt Post's turret swings round, recoils, a harpoon streaks out, the first brute flashes white. That is the hook frame.

## 3. The journey, beat by beat (a typical first raid)
1. **Scout (0-30 s, optional):** pinch to zoom, drag to pan; the village idles. Tapping inside the no-landing margin shows the margin as a dashed bone
   tide-line around the buildings for 1.5 s with a rust ripple at the finger (refusal), no troop lost.
2. **Landing:** tap = one squad (Brute 3, Slinger 3, Bulwark 1, Breacher 1). Press-and-hold 0.2 s then drag = a line of the chosen troop laid
   along the finger, one every 0.12 s. A quick drag pans. Two fingers pinch and pan. Desktop: click lands, hold-drag lays, right-drag/space-drag pans,
   wheel zooms.
3. **The outer ring:** brutes and slingers clear the cottages, net lofts, salt pan and boat shed outside the palisade (the genre's funnel); the
   bolt posts and spires pick them off; the lobber's stone pots splash clumps.
4. **The palisade:** troops path through the north-east gap if they can; where the way is sealed they hack at the stakes. Breachers roll their kegs
   to the wall that seals the way to the nearest building and blow it (flash, ring, stakes thrown), opening the inner compartment.
5. **The core:** the bulwark walks under the guns to the defenses; the lobber cannot hit anything inside its dead zone; the Hearth falls (star).
6. **The end:** every building down, or the clock at 0:00, or every troop landed and fallen, or "Sound the retreat". The results card: stars,
   % razed, time used, raiders spent, "Raid again" (a fresh battle, same base, same seed).

## 4. Art direction — an original stilt-house tidal harbour (FEAS §6 LOOK)
**Setting.** A village of tarred timber on stilts and planked decks, built on a low mud island ringed by wet tidal sand, ringed by shallow teal water.
Raiders land on the sand flats. Nothing medieval-cartoon: no stone castles, no grass meadows, no gold, no purple, no red roofs, no knights or orcs.
**Light.** One warm low sun (colour #FFD9A8, from the west-south-west, elevation ~28°), a hemisphere fill (sky #9FD3D0, ground #7C6448), soft
shadows from the buildings falling long to the north-east; a thin warm haze over the far water; ACES or AgX tone mapping, exposure tuned on the
opening frame. Shadows from STATIC buildings come from one shadow map that re-renders only when a building changes (autoUpdate off,
needsUpdate on a crumble); troops get a soft baked blob.
**Palette (the one list; Forma mats and three.js use these and nothing else; A1 counts them):**
water deep #1F6F73 · water shallow #3FA39A · foam #E8F1E6 · wet sand #B9A27A · dry sand #D2BE94 · mud #7C6448 · bone #E6DCC6 · sailcloth #EFE6D2 ·
weathered wood #8C6B4D · tar #3A2A21 · driftwood #A39A8A · rust #B4532A · ochre #D9A23E · verdigris #5D9C8A · stone #8E8A80 · slate #5C5F66 ·
kelp #4F6B3A · ember #FF9A3C · outline #241913.
**Surfaces.** Flat-shaded low poly (MeshLambert or a 3-band toon ramp, flatShading), our own dark-tar inverted-hull outline (thin, #241913) on
buildings and troops. Water: a shader plane, deep→shallow gradient by distance to the island, a moving foam band at the shoreline and around every
stilt, sun glints. Cloth (pennants, sails, nets) waves in the vertex shader.
**Buildings (16 on the base; 10 models; footprint in tiles; parts named in BUILD ORDER because the crumble throws these same parts):**
| model | n | tiles | what it is | parts in order (named) |
|---|---|---|---|---|
| Hearth (main hall) | 1 | 4×4 | a long communal hall on thick stilts, steep shingle-and-sailcloth roof, a big stone hearth chimney glowing ember, a bell cupola, a pennant | stilts, deck, walls, roof, chimney, cupola, pennant |
| Bolt Post (defense) | 2 | 3×3 | a stilt platform carrying a swivelling harpoon ballista | stilts, deck, turntable, bow, harpoon (turret = turntable+bow+harpoon) |
| Watch Spire (defense, air+ground) | 2 | 3×3 | a tall tapered timber lattice with a crow's nest, a lamp and a dart-thrower | legs, braces, nest, lamp, thrower (turret = nest+thrower) |
| Lobber (defense, splash, dead zone) | 1 | 3×3 | a counterweight bucket-arm on a turning timber base | base, turntable, frame, arm, weight, bucket (turret; arm swings to fire) |
| Smokehouse | 2 | 3×3 | a squat shed, a fat stone chimney, racks of hanging fish | deck, walls, roof, chimney, racks (emitter `smoke`) |
| Stilt cottage | 3 | 3×3 | a small house on stilts, ladder, shutters, a washing line | stilts, deck, walls, roof, ladder, line |
| Net loft | 2 | 3×3 | an open-sided shed with nets draped and round floats | posts, roof, nets, floats |
| Boat shed | 1 | 3×3 | a long low roof over a slip with a rowboat in it | slip, posts, roof, boat |
| Cistern | 1 | 2×2 | a banded water tank on legs (round: enough segments) | legs, tank, bands, lid |
| Salt pan | 1 | 3×3 | shallow pans, white salt heaps, a rake | rims, pans, heaps, rake |
Palisade wall: tarred driftwood stakes lashed with rope (segment, a joint post, and a broken-stumps version); rubble piles for 2×2, 3×3, 4×4
(planks, stone, a roof slab, darkened).
**Raiders (rigid parts animated by instance matrices: body, head, arm_l, arm_r, leg_l, leg_r, prop; each reads as a silhouette at 64 px; all wear a
rust-and-ochre sash so they read as one crew against the village):**
- **Brute** (0.8 tile tall): stocky, wide shoulders, rust oilskin, a big two-handed caulking mallet held high. Silhouette: wide + raised mallet.
- **Slinger** (0.75): lean, a teal headscarf trailing, a sling cord whirling over the head, a stone pouch. Silhouette: thin + circle over head.
- **Bulwark** (1.3): huge, a door-sized nailed plank shield, kelp coat, a ROUND riveted copper diving-bell helmet. Silhouette: big + tall slab.
- **Breacher** (0.6): small, a bandana, rolling a big black powder keg (round, banded, fuse spark) in front of them. Silhouette: small + big ball.
Round things (helmet, keg, heads, floats, cistern) get enough segments to read round at full size: Forma's weak spot (a SNIPE5 comment: "forma is
only good if your game is very blocky it sucks at making rounded objects"). If a troop reads as a box pile at full size it gets more segments or
another proven route (revolve/loft, or a three.js lathe written as code), named in CREDITS.
**Projectiles.** Harpoon bolt (bone shaft, rust head), flare dart (ember glow), stone pot (stone, trailing dust), sling stone, keg debris.
**Impact frames are the money shot** (beat for beat against the reference read's frame counts; ours in look):
- Shot: the turret turns to its target, recoils (~0.08 s), a bone-white muzzle star for ~3 frames, a streak.
- Hit on a troop: a white flash ~2 frames and a spark puff. Hit on a building: an emissive white-hot pulse ~2-3 frames, a shake (±0.04 tile,
  ~0.15 s decay), 3-5 splinters. Below 50 % HP a roof smoke plume; below 25 % a small fire flicker.
- Crumble: a flash, then the building's OWN Forma parts burst up and out, tumble and sink (~0.5 s), a sand-coloured dust ring ~1.5× the footprint,
  then the rubble pile, smoke lingering ~3 s. A small camera shake for the Hearth only.
- Keg blast: an ember-white flash, a shock ring, stakes thrown, the segment becomes broken stumps.
- Star: a brass compass star (8 points, our shape) bursts in large at screen centre, then flies to its slot; a chime. The % ticks up to its new value.
Exact frame counts and sizes come from `research/REFERENCE_READ.md`; ours must land within ±2 frames at 30 fps of the original's beat.
**HUD (ours, never the original's layout, buttons or number colours):** sailcloth panels with rope edging, bone text with a tar outline, one OFL
font already on disk (condensed, NOT a chunky cartoon face). Top-left: "RAZED 0 %" with a bone bar and the three compass-star slots. Top-right: the
clock. Bottom: the four tags. A small "Sound the retreat" plate. The results card is a pinned sail. No HUD over HUD, upright and turned.
**Sound:** ZzFX (MIT) only, our own presets: harpoon thunk, dart whistle, pot whump, stone crack, timber splinter, keg boom, crumble, star chime,
landing puff, sea and gulls bed. Nothing from the original.

## 5. Clean room (FEAS §6)
Names in the game, the code and the bundle: Stiltwater (the village), the Hearth, Brute, Slinger, Bulwark, Breacher, Bolt Post, Watch Spire,
Lobber, Razed %, compass stars, Sound the retreat. Never: Clash, Supercell, Clash of Clans, Town Hall, Barbarian, Archer, Giant, Wall Breaker,
Wizard, Mortar, Gems, Elixir, Gold (as a resource), Clan, Clan Castle, Builder. No original asset is read, traced or sampled; the footage is
watched for MECHANICS and TIMING only. Wall C1 scans the bundle and the repo for that list and checks the palette's distance from the original's
brand colours (sampled by the reference read); its plant is "Elixir" in a string. The game's name is checked on the web before it ships.

## 6. The technical approach (proven sources first)
- **The sim is ours** (no open base exists with a clean licence, FEAS §3): a pure ES module, no three.js, no DOM, no Math.random, no Date:
  a 40×40 tile grid, a fixed 20 Hz tick, a seeded RNG (mulberry32), integer tick clock. The architecture idea (sim apart from presentation, fixed
  20 Hz, replay from recorded inputs) is web-coc's, read as an IDEA only (no code, no data, no art). Grid A*: **EasyStar.js (MIT), vendored,
  `enableSync()`**, diagonals on, no corner cutting, walls acceptable at a tile cost, building tiles closed. A replay = `{base, seed, deploys:[{t,
  type, x, z}]}`; the same replay always gives the same end hash. The sim emits EVENTS for the renderer (deploy, retarget, path, shot, hit,
  wall-down, building-down, troop-down, pct, star, end) and, in debug, each troop's path and target per tick (C4).
- **Targeting (ours, "an approximation tuned by footage"):** a troop picks its preferred class (Bulwark: defenses while any stands; Breacher: the
  first wall on the A* path to the nearest building, else the nearest building; others: the nearest building) by straight-line distance to the
  footprint, paths with A* (walls at cost), and if the path crosses a wall it attacks that wall first, then repaths. Slingers shoot over walls
  (they stop as soon as the footprint is in range). Troops never retarget until their target falls. Defenses take the nearest valid troop in range
  (respect the dead zone and air/ground) and keep it until it dies or leaves range. Projectiles fly real ticks; damage lands on impact.
- **Render:** three.js r187 (pinned, as ep 2), @three.ez/instanced-mesh (agargaro, MIT) for the raider crowd, walls and chunks, three.quarks (MIT)
  for smoke, dust, sparks and fire. The render interpolates between sim ticks. Each building model's Forma parts are merged at load into ONE
  vertex-coloured geometry per model (part materials → vertex colours), with the part list kept so the crumble spawns the parts as chunks. Turrets
  are re-pivoted at load (Forma bakes vertices in world space; FORMA_NOTES.md). Inverted-hull outline from smoothed normals.
- **Camera:** PerspectiveCamera with a narrow FOV (~25°, near-orthographic), fixed yaw 45°, pitch ~52° (match the reference read), pinch zoom
  clamped between the whole village and a close view, pan clamped to the map. No rotation.
- **Assets by code:** Forma 0.4.5 (GPL-3.0, BUILD TIME only; we ship its exported GLBs, never its code; ep 2's install `remake5/ep2_snipe/forma/
  forma.sh`, run from our own folder). Ground, water, docks and cloth are three.js written as code. No AI-generated images, models, video or audio.
- **Libraries** (FEAS-cleared, scanned before use, pinned, each with its LICENCE in `vendor/`): three 0.187.0, @three.ez/instanced-mesh,
  three.quarks, easystarjs 0.4.4, ZzFX. Anything else waits for his word.

## 7. Our numbers (FIRST tuning; ratios from FEAS §1; recorded as OURS; re-measured against footage)
Tile = 1 world unit. Tick 20 Hz. Battle 180 s, scout 30 s. No landing within 1 tile of any building's footprint, nor on water.
| raider | HP | dmg / hit | hit every | range (tiles) | speed (tiles/s) | per tap | army | prefers |
|---|---|---|---|---|---|---|---|---|
| Brute | 110 | 22 | 1.0 s | 0.6 | 1.6 | 3 | 21 | nearest building |
| Slinger | 44 | 18 | 1.0 s | 3.5 | 2.4 | 3 | 21 | nearest building (over walls) |
| Bulwark | 900 | 48 | 2.0 s | 1.0 | 1.2 | 1 | 4 | defenses while any stands |
| Breacher | 50 | 30 (×40 vs walls, splash 1.5, dies) | once | 0.6 | 2.4 | 1 | 6 | the wall that seals the way |
| defense | HP | dmg / shot | every | range | dead zone | targets | splash |
|---|---|---|---|---|---|---|---|
| Bolt Post | 600 | 24 | 0.8 s | 9 | – | ground | – |
| Watch Spire | 600 | 28 | 1.0 s | 10 | – | ground + air | – |
| Lobber | 600 | 40 | 5.0 s | 11 | 4 | ground | 1.5 |
Hearth 2000 · cottage 400 · net loft 350 · smokehouse 450 · boat shed 500 · cistern 300 · salt pan 250 · wall segment 900.
Razed % = Σ max-HP of FALLEN non-wall buildings / Σ max-HP of all non-wall buildings (it jumps when a building falls: the satisfying pop).
Stars: one at ≥ 50 %, one when the Hearth falls, one at 100 %, independent. Tuning target: a naive spread earns 1-2 stars; 3 stars needs the
breachers spent on the inner ring.

## 8. The base: "Stiltwater" (authored as data, `sim/base.json`, with an ASCII map in its header)
40×40 grid. The mud island fills about tiles 6-33; the sand flats ring it; the grid edge is the water line. Hearth 4×4 at the centre. An INNER
palisade ring (~16 segments, sealed: breachers matter) holds the Hearth and the Lobber (its dead zone covers the core). An OUTER palisade arc
(~24 segments) holds both Watch Spires, one Bolt Post and one smokehouse, with ONE two-tile gap on the north-east (so W9's path-around has a
natural case and the reel shows troops finding it). Outside the palisade: 3 cottages, 2 net lofts, the salt pan, the boat shed on the south dock,
the cistern, the second smokehouse, and the second Bolt Post on the west covering the flats (the first tower to fire on a west landing).
16 buildings, ~40 wall segments.

## 9. Walls (each planted RED then GREEN; `tools/prove.mjs --prove` writes one JSON line per check, C6)
W1 same replay twice → same hash (plant: Math.random in the sim) · W2 landing refused inside the margin · W3 the clock ends at 180.0 s of sim time
· W4 razed % = the HP-weighted share (plant: count buildings equally) · W5 the Lobber cannot hit inside 4 tiles · W6 a ground-only defense ignores
an air target · W7 splash hits two adjacent troops, not a third out of radius · W8 the Bulwark ignores non-defenses while a defense stands (plant:
nearest) · W9 troops path round when a gap exists and break a wall only when sealed · W10 a Breacher dies on its blast and walls take ×40 ·
W11 stars at 50 % / Hearth / 100 % exactly · W12 100 % needs every building down · A1 asset census (every mesh in CREDITS, no AI images, palette
count = the list, silhouette read at 64 px) · C1 clean room (names + palette distance; plant "Elixir") · P1 the phone weigh under 192 MB upright,
turned and back · G1 `__MOSA_BOOT.ok` on the first painted frame · G2 TAP TO START on touch · G3 no HUD over HUD, upright and turned.
Green is the floor; the verdict is the lead's eye on the moving result at full size beside the footage.

## 10. What the reel needs captured (NEXT_SET §3 C1-C8 + plan §9 C9, into `reel/capture/`, indexed in CAPTURE.md)
C1 the tool cards (Forma 0.4.5 GPL-3.0 build-time; three.js r187 + three.quarks MIT; EasyStar.js MIT; Claude reading the footage into walls) ·
C2 one hero building's `.forma` at 4-5 stages, its GLB after each, turntable frames, the real command and output · C3 `film/assemble.html?assemble=1`
(water, island, docks, palisade rising, buildings dropping in, on a frame clock) · C4 `film/paths.html` (paths and target lines from a replay: the
Bulwark's and a Breacher's, a wall going sealed → blown) · C5 REFERENCE_READ.md and its frames · C6 REQUIREMENTS.md + the prove log · C7 the meter
in PROGRESS.md · C8 same-moment pairs beside the credited footage (first defense hit, a wall blown, a building crumbling, the stars) AND at least one
UNBROKEN 6-8 s stretch of our raid (landing, the first tower firing, a wall blown, a building crumbling) — orgo-u-f1, from a SNIPE5 comment · C9 each
of his pushes with the meter beside it (`proof/checkpoints/`). Every capture is made by the build's own scripts, at 1080×1920 and 1920×1080, from a
stored replay so the film can re-render the same raid at 4K from any angle.

## 11. Not bought (said in the reel in one honest line)
The economy, upgrades, training, heroes, clans, spells, a second map, skinned animation, multiplayer. The stretch (save YOUR layout in the
sandbox database and a friend raids it, the replay stored as an input list) runs only if S5 is green under 3.0 own points.

## 12. The bar
At full size beside the same moment of the footage: it reads as the genre at once and is plainly NOT the original (palette, names, shapes); every
object is a finished model with outline and warm light (no grey defaults, no placeholder boxes, no floating parts, no troop that is a box pile); the
water and the village are alive in the first second; the impact beats land within ±2 frames of the original's; 60 fps on this laptop and ≥ 30 fps on
a phone with 50 raiders and effects; under the phone ceiling upright, turned and back. Two correction rounds at most per piece; over budget, cut
buildings, never quality.

## 13. Builders and budget (own points; kill 3.0 / 3.8 / 4.3)
Wave 1 in parallel: R reference read (research) · B the sim + W1-W12 (S1-S5 logic) · C the Forma pack + A1 + C2 (troops judged at full size by
1.0). Wave 2: D render, VFX, HUD, touch, sound, film pages (S6-S7, C3, C4). Wave 3: ship (NotesMosaic checks, phone weigh, rights.json, C1) and C8.
Wave 4: the proof guide (`proof/`, the shape of `ep3_fighter/proof/`) and CAPTURE.md. Planned: design 0.2 · R 0.2 · B 0.6 · C 0.6 · D 1.1 · ship
0.3 · C8 0.15 · proof 0.2 · lead reads and corrections 0.4 = 3.75.

## 14. Retune from the reference read (13:48; overrides §2, §4 and §6 where they differ)
Camera: pitch ~36° above the horizon, near-orthographic (fov ~18-20° or orthographic), 45° yaw. Landing: ring 2 f, puff 11 f, raiders out at ~12-14 f.
Shot: glow and muzzle puff 3 f, then smoke ≥ 14 f (our turret turn, recoil and flight are kept: the original's are too small to read). Keg blast:
flash 3 f, the segment broken on the SAME frame, smoke ≥ 0.9 s, splinters ~1.5 s over ~2 tiles. Crumble: the rubble appears on the last-hit frame
(the original's one-frame swap), and on that same frame the building's own Forma parts burst OUT of the spot as debris and a dust puff ~1× the footprint
(ours, richer, same beat). The razed % JUMPS; the star appears in its HUD slot 1 frame later and grows 0 → 1.25 → 1 over ~8 f. No centre-screen star burst.

## 15. The stretch: your harbour, a friend's raid (written 14:55; runs once S7 is green, if own points < 2.6 at its start)
**The experience in one sentence:** you drag your own village into shape, send the link, a friend raids it, and you watch their raid back
exactly as it happened, frame for frame, from a list of taps.
**The journey:** (1) the opening screen gets a second sail button, "MY HARBOUR". It opens the same island in a calm build view: no clock, no
tray, buildings lift on a press-hold (a 0.15 s rise and a soft shadow), slide on the 1-tile grid, and drop with a thud and a sand puff. A
footprint that overlaps, sits off the sand, or SEALS the Hearth so no path reaches it glows rust #B4532A and the drop is refused (it springs
back). The palisade stays as authored (moving walls is out of scope, said). Then "SAVE HARBOUR" and "SEND TO A FRIEND" (a share link that
opens the raid on YOUR layout). (2) The friend raids exactly as now; the results card adds "Raided <name>'s harbour". (3) The owner's
harbour screen gets a sail-pinned list, "RAIDS ON YOUR HARBOUR": each row shows the raider, the stars, % and the date, with a WATCH button
that replays the raid with the same camera, VFX and sound, at ×1 or ×2.
**Data (the NotesMosaic bridge's sandbox database; the builder reads the bridge's own docs for the exact calls, and these are the shapes):** the layout is
`{v:1, buildings:[{id,type,x,z,rot}]}`, the same schema as base.json with only positions; the walls come from base.json. A raid is
`{v:1, layoutHash, seed, deploys:[{t,type,x,z}], result:{stars,pct,ticks,hash}, raider, at}`. The sim already replays `{base, seed,
deploys}` to an end hash (B_REPORT), so a raid row IS a replay. A friend's raid is written where the OWNER can read it (shared store),
and the layout is the owner's (personal store). Find the bridge's API in its own docs before writing a call.
**Walls (planted red then green, added to tools/game_walls.mjs or a new tools/stretch_walls.mjs, one JSON line each into C6):**
S-L1 layout round trip: save → load gives the same base hash (red: drop one building's rot on save). S-L2 a refused drop: a drop that seals
the Hearth is refused (red: skip the path check). S-R1 replay: a stored raid replays to the SAME end hash and stars as the live raid that
produced it (red: drop the 3rd deploy from the stored list). S-R2 the list shows the row the raid wrote (red: write to the raider's
personal store instead of the shared one).
**The bar:** the build view reads as the same warm world, calm; the lift and drop feel physical; WATCH looks exactly like a live raid. The
reel beat this serves: "my friend raided my harbour, and I watched it back from 31 taps".
**Kill:** if own points reach 3.0 before S-R1 is green, stop the stretch. The proof guide then says "not built" in one line.
