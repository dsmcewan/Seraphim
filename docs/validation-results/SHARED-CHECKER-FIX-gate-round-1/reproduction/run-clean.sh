#!/usr/bin/env bash
W=/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/wt-val-t1
O=/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/repro-t1b
cd "$W" || exit 9
git rev-parse HEAD > $O/commit.txt
( timeout 900 env -u NODE_PATH npm test > $O/npm-test-node22.log 2>&1; echo "exit $?" >> $O/npm-test-node22.log ) &
( timeout 900 env -u NODE_PATH PATH=/opt/node24/bin:$PATH npm test > $O/npm-test-node24.log 2>&1; echo "exit $?" >> $O/npm-test-node24.log ) &
wait
echo done > $O/DONE
