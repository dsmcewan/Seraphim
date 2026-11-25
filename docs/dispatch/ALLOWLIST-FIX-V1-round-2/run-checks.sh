#!/usr/bin/env bash
set -euo pipefail

dispatch="$PWD/docs/dispatch/ALLOWLIST-FIX-V1-round-2"
trap 'status=$?; rm -f scripts/candidate-gate.mjs; printf "run-checks.sh exit %s\n" "$status"; printf "%s\n" "$status" > "$dispatch/run-checks.sh.done"' EXIT
base=68106067bd103ee20ca8783e3266d30ae217c354
tools="$PWD/docs/batch11/tools"

printf 'Loading the seat output directory and test environment\n'
IFS= read -r out < "$dispatch/.seat-out-dir"
mapfile -t settings < "$out/check-environment.txt"
[[ ${settings[0]} == "$base" ]] || { printf 'Wrong base in the seat receipt\n'; exit 2; }
git merge-base --is-ancestor "$base" HEAD
export PATH="${settings[1]}"
node24=${settings[2]}
node22_version=$(node -v)
node24_version=$("$node24" -v)
printf 'Node 22 %s, Node 24 %s\n' "$node22_version" "$node24_version"
[[ "$node22_version" == v22.* && "$node24_version" == v24.* ]]

# The candidate gate (a copy of scripts/candidate-gate.mjs from the reviewed pull request 13 head) is put in place only for
# this run. It refuses an empty candidate, a path outside the write cone and an uncommitted change to a tracked file; in any
# of those cases the suites are NOT run on the seat's tree (batch 10, B10-42: a recursive uncommitted test).
install -m 644 "$tools/candidate-gate.mjs" scripts/candidate-gate.mjs
gate_status=0
node scripts/candidate-gate.mjs --base "$base" --cone proposals/router-allowlist/router_allowlist.v1.json --cone proposals/router-allowlist/allowlist.mjs --cone proposals/router-allowlist/README.md --cone tests/router-allowlist.test.mjs --skip-suite > "$out/candidate-gate.json" 2> "$out/candidate-gate.err" || gate_status=$?
printf 'Candidate gate exit %s\n' "$gate_status"
cat "$out/candidate-gate.json"
# The two batch ledger files are tracked at the base and the seat's run appends to them, so the gate lists them as
# uncommitted changes. They are expected to change: drop them from that reason (ticket 1's first host run, B11-6).
if (( gate_status != 0 )); then
  filtered=$(node -e '
    const fs = require("node:fs");
    const ledgers = new Set(process.argv.slice(2));
    let v; try { v = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); } catch { console.log("unreadable verdict"); process.exit(0); }
    const rest = [];
    for (const r of v.reasons ?? []) {
      const m = /^uncommitted changes to tracked files: (.*)$/.exec(r);
      if (!m) { rest.push(r); continue; }
      const other = m[1].split(", ").filter(p => !ledgers.has(p));
      if (other.length) rest.push("uncommitted changes to tracked files: " + other.join(", "));
    }
    console.log(rest.join("; "));
  ' "$out/candidate-gate.json" "docs/batch11/gemini-usage.ALLOWLIST-FIX-V1.jsonl" "docs/batch11/gemini-usage.ALLOWLIST-FIX-V1.jsonl.outcomes.jsonl") || filtered="gate verdict could not be read"
  printf 'Gate reasons after ignoring the two ledger files: %s\n' "${filtered:-none}"
  [[ -z "$filtered" ]] && gate_status=0
fi
if (( gate_status != 0 )); then
  printf 'The candidate gate refused: the suites were not run on this tree\n'
  exit 4
fi

mkdir -p "$out/runs"
export RUN_OUT="$out/runs" RUN_DISK_FLOOR_MB="${RUN_DISK_FLOOR_MB:-1024}" RUN_MAX_PROCS=300
names=()
start_job() {
  local job=$1 secs=$2
  shift 2
  printf 'Starting %s\n' "$job"
  bash "$tools/run-detached.sh" "$job" "$secs" -- "$@" || { printf 'Refused to start %s\n' "$job"; exit 5; }
  names+=("$job")
}

start_job ticket-tests-1 600 env -u NODE_PATH node --test tests/router-allowlist.test.mjs
start_job npm-test-node22 600 env -u NODE_PATH npm test
start_job npm-test-node24 600 env -u NODE_PATH PATH="${node24%/*}:$PATH" npm test

printf 'Waiting for all host check jobs (limit 650 s)\n'
deadline=$((SECONDS + 650))
for job in "${names[@]}"; do
  until [[ -f "$RUN_OUT/$job.done" ]]; do
    (( SECONDS < deadline )) || break
    sleep 2
  done
done
result=0
for job in "${names[@]}"; do
  if [[ -f "$RUN_OUT/$job.done" ]]; then
    read -r status why < "$RUN_OUT/$job.done" || true
  else
    status=missing; why="no .done by the deadline"
  fi
  label=
  [[ "$status" == 124 ]] && label=' TIMEOUT'
  [[ "$status" == 137 ]] && label=" STOPPED BY GUARD: $why"
  printf '%s exit %s%s\n' "$job" "$status" "$label"
  # Node 22 prints TAP and Node 24 prints the spec reporter.
  grep -E '^[[:space:]]*(# (tests|pass|fail)([[:space:]]|$)|not ok([[:space:]]|$)|ℹ (tests|pass|fail)([[:space:]]|$)|✖)' "$RUN_OUT/$job.out" || :
  tail -n 3 "$RUN_OUT/$job.out" || :
  tail -n 1 "$RUN_OUT/$job.beat" 2>/dev/null || :
  if [[ "$status" != 0 && $result == 0 ]]; then result=1; fi
done
exit "$result"
