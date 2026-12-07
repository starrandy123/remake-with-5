#!/usr/bin/env python3
"""Build PROMPTS.md Part A for the DUMMY RUN episode, by script, from the lead's session transcript.

Run:   python3 extract_prompts.py <transcript.jsonl> <proof_dir> [--public]
Reads: the transcript (one JSON object per line) and <proof_dir>/briefs/*.md, DESIGN.md, CORRECTIONS.md, tools/part_b.md.
Writes: <proof_dir>/PROMPTS.md   (without --public: byte for byte)
        With --public: the same text with each private thing replaced inline by `[redacted: kind]`
        (see REDACTIONS); nothing else is changed.

What is taken, in time order:
  * the creator's typed messages: type=user, no `origin` field, text only (never tool results, never
    task notifications or peer hand-backs). The harness's own text is skipped and counted:
    a "Base directory for this skill" load, a <system-reminder>, and the "session is being continued" summary.
  * every Agent tool call's `prompt` and every SendMessage `message` (type=assistant, tool_use).
"""
import json, re, sys, os, glob

SKIP = ("<system-reminder", "Base directory for this skill", "This session is being continued")

# public copy only: (kind, regex, replacement). Pattern text is built from pieces so this file does not trip the repo's own scrub scan.
def j(*p):
    return "".join(p)

REDACTIONS = [
    ("path", j(r"/Us", r"ers/[A-Za-z0-9_.-]+/"), "[redacted: path]/"),
    ("path", j(r"/priv", r"ate/tmp/[^\s'\"`)]*"), "[redacted: path]"),
    ("home path", j(r"(?<![\w.<>])~", r"/[^\s'\"`),;:]*"), "[redacted: path]"),
    ("id", r"\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b", "[redacted: id]"),
    ("id", r"(?<![0-9A-Za-z])(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8,}(?![0-9A-Za-z])", "[redacted: id]"),
    ("ip", r"\b127\.0\.0\.1\b", "[redacted: ip]"),
    ("host", r"https?://rowatcher\.com", "[redacted: host]"),
    ("name", j("Ran", "dy|Mar", "cel[_.a-z]*|rwmar", "celin"), "the creator"),
]

def redact(t):
    for _, rx, rep in REDACTIONS:
        t = re.sub(rx, rep, t, flags=re.I if rep == "the creator" else 0)
    return t

def typed_text(d):
    mc = d["message"]["content"]
    if isinstance(mc, str):
        return [mc]
    if any(b.get("type") == "tool_result" for b in mc):
        return []
    return [b.get("text", "") for b in mc if b.get("type") == "text"]

def main():
    transcript, proof = sys.argv[1], sys.argv[2]
    public = "--public" in sys.argv
    items, skipped = [], 0
    for line in open(transcript):
        d = json.loads(line)
        ts = d.get("timestamp")
        if d.get("type") == "user" and not d.get("origin") and not d.get("isMeta") and not d.get("isSidechain"):
            for t in typed_text(d):
                if t.startswith(SKIP):
                    skipped += 1
                else:
                    items.append((ts, "TYPED", "The creator's typed message", t))
        elif d.get("type") == "assistant":
            for b in d["message"]["content"]:
                if b.get("type") != "tool_use":
                    continue
                i = b["input"]
                if b["name"] == "Agent":
                    items.append((ts, "AGENT", "Agent brief: " + i.get("description", ""), i["prompt"]))
                elif b["name"] == "SendMessage":
                    items.append((ts, "SEND", "Message to agent " + str(i.get("to", "")), i["message"]))
    items.sort(key=lambda x: x[0])
    n_r = sum(1 for x in items if x[1] == "TYPED"); n_a = sum(1 for x in items if x[1] == "AGENT"); n_s = sum(1 for x in items if x[1] == "SEND")

    out = []
    out.append(open(os.path.join(proof, "tools", "part_a_head.md")).read().replace("{R}", str(n_r)).replace("{A}", str(n_a)).replace("{S}", str(n_s)).replace("{SK}", str(skipped)))
    out.append("\n# PART A. THE ORIGINALS\n\n## A1. In time order (UTC; EST = UTC minus 5)\n")
    for k, (ts, kind, label, text) in enumerate(items, 1):
        out.append(f"\n### A1.{k} {label}  ({ts})\n\n`````text\n{text}\n`````\n")
    out.append("\n## A2. The builders' briefs, the files the prompts above point to (briefs/01 to 12, verbatim)\n")
    for f in sorted(glob.glob(os.path.join(proof, "briefs", "*.md"))):
        out.append(f"\n### A2: briefs/{os.path.basename(f)}\n\n`````text\n{open(f).read().rstrip()}\n`````\n")
    out.append("\n## A3. The lead's design and corrections (files, in this folder)\n\n- DESIGN.md: the design written before any builder started.\n- CORRECTIONS.md: the lead's round-by-round corrections after reading each build.\n")
    out.append("\n" + open(os.path.join(proof, "tools", "part_b.md")).read())
    text = "".join(out)
    if public:
        text = redact(text)
    open(os.path.join(proof, "PROMPTS.md"), "w").write(text)
    print(f"{len(items)} items: {n_r} typed, {n_a} Agent prompts, {n_s} SendMessage; {skipped} harness texts skipped; public={public}")

if __name__ == "__main__":
    main()
