#!/bin/sh
# Rebuilds every glb from its source and logs the REAL command lines and outputs to research/forma_builds.txt.
#   sh tools/build_art.sh            (ruin from layout.js, Mo from blender/mo.py, the Idol from forma/assets/idol.forma)
set -e; cd "$(dirname "$0")/.."; EP=$(cd .. && pwd); LOG=$EP/research/forma_builds.txt; mkdir -p "$EP/research" "$EP/forma/out" assets; : > "$LOG"
node tools/gen_ruin.mjs >> "$LOG"
for f in court terrace platform temple jungle; do
  echo "\$ ./forma.sh eval --strict --scene --out out/ruin_$f.glb assets/ruin_$f.forma" >> "$LOG"; (cd "$EP/forma" && ./forma.sh eval --strict --scene --out out/ruin_$f.glb assets/ruin_$f.forma) 2>&1 | grep -E "^OK|^ERR|^instances|^- " | cut -c1-120 >> "$LOG"
  node tools/glbfix.mjs "$EP/forma/out/ruin_$f.glb" assets/ruin_$f.glb "$EP/forma/assets/ruin_$f.forma" | tee -a "$LOG"; done
if [ -f "$EP/forma/assets/idol.forma" ]; then echo "\$ ./forma.sh eval --strict --scene --out out/idol.glb assets/idol.forma" >> "$LOG"; (cd "$EP/forma" && ./forma.sh eval --strict --scene --out out/idol.glb assets/idol.forma) 2>&1 | grep -E "^OK|^ERR|^- " | cut -c1-120 >> "$LOG"; node tools/glbfix.mjs "$EP/forma/out/idol.glb" assets/idol.glb "$EP/forma/assets/idol.fix.json" "$EP/forma/assets/idol.forma" | tee -a "$LOG"; fi
echo "\$ Blender -b --python blender/mo.py -- forma/out/mo_bl.glb final" >> "$LOG"; /Applications/Blender.app/Contents/MacOS/Blender -b --python "$EP/blender/mo.py" -- "$EP/forma/out/mo_bl.glb" final 2>&1 | grep -E "^MO_" >> "$LOG"
node tools/glbfix.mjs "$EP/forma/out/mo_bl.glb" assets/mo.glb "$EP/forma/assets/mo.fix.json" | tee -a "$LOG"
B=/Applications/Blender.app/Contents/MacOS/Blender
for st in skeleton skin; do echo "\$ Blender -b --python blender/mo.py -- forma/out/mo_$st.glb $st" >> "$LOG"; $B -b --python "$EP/blender/mo.py" -- "$EP/forma/out/mo_$st.glb" $st 2>&1 | grep -E "^MO_" >> "$LOG"; done
node tools/glbfix.mjs "$EP/forma/out/mo_skin.glb" assets/mo_skin.glb "$EP/forma/assets/mo.fix.json" >> "$LOG"; cp "$EP/forma/out/mo_skeleton.json" assets/mo_skeleton.json
mkdir -p film/src; cp "$EP"/forma/assets/*.forma "$EP/blender/mo.py" film/src/
echo built; tail -3 "$LOG"
