#!/usr/bin/env bash
set -euo pipefail

dispatch="$PWD/docs/dispatch/SHARED-CHECKER-FIX-round-3"
trap 'status=$?; printf "run-checks.sh exit %s\n" "$status"; printf "%s\n" "$status" > "$dispatch/run-checks.sh.done"' EXIT
base=f4f5c7bb4e687959a90413a90afb7795e360bb43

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

logs=()
pids=()
start_check() {
  local log=$1
  shift
  printf 'Starting %s\n' "$log"
  timeout --kill-after=5 600 "$@" > "$out/$log" 2>&1 &
  logs+=("$log")
  pids+=("$!")
}

start_check ticket-tests.log env -u NODE_PATH node --test tests/schemas-mini-schema-own.test.mjs tests/signed-bytes.test.mjs
start_check npm-test-node22.log env -u NODE_PATH npm test
start_check npm-test-node24.log env -u NODE_PATH PATH="${node24%/*}:$PATH" npm test
# Ticket measure: node tests/fuzz/schema-fuzz.mjs --cases 10000 finds no disagreement
start_check schema-fuzz-10000.log env -u NODE_PATH node tests/fuzz/schema-fuzz.mjs --cases 10000

printf 'Waiting for all host check jobs\n'
result=0
statuses=()
for pid in "${pids[@]}"; do
  status=0
  wait "$pid" || status=$?
  statuses+=("$status")
  if (( result == 0 && status != 0 )); then
    result=$status
  fi
done
for i in "${!logs[@]}"; do
  log=${logs[i]}
  status=${statuses[i]}
  label=
  if (( status == 124 || status == 137 )); then
    label=' TIMEOUT or forced termination'
    if (( status == 124 )); then
      label=' TIMEOUT'
    fi
  fi
  printf '%s exit %s%s\n' "$log" "$status" "$label"
  # Node 22 prints TAP and Node 24 prints the spec reporter.
  grep -E '^[[:space:]]*(# (tests|pass|fail)([[:space:]]|$)|not ok([[:space:]]|$)|ℹ (tests|pass|fail)([[:space:]]|$)|✖)' "$out/$log" || :
  tail -n 3 "$out/$log"
done
exit "$result"
