# Ep 2, THE DESIGN (the Opus orchestrator, 5 Dec 2026, 13:05). The builders build THIS; they do not choose the concept.

His words: "Lets recreate a viral roblox game with 5% usage and continue that trend and use forma. This will show users how to do it
and we'll have the framework in the description and all." The original: Snipe For Animals (Marde Studios, Roblox; 179,839 playing,
38.8M visits on 5 Dec). The reference, read at source: research/REFERENCE_READ.md + research/frames/ (the orchestrator looked at
yt3_1m28s, yt3_1m31s, yt3_1m34s, yt1_3m20s, yt1_3m32s, yt3_1m46s, yt2_63m00s at full size).

## 1. The experience in one sentence
You stand at the mouth of a long, sunny canyon made of studded toy blocks, zoom in on a tiny chick 150 m away, fire, and a white
streak rips down the canyon. The chick comes back as a giant studded capsule spinning in a burst of light, its odds rolling up,
"[1 in 3] BIG", and then it stands in your pen earning money. Every mesh you see was written as text by Forma.

## 2. What the original really does (the portion we remake = its 6 seconds, V3 1:28-1:34)
1. **1:28, THE CANYON** (yt3_1m28s): the camera at the firing line looks straight down a long, straight canyon. The floor is a two-green
   checker of studded tiles. The walls are terraced studded blocks, brown dirt with a bright green grass lip and a blocky overhang.
   Dark cave mouths with a light-blue stepped rim sit in the walls. Block trees have layered canopies. The far zones change colour
   (a yellow-green floor, then pink trees, then a lilac haze at the very end). There's a blue sky with chunky white clouds and a big
   white outlined banner at the top. A red crosshair marker floats far down the canyon at the range limit. A yellow chick has a "COMMON"
   tag and a yellow down-arrow over it. A white fence sits at the near corner. The HUD at bottom left shows range and money.
