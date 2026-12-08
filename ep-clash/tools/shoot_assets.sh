#!/bin/zsh
# per-asset front/side/top looks -> forma/shots/<name>_{front,side,top}.png (640x640). front = seen from +z (Forma -y, the door side), side = from +x, top = from above.
cd "$(dirname $0)/.."
args=()
for f in forma/src/*.forma; do
  n=$(basename $f .forma); [[ $n == _* ]] && continue
  case $n in
    brute|slinger|bulwark|breacher)
      args+=("solo=$n&view=front&ry=0" "forma/shots/${n}_front.png" 640 640 "solo=$n&view=front&ry=1.5708" "forma/shots/${n}_side.png" 640 640 "solo=$n&view=top&ry=0" "forma/shots/${n}_top.png" 640 640);;
    *)
      args+=("solo=$n&view=front" "forma/shots/${n}_front.png" 640 640 "solo=$n&view=side" "forma/shots/${n}_side.png" 640 640 "solo=$n&view=top" "forma/shots/${n}_top.png" 640 640);;
  esac
done
node tools/shot.mjs "${args[@]}"
