#!/usr/bin/env bash
set -euo pipefail

preflight_fail() {
  printf 'Preflight failed: %s\n' "$1" >&2
  exit 2
}

# Run from the Seraphim repository root on the proxy-enabled host.
dispatch="$PWD/docs/dispatch/SHARED-CHECKER-FIX-round-2"
[[ -f AGENTS.md && -f "$dispatch/brief.md" ]] || preflight_fail "Run from the repository root with the round 2 brief present."
base=$(git rev-parse HEAD 2>/dev/null) || preflight_fail "Cannot read the checkout commit."
[[ "$base" == f4f5c7bb4e687959a90413a90afb7795e360bb43 ]] || preflight_fail "Unexpected checkout commit $base."
command -v bwrap >/dev/null || preflight_fail "bwrap is missing."
node22_version=$(node -v 2>/dev/null) || preflight_fail "node is missing."
[[ "$node22_version" == v22.* ]] || preflight_fail "node -v returned $node22_version; expected Node 22."
printf 'Node 22: %s (%s)\n' "$node22_version" "$(command -v node)"

node24=
shopt -s nullglob
node24_on_path=$(command -v node24 || true)
if [[ -n "$node24_on_path" ]]; then
  node24_on_path=$(readlink -f "$node24_on_path" || true)
fi
for candidate in "${node24_on_path%/*}/node" /opt/nvm/versions/node/v24.*/bin/node /opt/node24/bin/node; do
  [[ -x "$candidate" && -x "${candidate%/*}/npm" ]] || continue
  version=$("$candidate" -v 2>/dev/null) || continue
  if [[ "$version" == v24.* ]]; then
    node24=$candidate
    printf 'Node 24: %s (%s)\n' "$version" "$node24"
    break
  fi
done
[[ -n "$node24" ]] || preflight_fail "No working Node 24 with npm found via node24, /opt/nvm/versions/node or /opt/node24/bin."

