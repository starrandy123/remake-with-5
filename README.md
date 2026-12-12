# Can I remake this with 5%?

## Make it yours in one line

Open the Claude app (claude.ai) with the NotesMosaic connector, and paste ONE line. Claude clones the game from NotesMosaic, reads the game's own AGENTS.md (the stack, where everything is built, how to check it), makes your change, and you play it right there in the chat:

| Game | Chat prompt (replace the part in angle brackets) | Terminal (Claude Code, Codex, Cursor, Gemini CLI) |
|---|---|---|
| DUMMY RUN | `Clone DUMMY RUN on NotesMosaic and make it mine: <your change>. Let me play it here.` | `git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-ragdoll/game && claude` |
| Long Shot Ranch | `Clone Long Shot Ranch on NotesMosaic and make it mine: <your change>. Let me play it here.` | `git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep2-snipe/game && claude` |
| Knockoff Isle | `Clone Knockoff Isle on NotesMosaic and make it mine: <your change>. Let me play it here.` | `git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-fighter/game && claude` |

In a terminal, the folder's `.mcp.json` declares the NotesMosaic MCP (https://notesmosaic.com/mcp): approve it once and sign in, and your agent can remix the game on NotesMosaic (so your copy is yours and credited), publish your build, and playtest it on Chromium and WebKit. Codex, Cursor and Gemini CLI read the same AGENTS.md and have their own config files beside it. What works today and what does not is stated in each game's `AGENTS.md`: the chat door clones, changes and plays the games now (it can change a game's JS, CSS and data files, not its `index.html`, which is the platform's page on an uploaded build).

A series. Each episode takes one portion of a viral game and remakes it as an original, playable browser game with Claude and proven open-source tools, inside 5% of one week's Claude usage meter. Every episode is filmed as a reel and published here with its prompts, tools, licences and usage numbers, so you can check it or repeat it.

Nothing is copied from the original games: we copy a mechanic and a feel, never assets, names, music or code.

## The method, in 6 steps

1. **Research the target.** Watch real gameplay footage, save frames with timestamps, write down the loop beat by beat. Never design from a text description alone.
2. **Find the closest open-source game and tools.** Use what already exists (three.js, Forma, Playwright, Vite), pin the exact versions, record each licence. Write something new only when nothing exists.
3. **Design before building.** One document: the experience in a sentence, the journey beat by beat, the art numbers, the technical approach, the list of meshes, the checks that will judge it.
4. **Build in rounds against side-by-side shots.** Claude Code agents build; the orchestrating model looks at the original frame above and ours below, names the visible differences, and sends only those. Checks must fail loudly when a defect is planted.
5. **Playtest and publish.** Run the game on Chromium and WebKit with real mouse and touch input, then publish it on NotesMosaic so it plays inside a Claude chat.
6. **Film it.** The original and ours, side by side, both playing to the last frame. The original is credited on screen.

## How usage is measured

The meter is the weekly usage meter of the Claude plan (Settings > Usage, or `/usage` in Claude Code). It only shows whole percents, so a 1-2% job cannot be read from it directly. We use a script (`session_usage.py`, ours, not yet published) that reads the Claude Code session transcripts, sums each session's own messages and its sub-agents' at API-equivalent dollars, and converts dollars to percent of the weekly meter with a factor measured over a window (percent of meter rise divided by dollars spent). The meter's own rounding gives a band of about 0.5 point. An open alternative that reads the same local logs is [ccusage](https://github.com/ryoppippi/ccusage) (MIT).

What counts: the build session and its agents, plus the research, script, chat and animation agents for the episode. What does not: the creator's own filming and phone recording, and any use outside the machine whose transcripts are read. The numbers, the factor and the gaps are in each episode's `RECEIPTS.md` and `README.md`.

## Episodes

| # | Remade | Result | Pack |
|---|---|---|---|
| 1 | Oil rig game | pack coming | - |
| 2 | Snipe For Animals (Roblox), the sniping loop | "Long Shot Ranch". The game build measured 1.72% of the weekly meter; the whole episode, reel included, about 3-4%. The game's source is in `ep2-snipe/game` | [ep2-snipe](ep2-snipe/README.md) |
| 3 | Realistic Ragdoll Traps (Roblox), the trap-machine ragdoll | "DUMMY RUN", a Jolt Physics ragdoll down eleven giant steps. Measured about 1.8% of the weekly meter for the build session | [ep-ragdoll](ep-ragdoll/README.md) |
| 3 | Brawlhalla, the platform-fighter feel | "Knockoff Isle", fighters Wren and Hob, a fork of the open-source Ultimate Crashout. The whole episode about 4.65%, under 5% | [ep-fighter](ep-fighter/README.md) |
| 4 | Untitled Monkey Game (Roblox), the arm-only climb and the chase | "HAND OVER FIST", a legless ape on Jolt arm locomotion (a port of GorillaLocomotion) chased by a stone guardian. The whole episode 2.9% of the weekly meter (build 2.61% plus the scout, about 0.3%). The source is in `ep-monkey/game`; it has no agent kit yet | [ep-monkey](ep-monkey/README.md) |
| 5 | Clash of Clans, the base raid | "STILTWATER RAID", an original three-minute raid on a stilt-house harbour village: four raiders of our own, 27 Forma models, a deterministic sim, 26 walls each shown red then green. The whole episode about 2.5% of the weekly meter. The source is in `ep-clash/game` and `ep-clash/sim`; it is private on NotesMosaic, not published yet | [ep-clash](ep-clash/README.md) |
| 6 | Steal An Egg (Roblox), the steal-run-hatch loop | "NEST HEIST", built in Roblox Studio by Claude Code through Studio's own MCP. Place file, Luau source, prompts. About 2% of the weekly meter (build plus research) | [ep-nest-heist](ep-nest-heist/README.md) |

## SUNNY SIDE UP (episode 6, source and record only)

Remake of Throw An Egg Into Space (Roblox): an original egg-throw game, in `ep-egg/game`. It is not published on NotesMosaic, so there is no chat prompt, only the terminal door: `git clone --depth 1 https://github.com/starrandy123/remake-with-5 && cd remake-with-5/ep-egg/game`. Read [ep-egg/README.md](ep-egg/README.md).

## Play

Episode 2, Long Shot Ranch: https://notesmosaic.com/sim/E5m_TDmc9oGvvPnW

Episode 3, DUMMY RUN (ragdoll): https://notesmosaic.com/sim/gB3y7CowMNALuNij

Episode 4, HAND OVER FIST (monkey): https://notesmosaic.com/sim/rIuNu_rCSbaiPLu7 (version 2, without the grab; the code in `ep-monkey/game` is the later build with the grab, not launched yet)

## Before you trust a pack

Each pack says plainly what it does not prove (for episode 2: the caption's one-paragraph prompt is untested, the meter was not screen-recorded, nobody has reproduced it yet). `tools/scrub_check.py` scans this repo for private paths, names, ids, keys and hosts before anything is pushed; run `python3 tools/scrub_check.py`; `python3 tools/agents_check.py` checks that every path, command and id the AGENTS.md files name exists and every agent config parses.

## Licence

MIT, see [LICENSE](LICENSE). The tools each episode uses keep their own licences, listed in the episode's `TOOLS.md`.
