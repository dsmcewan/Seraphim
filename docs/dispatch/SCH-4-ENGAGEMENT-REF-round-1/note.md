# SCH-4-ENGAGEMENT-REF round 1 host notes

This is the first dispatch of SCH-4-ENGAGEMENT-REF under EYE-D-BATCH10. This recipe follows the DECISION-CLASH-FLAG recipe, adapted from `docs/dispatch/ALLOWLIST-FIX-V1-round-1/` and `docs/dispatch/SHARED-CHECKER-FIX-round-3/`. The latter ran on a live host in seven model calls. Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the five dispatch files and both batch ledger files from that commit.

```bash
set -o pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/SCH-4-ENGAGEMENT-REF-round-1
usage=docs/batch10/gemini-usage.jsonl
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${recipe:?Set recipe to the recipe commit}" -- "$dispatch" "$usage" "$outcomes" |
  tar -xf -
```

The pinned base predates both ledger files. The `ledger_floor` is 104. The board writer fills in both digests from the staged ledger files. Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch.

| File | SHA-256 |
|---|---|
| `docs/batch10/gemini-usage.jsonl` | `80e4b73acac21b0cd34d035a75b73fe686ce93f3d7737b8947a75e4d140bbf97` |
| `docs/batch10/gemini-usage.jsonl.outcomes.jsonl` | `05cbfb79cac92b1ad87ec20314eb9ffd1df328a4d9e7145f7605aea3d05a654f` |

If the host already holds newer shared ledgers, preserve their contents and use those. An admitted request counts even when it fails. The cap is 240 for the batch, with up to 40 model calls for this launch. Failover is off.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/SCH-4-ENGAGEMENT-REF-round-1
setsid nohup bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Issue each launch separately. Use short `tail` calls on the corresponding `.out` and `cat` on the corresponding `.done`. A missing `.done` is not a success. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. The free `countTokens` probe records its response in `key-probe.json`. Any status other than 200 stops the launch with exit 9. HTTP 403 indicates refusal. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 840 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently with a 600-second timeout per job. The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit touches only the paths in the write cone.

```bash
branch=batch10/SCH-4-ENGAGEMENT-REF
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  git diff --quiet --no-renames "$base" "$branch" -- . \
    ':(exclude)schemas/drafts/gen-audit-record.mjs' \
    ':(exclude)schemas/drafts/audit_record.v1.json' \
    ':(exclude)schemas/drafts/README.md' \
    ':(exclude)tests/schemas-audit-record.test.mjs' \
    ':(exclude)tests/schemas-audit-record-gen.test.mjs' \
    ':(exclude)tests/fuzz/schema-fuzz.mjs' &&
  git push origin "$branch"
```

Issue the push once. Do not open a pull request.

## Source extraction

The ticket section was generated from `node scripts/board.mjs status --json`, recursively selecting `.. | objects | select(.key == "SCH-4-ENGAGEMENT-REF")` and rendering the board field values directly. The README envelope row is line 143 and the excerpt includes three lines on either side. The fuzz excerpt contains the audit record builders. These commands append the source blocks to a brief that ends just before its first source heading.

````bash
set -euo pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/SCH-4-ENGAGEMENT-REF-round-1

emit_source() {
  local path=$1 range=${2:-} blob
  blob=$(git rev-parse "$base:$path")
  if [[ -n "$range" ]]; then
    printf '## %s (%s), lines %s\n\n````%s\n' "$path" "$blob" "${range/,/–}" "${path##*.}"
    git show "$base:$path" | sed -n "${range}p"
  else
    printf '## %s (%s)\n\n````%s\n' "$path" "$blob" "${path##*.}"
    git show "$base:$path"
  fi
  printf '````\n\n'
}

{
  emit_source schemas/drafts/gen-audit-record.mjs
  emit_source tests/schemas-audit-record-gen.test.mjs
  emit_source tests/schemas-audit-record.test.mjs
  emit_source schemas/drafts/README.md 140,146
  emit_source tests/fuzz/schema-fuzz.mjs 24,50
} >> "$dispatch/brief.md"
````

## NOT_ESTABLISHED

- Whether the seat completes the work within its 20-tool-call budget, including whether the opening paragraph prevents searching or prolonged silence.
- Whether the host accepts the free probe and completes the live launch, the four parallel 600-second checks, and receipt packing.
- Whether the candidate meets the ticket's test and fuzz measures, including the Python comparison if the jail lacks jsonschema.
- Whether the dispatch host has a green baseline. The local Node 22 suite reported board-test failures, and the existing generator CLI test failed to find its expected diagnostic.
- whether the register's ids use this ID grammar: REGISTER-SCHEMA decides, and a different grammar changes this pattern
- whether one record may cover more than one engagement: assume one, and the README says so as an open choice
