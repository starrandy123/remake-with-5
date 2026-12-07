# Provenance - Isle

- Source: composed by `EP/tools/compose_stage_pack.sh` (ffmpeg overlay) from the art builder's own stage layers (`EP/art/stage/*.png`, rendered by `EP/art/stage.py`, Blender 5.2.2 headless + numpy; no image textures, no downloads).
- The match does not load these pictures: the game draws the Isle from its layer list (`src/game/stageScene.json`, images under `public/assets/knockoff/stage/`). They are the stage picker's preview and the pack's required arena / backdrop.
- Author: Knockoff Isle (this fork), geometry from `stage.json`.
- License: **CC0 1.0 Universal** (dedicated by the project).
- `preview.thumb.webp` and `SHA256SUMS` are derived by `npm run stage:build`.
