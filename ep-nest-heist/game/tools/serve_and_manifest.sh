#!/bin/bash
# Serves game/ on 127.0.0.1:8765 so Studio's execute_luau can HttpService:GetAsync every file (no file text passes through the MCP).
cd "$(dirname "$0")/.."
python3 tools/manifest.py > /dev/null
exec python3 -m http.server 8765 --bind 127.0.0.1
