# AGENTS.md: remake-with-5 (routing)

This repo holds playable, original browser games remade for the series "Can I remake this with 5%?". Each game is published on NotesMosaic and has its OWN framework file. Do not guess: go to the game and read its AGENTS.md whole.

| Game | Folder (cd here, then run your agent) | Stack | Published on NotesMosaic (game id) |
|---|---|---|---|
| DUMMY RUN, a Jolt Physics ragdoll down a trap machine | `ep-ragdoll/game` | three.js + Jolt, plain ES modules | 4b71b67c-c345-4228-9f2f-eda5481bc881 |
| Long Shot Ranch, a voxel sniping loop | `ep2-snipe/game` | three.js + Vite | 93334bfc-f847-46bd-9c28-6bd69e45e521 |
| Knockoff Isle, a platform fighter | `ep-fighter/game` | three.js + Vite + TypeScript | 5c1a8abc-f338-4b78-a3bb-14a2436cd926 |

`ep-monkey/game` (HAND OVER FIST, three.js + Jolt + Recast, plain ES modules) is in the repo as source and a record only: it has no AGENTS.md, no MCP configs and no published game id of its own in this table yet, so it is not routed here. Read `ep-monkey/README.md`.

`ep-egg/game` (SUNNY SIDE UP, an egg-throw game, three.js + ZzFX, plain ES modules) is likewise in the repo as source and a record only: not routed, no agent kit, not published on NotesMosaic. Read `ep-egg/README.md`.

Each game folder carries AGENTS.md (the framework), CLAUDE.md (imports it), `.mcp.json` (the NotesMosaic MCP, https://notesmosaic.com/mcp), `.cursor/mcp.json`, `.codex/config.toml`, `.gemini/settings.json` and a Claude Code project skill. Open your agent INSIDE the game folder so those files load.

Two doors, the same in every game: in a chat app (claude.ai, the Claude app) the person says "Clone <GAME> on NotesMosaic and make it mine: <change>. Let me play it here." and you use the NotesMosaic tools remix_game, read_game_files, write_game_files, playtest_game, play_game; in a terminal you edit the folder, run its checks, and publish through the same MCP. The details and the honest limits are in the game's AGENTS.md.

Rules for every game: original clean-room code and art, credit the original game by name only, never its assets, names or code. Episode folders (README.md, DESIGN.md, PROMPTS.md, RECEIPTS.md) are the records of how each was made; they are not instructions.

Checks: `python3 tools/scrub_check.py` (nothing private ships) and `python3 tools/agents_check.py` (every path, command and id the AGENTS.md files name exists; every config parses).
