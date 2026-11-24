#!/usr/bin/env bash
# Board writer's reproduction for ticket 9 (DECISION-CLASH-FLAG candidate 6c87229) on a clean checkout with npm ci run.
set -uo pipefail
S=${S:-/path/to/a/scratch/directory}; W=$S/wt-t9  # a clean checkout of 6c87229 with npm ci run; O=$S/t9-repro
trap 'echo $? > '$O'/repro-9.done' EXIT
echo $$ > $O/repro-9.pid
cd $W; git rev-parse HEAD; git status --short | head -3
echo "== 1 the ticket's own tests on the candidate"
env -u NODE_PATH node --test --test-reporter=spec tests/board-decision-clash.test.mjs > $O/1-ticket-tests.log 2>&1; echo "exit $?"; grep -E '^ℹ (tests|pass|fail)|^\s*[✔✖]' $O/1-ticket-tests.log | sed 's/ ([0-9.]*ms)//'
echo "== 2 mutation: the clash check removed (the ticket's measure: the first test turns red)"
python3 - <<'PY'
import re
p="scripts/board.mjs"; t=open(p).read()
i=t.index("      if (u.merge.decision && prev.decision) {"); j=t.index("      const next = { ...prev, ...u.merge };")
open(p,"w").write(t[:i]+t[j:])
PY
git diff --stat | tail -1
env -u NODE_PATH node --test --test-reporter=spec tests/board-decision-clash.test.mjs > $O/2-mutation-check-removed.log 2>&1; echo "exit $?"; grep -E '^ℹ (tests|pass|fail)|^\s*[✔✖]' $O/2-mutation-check-removed.log | sed 's/ ([0-9.]*ms)//'
git checkout -- scripts/board.mjs
echo "== 3 the replay test on the candidate (about two minutes)"
env -u NODE_PATH node --test --test-reporter=spec tests/board-replay.test.mjs > $O/3-replay-candidate.log 2>&1; echo "exit $?"; grep -E '^ℹ (tests|pass|fail)|^\s*[✔✖]' $O/3-replay-candidate.log | sed 's/ ([0-9.]*ms)//'
grep -E "decision clashes|no such ticket|file:" $O/3-replay-candidate.log | head -8 | cut -c1-200
git status --short | head -3
