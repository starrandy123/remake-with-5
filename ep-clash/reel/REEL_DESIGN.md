# THE CLASH REEL: the design (orgo-u-f1, the Opus lead, 8 Dec 2026)

His order today: "Finish the reels!" His standing orders for every remake reel (7 Dec):
- "The footage of the real game in the first cut as the hook!"
- "(Put I made this game open source on each of these that I do)"
- "we need to actually show the recording and breaking down of ... moves and pair with the requirements ... This must be for all"
- "just scroll on the main page to show the repo ... Don't zoom"
- "remove the big credits of the game blocking the footage"
- "I need the game in the ai chat so you can showcase it"
- "at the end there's a long pause! We are not to have pauses as long as that!"
- "we have static going on in the panel sections"

THE WORDS are what he SAID in IMG_1214 (CF/scripts/2026-12-07_clash/clash_as_recorded.txt, cut list engine/assets/takes/2026-12-07_clash/takes_tight/edl.json). The draft clash_v3.txt is used below only to name the beats. Map each beat to the line he actually recorded that carries that meaning.

## 1. The experience in one sentence
The real Clash raid blows a wall open from frame 1 under his question. Then the three tools spring in, and each one is seen WORKING on the word that names it: EasyStar's paths going around or smashing through, Claude reading the raid frame by frame into tests that go red then green, and three.quarks' smoke and dust. Then the original above and ours below, playing to his last word, with the meter at 2.5% under the 3% line and the game itself in Claude's chat on the try line.