2. **1:31, THE SHOT** (yt3_1m31s): a huge white-blue crescent slash near the camera, with a streak running down-canyon to the target.
   A clover banner reads "Luck x1" and a dark pill names the biome. Black letterbox bars appear (the game's cinematic bars).
3. **1:34, THE REVEAL** (yt3_1m34s, yt1_3m32s): the animal returns as a CAPSULE: an egg-shaped ball of studded voxels in the animal's
   own colours and features (the chick yellow with an orange crest; the fox orange with dark ears and a white tail tip). It stands on
   the floor a few metres ahead of the camera, a white ray burst spins behind it, and "[1 in N]" floats above in white with a black
   outline. The odds roll up through several values before they land (yt1 3:26 → 3:32: [1 in 5] → [1 in 50]). A size word sits below
   ("LARGE" in pale blue with a dark outline).
4. **After it (1:46)** (yt3_1m46s): the pet stands in a fenced pen with a floating three-line label (mutation, name, size, then "$6/s"
   in green).

## 3. OUR game: "Long Shot Ranch" (our title, our words, our meshes)

**The first five seconds** (= the reel's side-by-side frame 1): our canyon at the same camera as yt3_1m28s, alive. Animals amble, the
range marker bobs, the clouds drift, and the banner "TAKE THE SHOT!" hangs at the top. A viewer who knows the original reads it as
"that game" in one second. Nobody could mistake it for its assets: every piece is ours.

**The journey (the film mode plays it exactly; the live mode lets a person play it):**

| t (s) | Beat | What is on screen |
|---|---|---|
| 0.0-2.0 | THE CANYON | yt3_1m28s framing; 6-10 animals (chick, fox, pig, cow, horse) wander in zones; a chick far down at about 150 m has a "COMMON" tag and a bobbing yellow down-arrow; "RANGE LIMIT" crosshair marker at about 220 m |
| 2.0-3.0 | ZOOM | the FOV eases 70° → 28° onto the chick; a red vertical zoom bar fills on the left edge; a key-cap prompt "S  ZOOM OUT" (the convention; our words); the crosshair is a small white plus |
| 3.0-3.5 | FIRE | a white-blue crescent slash flare near the bottom-right of the screen, a tapered streak from the muzzle point to the chick (white core, cyan edge, additive, fades in 0.35 s), a small camera kick, letterbox bars slide in (8% each), banner "🍀 LUCK ×1 🍀" (our clover drawn as 4 circles), dark pill "Meadow" |
| 3.5-4.1 | THE CATCH | the chick flashes white, scales up 1.3x, and bursts into 20-30 tiny studded cubes; the FOV eases back to 70° |
| 4.1-7.2 | THE REVEAL | the chick's CAPSULE drops in about 5 m ahead on the floor with a squash-bounce; the white ray burst spins behind it (a Forma fan of 16 wedges, additive, 20°/s); "[1 in N]" above rolls 2 → 3 → 5 → 3 over 1.2 s (ticks) and lands on "[1 in 3]" with a punch-scale; the size word "BIG" pops in below (pale blue fill, dark outline); 3 wobbles; studded-cube confetti on landing |
| 7.2-9.0 | THE PEN | a cut to the pen beside the firing line: the chick, now a pet, stands inside a white fence with a 3-line label ("Chick" / "BIG" / "$6/s" in green); the money counter at the bottom left ticks 0 → 6 → 12 |

**Live mode** (the same page without `?film=1`): drag or mouse to aim (yaw ±35°, pitch -20°..+8°); right mouse, S or the on-screen ZOOM
button toggles zoom; click or tap the SHOOT button fires; an animal beyond the RANGE LIMIT is not hit (a "OUT OF RANGE" toast); any
hit plays the catch → reveal → pen; the pen holds up to 6 pets with labels and the money ticks per second. Phone: painted SHOOT and
ZOOM buttons (bottom right), drag anywhere else to aim.

## 4. Art direction (judged against the frames, never invented)
- **Palette**: sampled from the reference frames by script (tools/palette.py writes research/palette.json; the builder uses those
  hexes, never eyeballed ones). Roughly: floor greens (two tones, ~#39d42c / #59e83c), dirt brown (~#8a5a3c / #6e4630), grass lip
  (~#4fd63a), cave rim light blue (~#7ccfff), cave black, sky (#2f8cff top → #bfe4ff horizon), far haze lilac (~#c9b8ff), pink tree
  (~#ff5fb5), yellow-green far zone (~#c9e04a).
- **The stud look**: every block, tile, tree, animal and capsule carries real studs: round nubs on top faces, about 0.6 of a cell
  across and 0.12 of a cell high. This comes from Forma geometry near the camera. Past about 60 m the floor and wall use Forma's
  stud-less twin of the same tile (a LOD), so the look holds and the triangle count stays sane.
- **Light**: bright, high noon, warm. A hemisphere light (sky blue / grass green) plus a warm directional sun from behind-left with
  soft PCF shadows (2048 map, its frustum fitted to the near 80 m). No dark corners: the reference has none. Tone mapping is
  `THREE.NeutralToneMapping` (Khronos PBR Neutral, built to keep base colours true; ACES greys out these saturated toys) in an sRGB
  output. Fog is linear into the lilac haze from 180 m to 420 m.
- **Materials**: matte plastic, roughness ~0.55, metalness 0. A faint clearcoat sheen on the capsule only.
- **Type**: Lilita One (OFL, assets/fonts), white fill, a thick dark outline (`-webkit-text-stroke` + a 4-way text-shadow) and a soft
  drop shadow. Banner text is about 7% of the frame height. The HUD numbers sit at the bottom left with two icons: a red crosshair
  (range) and a green cash stack (money), both drawn as inline SVG of our own.
- **Camera**: firing line at the canyon mouth, eye 3.2 m above the floor, looking down-canyon with the pitch tuned so the vanishing
  point sits where it does in yt3_1m28s (about 50% across, about 32% down). Vertical FOV 70°. Canyon floor 34 m wide at the mouth;
  walls in 3 terraces of 4 m blocks rising about 18 m; overhang lips of 1 block. The canyon runs 420 m with zones at 0-110 m (two
  greens), 110-200 m (yellow-green with pink trees), and 200 m+ (lilac haze).

## 5. Technical approach and its proven sources
- **Every mesh: Forma 0.4.5** (github.com/wrong-nebula/forma, GPL-3.0, run as a tool, its .glb output used; its code is never
  shipped). There's one `.forma` script per asset in forma/assets/, with its eval facts (watertight, tris, ms) saved as
  forma/out/<name>.facts.json. Facts proven on this Mac (FORMA_NOTES.md): `--scene` writes one named node per part with vertices in
  world space, so a moving part (a leg, a capsule half) is re-pivoted in three.js with a Group at its joint.
- **Renderer**: three.js r187 WebGLRenderer (MIT; already in EP/node_modules, copied from ep 1). Repeated pieces are drawn with
  InstancedMesh and per-instance colour (three's own `instanceColor`, which multiplies a white Forma material), so the checker, the
  wall tints and the tree tints come from one mesh each.
- **The streak and the crescent**: a runtime tapered ribbon (a quad strip along the shot, its width tapering to 0 at the target) and a
  crescent drawn on an additive ShaderMaterial. These are effects, not modelled meshes, and the reel says so honestly.
- **Text**: HTML over the canvas. Numbers in the world (tags, labels) are three.js sprites drawn from a canvas in Lilita One.
- **Filming**: the ep 1 pattern (`scripts/2026-11-30/film_sevenbells.mjs`): Playwright steps `window.__step(dt)` once per frame at
  30 fps and takes one screenshot per frame, then ffmpeg encodes. The film mode is fully deterministic: a seeded RNG, no
  `performance.now()` in the simulation. It renders at 1920x1080 for the side by side (the original is 16:9).

## 6. Forma assets (THE CONTRACT: names, sizes, origins; 1 unit = 1 m)
| file (forma/out/) | what | size | nodes |
|---|---|---|---|
| tile_floor.glb / tile_floor_flat.glb | 2x2 m floor tile, 0.3 m thick, 2x2 studs, edge bevel; white material (tinted per instance) / the same with no studs | 2x0.3x2 | 1 |
| block_wall.glb / block_wall_flat.glb | 4 m cube block with 4x4 studs on top and a small bevel; white (tinted) / no studs | 4x4x4 | 1 |
| cave_arch.glb | stepped light-blue arch rim (blocky, about 6 m tall, 4.5 m wide) around a black recessed face, set flush into a wall | ~5x6x1 | rim, hole |
| tree_block.glb | trunk of stacked brown blocks plus 3 tiers of studded canopy slabs, narrowing upward | ~4.5x6x4.5 | trunk, canopy (canopy white for tinting) |
| cloud.glb | 4-6 chunky rounded boxes | ~14x4x7 | 1 |
| fence.glb | white rail fence segment: 2 posts with stud caps, 2 rails | 4x1.3x0.3 | 1 |
| animal_chick / fox / pig / cow / horse .glb | voxel-style figures of boxes with studs on the back; chick 0.9 m tall, pig 1.1 m long, fox 1.3 m long, cow 2.0 m long, horse 2.4 m long | as said | body, head, leg_fl, leg_fr, leg_bl, leg_br, tail (+ crest / ears / beak / mane / snout as separate named parts) |
| voxel_brick.glb + capsule_chick.vox.json / capsule_fox.vox.json | (13:25 correction: the ring capsules read as a beehive) ONE studded voxel brick from Forma (white, tinted) + a shell voxel map per capsule (0.16 m cells, colour per cell: the chick yellow body / cream cap / orange crest and beak; the fox orange / cream face / dark ears / white tail tip). The game draws a capsule as an InstancedMesh of the brick, so at the pop the capsule BURSTS INTO ITS OWN BRICKS | egg 1.7x2.2 | brick |
| rays.glb | a flat fan of 16 thin wedges (a disc of 4 m radius, wedges 9° wide), white | 8x0.02x8 | 1 |
| range_marker.glb | a red crosshair ring (torus-like stepped ring + 4 ticks), flat-faced, 3 m across | 3x3x0.3 | 1 |
| rifle.glb | exists (the proof); used for the shop and the tools beat only | | |

## 7. The bar (what "done" means; the orchestrator judges, checks are the floor)
1. **Frame 1**: ours at t=1.0 s beside yt3_1m28s at full size and at phone size (each 1080 wide, stacked). Same framing, same
   reading, same brightness. A viewer says "that's the game" and then "wait, that one's a remake".
2. **The reveal**: ours at t=5.5 s beside yt3_1m34s / yt1_3m32s. The capsule reads as the chick's, studded, with the rays and the
   odds. It's not a beige egg.
3. **Motion**: the animals walk with swinging legs (no sliding statues); the streak, the bounce and the odds roll read at 30 fps.
4. **Not a toy beside a game**: nothing flat-grey, no default-lit look, no z-fighting, no floating shadows, no pop-in in the film.

## 8. The walls (tools/check_ep2.mjs; each proven red with a planted defect, then green)
- W1 FORMA PROVENANCE: every .glb the game loads has a forma/assets/<name>.forma and a forma/out/<name>.facts.json with watertight
  true. Plant: a glb copied in with no script → red.
- W2 FRAMING: our t=1.0 frame against yt3_1m28s. Pixels are classed sky / floor-green / wall (HSV) at 96x54; IoU sky ≥ 0.55,
  floor ≥ 0.60. Plant: camera pitch +12° → red.
  Recalibrated 5 Dec on the original against itself (out/w2_calibration.json): the 0.55 bar failed the original's own frame 0.75 s earlier; v2 compares against the shot, bars = the shot's lowest self-scores.
- W3 CLEAN ROOM: no "Snipe For Animals", "Marde", "Roblox", "LEGO", "SHOOT AN ANIMAL", "MAX RANGE" or "Luck x1" in game/ or forma/assets/.
  Plant: the string in a file → red.
- W4 FILM DETERMINISM AND MOTION: two film runs of frames 0-60 hash the same, and consecutive frames differ. Plant: a
  Math.random() in the sim → red.

## 9. Clean room
Look, feel and mechanic only. No Roblox assets, logos, fonts, sounds, avatars, gun names or game text; our title and our words. The
studded block style is a generic toy-brick look: no logo on a stud, never the word LEGO. The original appears only as credited
footage (the creator's yes, 12:35: one clip, V3 iNsXKXD6fW4 at 1:20-1:45, "Snipe For Animals by Marde Studios · footage: Sunny and Melon").

## 10. Budget marks (this session's own spend, session_usage.py; it was 0.25% at 13:05)
| ≤ 1.5 | Forma assets (builder A) + the canyon at the frame-1 camera with walking animals (builder B); the orchestrator judges frame 1 |
| ≤ 2.5 | The shot, the catch, the reveal, the pen; film mode; W1-W4 |
| ≤ 3.5 | Correction rounds against the frames |
| ≤ 4.5 | Film: the 9 s journey + a Forma tools beat (each asset's .forma text beside its mesh turning, with its eval time); the original's clip cut; the side-by-side stack |
| 5.0 | HARD STOP: what exists is filmed |
