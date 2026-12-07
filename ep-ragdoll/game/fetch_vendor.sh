#!/bin/sh
# Fetches the pinned third-party libraries into vendor/ (and the font into assets/fonts/),
# Jolt: the stock npm release (128 MB WebAssembly memory). The original build ran a copy with the memory fixed at 32 MB for phones;
# that copy is not in this repo (its hash is the only difference the check below would flag), so the stock file is checked by its own hash.
# checking each file against the SHA-256 recorded when the game was built.
# Needs: node/npm, curl, shasum. Run from this folder:  sh fetch_vendor.sh
set -e
cd "$(dirname "$0")"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
chk() { [ "$(shasum -a 256 "$1" | cut -d' ' -f1)" = "$(grep -E "^[0-9a-f]{64}  $1\$" ../RECEIPTS.md | cut -c1-64)" ] || { echo "HASH MISMATCH $1" >&2; exit 1; }; }
pk() { (cd "$T" && npm pack "$1" --ignore-scripts --silent >/dev/null && mkdir -p "$2" && tar xzf "$(ls -t *.tgz | head -1)" -C "$2"); }
pk three@0.187.0 three; pk jolt-physics@1.1.1 jolt; pk postprocessing@6.39.6 pp; pk zzfx@1.4.0 zzfx
mkdir -p vendor/three/addons/geometries vendor/three/addons/objects vendor/three/addons/environments vendor/jolt vendor/postprocessing vendor/zzfx
cp "$T/three/package/build/three.module.js" vendor/three/; chk vendor/three/three.module.js
cp "$T/three/package/build/three.core.js" vendor/three/; chk vendor/three/three.core.js
J="$T/three/package/examples/jsm"
cp "$J/geometries/RoundedBoxGeometry.js" vendor/three/addons/geometries/; chk vendor/three/addons/geometries/RoundedBoxGeometry.js
cp "$J/objects/Sky.js" vendor/three/addons/objects/; chk vendor/three/addons/objects/Sky.js
cp "$J/environments/RoomEnvironment.js" vendor/three/addons/environments/; chk vendor/three/addons/environments/RoomEnvironment.js
cp "$T/pp/package/build/index.js" vendor/postprocessing/index.js; chk vendor/postprocessing/index.js
cp "$T/zzfx/package/ZzFX.js" vendor/zzfx/ZzFX.js; chk vendor/zzfx/ZzFX.js
cp "$T/jolt/package/dist/jolt-physics.wasm-compat.js" vendor/jolt/; chk vendor/jolt/jolt-physics.wasm-compat.js
mkdir -p assets/fonts
curl -fsSL -o assets/fonts/LilitaOne-Regular.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/lilitaone/LilitaOne-Regular.ttf
chk assets/fonts/LilitaOne-Regular.ttf
echo "vendor ready"
