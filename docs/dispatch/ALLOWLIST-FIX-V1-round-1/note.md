# ALLOWLIST-FIX-V1 round 1 host notes

This is the first dispatch of ALLOWLIST-FIX-V1 under EYE-D-BATCH10. This recipe follows `docs/dispatch/SCH-FIX-V11-round-1/`, which was adapted from `docs/dispatch/SHARED-CHECKER-FIX-round-3/`. Its receipt manifest records seven model calls and green host checks. Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the five dispatch files and both batch ledger files from that commit.

```bash
set -o pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/ALLOWLIST-FIX-V1-round-1
usage=docs/batch10/gemini-usage.jsonl
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${recipe:?Set recipe to the recipe commit}" -- "$dispatch" "$usage" "$outcomes" |
  tar -xf -
```

The pinned base predates both ledger files. The staged versions have 73 admitted requests and 74 outcome lines, and `ledger_floor=73` is set in `run-seat.sh`. Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch.

| File | SHA-256 |
|---|---|
| `docs/batch10/gemini-usage.jsonl` | `01d4cd018eead9b5763122496c8bb8b472fc1013ccd2609fb91f6710d3b1d00e` |
| `docs/batch10/gemini-usage.jsonl.outcomes.jsonl` | `847e996cda1d051c67e0a809d10b8b51468b9776362361e518cc62f930675068` |

If the host already holds newer shared ledgers, preserve their contents and use those. An admitted request counts even when it fails. The cap is 240 for the batch, with up to 40 model calls for this launch. Failover is off.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/ALLOWLIST-FIX-V1-round-1
setsid nohup bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Issue each launch separately. Use short `tail` calls on the corresponding `.out` and `cat` on the corresponding `.done`. A missing `.done` is not a success. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. The host runs both outside-cone checks before and after the change. An unexpected red there stops the dispatch with receipts. Neither check file is in the write cone. Check failures are evidence and do not prevent packing.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 840 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently with a 600-second timeout per job. The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit touches only the four write-cone files.

```bash
branch=batch10/ALLOWLIST-FIX-V1
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  git diff --quiet --no-renames "$base" "$branch" -- . \
    ':(exclude)proposals/router-allowlist/router_allowlist.v1.json' \
    ':(exclude)proposals/router-allowlist/allowlist.mjs' \
    ':(exclude)proposals/router-allowlist/README.md' \
    ':(exclude)tests/router-allowlist.test.mjs' &&
  git push origin "$branch"
```

If either outside-cone check is unexpectedly red, keep the receipts and stop before pushing. Issue the push once. Do not open a pull request.

## Source extraction

The ticket section was generated from `node scripts/board.mjs status --json`, recursively selecting `.. | objects | select(.key == "ALLOWLIST-FIX-V1")` and rendering `.detail` and the plan field values directly. These commands appended the pinned source blocks and decisions after the board text.

```bash
set -euo pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/ALLOWLIST-FIX-V1-round-1
amend=proposals/router-allowlist/amend.mjs
{
  for path in proposals/router-allowlist/router_allowlist.v1.json \
    proposals/router-allowlist/allowlist.mjs proposals/router-allowlist/README.md \
    tests/router-allowlist.test.mjs proposals/acceptance-gate/gate.mjs "$amend"; do
    blob=$(git rev-parse "$base:$path")
    printf '## %s (%s)\n\n````%s\n' "$path" "$blob" "${path##*.}"
    git show "$base:$path"
    printf '````\n\n'
  done
  printf '## The two decisions this ticket applies\n\n'
  node scripts/board.mjs status --json | jq -r '
    .. | objects | select(.key == "EYE-D-AL1" or .key == "EYE-D-AL3") |
    "- **\(.key)** (option \(.decision.option), decided by \(.decision.decided_by) on \(.decision.decided_ts)): \(.decision.content)"
  '
} >> "$dispatch/brief.md"
```

The pinned `amend.mjs` is 3,827 bytes and is included in full.

## NOT_ESTABLISHED

- **Implementation within 40 calls.** Six tests including the hash-chained log make this the most ambitious ticket in the batch so far. Nothing shows it fits within the cap. The launcher uses the single-seat `fact-checker` fallback because it has no implementer role.
- **Seat behaviour on a large brief.** The previous dispatch of a 96 KB brief ran the fact-checker role for 390 seconds, searched the repository 25 times and wrote nothing. Whether the new first paragraph of the seat plan stops that is not established.
- **AL1 rollback.** Whether the gate's log API can be used within the cone is open. If it requires an edit outside the cone, the seat reports the AL1 rollback test as NOT_ESTABLISHED with the reason and finishes the other five tests.
- **Parallel check timing.** The Node 22 and Node 24 suites, the focused test job, and the two outside checks share the machine. Whether all jobs finish within 600 seconds apiece under that load remains open.
- **Live execution.** Proxy substitution, upstream availability, jail behavior and setup timing remain unverified for this dispatch. The host checks and archive path have yet to run for this ticket.
- **Local baseline check.** Node 22.23.4 passed the xAI source check. The amendment check failed in its CLI subtest when the child process returned empty stdout. A separate child-process probe returned `EPERM` in this sandbox. The baseline remains unconfirmed on the dispatch host.
- **Write cone and pins.** The Git audit covers committed, staged, unstaged and newly visible untracked paths. It cannot establish what happened to ignored files, pre-existing untracked contents, or edits restored before exit. VAL-ALLOWLIST requires re-pinning after a fix commit.
