#!/usr/bin/env python3
"""Fail loudly when an AGENTS.md names something that does not exist, or a client config does not parse.

Run from anywhere:  python3 tools/agents_check.py        (exit 0 = green, 1 = red; every problem is printed)

For each game folder (ep-*/game, ep2-snipe/game) that has an AGENTS.md it checks:
  1. every path in backticks exists (globs must match at least one file; generated/ignored paths are listed in GENERATED);
  2. every `npm run X` names a script in package.json; every `node|sh|python3 <file>` names a file that exists;
  3. every code identifier in backticks (name(), CONSTANT) still appears in the game's own source;
  4. the worked changes: each (file, old text) in WORKED still exists in that file AND is quoted in AGENTS.md;
  5. every game id in AGENTS.md is one of KNOWN_IDS, and the game's own id is named;
  6. the companions: CLAUDE.md imports @AGENTS.md; .mcp.json, .cursor/mcp.json, .gemini/settings.json parse and point at the
     NotesMosaic MCP URL; .codex/config.toml parses; the project skill has frontmatter whose name is its folder name and points at AGENTS.md;
  6b. every `chat copy: <path>` in an AGENTS.md is listed in tools/chat_copy_paths.json (the live build's own paths);
  7. AGENTS.md is at most 250 lines; the root AGENTS.md routes to every game that has one.
"""
import glob, json, os, re, sys, tomllib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MCP_URL = "https://notesmosaic.com/mcp"
KNOWN_IDS = {  # published NotesMosaic games of the series
    "4b71b67c-c345-4228-9f2f-eda5481bc881": "DUMMY RUN",
    "5c1a8abc-f338-4b78-a3bb-14a2436cd926": "Knockoff Isle",
    "93334bfc-f847-46bd-9c28-6bd69e45e521": "Long Shot Ranch",
}
GAMES = {  # folder -> (own game id, skill folder, worked changes [(file, old text)], files a person edits that must exist)
    "ep-ragdoll/game": ("4b71b67c-c345-4228-9f2f-eda5481bc881", "dummy-run-framework",
        [("src/dummy.js", "body: 0xEFE8D8"), ("src/dressing.js", "signTexture('THE LONG WAY DOWN')"), ("src/layout.js", "Q('sd', 170)")]),
    "ep2-snipe/game": ("93334bfc-f847-46bd-9c28-6bd69e45e521", "long-shot-ranch-framework",
        [("src/sim.js", "['chick', 3.7, -10.5, 0.5, 0.8, 'COMMON']"), ("src/config.js", "halfWidth: 6"), ("index.html", '<div id="banner">TAKE THE SHOT!</div>')]),
    "ep-fighter/game": ("5c1a8abc-f338-4b78-a3bb-14a2436cd926", "knockoff-isle-framework",
        [("fighters/wren/fighter.json", '"jump": 3.537'), ("stages/isle/stage.json", '"x": -300,'), ("src/game/feel.json", "usually 3 stocks")]),
}
# paths a clean clone does not have in git on purpose (made by a command the file names), or that live above the game folder
GENERATED = ("vendor/", "dist/", "node_modules/", "assets/fonts/LilitaOne-Regular.ttf", ".vite-cache/", "../RECEIPTS.md")
EXT = r"(?:js|mjs|ts|json|html|css|md|sh|py|toml|txt|webp|glb)"
problems = []
def bad(m): problems.append(m)

def source_text(game):
    out = []
    for dp, dn, fn in os.walk(game):
        dn[:] = [d for d in dn if d not in ("node_modules", "dist", ".vite-cache", "vendor", ".git")]
        for f in fn:
            if f == "AGENTS.md" or not re.search(r"\.(js|mjs|ts|json|html|css|py|sh)$", f): continue
            try: out.append(open(os.path.join(dp, f), encoding="utf-8", errors="ignore").read())
            except OSError: pass
    return "\n".join(out)

