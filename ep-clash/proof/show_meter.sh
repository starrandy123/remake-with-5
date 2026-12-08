#!/bin/zsh
# Shows the real usage meter readings for the episode's on-screen record.
# usage: bash show_meter.sh <session id>     (the build session's id; this episode's lead was <session id>)
clear
print -P "%BCan I remake Clash of Clans with less than 5%% of my Claude usage?  The raid: Stiltwater Raid%b"
print "Reading taken: $(date '+%a %d %b %Y %H:%M:%S %Z')"
print ""
print "Weekly meter (the usage state file, written by the Claude Code status line):"
python3 -c 'import json,datetime;d=json.load(open("'$HOME'/.claude/usage_state.json"));print("  seven_day =",d["seven_day"],"%   written",datetime.datetime.fromtimestamp(d["written_at"]).strftime("%H:%M:%S"))'
print ""
print "This episode's build session, own spend (engine/tools/session_usage.py, agents included):"
python3 <ContentFunnel>/engine/tools/session_usage.py --session "$1" 2>&1 | sed -n '1,4p' | sed 's/^/  /'
print ""
python3 -c 'import json,sys;d=json.load(open("'$HOME'/.claude/usage_shares.json"));s=d["shares"].get(sys.argv[1]);print("Share claimed for this episode:",s["pct"],"points of the day ("+s["job"]+")" if s else "none")' "$1"
