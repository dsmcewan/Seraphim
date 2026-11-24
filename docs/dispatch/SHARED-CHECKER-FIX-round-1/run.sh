#!/usr/bin/env bash
set -euo pipefail

# Run from the Seraphim repository root on the proxy-enabled host.
test -f AGENTS.md
test -f .codex-dispatch/brief.md
base=$(git rev-parse HEAD)
test "$base" = 6dcd504b918daf183be6110978e3f6993b11ac78
command -v bwrap >/dev/null

dispatch="$PWD/.codex-dispatch"
if [[ -z ${PANTHEON_AGY_PYTHON:-} ]]; then
  python3 -m venv "$dispatch/agy-venv"
  export PANTHEON_AGY_PYTHON="$dispatch/agy-venv/bin/python"
  "$PANTHEON_AGY_PYTHON" -m pip install 'google-antigravity==0.1.24'
fi
"$PANTHEON_AGY_PYTHON" -c 'import sys; from importlib.metadata import version; sys.exit(0 if sys.prefix != sys.base_prefix and version("google-antigravity") == "0.1.24" else "Expected a venv with google-antigravity==0.1.24")'

# Keep the output separate from the ticket worktree and reuse the same budget ledger.
out=$(mktemp -d /tmp/seraphim-shared-checker-fix.XXXXXXXX)
printf 'Seat output directory %s\n' "$out"
usage="$dispatch/gemini-usage.jsonl"
touch "$usage" "$usage.outcomes.jsonl"

audit=$(mktemp -d "$dispatch/audit.XXXXXXXX")
git ls-files --others --exclude-standard -z | LC_ALL=C sort -z > "$audit/untracked-before"
status=0
NODE_USE_ENV_PROXY=1 GEMINI_API_KEY=dummy-placeholder \
  node pantheon/bin/agy-seat.mjs --gemini-api-primary 8 --gemini-usage "$usage" -- \
  --role fact-checker --no-subagent --workspace "$PWD" \
  --brief "$dispatch/brief.md" --out "$out" --max-model-calls 8 || status=$?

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

exit "$status"
