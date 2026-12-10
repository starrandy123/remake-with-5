#!/bin/zsh
# builds every .forma in assets/ to ../game/assets/<name>.glb (the real command, one line each)
cd "$(dirname $0)"; mkdir -p ../game/assets out
for f in assets/*.forma; do n=$(basename $f .forma); echo "== forma eval --strict --scene $f"; ./forma.sh eval --strict --scene --out ../game/assets/$n.glb --render out/${n}_prev.png $f 2>&1 | grep -E "^OK|ERR|WT=false" ; done
