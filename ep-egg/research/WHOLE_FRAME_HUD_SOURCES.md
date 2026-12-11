# Whole-frame HUD: how it was measured, and the sources

## Measurement (10 Dec 2026, the HUD builder)
- Their frames: `reel/source_original/yt1_351-366.mp4` (4K, 60 fps, release at 1.5667 s), the eight frames at 0.6 / 1.62 / 1.9 / 2.4 / 3.5 / 6 / 10 / 13 s that `research/frame_inventory_original_A.jpg` and `_B.jpg` hold, each read at full size. Extra full-size frames were pulled with ffmpeg into a scratch folder only (nothing copied into `game/` or anywhere public).
- Each element's outer edges were read in the 1280x720 tile of its frame (pixel coordinates), then divided by 1280 and 720. Every box in `FRAME_ELEMENTS_hud.json` is a fraction of the WHOLE 16:9 frame, because at 0.6 s and 1.62 s their picture is letterboxed (black bars above and below) and the TRIPLE TOSS bar sits in the lower black bar; ours is full-bleed 1920x1080 turned, so the whole frame is the frame both share. Reading error is about +-6 px of 1280 (+-0.008).
- The editor's own zoom punches (the 3.5 s frame is magnified about 1.4x, the 6 s frame carries a cartoon face and a cat) make some frames unfit for sizes; sizes are taken from the un-zoomed frames (0.6, 1.9, 10, 13 s) and the zoomed 3.5 s frame is used only for the zone title's entry size (text 0.44 of the width, against 0.16-0.207 settled).
- NOT measured and NOT reproduced: the "POV: Techy" caption, the cartoon faces, the cat, the Roblox system icons top-left.

## Proven sources used (nothing new downloaded)
- CSS techniques only, from the platform (MDN): `repeating-linear-gradient` for the meter's diagonal stripes, `conic-gradient` / `repeating-conic-gradient` for the rainbow gem and the pickup's rays, `background-clip: text` with `-webkit-text-stroke` and `paint-order: stroke fill` for the outlined rainbow PERFECT! lettering, `mask-image: radial-gradient` for the ray fade. The same stroke-and-fill lettering technique is already the house style of this game (`style.css` `.o`).
- Icons: every icon (flexed arm, gear, trophy, clover, gift, tap hand, egg, the zone icons, the rainbow gem) is drawn by hand in SVG/CSS in `game/src/hud.js`. No icon set was used, none was downloaded (a download needs the owner's yes). The font is the game's own Fredoka (OFL, already in `assets/fonts`).
- Behaviour: the HUD controls are the game's own pointer events; the booster stock is `localStorage`; the zone list is read from `data/zones.json` at runtime.

## Clean room
Kinds, places, sizes and moments of the original's HUD only. Our names (Tar Egg, Puff Egg, Fizz Egg ... never theirs), our drawings, our words ("Your best", "TRIPLE TOSS" is a generic phrase for a three-egg throw).
