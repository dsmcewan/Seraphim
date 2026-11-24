#!/usr/bin/env bash
# Board writer's reproduction, part B (heavy): fuzz and both suites on the clean candidate checkout.
set -uo pipefail
S=/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad; W=$S/wt-t8b; O=$S/t8-repro
trap 'echo $? > '$O'/repro-b.done' EXIT
echo $$ > $O/repro-b.pid
cd $W; git status --short | grep -v codex || true; git rev-parse HEAD
( timeout 600 env -u NODE_PATH node tests/fuzz/schema-fuzz.mjs --cases 10000 > $O/04-fuzz.log 2>&1; echo "fuzz exit $?" >> $O/04-fuzz.log ) &
( timeout 600 env -u NODE_PATH npm test > $O/05-npm-test-node22.log 2>&1; echo "exit $?" >> $O/05-npm-test-node22.log ) &
( timeout 600 env -u NODE_PATH PATH=/opt/node24/bin:$PATH npm test > $O/06-npm-test-node24.log 2>&1; echo "exit $?" >> $O/06-npm-test-node24.log ) &
wait
echo "node: $(node -v) / $(/opt/node24/bin/node -v)"
tail -n 4 $O/04-fuzz.log
for f in 05-npm-test-node22 06-npm-test-node24; do echo "== $f"; grep -E '^(# |ℹ )(tests|pass|fail)|^exit' $O/$f.log; done