## 2. The beats, on the words he RECORDED (IMG_1214, scripts/2026-12-07_clash/clash_as_recorded.txt; each element lands within 0.3 s of its word; something new at least every 0.7 s; no frame still for 0.5 s)
He cut his own multiplayer line ("yeah let's remove that", 164.8 s): it stays out. He never says the friend-raid clause, so nothing about friends is claimed.
| take | his words | what moves | source |
|---|---|---|---|
| T01 | "Can I remake Clash of Clans with less than 3% of my Claude usage?" | THE HOOK = THE REAL GAME: research/clip_orig/HOOK_0033.5-0038.5.mp4, big in the main box from frame 1 (the wall blown at 36.0 s, a big structure falling at 37.0 s), with no tag or credit on the picture. On "3%" the weekly-limit meter appears under the box with the 3% line marked as the TARGET, EMPTY: the hook is a question, and the meter must not answer it at 0 s. | clip_orig |
| T02 | "These are the tools that I'll be using to keep the tokens down." | Three tool cards spring in, 0.25 s apart: EasyStar · Claude · three.quarks, each with its real source in small mono (easystarjs 0.4.4 MIT; three.quarks 0.18.0 MIT; CREDITS.md). The meter fills one step as each tool lands, with no number on any step. | CREDITS.md, proof/TOOLS.md |
| T03 | "There's a free pathfinder tool called EasyStar so the troops know where to go." | The EasyStar card grows into the repo's MAIN page (github.com/prettymuchbryce/easystarjs; check the URL at source), whole at the panel's width, scrolled smoothly from the top into the README's opening. No zoom and no boxes. On "where to go": the paths start drawing. | receipt_shot.mjs; C4 |
| T04 | "You can make interactions like smashing through or going around on certain events." | film/paths.html, full box: the raiders' paths drawn, coloured by type. On "smashing through" the Breacher picks the sealed wall and it goes from sealed to blown. On "going around" a Brute's path bends through the fence's gap. | C4: node tools/film_capture.mjs paths |
| T05 | "You can map out different interactions with obstacles with this tool." | Split, monkey's working layout: on the LEFT the REAL code that maps the obstacles types in (grep game/src for the easystar calls: setGrid / setAcceptableTiles / setTileCost / setAdditionalPointCost, in layout.js and harbour.js), on the RIGHT the grid with the obstacle costs shaded and the paths re-routing. | game/src; C4 |
| T06 | "Of course I've Claude analyzed real raid footage so the hits and crumbles land frame by frame." | THE PROOF BEAT, part 1, two tiers. TOP: the original's REAL footage of the crumble playing (u2y7VRsVi88_0108.7-0118.7.mp4 from 3.5 s to 6.5 s of the clip, which is 72.2-75.2 s of the video: the crumble at 73s20f, the star at 73s21f), facecam out, no credit on the picture. UNDER IT, outside the footage's picture: Claude's frame-by-frame breakdown, the real frames of research/frames/ in a strip with their timestamps, marked as counts: intact at 73s19f, rubble at 73s20f, ONE frame; the % goes 49 to 52 in ONE frame; the star comes ONE frame later; the dust lasts at least 7 frames. | research/REFERENCE_READ.md, frames/ |
| T07 | "Have Claude analyze and turn raid footage into tests that it must pass." (his take: "Then of course have ...", the first three words cut together) | Part 2: under the breakdown, the requirement rows it became, in a viewer's words, each turning RED then GREEN from the real run of the feel wall F1 (being built: the frame counts in game/src/feel.js measured on the running game against REFERENCE_READ, each planted red then green). F1's own prove lines are the source, and nothing is typed by hand. | F1's prove log |
| T08 | "This makes it so Claude does not have to guess on what the gameplay needs to look like." | Part 3, THE HITS: the same three tiers for the wall-breaker blast. TOP: u2y7VRsVi88_0023.0-0033.0.mp4 from 6.5 s to 9.5 s (29.5-32.5 s of the video, with the blast at 31s20f). UNDER IT: the frames 31s19f-31s26f, where the stones are gone in ONE frame, the flash lasts 3 frames, and the smoke starts at 31s23f. UNDER THAT: F1's row for the keg flash, red then green. | the same |
| T09 | "For the effects like the smoke and the dust use the three.quarks library, it's open source." | The three.quarks card grows into its repo main page (github.com/Alchemist0823/three.quarks; check at source), scrolled. Then the split: LEFT the real emitter code from game/src/fx.js (the puff, the dust billow), RIGHT the effects playing ALONE on the dark ground on the manual clock: a keg flash, splinters, the cream dust billow and the muzzle star. If no page plays them alone, write film/fx.html, which runs the game's own fx.js on a bare ground plane (a film-only page, like film/assemble.html). This shows the tool working, not gameplay. | fx.js, feel.js |
| T10 | "And just like that we got our first iteration, here's Clash on top and mine on the bottom, what do you think?" | THE COMPARISON STARTS on "just like that", both playing: the original above, OURS below. Our panel reads "I MADE THIS GAME OPEN SOURCE" for the whole comparison. The meter reads 2.5%, under the 3% line, and RIDES the comparison to the end in its own strip, clear of both panels. Our side: C8's unbroken stretch (stretch_land_framed.mp4, 8 s: a landing, a loft down, a harpoon post firing, a wall out), then a fresh render of demo_raid around the Hearth's crumble and star 2 (tick 960). Every clip runs whole, and none repeats. | C8; c8_capture.mjs |
| T11 | "This is just one level coming out of 5% of my usage." | The comparison plays on. | |
| T12 | "You can build games just like this right in your AI chat that will not kill your weekly usage using the NotesMosaic plugin." | ON "right": the chat clip of Stiltwater Raid playing in Claude's chat, WHOLE, across the whole comparison area, the Reply bar in, the meter still riding. Being filmed: CF/engine/assets/receipts/2026-12-07_remake_chat/clash/chat_clash.mp4. Build the slot ready, and it drops in. | chat clip |
| T13 + T13.2 | "I made this game open source, I put the code and the repos in the description below." | Back to the comparison, playing to the last frame. The reel ends ON his last word. The push to remake-with-5/ep-clash happens BEFORE the reel goes to him; the lead does it. | |

### The original's footage budget, said in seconds (never looped, never shown twice)
On disk: HOOK 33.5-38.5 (5.0 s), 23.0-33.0 (10.0 s, his "Yes" of 8 Dec) and 68.7-78.7 (10.0 s). T01 takes the HOOK. T06 takes 72.2-75.2, and T08 takes 29.5-32.5. The comparison (T10, T11, T13) has 23.0-29.5, 75.2-78.7 and 68.7-72.2, 13.5 s in that order, each run whole. Any shortfall is said in seconds.