def check_game(rel, own_id, skill, worked):
    g = os.path.join(ROOT, rel); a = os.path.join(g, "AGENTS.md")
    if not os.path.exists(a): return False
    txt = open(a, encoding="utf-8").read(); n = len(txt.splitlines()); tag = rel + "/AGENTS.md"
    if n > 250: bad(f"{tag}: {n} lines (max 250)")
    src = source_text(g)
    try: allowed = set(json.load(open(os.path.join(ROOT, "tools/chat_copy_paths.json"))).get(rel, []))
    except Exception as e: allowed = set(); bad(f"tools/chat_copy_paths.json: {e}")
    pkg = json.load(open(os.path.join(g, "package.json"))) if os.path.exists(os.path.join(g, "package.json")) else {}
    ticks = re.findall(r"`([^`\n]+)`", txt)
    cands = set(re.findall(r"(?<![\w/.])((?:\.\./)?(?:src|tests|tools|public|assets|stages|fighters|scripts|docs|e2e|vendor|\.claude|\.cursor|\.codex|\.gemini)/[\w./-]*[\w-])(?![\w*-])", txt))
    for t in (x.strip() for x in ticks):
        if re.fullmatch(r"\.?[\w-]+(?:\.[\w-]+)*\." + EXT, t) or re.fullmatch(r"[\w./-]+\." + EXT, t): cands.add(t)
    for t in sorted(cands):  # 1. paths (in backticks or in a table)
        if "*" in t or t.startswith(("http", "?")): continue
        if t.removeprefix("./") in allowed or any(a.startswith(t.rstrip("/") + "/") for a in allowed): continue   # a path of the live chat copy, checked against chat_copy_paths.json
        if t.rstrip("/").split("/")[-1].count(".") == 0 and not t.endswith("/") and "." not in t: 
            if t.startswith(("vendor", "dist")): continue
        if any(t.startswith(x) or t == x for x in GENERATED) or t in GENERATED_NAMES: continue
        if not os.path.exists(os.path.join(g, t)) and not os.path.exists(os.path.join(ROOT, t)): bad(f"{tag}: path `{t}` does not exist")
    for t in (x.strip() for x in ticks):
        if "*" in t and "/" in t and re.search(r"\." + EXT + "$", t) and t not in allowed and not any(t.startswith(x) for x in GENERATED):
            if not glob.glob(os.path.join(g, t)): bad(f"{tag}: glob `{t}` matches nothing")
    for m in re.finditer(r"npm run ([\w:-]+)", txt):  # 2. commands
        if m.group(1) not in pkg.get("scripts", {}): bad(f"{tag}: `npm run {m.group(1)}` is not a script in package.json")
    for m in re.finditer(r"(?:node|sh|python3) ([\w./-]+\.(?:mjs|js|sh|py))", txt):
        f = m.group(1)
        if not os.path.exists(os.path.join(g, f)) and not os.path.exists(os.path.join(ROOT, f)): bad(f"{tag}: command file `{f}` does not exist")
    for t in ticks:  # 3. identifiers
        m = re.fullmatch(r"([A-Za-z_][\w]*)\((?:[\w{}.:' ,]*)\)", t.strip())
        name = m.group(1) if m else (t.strip() if re.fullmatch(r"[A-Z][A-Z_0-9]{3,}", t.strip()) else None)
        if name and name not in src and name not in IDENT_OK: bad(f"{tag}: identifier `{name}` is not in the game's source")
    for f, old in worked:  # 4. worked changes
        p = os.path.join(g, f)
        if not os.path.exists(p) or old not in open(p, encoding="utf-8").read(): bad(f"{tag}: worked change: `{old}` is no longer in {f}")
        if old not in txt: bad(f"{tag}: worked change `{old}` is not quoted in AGENTS.md")
    for m in re.finditer(r"(?<!the )chat copy:? (?:site root, )?((?:`[^`]+`(?:, )?)+)", txt):   # every `chat copy: <path>` must be a path of the live build
        for cp in re.findall(r"`([^`]+)`", m.group(1)):
            if cp not in allowed: bad(f"{tag}: chat copy path `{cp}` is not in tools/chat_copy_paths.json (the live build's paths)")
    ids = set(re.findall(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", txt))  # 5. ids
    for i in ids - set(KNOWN_IDS): bad(f"{tag}: unknown game id {i}")
    if own_id not in ids: bad(f"{tag}: its own game id {own_id} is not named")
    for need in ("remix_game", "read_game_files", "write_game_files", "playtest_game", "get_playtest", "play_game", "begin_bundle_upload", "get_runtime", "chromium", "webkit", MCP_URL):
        if need not in txt: bad(f"{tag}: the two doors must mention {need}")
    c = os.path.join(g, "CLAUDE.md")  # 6. companions
    if not os.path.exists(c) or not re.search(r"^@AGENTS\.md\s*$", open(c).read(), re.M): bad(f"{rel}/CLAUDE.md must contain the line @AGENTS.md")
    for f, getter in ((".mcp.json", lambda d: d["mcpServers"]["notesmosaic"]["url"]), (".cursor/mcp.json", lambda d: d["mcpServers"]["notesmosaic"]["url"]),
                      (".gemini/settings.json", lambda d: d["mcpServers"]["notesmosaic"]["httpUrl"])):
        try:
            u = getter(json.load(open(os.path.join(g, f))))
            if u != MCP_URL: bad(f"{rel}/{f}: url is {u}, want {MCP_URL}")
        except Exception as e: bad(f"{rel}/{f}: does not parse or lacks notesmosaic ({e})")
    try:
        if tomllib.load(open(os.path.join(g, ".codex/config.toml"), "rb"))["mcp_servers"]["notesmosaic"]["url"] != MCP_URL: bad(f"{rel}/.codex/config.toml: wrong url")
    except Exception as e: bad(f"{rel}/.codex/config.toml: {e}")
    try:
        gj = json.load(open(os.path.join(g, ".gemini/settings.json")))
        if "AGENTS.md" not in gj["context"]["fileName"]: bad(f"{rel}/.gemini/settings.json: context.fileName must list AGENTS.md")
    except Exception: pass
    s = os.path.join(g, ".claude/skills", skill, "SKILL.md")
    if not os.path.exists(s): bad(f"{rel}: missing .claude/skills/{skill}/SKILL.md")
    else:
        st = open(s).read(); m = re.match(r"---\nname: (.+)\ndescription: (.+)\n---\n", st)
        if not m or m.group(1).strip() != skill: bad(f"{s}: frontmatter name must be {skill}")
        if "AGENTS.md" not in st or len(st.splitlines()) > 20: bad(f"{s}: must point at AGENTS.md and stay short (no second copy)")
    return True

GENERATED_NAMES = {"vendor/importmap.json", "palette.json.js"}  # palette.json.js only exists in the built chat copy
IDENT_OK = {"HEAD", "CRITICAL", "STABLE", "COMMON", "BIG", "GIANT", "RANGE", "LUCK", "RESET", "SHOOT", "ZOOM", "LARGE", "HUGE"}
found = [r for r, (i, s, w) in GAMES.items() if check_game(r, i, s, w)]
root = os.path.join(ROOT, "AGENTS.md")
if not os.path.exists(root): bad("root AGENTS.md is missing")
else:
    rt = open(root, encoding="utf-8").read()
    for r in found:
        if r not in rt: bad(f"root AGENTS.md does not route to {r}")
    for p in re.findall(r"`((?:ep[\w-]*)/[\w./-]+)`", rt):
        if not os.path.exists(os.path.join(ROOT, p.rstrip("/"))): bad(f"root AGENTS.md: path `{p}` does not exist")
if not found: bad("no game folder has an AGENTS.md")
if problems:
    print("AGENTS CHECK RED"); [print("  - " + p) for p in problems]; sys.exit(1)
print(f"AGENTS CHECK GREEN: {len(found)} game(s) ({', '.join(found)}), root AGENTS.md routes to all")
