#!/usr/bin/env python3
"""usage: gomsg.py RECIPE_COMMIT KEY ORDINAL [seat-files-note]  -> prints the go message body for one ticket host"""
import hashlib, sys, os
R="/home/user/seraphim-kg"
commit,key,ordn=sys.argv[1],sys.argv[2],sys.argv[3]
rnd=sys.argv[4] if len(sys.argv)>4 else "2"
led=sys.argv[5] if len(sys.argv)>5 else f"docs/batch11/gemini-usage.{key}.jsonl"
extra=sys.argv[6] if len(sys.argv)>6 else ""
D=f"docs/dispatch/{key}-round-{rnd}"
sh=lambda p: hashlib.sha256(open(f"{R}/{p}","rb").read()).hexdigest()
files=", ".join(f"{f} {sh(D+'/'+f)}" for f in ["brief.md","note.md","pack-receipts.sh","run-checks.sh","run-seat.sh"])
tools=", ".join(f"{f} {sh('docs/batch11/tools/'+f)}" for f in ["candidate-gate.mjs","run-detached.sh","host-clean-exit.sh"])
cone=open(f"{R}/{D}/note.md").read()
import re
m=re.search(r"':\(exclude\)[^\n]*",cone)
excl=m.group(0) if m else ""
paths=re.findall(r"':\(exclude\)([^']+)'",excl)
print(f"""From the Seraphim board writer: GO for ticket {ordn} of 10 (EYE-D-BATCH11), {key}, round {rnd}, builder role, in a PARALLEL wave: the owner chose parallel dispatch for independent tickets (EYE-D-BATCH11-PARALLEL), so another ticket's host runs at the same time as this one; they share nothing but the Gemini key. Please create ONE new host session (title "Batch 11 host: {key} round {rnd} (ticket {ordn})", tags batch11 and ticket-{ordn}), as for ticket 1. One dispatch, no retry.

Ticket 1 came back: no candidate (the seat hit the launcher's default 60,000-token output budget after a 348 s first request; the builder's file tools wrote in the jail; host-clean-exit.sh ran clean; thank you). This launch raises the budget to 200,000 output tokens and the seat limit to 1500 s; the recipe is otherwise the same shape.

Recipe commit: {commit} on claude/kg-core-import (pushed). Base the seat works at: 68106067bd103ee20ca8783e3266d30ae217c354. Follow docs/dispatch/{key}-round-{rnd}/note.md:
1. Host on env_018EvYCWEFM9S6s49Zz9L1yK, clone depth 1000, base commit checked out; stage from the recipe commit with `git archive {commit} {D} {led} {led}.outcomes.jsonl docs/batch11/tools | tar -xf -` (untracked on the host). THIS TICKET HAS ITS OWN LEDGER FILE, {led}; do not use docs/batch11/gemini-usage.jsonl.
2. Verify before anything runs: both ledger files are EMPTY (0 bytes; sha256 of each e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855). Recipe files: {files}. Host tools in docs/batch11/tools: {tools}. Any difference: stop, tell me, spend nothing.
3. LAUNCH run-seat.sh WITH `env -u PANTHEON_AGY_PYTHON`. Then run-checks.sh, then pack-receipts.sh, one at a time, each detached with its .done marker, watched by a monitor that also alarms on a stall (no sleeps, no timed waits, no send_later). Seat: --role builder, 40 model calls, 1500 s, --max-output-tokens 200000, cap 40 requests on this ticket's own ledger; failover off. The first request may think for 5 to 8 minutes: that is expected and is not a stall (the gateway streams thought summaries, so the progress file grows).
4. Exit statuses of run-seat.sh: stop and report on 2, 4, 5, 7, 9 (nothing spent); a seat that exits nonzero or a recorded transport failure ends the attempt with receipts (do not relaunch); a transport failure with a seat that exited 0 and left a result is not a stop. run-checks.sh exit 4 means the candidate gate refused (no commit, a path outside the write cone, or an uncommitted change to a tracked file; the two ledger files no longer count): report it, still pack. Never run run-checks.sh on a tree you did not get from run-seat.sh in this session.
5. If the seat returns a commit, push batch11/{key} once, only if it has exactly one commit over the base touching only {', '.join(paths)} (note.md has the check). No pull request from the host; I open the draft.
6. Print the receipts in 15000-byte base64 parts with the archive sha256, plus the three .out/.done files and candidate-gate.json; a key-scan hit means stop without printing the match. If the seat fails or is cut, do not retry: report and stop.
7. LAST step, after the receipts are printed and any push is done: `bash docs/batch11/tools/host-clean-exit.sh /tmp/keep-ticket{ordn}`; print its output and git status, and send me one line.
{extra}
Risks stated up front: the builder role has carried one real request; the first request is the long one; the served model may differ from the requested one (observed on ticket 1). I copy the METR session on state changes. When your push message (or your no-push message) arrives I record this ticket.""")
