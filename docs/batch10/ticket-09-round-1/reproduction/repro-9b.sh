#!/usr/bin/env bash
# Causation check: the replay test on the candidate with ONLY the 11-line clash check removed from scripts/board.mjs.
set -uo pipefail
S=${S:-/path/to/a/scratch/directory}; W=$S/wt-t9  # a clean checkout of 6c87229 with npm ci run; O=$S/t9-repro
trap 'cd $W && git checkout -- scripts/board.mjs; echo $? > '$O'/repro-9b.done' EXIT
echo $$ > $O/repro-9b.pid
cd $W; git rev-parse HEAD
python3 - <<'PY'
p="scripts/board.mjs"; t=open(p).read()
i=t.index("      if (u.merge.decision && prev.decision) {"); j=t.index("      const next = { ...prev, ...u.merge };")
open(p,"w").write(t[:i]+t[j:])
PY
git diff --stat | tail -1
env -u NODE_PATH node --test --test-reporter=spec tests/board-replay.test.mjs > $O/4-replay-check-removed.log 2>&1; echo "exit $?"
grep -E '^ℹ (tests|pass|fail)|^\s*[✔✖]' $O/4-replay-check-removed.log | sed 's/ ([0-9.]*ms)//'
