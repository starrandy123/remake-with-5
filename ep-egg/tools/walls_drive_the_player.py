#!/usr/bin/env python3
"""Class sweep: where does a wall DRIVE THE PLAYER from code instead of by input?
Reads every R5/*/game/tests/*.mjs (and R5/*/tests/*.mjs, R5/*/tools/*.mjs, R5/*/ship/*.mjs: ep_clash keeps its walls there) and lists each call a wall makes into the game
(window.__game / __DR / __film / __play / g.* inside evaluate, element.click(), dispatchEvent) with file:line and the call.
Each is classified:
  PLAYER-JOURNEY  a press, tap, restart, start, leap, shoot, reset-by-button done by calling the game: a DEFECT (a player does this by input;
                  walk it with R5/tools/player_walk.mjs). Exit code 1 when any exist.
  SETUP           seeding or stepping a fixed state for a LOOK / physics measurement (reset(seed), load(spec), step(n), setPose, trace): legitimate.
  READING         reads state only (state(), summary(), measure(), counts(), pelvis(), shot(), sfxLog()): legitimate.
EXCEPTIONS: a deliberate call is declared with a comment `// walk-exception: <reason>` on the same line or the line above. The sweep prints each
exception with its reason and does not fail on it; an exception with NO reason still fails.
usage: walls_drive_the_player.py [--root DIR] [--list-all] [files...]
"""
import re, sys, glob, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
args = sys.argv[1:]
LIST_ALL = '--list-all' in args
if '--root' in args:
    ROOT = args[args.index('--root') + 1]
files = [a for a in args if a.endswith('.mjs') and os.path.exists(a)]
if not files:
    files = sorted(set(glob.glob(f'{ROOT}/*/game/tests/*.mjs') + glob.glob(f'{ROOT}/*/tests/*.mjs') + glob.glob(f'{ROOT}/*/tools/*.mjs') + glob.glob(f'{ROOT}/*/ship/*.mjs')))

# the game's internals as a wall reaches them
CALL = re.compile(r'(?:window\.)?(__game|__DR|__film|__play|__MOSA_[A-Z_]+|__[a-zA-Z]+)\b(?:\.([A-Za-z_$][\w$]*))?|\b(g|D|G)\.([A-Za-z_$][\w$]*)\s*\(|\.click\(\s*\)|dispatchEvent\(')
PLAYER = re.compile(r'^(restart|tap|press|start|startRound|leap|shoot|fire|click|again|rematch|go|play|retry|release|jump|attack)$', re.I)
PLAYER_RESET = re.compile(r'^(reset)$', re.I)
SETUP = re.compile(r'^(reset|load|step|tick|seconds|render|setPose|trace|seed|film|plant|simulate|latch|hold|wait|set[A-Z]\w*|setHoldEye|key|shot|camera|measure)$', re.I)
READ = re.compile(r'^(state|summary|measure|counts|pelvis|shot|sfxLog|boneQuat|penetration|flog|flogData|flail|flailLog|busy|pets|toast|zoom|probe|screenOf|buttons|pip|revealRan|painted|measures?|read\w*|get\w*|is[A-Z]\w*|idol|mo|S|round|hud|camera|key)$')

def classify(name, line):
    if name is None:
        if '.click()' in line or 'dispatchEvent' in line:
            return 'PLAYER-JOURNEY', 'a click/dispatch from code stands in for a press'
        return 'READING', ''
    if PLAYER.match(name):
        return 'PLAYER-JOURNEY', f'{name}() called from the wall stands in for the player\'s press'
    if PLAYER_RESET.match(name):
        # reset(seed...) is how a wall seeds a fixed state; flagged only when the wall calls it right after an end to "go again"
        ctx = line.lower()
        if re.search(r'again|rematch|after (the )?(end|result|caught|ko)|go again', ctx):
            return 'PLAYER-JOURNEY', 'reset() used to go again after an end'
        return 'SETUP', 'reset(seed) seeds a fixed state'
    if SETUP.match(name):
        return 'SETUP', f'{name}() seeds/steps a fixed state'
    if READ.match(name):
        return 'READING', ''
    return 'SETUP', f'{name}() (unclassified call, treated as setup; read it)'

found = []
EXC = re.compile(r'walk-exception:(.*)')
def exception_for(lines, i):   # 1-based line i: same line or the one above
    for j in (i, i - 1):
        if j >= 1:
            m = EXC.search(lines[j - 1])
            if m:
                return m.group(1).strip().rstrip('*/ ').strip()
    return None
for f in files:
    try:
        lines = open(f, encoding='utf8', errors='replace').read().split('\n')
    except OSError:
        continue
    for i, ln in enumerate(lines, 1):
        if ln.lstrip().startswith('//') or 'PLANT' in ln:   # comments, and a scanner's own planted-string line
            continue
        for m in re.finditer(r'\b(?:window\.)?__(?:game|DR|film|play)\.([A-Za-z_$][\w$]*)\s*\(|\b(?:g|G|D)\.(restart|tap|press|start|startRound|leap|shoot|fire|again|rematch|reset|release|jump|attack)\s*\(|\.click\(\s*\)|dispatchEvent\(', ln):
            name = m.group(1) or m.group(2)
            kind, why = classify(name, ln)
            snippet = ln[max(0, m.start() - 10): m.end() + 40].strip()
            if kind == 'PLAYER-JOURNEY':
                reason = exception_for(lines, i)
                if reason:
                    kind, why = 'EXCEPTION', reason
                elif reason is not None:
                    why = 'walk-exception comment has NO reason: ' + why
            found.append((f, i, kind, why, snippet))

defects = [x for x in found if x[2] == 'PLAYER-JOURNEY']
for f, i, kind, why, snip in found:
    if kind in ('PLAYER-JOURNEY', 'EXCEPTION') or LIST_ALL:
        print(f'{kind:15s} {os.path.relpath(f, ROOT) if f.startswith(ROOT) else f}:{i}  {snip}   [{why}]')
print(f'\nSWEEP: {len(files)} wall files, {len(found)} calls into the game, {len(defects)} PLAYER-JOURNEY driven by code, {sum(1 for x in found if x[2]=="SETUP")} setup, {sum(1 for x in found if x[2]=="READING")} reading, {sum(1 for x in found if x[2]=="EXCEPTION")} declared exceptions')
if defects:
    print('SWEEP FAIL: a wall stands in for the player (walk it with tools/player_walk.mjs)')
    sys.exit(1)
print('SWEEP PASS')
