# Prompts

## A. Generator prompts (real, as recorded in the probe log)

Each was sent to Studio's MCP tool of that name. The arguments (triangle count, size) are the ones logged; the prose is exactly what was typed. Only these were recorded; other generator inputs were not kept.

| Tool | Prompt | Arguments |
|---|---|---|
| generate_mesh | `speckled cream egg` | 3000 triangles, size 3x4x3 |
| generate_mesh | `straw bird nest` | 3000 triangles |
| generate_mesh | `cartoon cast-iron frying pan` | 2000 triangles, size 2x0.6x5 (came out 0.89x0.6x0.90) |
| generate_mesh | `round chubby cartoon owl, big eyes` | 5000 triangles |
| generate_mesh | `chunky golden baby chick` | 4000 triangles |
| generate_procedural_model | `low white picket fence section` | |
| generate_procedural_model | `treadmill with a screen` | |
| generate_material | `dry golden straw and hay` | category Organic, base Fabric |
| generate_scene | `farm plot, fenced yard, straw nest on mossy hill, 60x60` | second try with useMeshGen=false; both failed |
| generate_animation | `pan swing overhead, down hard` | 2 s |
| generate_animation | `run in place` | 2 s loop |

Note: the log's prompt column is a recording of the call text; if a prompt looks abbreviated it is as logged, not reconstructed.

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
