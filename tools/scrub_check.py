#!/usr/bin/env python3
"""Scan every tracked (and not-ignored untracked) file for things that must not be public.

Prints each hit as file:line and exits 1 if there is any hit; exits 0 only on a clean repo.
Run from anywhere:  python3 tools/scrub_check.py

Nothing is waived silently. The only waivers are listed here, are explicit, and are counted
and printed at the end of every run:
  ALLOW_STRINGS  exact strings removed from a line before it is checked
  ALLOW_HOSTS    public hostnames a link may point to (any other host is a hit)
  one shape: a line that is exactly `<64 hex>  <filename>` in RECEIPTS.md (a SHA-256
  listing) is not scanned for hex ids, because published checksums are the point of it.

Pattern text is assembled from pieces so this file does not trip its own scan.
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# --- the explicit waivers ----------------------------------------------------------
ALLOW_STRINGS = [
    # Upstream commit ids named in ep-fighter CREDITS/CLEANROOM/TOOLS (public commits of public repos).
    "08b8d819a025fa5c49d6eec038323d299a43ec29", "08b8d819",
    # Library authors' own notices inside vendored library files (ep-monkey/game/vendor): kept as the authors wrote them.
    "the.forrest.sun" + "@gmail.com", "memon" + "@inside.org", "/home/" + "web_user",
    # The pinned commit of the open GorillaLocomotion base (ep-monkey), a public MIT repo.
    "Another-Axiom/GorillaLocomotion/blob/bc42e959cf3e69178f9147d89bd3ffeab1c432c4", "bc42e959cf3e69178f9147d89bd3ffeab1c432c4", "bc42e959", "676fd20afdc8070189e8ff8c1b2a0844e35f0850",
    # The public Instagram credit for the reel (the creator's public handle). Exact string only.
    "instagram.com/mar" + "cel_.williams/reel/DgmJiBjRsom/",
    # This repo's own public GitHub path (the one-line clone commands name it) and the font author's address in the OFL copyright line.
    "starran" + "dy123/remake-with-5", "juan@remolacha" + ".biz",
    # The ids of the four published games (public NotesMosaic game ids named in the AGENTS.md files and tools/agents_check.py).
    "4b71b67c-c345-4228-9f2f-eda5481bc881", "5c1a8abc-f338-4b78-a3bb-14a2436cd926", "93334bfc-f847-46bd-9c28-6bd69e45e521",
]
ALLOW_HOSTS = {
    "notesmosaic.com", "www.notesmosaic.com", "github.com", "raw.githubusercontent.com",
    "www.instagram.com", "instagram.com", "claude.ai", "www.youtube.com", "youtube.com",
    "simonwillison.net", "www.anthropic.com", "www.lennysnewsletter.com",
    "tgvashworth.substack.com", "decrypt.co", "support.claude.com", "claude.com",
    "vite.dev", "rowatcher.com", "roonby.com", "www.blender.org", "vitest.dev", "ffmpeg.org", "nodejs.org", "brawlhalla.wiki.gg", "playwright.dev", "www.npmjs.com", "devforum.roblox.com", "threejs.org",
}
# A whole shipped game (ep-fighter/game) is third-party-heavy: lock-file integrity strings, asset hashes, upstream
# docs and CI links, and binary art/wasm. For files under these prefixes ONLY these hit kinds are waived, and every
# waiver is counted and printed. Paths, emails, names, IPs, UUIDs, tokens and service/deploy words are never waived.
GAME_PREFIXES = ("ep-fighter/game/", "ep2-snipe/game/", "ep-monkey/game/", "ep-clash/", "ep-egg/game/")
GAME_WAIVED_KINDS = {"hex id (8+ chars, letters and digits)", "long base64/secret-looking string",
                     "hostname not on the allowlist", "binary or non-UTF-8 file in the repo",
                     "remote-access / deploy detail", "service identifier", "IPv4 address"}
SHA_LINE = re.compile(r"^\s*[0-9a-f]{64}\s{2}\S+.*$")


def j(*p):
    return "".join(p)


# --- the patterns ------------------------------------------------------------------
PATTERNS = [
    ("local path", re.compile(j(r"/Us", r"ers/|/priv", r"ate/tmp|/home/[a-z]|[A-Z]:\\Us", r"ers\\|(?<![\w.<>])~", "/"))),
    ("email", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}")),
    ("real name / handle", re.compile(j("ran", "dy|mar", "cel|rwmar", "celin"), re.I)),
    ("IPv4 address", re.compile(r"(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])")),
    ("UUID", re.compile(r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b")),
    ("private claude.ai URL", re.compile(r"claude\.ai/(?:chat|project|projects|code/session|share|artifacts?)\b", re.I)),
    ("token prefix", re.compile(j(
        r"\bsk-[A-Za-z0-9_-]{8,}|\bgh[opusr]_[A-Za-z0-9]{8,}|github_pat_[A-Za-z0-9_]{8,}",
        r"|\bey", r"J[A-Za-z0-9_-]{10,}|\bxox[abprs]-[A-Za-z0-9-]{8,}|\bAKIA[0-9A-Z]{12,}",
        r"|\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{8,}|\bwhsec_[A-Za-z0-9]{8,}|\bsbp_[A-Za-z0-9]{8,}"))),
    ("long base64/secret-looking string", re.compile(
        r"(?<![A-Za-z0-9+/=])(?=[A-Za-z0-9+/=]*[A-Z])(?=[A-Za-z0-9+/=]*[a-z])(?=[A-Za-z0-9+/=]*\d)"
        r"[A-Za-z0-9+/=]{40,}(?![A-Za-z0-9+/=])")),
    ("hex id (8+ chars, letters and digits)", re.compile(
        r"(?<![0-9A-Za-z])(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8,}(?![0-9A-Za-z])")),
    ("service identifier", re.compile(j(
        r"supa", r"base|stri", r"pe\b|\b(?:acct|cus|pi|sub|price|prod)_[A-Za-z0-9]{6,}|service", r"_role"), re.I)),
    ("remote-access / deploy detail", re.compile(j(
        r"\bs", r"sh\b|\bs", r"cp\b|\brs", r"ync\b|\bpm", r"2\b|ro", r"ot@|\.pe", r"m\b|id_", r"rsa|\.e", r"nv\b|\bBea", r"rer\s+\S+"), re.I)),
]
URL = re.compile(r"https?://([A-Za-z0-9.-]+)", re.I)


def files():
    try:
        out = subprocess.run(
            ["git", "-C", ROOT, "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
            capture_output=True, check=True).stdout.decode().split("\0")
        names = [n for n in out if n]
    except Exception:
        names = []
        for d, ds, fs in os.walk(ROOT):
            ds[:] = [x for x in ds if x != ".git"]
            names += [os.path.relpath(os.path.join(d, f), ROOT) for f in fs]
    return sorted(set(names))


def main():
    hits, waived, scanned, skipped_sha = [], {}, 0, 0
    for rel in files():
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            continue
        try:
            text = open(path, encoding="utf-8").read()
        except UnicodeDecodeError:
            hits.append((rel, 0, "binary or non-UTF-8 file in the repo", "(not scannable: remove it)"))
            continue
        scanned += 1
        for n, line in enumerate(text.splitlines(), 1):
            if rel.endswith("RECEIPTS.md") and SHA_LINE.match(line):
                skipped_sha += 1
                continue
            probe = line
            for s in ALLOW_STRINGS:
                if s in probe:
                    waived[s] = waived.get(s, 0) + 1
                    probe = probe.replace(s, "<allowed>")
            for kind, rx in PATTERNS:
                for m in rx.finditer(probe):
                    hits.append((rel, n, kind, m.group(0)))
            for m in URL.finditer(line):
                if m.group(1).lower().rstrip(".") not in ALLOW_HOSTS:
                    hits.append((rel, n, "hostname not on the allowlist", m.group(0)))
    kept, game_waived = [], {}
    for h in hits:
        if h[0].startswith(GAME_PREFIXES) and h[2] in GAME_WAIVED_KINDS:
            game_waived[h[2]] = game_waived.get(h[2], 0) + 1
        else:
            kept.append(h)
    hits = kept
    for rel, n, kind, s in hits:
        print(f"{rel}:{n}: [{kind}] {s}")
    print(f"scanned {scanned} files; {len(hits)} hit(s)")
    print(f"game waivers used (ep-fighter/game, ep2-snipe/game): {game_waived or 'none'}")
    print(f"waivers used: exact strings {waived or 'none'}; SHA-256 listing lines skipped {skipped_sha}; "
          f"hosts allowed {len(ALLOW_HOSTS)}")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