## 3. Art direction: one look (as the monkey reel)
The ep2 breakdown's tokens, unchanged: the GitHub-dark ground, its cards, the series' yellow boxes, B612 Mono for code and sources, the system sans for labels, everything read at least 28 px. Motion: rise and fade 280 ms, strokes drawn in 300 ms, typing at about 40 characters a second, a slow drift. The source is the monkey reel's port, remake5/ep_monkey/reel/anim/ (BD_HOOK, BD_M, BD_SLOT, BD_CMP, BD_common.*, BD_film.mjs, BD_make_cues.mjs, monkey_meter.js). COPY it into remake5/ep_clash/reel/anim/ and change it there, never editing ep_monkey's files (another session is cutting that reel right now). The game footage looks exactly as the game does.

## 4. The machinery (proven, already in the funnel)
- The spec: CF/scripts/2026-12-07_clash/clash_reel.py (the takes builder writes its machinery block), modelled on CF/scripts/2026-12-07_monkey/monkey_reel.py: the same CANVAS (65, 269, 950, 948) and STACK (65, 40, 950, 1176), the same him/cut-out numbers (read from the clash takes' own hair_face.json), and EVIDENCE with ROLES:
  - T01 original
  - T02: tool
  - T03 repo, with scroll; T04 and T05 tool
  - T06 and T08 breakdown (with of: original), T07 requirement
  - T09: repo and tool
  - T10, T11, T13, T13.2: pair, with panel_label "I MADE THIS GAME OPEN SOURCE"
  - T12: chat, with chat_of own
  - the meter: role meter, value 2.5, its source proof/README.md
- The reel.env sets REMAKE=1, so remake_frame_check runs in pre.
- The build: engine/reels/receipts_reel.py, the series' layout, no captions of ours (the caption room stays EMPTY), him cut out in every frame, small, bottom-left.
- HIM (8 Dec, his word on MONKEY: "Bro, my cutout is too high from the bottom! I'm too close to the display content"): his cut-out RUNS OFF the frame's bottom edge in every frame, and his hair sits at least 100 px under the lowest painted row of the box or meter (PATTERNS 76; engine/tools/cutout_floor_check.py, being written by remake5-monkey, in reel_checks pre). Too tight means him smaller, never the box.
- THE ORIGINAL'S TITLE (8 Dec: "You can show the Roblox game title on the small side of it"): "Clash of Clans · Supercell" in a SMALL tag (26-28 px, a dark pill) at a top corner of the original's picture wherever it plays (the T01 hook, T06 and T08's top tier, the comparison's top panel). It never covers the action and is never a big credit (PATTERNS 81). Copy the monkey session's tag once it lands.
- THE ORIGINAL'S NUMBERS (8 Dec: "We need to show the ccu of this game too with the gameplay too add proof" · "Like the Roblox platform showing the numbers"): Clash of Clans has no public live player count, so its PLATFORM'S OWN page shows the size: the Google Play listing (downloads, rating, reviews) as Google draws it, shot at source today with receipt_shot.mjs, unzoomed, no login. It slides in beside or under the T01 hook's gameplay on "Clash of Clans". The URL and time read go into SOURCES.md.

## 5. The bar (seconds-long checks only, his "No need for checks! Send now!")
- GREEN before a cut leaves the builder:
  - remake_frame_check
  - story_check
  - cue_check
  - breath_check: every join 63-120 ms, the end included
  - word_end_check
  - first_word_check
  - take_end_check
- A tool named and not shown working is a fail. The REAL game is in the main box from frame 1, and no gameplay of OURS shows before L6.
- Static: every source clip in a panel gets `hqdn3d=1.5:1.5:6:6` before it is composed, and is never scaled past its own sharpness. Our captures must not block in their dark gradients at the reel's bitrate.
- The lead's eye on the moving reel, at full size: a studio explainer, or a slideshow? A slideshow fails even when every check is green.

## 6. The description (the lead writes it)
- The repo link first: the remake-with-5 ep-clash folder.
- Then the tools' repos: EasyStar, three.quarks.
- Then the try line, naming Claude.
- DESCRIPTION drafted 8 Dec 07:30 by orgo-u-f1: out/2026-12-08/clash/DESCRIPTION.txt (links checked 200). The reel goes to out/2026-12-08/clash/.
- The credit: "Original: Clash of Clans by Supercell. Footage: Clash of Clans 3 Stars Clan Wars (YouTube)."
- Supercell's own notice, verbatim: "This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy: www.supercell.com/fan-content-policy."
- Then 5-8 hashtags.
