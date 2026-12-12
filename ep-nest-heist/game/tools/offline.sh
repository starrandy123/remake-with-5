#!/bin/bash
# Offline proof (no Studio): build, lint, format check, lune gate test with its plant. Run from game/.
set -e
cd "$(dirname "$0")/.."
echo "== rojo build"; rojo build default.project.json -o build/NestHeist.rbxl
echo "== selene"; selene src tests
echo "== stylua --check"; stylua --check src tests
echo "== lune syntax compile"; lune run tools/syntax.lune.luau
echo "== lune gate (green)"; lune run tests/gate.lune.luau
echo "== lune gate (planted, must exit 1)"
if lune run tests/gate.lune.luau -- --plant >/dev/null; then echo "PLANT DID NOT FAIL"; exit 1; else echo "plant red as expected"; fi
