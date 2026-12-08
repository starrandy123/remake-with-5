# Clash of Clans: what hooked people, and what ours has (research, 7 Dec 2026)

Honest limit: the sources below are design analyses and Supercell's own posts. No source found says which feature caused the 2012 breakout, so "why it hooks" lines are the sources' words or marked "reading". The app-store page was read for its wording only. Several well-known pieces (Medium teardown, preprint, Fandom) returned 403 or were blocked and are not used. Nothing downloaded; no logins.

## Facts from source
- Katkoff, Game Developer, 24 Oct 2013: "core loop consists of three different actions: resource collection, building & training, and battling." "All pieces of the loop, except building, encourage players to do multiple sessions per day." Short sessions can be "just about collecting resources"; a fuller one takes under five minutes. https://gamedeveloper.com/design/mid-core-success-part-1-core-loops
- Deconstructor of Fun, 16 Sep 2012: retention "mainly due to the steady and visible progress players have in the game"; "You can only revenge to someone who once attacked you"; new players are shielded, then "free game". https://deconstructoroffun.com/blog//2012/09/clash-of-clans-winning-formula.html
- Supercell, "Clash of Clans Design Values", 6 Mar 2017: "a big part of what makes Clash fun is the variety of strategies on attack and defense"; "best played with others"; clan interaction is "the glue that holds all of our other values together". https://supercell.com/en/games/clashofclans/blog/news/fpo-clash-of-clans-design-values/
- Game Developer, 22 Aug 2022 (Bryant Francis): systems "designed to not require players to be online at the same time"; "Clans ... became essential features". https://www.gamedeveloper.com/game-platforms/looking-back-on-10-years-of-clash-of-clans
- App Store page (read 7 Dec 2026, version 19.32.10): "plunder loot from other players", "Fight in Clan Wars", 2.8M ratings at 4.8; version note 17.477.15: "Attack players that raided your Village to get your resources back!" https://apps.apple.com/us/app/clash-of-clans/id529479190

## 1. Hooks, ranked
**H1. A short raid with a visible payoff: buildings crumble, % climbs, stars (3 stars, 3 minutes).** Evidence: Katkoff (sessions under five minutes); the credited raid's counters (REFERENCE_READ: % jumps in one frame when a building turns to rubble at 73s20f, first star one frame later, loot ticks up). Why: a few minutes of watching your army wreck a base is complete in itself (reading). Footage: V1 u2y7VRsVi88 at 31s20f (wall blast), 73s20f (crumble + star).
**H2. Plunder and revenge: you attack real players' bases, and hit back at who raided you.** Evidence: App Store "plunder loot from other players"; note 17.477.15; DoF "You can only revenge to someone who once attacked you". Why: a loss gives you a target, so you return (reading, from DoF). Footage: none of the two credited raids shows the revenge button.
**H3. Your own village is yours and visibly grows.** Evidence: DoF "steady and visible progress". Why: coming back shows a bigger base. Footage: not in the two raids (they are attacks).
**H4. Attack and defense are a puzzle of layout versus plan (walls, gaps, which defense, which troops).** Evidence: Supercell 2017 "variety of strategies on attack and defense". Footage: V1 24-31 s (wall breaker blast opens the wall), 49s18f (first defense fire).
**H5. Clans: play together, async.** Evidence: Supercell 2017 and Game Developer 2022 above. Why: other people are the reason to stay for years (Supercell's words). Footage: none in the two raids (they are labelled "Clan War" attacks only).
Not verified: which hook drove the 2012 breakout; no primary source ranks them.

## 2. Built or not (ours: STILTWATER RAID)
| Hook | Mark | What we have today (file) |
|---|---|---|
| H1 raid, crumble, stars | BUILT | one raid on a fixed village, 3 stars, 180 s clock; crumble_star pair judged STRONG (PROGRESS.md 15:35; capture C8) |
| H2 raid players, revenge | PARTLY | RAIDS ON YOUR HARBOUR with WATCH (replay from stored taps) proven for the owner only; a friend's raid built but not proven live (PROGRESS.md 18:20, HANDOFF); no loot economy |
| H3 your own village | PARTLY | MY HARBOUR: lift, slide, drop, save, reload to the same hash; no resources, upgrades or growth |
| H4 layout vs plan | PARTLY | walls, 4 defenses, 3 troops + wall breaker, the sim's own path refuses a sealed Hearth (PROGRESS.md); no choosing an army |
| H5 clans | MISSING | not built (FEASIBILITY.md says NO to clans) |

## 3. Smallest version that carries each hook (one base, a phone, a browser game)
- **H2 (the one to close):** a friend raids your saved harbour and you watch it. Needs: the harbour and the raid row in a store the friend can read and write, and a player id for each person. Blockers (PROGRESS.md 17:55): a private game's store refuses non-owners (the game must be published or shared), and a solo play gets no player id from the host (mpRoom().me is null). A visitor's raid row was accepted by the bridge, but never reached the owner in the two-guest test. His word on publishing is owed.
- **H3:** one resource that fills while you are away and is shown on return (a counter on the harbour screen) is the smallest "I came back and it grew". Needs a stored timestamp; no known blocker; not built.
- **H4:** let the raider pick the army split before the tap (e.g. giants vs archers vs wall breakers). Needs only a pre-raid screen; no known blocker.
- **H1:** done. **H5:** out of scope for one base.

## 4. Comparison pairs
| Hook | Original moment | Ours |
|---|---|---|
| H1 | V1 73s20f (building to rubble, % +3, star) | reel/capture/C8/pairs/crumble_star_side_by_side.png (+ _wide) |
| H1 | V1 31s20f (wall blasted) | reel/capture/C8/pairs/wall_blown |
| H4 | V1 49s18f (first defense fire) | reel/capture/C8/pairs/first_defense_fire_side_by_side.png |
| H1 | V1 29.5-37.0 s stretch | C8/stretch_land_framed.mp4, stretch_port_framed.mp4 (our stored replay) |
| H2, H3 | no match in V1 or V2 (attack only); the real game's revenge and village screens are not in credited footage | C9_stretch (C9a-e: harbour build view, raids list, WATCH); original side: to film or find credited footage |
| H5 | none | none |
