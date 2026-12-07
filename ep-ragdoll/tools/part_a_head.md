# PROMPTS: the originals, then the reusable version

Read this first. Part A is copied by script from the lead's build-session transcript (`tools/extract_prompts.py`, run as written in the README of this folder), in time order. Part B is a short starter for a viewer and is NOT an original: nothing in Part B was ever sent as written.

Source: one session, the Opus lead of episode 3 (DUMMY RUN), transcript `[redacted: id].jsonl` in the Claude Code projects folder. Extraction: the creator's typed messages (`type=user`, no `origin` field, text only), the `prompt` field of every `Agent` tool call and the `message` field of every `SendMessage` call (`type=assistant`, `tool_use`).

## What the record shows about prompt count (read before Part A)
- This extraction found {R} typed messages, {A} Agent prompts and {S} SendMessage messages. {SK} harness-written texts that sit among the user entries (a skill load, system reminders, the context-continuation summary) were skipped: they are not his words.
- The first message is a long paste: the handoff the content orchestrator wrote for this session. It is his message to this session, but not words he typed himself. Three typed lines of his own follow it (a yes, an answer about the meter, a request at the end).
- The orchestrating Claude then wrote the briefs and messages: those are what produced the game. The briefs are files; the prompts point to them, so briefs 01 to 12 are included verbatim in A2, and DESIGN.md and CORRECTIONS.md sit beside this file.
- The lead's earlier turns (reading the handoff, claiming budget, reading builders' reports and stills) are not prompts and are not listed. The agents' own tool calls are in their own transcripts, not copied here.
- Not in this transcript: the creator's words in other sessions that led to this episode (picking the game, the reel layout rules). Those arrive here only inside the handoff paste.
