# HAND OVER FIST: the design (lead, Opus 5.5, 7 Dec 2026)

Episode "the monkey" of "Can I remake this with just 5% of my Claude usage?". The original is **Untitled Monkey Game** (The Real Verity,
Roblox): 40.5K playing on 7 Dec, a 70K all-time peak this December, 58M visits. It is credited in the reel only, and nothing of its look,
name or characters is in our game. The footage read is `research/REFERENCE_READ.md` and the base read is `research/RESEARCH.md`.
Section §4 (controls) and §7's numbers are FINAL only once those two land, and the lead amends them here with the date.

## 1. The experience in one sentence
A heavy, legless ape you drive with two thumbs, one thumb per arm, slaps its hands on stone and hauls itself up a sunlit jungle ruin
(over a wall, across a gap, up a column, onto the temple ledge) while a stone guardian lumbers after it on the long way round.

## 2. The name and the cast (ours)
- The game is called **HAND OVER FIST**. The idiom means "fast, by pulling", and that is the whole game.
- **The ape, "Mo".** A barrel chest, very wide shoulders and two long arms ending in big mitten hands with a thumb. It has a small head with
  a pale face mask, a heavy brow and round eyes. It has no legs: the torso ends in a rounded rump that drags and bounces. Silhouette test:
  the shoulders are wider than the body is tall.
- **The guardian, "the Idol".** A squat stone golem 2.6 m tall with a square head and two slit eyes that glow the accent gold. Moss grows on
  its shoulders and its fists are like boulders. It sleeps in a carved alcove and wakes with a grind and a growl. It cannot climb. It walks
  the stairs and the bridge (Recast/Detour finds that way).

## 3. The arena: ONE ruin, about 40 m (the layout is DATA: one file feeds the meshes, the Jolt colliders and the navmesh)
Axes: x east, y up, z north, metres. Every block below is a collider box. The ruin meshes (Forma) dress these boxes, and a visible face
sits within 3 cm of its collider face (what you see is what you grab: a wall checks it).

| id | what | box (x range, y range, z range) | surface |
|---|---|---|---|
| floor | jungle floor | x -20..20, y -1..0, z -20..20 | grip (moss/earth) |
| rim | boundary ruin walls, 7 m, with jungle beyond in fog | four boxes 1 m thick around the square | grip |
| alcove | the Idol's shrine niche (dressing only) | at x 12..15, z -20..-18 | - |
| terrace | WALL A + the terrace on it, 3 m | x -20..20, y 0..3, z -8..0 | grip (rough sandstone) |
| stairs | the long way up (9 steps, 0.333 rise) | x 15..19, z -16..-8, rising north from y 0 to 3 | grip |
| pit | THE GAP: 3 m wide, floor at y 0 (mud) | open between z 0 and z 3, x -20..20 | mud floor: slip 0.5 |
| bridge | the long way across, west end | x -19..-16, z 0..3, top y 3 rising to 3.6 | grip |
| pitstairs | down from the bridge into the pit | x -16..-13, z 0..3, y 3 -> 0 | grip |
| platform | the far side, 3.6 m | x -20..20, y 0..3.6, z 3..13 | grip |
| column | a broken fluted column | centre (0, 3.6..9.6, 10), r 0.7 | grip (rough) |
| temple | THE LEDGE: the temple front, 9 m | x -8..8, y 0..9, z 13..20 | top grip; FRONT FACE z=13 polished wet stone: slip 0.92 (cannot be climbed) |
| shrine | win pad on the temple top | x -2..2, z 15..18, y 9 | the win zone |

- **Spawns:** Mo at (0, 0.6, -15) facing +z. The Idol sleeps at (13.5, 0, -18.5) and wakes 1.0 s after start.
- **The route:** run 7 m, climb WALL A (3 m), cross the terrace, leap THE GAP (3 m, onto a ledge 0.6 m higher, where you catch the edge
  with your hands and haul up), run to the column, climb it to its top (9.6 m), and leap 2.3 m to the temple ledge (9 m).
