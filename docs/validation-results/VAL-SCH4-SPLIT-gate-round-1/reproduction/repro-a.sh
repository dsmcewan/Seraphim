#!/usr/bin/env bash
# Board writer's reproduction, part A (light): the candidate's tests on the base's schema; mutations of the fix; edge values.
set -uo pipefail
S=${S:-/path/to/a/scratch/directory}  # a scratch directory holding clean checkouts wt-t8b (the candidate) of c3da923
W=$S/wt-t8b; O=$S/t8-repro; BASE=f4f5c7bb4e687959a90413a90afb7795e360bb43; CAND=c3da92353d71065e14c7fb2faddae4b0844e8231
trap 'echo $? > '$O'/repro-a.done' EXIT
echo $$ > $O/repro-a.pid
cd $W
T='env -u NODE_PATH node --test --test-reporter=spec tests/schemas-audit-record.test.mjs tests/schemas-audit-record-gen.test.mjs'
summ() { grep -E '^ℹ (tests|pass|fail)|^\s*✖' "$1" | sed 's/ ([0-9.]*ms)//' ; }
echo "== 00 candidate as committed"; git status --short | grep -v codex || true; $T > $O/00-candidate.log 2>&1; echo "exit $?"; summ $O/00-candidate.log
echo "== 01 the candidate's tests on the BASE's schema and generator (the six new tests should be red)"
git checkout $BASE -- schemas/drafts/audit_record.v1.json schemas/drafts/gen-audit-record.mjs
$T > $O/01-base-red.log 2>&1; echo "exit $?"; summ $O/01-base-red.log
git checkout $CAND -- schemas/drafts/audit_record.v1.json schemas/drafts/gen-audit-record.mjs
mutate() { # name sed-expression
  local name=$1 expr=$2
  echo "== 02 mutation $name"
  sed -i "$expr" schemas/drafts/gen-audit-record.mjs
  if git diff --quiet -- schemas/drafts/gen-audit-record.mjs; then echo "mutation did not change the generator"; return; fi
  env -u NODE_PATH node schemas/drafts/gen-audit-record.mjs > /dev/null 2>$O/02-$name.gen.err || echo "generator exit $? (see 02-$name.gen.err)"
  $T > $O/02-$name.log 2>&1; echo "tests exit $?"; summ $O/02-$name.log
  git checkout $CAND -- schemas/drafts/audit_record.v1.json schemas/drafts/gen-audit-record.mjs
}
grep -n 'required: \[' schemas/drafts/gen-audit-record.mjs | cut -c1-80
mutate m1-engagement_id-not-required 's/"engagement_id", //'
mutate m2-contracting_entity_id-not-required 's/"contracting_entity_id", //'
mutate m3-engagement_id-no-pattern 's/engagement_id: { description: "The opaque engagement reference.", ...ID }/engagement_id: { description: "The opaque engagement reference.", type: "string" }/'
mutate m4-contracting_entity_id-no-pattern 's/contracting_entity_id: { description: "The provider.s contracting legal entity identifier.", ...ID }/contracting_entity_id: { description: "The provider contracting legal entity identifier.", type: "string" }/'
git status --short | grep -v codex; git diff --stat | tail -1
echo "== 03 edge values: the ID grammar on the three implementations"
node $O/probe-id.mjs $W > $O/03-probe-id.out 2>&1; echo "exit $?"; tail -n 30 $O/03-probe-id.out
