# Untitled Monkey Game: what hooked people, and what ours has (research, 7 Dec 2026)

Honest limit: no maker interview, patch notes or analysis of WHY it went viral was found (searched twice; only guides and stat pages). Video view counts were not read. So the "why it hooks" lines are the reading of the game's own page, the guides and the footage, and are marked "reading" where they are ours. Nothing was downloaded; no login pages opened.

## Facts from source
- Game page, via rowatcher (fetched 7 Dec 2026): "escape the monster. you're an ape with no legs, just arms. push off the floor and walls to run, climb and leap." Also: "stun the monster with weapons and save your friends" or "play as the monster and catch every monkey." Stats on that page: 59.1M visits, 146K favorites, 70K all-time peak (Dec 2026), released Nov 2026. https://rowatcher.com/games/10777305926/untitled-monkey-game
- Roonby guide, 29 Nov 2026: "three main game modes: Survival, Infection, and Flee"; Flee = "finish several tasks scattered across the map before two escape doors become available"; "Each gun has six shots, and hitting the Monster can stun it for a few seconds"; "The Monster role is not guaranteed every round." https://roonby.com/?p=154460
- Footage titles (from research/REFERENCE_READ.md): yt1 Swonkyneb "YOU Became GILLA..." (the creator's title sells playing the monster); yt3 WatchMeWin "ALL GAMEMODES".

## 1. Hooks, ranked
**H1. You can BE the monster.** Evidence: "play as the monster and catch every monkey" (game page, above); the "PICKING MONSTER" vote screen (REFERENCE_READ #5, yt1 0:20 and 9:00); the most-seen video title above. Why: the scariest thing in the room is a friend, and being picked is a prize. Reading, not stated by the makers. Footage: yt1 12:50.6-12:53 (monster hunts two monkeys), yt1 0:20 (vote).
**H2. A body that is only arms: you push off the floor and walls.** Evidence: the page's one-line pitch (above). Why: a strange, instantly funny way to move, and climbing is the same motion. Footage: yt1 1:06.00-1:07.65 (arms alternate), yt3 1:14-1:17 (run with HUD).
**H3. The catch is physical and funny: grab, ragdoll flail, mash to break free.** Evidence: controls on the page include "mashing Space to break free"; REFERENCE_READ #5 (yt1 12:50.8-12:52.8 monkeys flail, one rolls in the monster's grip; yt2 27:31 "You're NEXT."). Why: every catch is a short comic clip, which is what gets shared (reading). Footage: yt1 12:50.6-12:53; yt3 4:55-5:00.
**H4. Friends: save them, fight back with a found gun, tasks, doors.** Evidence: "stun the monster with weapons and save your friends"; Roonby on guns (6 shots, stun) and Flee's tasks and doors. Why: it turns a chase into a team story. Footage: yt3 74 s HUD ("5/6 Tasks Completed"), yt2 4105-4128 s (Glock).
**H5. Rounds with changing rules (Survival, Infection, Flee) and a visible clock and "N Monkeys Remaining".** Evidence: Roonby (above); HUD in REFERENCE_READ #10 (3:00 timer, "HUNT IN PROGRESS"). Why: every round is short and a little different (reading). Footage: yt3 "ALL GAMEMODES" whole.
Not verified: that any of these is THE reason it went viral; no source says so.

## 2. Built or not (ours: HAND OVER FIST)
| Hook | Mark | What we have today (file) |
|---|---|---|
| H1 be the monster | MISSING | the chaser is an AI stone Idol; no player role, no vote (proof/README.md "NOT built") |
| H2 arms-only locomotion | BUILT | real physics, hand planted and pulled, climb WALL A, leaps; 23 walls (proof/README.md, REQUIREMENTS.md) |
| H3 grab and ragdoll | PARTLY | the catch is a lift and shake in slow motion; no flail ragdoll, no mash-to-escape (proof/README.md) |
| H4 friends, guns, tasks | MISSING | single player; no guns, tasks, doors, coins (proof/README.md) |
| H5 modes and clock | PARTLY | one 60 s round, reach the shrine or survive; no modes, no remaining count (PROGRESS.md HANDOFF) |

## 3. Smallest version that carries each hook (portion: one arena, a phone, a browser game)
- **H1:** two people in one room, one picks the Idol's body and the other the ape; the Idol is steered by a person (move pad, a GRAB button) instead of the navmesh. Needs: the bridge's multiplayer room (mpRoom), position sync for two bodies, a role pick. Blocker: PROGRESS.md says multiplayer was not built or tested; the platform's check asks for two players only when the code opens the room. Smallest honest cut: a hot-seat or "AI or friend" toggle is NOT the hook; say so.
- **H3:** the catch already exists; add a mash button that breaks the hold (a counter), and a flail on release. Needs: a tap counter on the hold, a short ragdoll on Mo. No known blocker.
- **H4/H5:** a second goal in the same arena (collect 3 relics, then the door opens) gives a Flee in miniature; a gun is optional. No known blocker, but it grows the scope; not built.
- **H2:** done.

## 4. Comparison pairs
| Hook | Original moment | Ours (reel/capture/C8, PAIRS.md) |
|---|---|---|
| H2 | yt1 1:06.00-1:07.65 (arms alternate); yt3 1:14-1:17 (run, stamina) | p1_first_run.mp4, p4_first_sprint.mp4 (P1, P4) |
| H2 | yt1 17:59.0-17:59.75 (a monkey from outside) | p3_third_run.mp4 (P3) |
| H2 | leap and climb: not located in the footage | p5_climb_leap_first.mp4 / _third.mp4 (P5) |
| H3 | yt1 12:50.6-12:53 (hunt, grab, flail); yt3 4:55-5:00 | p2_nearmiss.mp4 + p2_catch.mp4 (P2) |
| H1, H4, H5 | yt1 0:20 vote; yt3 74 s tasks HUD; yt3 whole modes | none: to film only if built; otherwise say "not in our one arena" |