- **The Idol's way:** court -> stairs -> terrace -> west along the terrace -> bridge -> platform -> the column's foot. It reaches 3.0 m
  above its feet, so the terrace and platform are never safe. It pounds the column when you are on it.
- If you fall into the pit, it follows by the pit stairs. You climb out by the platform face.

## 4. Controls (FINAL, amended 7 Dec 13:40 after R1's read, research/REFERENCE_READ.md)
**What the original does (at source):** it is FIRST PERSON, and on PC it is [wasd] move, [shift] sprint, [space] leap and [click]
attack (rowatcher's page list; the in-game prompts "Sprint SHIFT", and as the monster "Grab CLICK" and "Lunge"). The two arms alternate at
about 2 pulls/s, and a stamina bar drains in about 4 s of sprint. Touch controls were not found. Per-arm control is NOT how the original
plays: its arms are driven by the movement keys. **So ours matches it, and the arms stay REAL physics:** every step is a hand planted and
pulled through the GorillaLocomotion port (§5). Nothing is a canned animation.
- **The gait (the one new piece, ours):** the move input sets a heading in the camera's yaw. Each beat (2.2 pulls/s, sprint 3.2), the
  next arm reaches: a sphere cast from its shoulder along the heading, angled down to the ground about 0.9 m ahead. If the forward cast
  meets a WALL within reach, the target goes ON the wall face at the top of the reach. The hand plants on the hit and then sweeps
  back and down to under the shoulder, so the port moves the body forward (flat) or up (wall: that is the climb).
  - Arms alternate. At most one hand is in its reach phase at a time.
  - No input means both hands go to rest, palms down.
- **Leap:** both hands slam down and back in 0.12 s, so the port's push-off (velocity history x jumpMultiplier, clamped) throws the body
  up and along the heading. A leap from a wall pushes away from it and up. Hands ready in the air catch a ledge edge they reach (they
  plant on its top face).
- **Sprint:** a faster cadence and longer sweeps, draining a stamina bar (4 s full, refills in 3 s), as the original does.
- **Touch (phone, upright and turned):**
  - a floating move pad on the left (where the thumb lands is its centre);
  - a big LEAP button on the right, with a SPRINT button above it;
  - dragging the open screen turns the view (the port law: never a right stick);
  - all painted as faint rings with glyphs. TAP TO START.
- **PC:** [wasd] move, [shift] sprint, [space] leap, mouse look (pointer lock on click), [c] camera.
- **Camera:** THIRD person by default: Mo is the star, chunky and readable at phone size. [c] or the eye button switches to FIRST person
  (eye in Mo's head, FOV 95, only the two arms and mittens in view), which is the original's own view. The parity shots of the comparison
  (C8) are filmed in first person.
- Every input becomes ONE per-step record `{mx, mz, sprint, leap, yaw, pitch}` (quantised to 1/256). The game runs on that record, which
  is how a run replays and hashes.

## 5. The locomotion: GorillaLocomotion's idea, ported (MIT notice in the file header and CREDITS)
Port faithfully from `research/RESEARCH.md` §1. The C# is the spec: field names and defaults carry over, and each function cites its
line range.
- Mo's body is a Jolt dynamic sphere (r 0.45) at the chest, with a head sphere above it. It stays upright (translation only) and has gravity.
- Each hand is a kinematic probe: a sphere (r 0.12) cast from the hand's last position to its target. It hits, plants and slides on slip.
- The arm length is clamped (shoulder to hand <= the measured reach). While a hand is planted, the body moves by minus the hand's
  wanted motion, both hands averaged as in the C#. The body's velocity is held while planted, exactly as the C# does it.
- On release, the push-off velocity is the averaged hand-motion history (velocityHistorySize), times jumpMultiplier, clamped to
  maxJumpSpeed, and only past velocityLimit. Unstick and the surface slip (slide factor per surface) follow the C#.
- What does NOT carry from VR: head tracking. Our "head" is the body plus a fixed neck offset, and our hand target comes from §4's arc.
- **The feel numbers** (gravity, reach, launch speed, climb rate, run speed, chaser speed) come from §7. They are tuned until the walls
  hold AND the lead's eye beside the footage says heavy-springy-funny. Floaty is the failure this game dies of.
- **Springy and funny (the juice, all of it cheap):**
  - the drawn hand follows the physics hand on a stiff spring, overshooting about 6%;
  - the body squashes 8% on landing and stretches 6% on launch;
  - the head lags on a spring and the brow bobs;
  - a planted hand puffs dust (three.quarks) and thuds (ZzFX, pitch by impact speed);
  - a big leap gets a pitched "hoo!" (ZzFX); a hard landing shakes the camera (trauma squared).
- **Arms are drawn** as upper arm + forearm + hand meshes on a 2-bone IK from the shoulder to the drawn hand, with elbows out and back
  (ape-style). **NO T-POSE IN FLIGHT** (his law of 4 Dec): with no input, a hand returns to rest forward-down in front of the chest,
  palms down. An arm is never more than 45 degrees out from the body's forward-down axis in flight. A wall reads the arms every frame of a
  leap.

## 6. The Idol (Recast/Detour, recast-navigation-js MIT, vendored by the proven-stack)
- The navmesh is baked at load from §3's boxes (agent radius 0.9, height 2.6, climb 0.4, slope 40), with one crowd and one agent. Its
  target is Mo's nearest navmesh point, re-asked 4 times a second.
- Speeds come from §7: about 0.55x Mo's flat run speed. The pace is set so a still Mo is caught in under 20 s and a moving Mo escapes.
- **The catch:** Mo's body within 1.6 m horizontally and under 3.0 m above the Idol's feet. The Idol grabs Mo, lifts and shakes him
  (0.5 s slow-mo) and growls, then "CAUGHT", then a tap restarts.
- When Mo is out of reach: the Idol stands under him, looks up and pounds (the column shakes, the camera shakes a little, a growl).

## 7. The numbers (amended 13:40)
The original is first person, so its body is never seen and its B-unit numbers are NOT measurable (R1, every item tagged). What IS
measured is a cadence of about 2 pulls/s, a stamina drain of about 4 s (low confidence), heavy-feeling tumbles that settle fast, an FOV
of about 90-100 and arms at least as long as the torso. Our numbers are therefore DESIGNED, said so in REQUIREMENTS.md, and tuned by the
lead's eye against the footage's first-person stretches (yt1 1:06-1:07.65 arms alternating; yt3 1:14-1:17 a run with the HUD):
- B 1.1 m; reach 1.2 m (shoulder to palm);
- g 2.0x real (heavy);
- maxJumpSpeed 7.0 m/s, jumpMultiplier 1.25, velocityLimit 0.4 m/s;
- flat run about 4.5 m/s, sprint about 6.5;
- the Idol 3.0 m/s with a LUNGE (a 0.4 s wind-up, then 7 m/s for 0.35 s) inside 5 m;
- camera 4.0 m behind, 1.6 m up (third person); FOV 95 in first person.
**The original's chaser** is a player-voted monster with thick arms that can GRAB and LUNGE; a held monkey ragdolls. Ours is the Idol,
with a grab and a lunge too, and Mo goes limp in its fist (arms flop on their springs).

## 8. Art direction (six hues, flat-shaded, warm; no AI images, models or video anywhere)
- **The palette (six hues, each with a light/dark step allowed):**
  - fur, burnt umber `#6B3E26`;
  - skin (face, palms), peach tan `#E8B58A`;
  - sandstone `#C9A57A`;
  - moss/jungle `#4F7A3A`;
  - fog/shadow, deep teal `#2F5A5E`;
  - accent, ember gold `#F2A33A` (the Idol's eyes, the win shrine, the UI).
- **Light:**
  - a low warm sun, late afternoon, from the west-south-west, so long shadows rake across the wall faces;
  - one shadow-casting directional light (2048 map on desktop, 1024 on phone);
  - a hemisphere light (sky warm cream, ground moss);
  - exponential fog into deep teal, so the rim and the jungle beyond go soft and the arena reads as a stage;
  - a light ACES tone map, no bloom.
- **Surfaces:** flat shading (faceted normals) on everything, roughness 0.85-0.95, no textures but vertex colours or the palette:
  - stone blocks show their joints by chamfered geometry;
  - moss in patches on the tops of things;
  - vines as tubes hanging off the terrace and the temple;
  - leaf fans as clumps along the rim.
- **Mo (organic: Forma's known weakness, PATTERNS 88):**
  - built from revolve/loft at 10-14 segments, flat-shaded, low-poly faceted, never boxes;
  - the lead judges Mo at full size beside the footage BEFORE 1.0 own points. If the arms or head read as boxes, Mo is rebuilt in
    Blender headless (skin modifier + subsurf 1 + decimate, the game-framework skill) and CREDITS says which;
  - the ruins stay Forma, where blocky is right.
- **Readability at phone size:**
  - Mo is the darkest, warmest thing against pale stone;
  - the Idol is grey-green stone with gold eyes against sandstone;
  - the win shrine glows gold on the temple top;
  - nothing else is gold.

## 9. The first five seconds (the game opens on this, and so does our side of the reel)
- **0.0 s:** a composed frame under TAP TO START: the camera is behind and above Mo, who sits on his rump in the court, arms resting. WALL A
  fills the lower third ahead. Above and behind it are the column and the temple with the gold shrine, soft in the fog. The Idol's alcove
  is at the right edge, dark.
- **Tap:** "GET TO THE TOP" for 1 s, then the timer at 1:00.
- **1.0 s:** the Idol's eyes ignite gold at the right edge with a grind and a growl, and it steps out.
- **1.0-4.0 s:** Mo knuckle-runs (thumbs alternating), slaps WALL A and hauls up it. Dust puffs and thuds come with every plant.
- Nothing else is on screen: no menu and no tutorial text. If there is no input for 3 s, the two pads pulse with a down-arrow ("PULL").

## 10. The HUD (no HUD over HUD; read upright AND turned)
- The timer is top centre. A small gold arrow and a distance to the shrine sit under it.
- The two pad rings are in the bottom corners.
- The result card is centred: "ESCAPED 0:34" or "SURVIVED" or "CAUGHT", then "TAP TO GO AGAIN".
- Nothing overlaps (E-HUD-OVERLAP), and the safe areas are respected.

## 11. Technical approach (proven tools, pinned, vendored; no build step)
- `game/`: plain ES modules and an import map. The libraries are vendored by `~/Documents/proven-stack/tools/stack.mjs add three jolt
  recast quarks zzfx --to <game> --jolt-mb 32` (sha-checked, each with its LICENSE). There is no CDN and no remote code.
- Fixed 60 Hz step with an accumulator, Jolt single-threaded. The input record is per step, so the same inputs give the same hash.
- `__MOSA_BOOT.ok = true` on the first painted frame. TAP TO START on touch. rights.json (original, clean room) and CREDITS.md.
- Film-only pages live under `game/film/` (the game's files stay as they are). Each runs on a frame clock (`window.__step(n)`) so
  headless Chrome films deterministic frames:
  - C2 `ape_build.html`: Mo's .forma source typing in while his parts appear in node order;
  - C3 `assemble.html?assemble=1`: the ruin's parts appearing in the order the code builds them;
  - C4 `contacts.html`: Jolt's contacts lit on the hands, push arrows, and the navmesh and the Idol's corridor path drawn.
- Phone weight under 128 MB and 60 fps on a phone-size viewport. The proof is the platform's playtest in Chromium AND WebKit.

## 12. The bar
- Beside the footage at full size: Mo moves like a heavy toy with real weight. A pull is answered at once, a leap arcs and lands with a
  thud, a climb is hand-over-hand, and you laugh the first time the Idol shakes you.
- It must not read as boxes, floaty, a tech demo or AI slop.
- Green walls are the floor, never the verdict: the lead's eye on the moving result is.
- Kill point 2.0: if the locomotion does not feel right beside the footage by then, the fallback is Throw An Egg Into Space, said so.
