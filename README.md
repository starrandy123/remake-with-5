# Can I remake this with 5%?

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
| 2 | Snipe For Animals (Roblox), the sniping loop | "Long Shot Ranch". The game build measured 1.72% of the weekly meter; the whole episode, reel included, about 3-4% | [ep2-snipe](ep2-snipe/README.md) |
| 3 | Realistic Ragdoll Traps (Roblox), the trap-machine ragdoll | "DUMMY RUN", a Jolt Physics ragdoll down eleven giant steps. Measured about 1.8% of the weekly meter for the build session | [ep-ragdoll](ep-ragdoll/README.md) |
| 3 | Brawlhalla, the platform-fighter feel | "Knockoff Isle", fighters Wren and Hob, a fork of the open-source Ultimate Crashout. The whole episode about 4.65%, under 5% | [ep-fighter](ep-fighter/README.md) |

## Play

Episode 2, Long Shot Ranch: https://notesmosaic.com/sim/E5m_TDmc9oGvvPnW

Episode 3, DUMMY RUN (ragdoll): https://notesmosaic.com/sim/gB3y7CowMNALuNij

## Before you trust a pack

Each pack says plainly what it does not prove (for episode 2: the caption's one-paragraph prompt is untested, the meter was not screen-recorded, nobody has reproduced it yet). `tools/scrub_check.py` scans this repo for private paths, names, ids, keys and hosts before anything is pushed; run `python3 tools/scrub_check.py`.

## Licence

MIT, see [LICENSE](LICENSE). The tools each episode uses keep their own licences, listed in the episode's `TOOLS.md`.
