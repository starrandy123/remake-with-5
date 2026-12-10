# PROMPTS: the asks we really gave, in order

One Claude (Opus-class) was the orchestrator: it read, designed, wrote the briefs below, looked at every result at full size and sent corrections. It wrote no game code. Sonnet agents (the Agent tool, model sonnet) researched and built. Replace `<EP>` with your episode folder. These are the asks in plain words, summarised from the briefs; they are not private notes and carry no paths, accounts or ids.

## P0. The series ask, then the design (orchestrator)
```
Remake the Roblox game "Throw An Egg Into Space" as an original browser game inside 5% of my weekly Claude usage: our own character, art, pets and name. Read the footage first, then the guides, then write DESIGN.md before any builder starts: the experience in one sentence, the journey beat by beat, the art numbers, the technical approach with proven sources, what the first five seconds show, the checks that will judge it. State honestly which pieces we can match and which we cannot.
```

## P1. Read the original (research agent)
```
You are a Sonnet research agent. Watch public gameplay footage of Throw An Egg Into Space in a browser, looking only (press nothing, download nothing). Step frames by seeking the video and build contact sheets with a timestamp on every cell. Read the public starter and zone guides as text. Write research/REFERENCE_READ.md: every interaction with a timestamp and a confidence tag (seen / guide / my reading), the numbers you could not get, and four comparison windows with timestamps for the reel. Do not design or build.
```

## P2. Honest limits and viral hooks (research agent)
```
Write research/LIMITS.md: against our earlier episodes (what we did well, where we fell short), take the original piece by piece (meter, throw, flight, nine zones, hatch roll, pets and pen, upgrades, trail shop, leaderboards, sound, look) and say YES, PARTIAL, NO or RISK for each at 5%, then name the riskiest piece and the portion we will build. Write research/VIRAL_HOOKS.md: the hooks that made players stay, and which we bake in.
```

## P3. The tone of the look (research agent)
```
Open the footage in a browser tab, looking only, and measure the saturation and brightness of each zone's frames (yard, rooftops, cloud, space, moon, the fizz zone). Write research/TONE_REF.json and research/LOOK_READ.md. Our look must read as vivid as the original; earlier episodes failed by going grey and pale.
```

## P4. Phase 1 build (builder: the throw)
```
You are Sonnet builder B1. Build requirements 1-9 of REQUIREMENTS.md: the meter and the tap (PERFECT!, FRAME PERFECT), the closed-form throw height, the side tracking flight with trail, counter line and zone banner, the altitude-keyed sky layers (yard, rooftops, cloud shelf, thin blue, moonside, the fizz), the crack. Models are code in Forma (Bo the hero, egg, pad, towers, balloon, blimp, satellite, moon, astronaut). Sound is ZzFX only. Every requirement gets a check in tests/walls.mjs that fails loudly: plant the defect, watch it fail, remove it, watch it pass. Drive the game with real taps and clicks only. Film look frames and one whole throw on the held clock and stop for the orchestrator's judging.
```

## P5. Corrections, round 1 and 2 (orchestrator to the builder)
```
Corrections from the look frames: yard sky and depth; rooftops need props, a sky and birds; the trail is 0.06 of the width and 0.40 of the height, measured in pixels with a planted thin-trail check; cap the luck gifts to three; Thin Blue gets a gradient and an Earth curve; cream shell shards, a bold crack wedge and a flash; one PERFECT! pop; a backwards cap on Bo; a HUD no-overlap check. Then: Earth arc with ocean and clouds, crowns beside the egg, gull birds, bigger shards, cap brim.
```

## P6. Phase 2 build (builder: the hatch, the pets, the pen)
```
You are a fresh Sonnet builder. Carry on from phase 1: the hatch roll (dim the world, a black silhouette, the rarity word and "1 in N" rolling, LUCKY!, the colour fill and the pet name), eight original pets with faces made of geometry (Pip, Ribbit, Dash, Wad, Lune, Orbit, Comet, Fizzle) with their own idle moves, a gold mutation, the pen of seven with a sign and cash per second, a lift pad that raises Strength, and the weight budget for a phone. Checks: odds are the real odds at the shown luck, the pen earns, a real touch walk through toss, climb, crack, hatch, pen and toss again, upright and turned.
```

## P7. Corrections, phase 2 (orchestrator to the builder)
```
Hatch dim must measure 40-50% of the world's brightness (plant a nodim check); the hero reveal fills 0.42-0.50 of the screen height; restage the pet lineup for the reel; a muzzle on Dash; a scarf on Wad.
```

## P8. The comparison pairs and this push (a Sonnet agent, on the creator's yes)
```
Download only the named ranges of the two credited videos for the reel's comparison, keep them out of any public repository, build four same-moment pairs with the original above and ours below, then add this episode to the public repository as source and a record only: scrub it, run its checks, one commit.
```

Usage and the checks are in README.md.