usage="$PWD/docs/batch10/gemini-usage.jsonl"
used=$(node --input-type=module -e '
  import { geminiUsageFile } from "./pantheon/src/route/gemini-billing.mjs";
  console.log(geminiUsageFile(process.argv[1]).rows().length);
' "$usage" 2>/dev/null) || preflight_fail "Cannot read the batch usage ledger."
printf 'Batch requests already counted: %s / 240 (%s)\n' "$used" "$usage"
if (( used >= 240 )); then
  printf 'Batch request budget exhausted.\n' >&2
  exit 3
fi

out=$(mktemp -d /tmp/seraphim-shared-checker-fix.XXXXXXXX) || preflight_fail "Cannot create the seat output directory."
printf 'Seat output directory %s\n' "$out"
scratch=$(mktemp -d /tmp/seraphim-shared-checker-preflight.XXXXXXXX) || preflight_fail "Cannot create the preflight scratch directory."
command -v python3 >/dev/null || preflight_fail "Host python3 is missing."
if [[ -z ${PANTHEON_AGY_PYTHON:-} ]]; then
  python3 -m venv "$scratch/agy-venv" || preflight_fail "Cannot create the agy venv."
  export PANTHEON_AGY_PYTHON="$scratch/agy-venv/bin/python"
  "$PANTHEON_AGY_PYTHON" -m pip --retries 0 install 'google-antigravity==0.1.24' || preflight_fail "Cannot install google-antigravity==0.1.24."
fi
"$PANTHEON_AGY_PYTHON" -c 'import sys; from importlib.metadata import version; sys.exit(0 if sys.prefix != sys.base_prefix and version("google-antigravity") == "0.1.24" else 1)' 2>/dev/null || preflight_fail "Expected a venv with google-antigravity==0.1.24."

host_path=$PATH
if ! python3 -c "import jsonschema" 2>/dev/null || ! python3 -I -c "import jsonschema" 2>/dev/null; then
  printf 'Installing jsonschema in a separate host test venv at %s\n' "$scratch/host-python"
  python3 -m venv "$scratch/host-python" || preflight_fail "Cannot create the host test venv."
  "$scratch/host-python/bin/python3" -m pip --retries 0 install jsonschema || preflight_fail "Cannot install host jsonschema."
  host_path="$scratch/host-python/bin:$host_path"
fi
PATH="$host_path" python3 -I -c "import jsonschema" 2>/dev/null || preflight_fail "Host python3 cannot import jsonschema in isolated mode."

outcomes="$usage.outcomes.jsonl"
touch "$usage" "$outcomes" || preflight_fail "Cannot open the batch ledger and its outcome log."
outcomes_before=$(wc -l < "$outcomes") || preflight_fail "Cannot read the batch outcome log."
audit="$scratch"
git ls-files --others --exclude-standard -z | LC_ALL=C sort -z > "$audit/untracked-before" || preflight_fail "Cannot snapshot untracked paths."

status=0
NODE_USE_ENV_PROXY=1 GEMINI_API_KEY=dummy-placeholder \
  node pantheon/bin/agy-seat.mjs --gemini-api-primary 240 --gemini-usage "$PWD/docs/batch10/gemini-usage.jsonl" -- \
  --role fact-checker --no-subagent --workspace "$PWD" \
  --brief "$dispatch/brief.md" --out "$out" --max-model-calls 40 > "$out/launcher.log" 2>&1 || status=$?

printf 'Seat exit status %s\n' "$status"
tail -n "+$((outcomes_before + 1))" "$outcomes" > "$out/relay-outcomes.jsonl"
transport_failure=0
if node --input-type=module -e '
  import { readSeatOutcomes } from "./pantheon/src/antigravity/seat-session.mjs";
  const failed = readSeatOutcomes(process.argv[1]).some(row =>
    row.status === 502 || row.refusal === "PANTHEON_UPSTREAM_FAILED");
  process.exit(failed ? 0 : 1);
' "$out/relay-outcomes.jsonl" ||
  LC_ALL=C grep -Eiq 'ECONNRESET|connection reset|HTTP[^[:alnum:]]+502' "$out/launcher.log"; then
  transport_failure=1
fi

git status --short --untracked-files=all
git diff --stat "$base"
git diff --no-renames --name-only -z "$base" HEAD > "$audit/committed"
git diff --no-renames --cached --name-only -z > "$audit/staged"
git diff --no-renames --name-only -z > "$audit/unstaged"
git ls-files --others --exclude-standard -z | LC_ALL=C sort -z > "$audit/untracked-after"
LC_ALL=C comm -z -13 "$audit/untracked-before" "$audit/untracked-after" > "$audit/untracked-new"
LC_ALL=C sort -zu "$audit/committed" "$audit/staged" "$audit/unstaged" "$audit/untracked-new" > "$audit/changed"
printf '\nChanged paths outside the ticket write cone\n'
while IFS= read -r -d '' path; do
  case "$path" in
    tests/lib/mini-schema.mjs|schemas/drafts/signed-bytes.mjs|tests/schemas-mini-schema-own.test.mjs|tests/signed-bytes.test.mjs)
      ;;
    *) printf '  %q\n' "$path" ;;
  esac
done < "$audit/changed"

print_usage() {
  printf '\nFinal batch usage lines (%s)\n' "$usage"
  tail -n 10 "$usage"
}

if (( status != 0 || transport_failure )); then
  if (( transport_failure )); then
    printf 'Transport failure recorded.\n'
  fi
  printf '\nSeat output directory contents (%s)\n' "$out"
  ls -laR "$out"
  print_usage
  if (( status != 0 )); then
    exit "$status"
  fi
  exit 1
fi

test_status=0
run_check() {
  local log=$1 result=0
  shift
  "$@" > "$out/$log" 2>&1 || result=$?
  printf 'Exit %s, raw output %s\n' "$result" "$out/$log"
  if (( result != 0 && test_status == 0 )); then
    test_status=$result
  fi
}
export PATH="$host_path"
run_check ticket-tests.log env -u NODE_PATH node --test tests/schemas-mini-schema-own.test.mjs tests/signed-bytes.test.mjs
run_check npm-test-node22.log env -u NODE_PATH npm test
run_check npm-test-node24.log env -u NODE_PATH PATH="${node24%/*}:$PATH" npm test
run_check schema-fuzz-10000.log env -u NODE_PATH node tests/fuzz/schema-fuzz.mjs --cases 10000
print_usage
exit "$test_status"
