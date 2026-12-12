# Prompts

## A. Generator prompts (verbatim, copied from the session's own tool calls)

Each went to the Studio MCP tool of that name. These are the first-round calls that made or tried every generated piece.

| Tool | Prompt | Arguments |
|---|---|---|
| generate_mesh | `a large speckled cream egg, smooth glossy shell with soft brown freckles` | maxTriangles 3000, size 3 x 4 x 3, segmentation none |
| generate_mesh | `a straw bird nest` | maxTriangles 3000, size 5 x 2 x 5, segmentation none |
| generate_mesh | `a round chubby cartoon owl with big eyes` | maxTriangles 5000, size 3 x 4 x 3, segmentation none |
| generate_mesh | `a cartoon cast-iron frying pan` | maxTriangles 2000, size 2 x 0.6 x 5, segmentation none (rejected) |
| generate_mesh | `a chunky golden baby chick` | maxTriangles 4000, size 2 x 2.5 x 2, segmentation none (rejected) |
| generate_procedural_model | `a low white picket fence section` | |
| generate_procedural_model | `a treadmill with a screen` | |
| generate_material | `dry golden straw and hay, woven loose strands` | pattern Organic, base Fabric |
| generate_scene | `a small farm plot with a fenced yard and a straw nest on a mossy hill` | box 60 x 30 x 60; second try with useMeshGen false; both failed |
| generate_animation | `a person stands in place and swings a frying pan overhead with both hands, then brings it down hard in front of them` | duration 2 |
| generate_animation | `a person runs in place at a steady jogging pace, arms pumping, staying in the same spot, seamless loop` | duration 2 |

### Make your own owl, egg, nest and swing

Roblox keeps generated assets on the account that made them, so ours will probably be invisible in your copy (see the limits in README.md). With Claude connected to Studio and `NestHeist.rbxl` open, ask:

> Look at ServerStorage.Assets. Generate the egg, the nest and the owl again with generate_mesh, using the prompts in PROMPTS.md, and swap each new mesh and texture into the matching asset, keeping its name, size and structure. Then generate the pan swing with generate_animation and put the new id in the shared Config module. Press Play and show me the nests.

We wrote this prompt for you and have not run it ourselves on a second account. The generators will save the new assets to your own Roblox account.

## B. The build, as a prompt sequence (a GUIDE distilled from our briefs, NOT a verbatim transcript)

1. Connect. "Read Workspace and list the Studio tools you have." (Verifies the MCP link.)
2. Probe the generators before designing. "Call each generator once with a small, plain prompt, time it, keep the results in Workspace.Probe, and write a table: worked, wrong size, rejected, seconds. Do not trust a result you have not looked at in a capture."
3. Design. "Write one design doc: the experience in a sentence, the loop beat by beat (spawn, treadmill, lane, steal hold, RUN, home, hatch, cash), numbers for speeds and timers in one Config module, and which generated asset is used for each slot or rebuilt from parts."
4. Research each system first. "For the steal hold, the rival chase and the carry, name the Roblox creator-docs page you follow (ProximityPrompt, Pathfinding, WeldConstraint) and record it in SOURCES.md before writing the code."
5. Build in rounds. "Round 1: Rojo tree and pure-Luau tests. Round 2: push into Studio, play it, fix what running it shows. Round 3: the corrections list from looking at captures." Each round names only the visible differences to fix.
6. Test every rule with a planted defect. "For each rule write a wall that passes clean and fails red when the defect is planted (for example the fence with a gap, the HUD off screen). Run both."
7. Phone check. "Run the HUD wall in the device emulator in portrait and landscape; fix what overflows or sits under the thumbstick."
8. Walk it with real input (keys and mouse), not only scripted calls, and record the beats that could not be played.

Connect steps: see README.md.
