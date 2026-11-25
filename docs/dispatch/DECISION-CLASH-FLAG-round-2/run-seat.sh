#!/usr/bin/env bash
set -euo pipefail

dispatch="$PWD/docs/dispatch/DECISION-CLASH-FLAG-round-2"
trap 'status=$?; printf "run-seat.sh exit %s\n" "$status"; printf "%s\n" "$status" > "$dispatch/run-seat.sh.done"' EXIT
base=68106067bd103ee20ca8783e3266d30ae217c354
usage="$PWD/docs/batch11/gemini-usage.DECISION-CLASH-FLAG.jsonl"
outcomes="$usage.outcomes.jsonl"
ledger_floor=0

preflight_fail() {
  printf 'Preflight failed: %s (nothing spent)\n' "$1" >&2
  exit 2
}

printf 'Checking checkout and batch budget\n'
[[ -f AGENTS.md && -f "$dispatch/brief.md" ]] || preflight_fail 'Run from the repository root with the round 1 brief present.'
[[ $(git rev-parse HEAD) == "$base" ]] || preflight_fail "Expected checkout $base."
node22_version=$(node -v) || preflight_fail 'Node is missing.'
[[ "$node22_version" == v22.* ]] || preflight_fail "Expected Node 22, got $node22_version."
printf 'Node 22 %s (%s)\n' "$node22_version" "$(command -v node)"
[[ -r "$usage" && -r "$outcomes" ]] || preflight_fail 'Stage both preserved batch ledger files as described in note.md.'
used=$(node --input-type=module -e '
  import { geminiUsageFile } from "./pantheon/src/route/gemini-billing.mjs";
  console.log(geminiUsageFile(process.argv[1]).rows().length);
' "$usage") || preflight_fail 'Cannot read the batch usage ledger.'
printf 'Batch requests already counted: %s / 40\n' "$used"
if (( 40 - used < 40 )); then
  printf 'Fewer than 40 requests remain (nothing spent)\n'
  exit 7
fi
(( used >= ledger_floor )) || preflight_fail 'The ledger is missing requests from earlier dispatches.'

printf 'Checking free space in /tmp\n'
df -h /tmp
free_kib=$(df -Pk /tmp | awk 'NR == 2 { print $4 }')
if (( free_kib < 600 * 1024 )); then
  printf 'Less than 600 MB free in /tmp (nothing spent)\n'
  exit 5
fi

receipt_dir=$(mktemp -d /tmp/seraphim-decision-clash-flag.XXXXXXXX)
out="$receipt_dir/output"
scratch="$receipt_dir/scratch"
mkdir "$out" "$scratch"
printf '%s\n' "$out" > "$dispatch/.seat-out-dir"
printf 'Seat output directory %s\n' "$out"

run_tool() {
  local log=$1 status=0
  shift
  printf 'Running'
  printf ' %q' "$@"
  printf '\n'
  timeout --kill-after=2 240 "$@" > "$out/$log.log" 2>&1 || status=$?
  printf 'Tool exit %s, log %s/%s.log\n' "$status" "$out" "$log"
  return "$status"
}

printf 'Step 0: preparing repository history and tooling\n'
shallow=$(git rev-parse --is-shallow-repository) || preflight_fail 'Cannot determine whether the checkout is shallow.'
printf 'git rev-parse --is-shallow-repository exit 0: %s\n' "$shallow"
if [[ "$shallow" == true ]]; then
  run_tool git-unshallow git fetch --unshallow || printf 'Unshallow failed; checking required objects\n'
fi
missing=0
for commit in 5b1472344c25023af43b90783c1157168929c7fb \
              739c10709434513bf5cca531fc91a529aa7e49ce \
              0676e717a9adc0ead6244fc090a642cc7ff84f0b; do
  printf 'Running git cat-file -e %s^{commit}\n' "$commit"
  status=0
  git cat-file -e "$commit^{commit}" 2>/dev/null || status=$?
  printf 'git cat-file exit %s\n' "$status"
  if (( status != 0 )); then
    printf 'Missing commit %s\n' "$commit"
    missing=1
  fi
done
if (( missing )); then
  printf 'Required board replay history is missing (nothing spent)\n'
  exit 4
fi

if ! command -v bwrap >/dev/null; then
  run_tool apt-update apt-get update || preflight_fail 'apt-get update failed.'
  run_tool apt-bubblewrap apt-get install -y bubblewrap || preflight_fail 'Cannot install bubblewrap.'
fi
command -v bwrap >/dev/null || preflight_fail 'bwrap is missing.'

find_node24() {
  local node24_on_path candidate version
  node24_on_path=$(command -v node24 || true)
  if [[ -n "$node24_on_path" ]]; then
    node24_on_path=$(readlink -f "$node24_on_path" || true)
  fi
  shopt -s nullglob
  for candidate in "${node24_on_path:+${node24_on_path%/*}/node}" /opt/nvm/versions/node/v24.*/bin/node /opt/node24/bin/node; do
    [[ -x "$candidate" && -x "${candidate%/*}/npm" ]] || continue
    version=$("$candidate" -v 2>/dev/null) || continue
    if [[ "$version" == v24.* ]]; then
      node24=$candidate
      printf 'Node 24 %s (%s)\n' "$version" "$node24"
      return 0
    fi
  done
  return 1
}
if ! find_node24; then
  run_tool nvm-install env NVM_DIR=/opt/nvm bash -c '. "$NVM_DIR/nvm.sh" && nvm install 24.22.1' ||
    preflight_fail 'Cannot install Node 24.22.1.'
  find_node24 || preflight_fail 'Node 24 with npm is unavailable.'
fi
if [[ ! -d node_modules ]]; then
  run_tool npm-ci npm ci --ignore-scripts --no-audit --no-fund || preflight_fail 'npm ci failed.'
fi

printf 'Checking the agent and host Python environments\n'
command -v python3 >/dev/null || preflight_fail 'Host python3 is missing.'
if [[ -z ${PANTHEON_AGY_PYTHON:-} ]]; then
  run_tool agy-venv python3 -m venv "$scratch/agy-venv" || preflight_fail 'Cannot create the agy venv.'
  export PANTHEON_AGY_PYTHON="$scratch/agy-venv/bin/python"
  run_tool agy-install "$PANTHEON_AGY_PYTHON" -m pip --retries 0 install 'google-antigravity==0.1.24' ||
    preflight_fail 'Cannot install google-antigravity==0.1.24.'
fi
"$PANTHEON_AGY_PYTHON" -c 'import sys; from importlib.metadata import version; sys.exit(0 if sys.prefix != sys.base_prefix and version("google-antigravity") == "0.1.24" else 1)' ||
  preflight_fail 'Expected a venv with google-antigravity==0.1.24.'

host_path=$PATH
if ! python3 -c 'import jsonschema' 2>/dev/null || ! python3 -I -c 'import jsonschema' 2>/dev/null; then
  printf 'Installing host jsonschema in a separate venv\n'
  run_tool host-venv python3 -m venv "$scratch/host-python" || preflight_fail 'Cannot create the host test venv.'
  run_tool host-jsonschema "$scratch/host-python/bin/python3" -m pip --retries 0 install jsonschema ||
    preflight_fail 'Cannot install host jsonschema.'
  host_path="$scratch/host-python/bin:$host_path"
fi
PATH="$host_path" python3 -I -c 'import jsonschema' || preflight_fail 'Host python3 cannot import jsonschema in isolated mode.'
printf '%s\n' "$base" "$host_path" "$node24" > "$out/check-environment.txt"

outcomes_before=$(wc -l < "$outcomes")
git ls-files --others --exclude-standard -z | LC_ALL=C sort -z > "$scratch/untracked-before"

# Free preflight probe through the host's configured proxy.
status=$(curl -sS -o "$out/key-probe.json" -w '%{http_code}' --max-time 30 -X POST -H 'content-type: application/json' -H 'x-goog-api-key: dummy-placeholder' -d '{"contents":[{"parts":[{"text":"ping"}]}]}' https://generativelanguage.googleapis.com/v1beta/models/gemini-3.7-flash:countTokens || true)
if [[ "$status" != 200 ]]; then
  printf 'The model API did not accept the key probe (HTTP %s): nothing spent\n' "$status" >&2
  exit 9
fi

printf 'Launching the seat once with a 40-call cap and a 1500-second limit\n'
status=0
NODE_USE_ENV_PROXY=1 GEMINI_API_KEY=dummy-placeholder \
  timeout --kill-after=2 1500 \
  node pantheon/bin/agy-seat.mjs --gemini-api-primary 40 --gemini-usage "$PWD/docs/batch11/gemini-usage.DECISION-CLASH-FLAG.jsonl" -- \
  --role builder --no-subagent --workspace "$PWD" \
  --brief "$dispatch/brief.md" --out "$out" --max-model-calls 40 --max-output-tokens 200000 > "$out/launcher.log" 2>&1 || status=$?
printf 'Seat exit status %s\n' "$status"

printf 'Collecting seat receipts\n'
tail -n "+$((outcomes_before + 1))" "$outcomes" > "$out/new-outcomes.jsonl"
outcome_files=("$out/new-outcomes.jsonl")
if [[ -f "$out/relay-outcomes.jsonl" ]]; then
  outcome_files+=("$out/relay-outcomes.jsonl")
fi
transport_failure=0
if node --input-type=module -e '
  import { readSeatOutcomes } from "./pantheon/src/antigravity/seat-session.mjs";
  const failed = process.argv.slice(1).some(file => readSeatOutcomes(file).some(row =>
    Number(row.status) === 502 || row.refusal === "PANTHEON_UPSTREAM_FAILED"));
  process.exit(failed ? 0 : 1);
' "${outcome_files[@]}" ||
   LC_ALL=C grep -Eiq 'ECONNRESET|connection reset|HTTP[^[:alnum:]]+502' "$out/launcher.log" "${outcome_files[@]}"; then
  transport_failure=1
  printf 'Transport failure recorded\n'
fi
node - "$out/result.json" "$usage" "$outcomes" <<'JS'
const fs = require("node:fs");
const [result, ...files] = process.argv.slice(2);
try {
  console.log("result.json stop_reason:", JSON.parse(fs.readFileSync(result, "utf8")).stop_reason ?? "(absent)");
} catch (error) {
  console.log("result.json stop_reason unavailable:", error.code ?? "invalid JSON");
}
for (const file of files) {
  const input = fs.readFileSync(file, "utf8");
  const lines = input.split(/\r?\n/).filter(line => line.trim());
  const numericField = (row, key) => {
    try {
      const value = JSON.parse(row)[key];
      return Number.isInteger(value) ? value : "(absent)";
    } catch { return "(absent)"; }
  };
  console.log(file, "lines", input.split("\n").length - 1,
    "first used_before", numericField(lines[0], "used_before"),
    "last remaining_after", numericField(lines.at(-1), "remaining_after"));
}
JS

printf 'Workspace status, diff stat and branch\n'
git status --short
git diff --stat "$base"
git branch --show-current
awk '/^## Write cone$/ { cone=1; next } /^## / { cone=0 } cone && /^- / { print substr($0, 3) }' \
  "$dispatch/brief.md" > "$scratch/cone"
git diff --no-renames --name-only -z "$base" HEAD > "$scratch/committed"
git diff --no-renames --cached --name-only -z > "$scratch/staged"
git diff --no-renames --name-only -z > "$scratch/unstaged"
git ls-files --others --exclude-standard -z | LC_ALL=C sort -z > "$scratch/untracked-after"
LC_ALL=C comm -z -13 "$scratch/untracked-before" "$scratch/untracked-after" > "$scratch/untracked-new"
LC_ALL=C sort -zu "$scratch/committed" "$scratch/staged" "$scratch/unstaged" "$scratch/untracked-new" > "$scratch/changed"
printf 'Changed paths outside the write cone\n'
while IFS= read -r -d '' path; do
  if ! grep -Fxq -- "$path" "$scratch/cone"; then
    printf '  %q\n' "$path"
  fi
done < "$scratch/changed"

printf 'Seat output directory contents (%s)\n' "$out"
ls -laR "$out"
if (( status != 0 )); then
  exit "$status"
fi
exit "$transport_failure"
