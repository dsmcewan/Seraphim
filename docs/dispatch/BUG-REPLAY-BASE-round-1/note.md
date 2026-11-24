# BUG-REPLAY-BASE round 1 host notes

This is the first dispatch of BUG-REPLAY-BASE under EYE-D-BATCH10. This recipe follows `docs/dispatch/ALLOWLIST-FIX-V1-round-1/`. Its predecessor ran on a live host in seven model calls. Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the five dispatch files and both batch ledger files from that commit.

```bash
set -o pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/BUG-REPLAY-BASE-round-1
usage=docs/batch10/gemini-usage.jsonl
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${recipe:?Set recipe to the recipe commit}" -- "$dispatch" "$usage" "$outcomes" |
  tar -xf -
```

The pinned base predates both ledger files. The `ledger_floor` is 120. The board writer filled in both digests from the staged ledger files (120 rows, 121 outcome lines). Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch.

| File | SHA-256 |
|---|---|
| `docs/batch10/gemini-usage.jsonl` | `52eb4b1d499f52ff0940342c79165e5aeaf70c3183b165bbf71efdb3d75a4567` |
| `docs/batch10/gemini-usage.jsonl.outcomes.jsonl` | `872a2125f220e1897e6a1a25725fa205e5d197304f0d1c06937be239ee7ffec3` |

If the host already holds newer shared ledgers, preserve their contents and use those. An admitted request counts even when it fails. The cap is 240 for the batch, with up to 40 model calls for this launch. Failover is off.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/BUG-REPLAY-BASE-round-1
setsid nohup env -u PANTHEON_AGY_PYTHON bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Launch `run-seat.sh` with `env -u PANTHEON_AGY_PYTHON`, as above: the hosts environment now sets that variable (added during ticket 7's dispatch), and this keeps the venv path that tickets 1 to 7 ran. Issue each launch separately. Use short `tail` calls on the corresponding `.out` and `cat` on the corresponding `.done`. A missing `.done` is not a success. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 840 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently with a 600-second timeout per job. The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit touches only the paths in the write cone.

```bash
branch=batch10/BUG-REPLAY-BASE
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  git diff --quiet --no-renames "$base" "$branch" -- . \
    ':(exclude)tests/board-replay.test.mjs' &&
  git push origin "$branch"
```

Issue the push once. Do not open a pull request.

## Source extraction

The ticket section was generated from `node scripts/board.mjs status --json`, recursively selecting `.. | objects | select(.key == "BUG-REPLAY-BASE")` and rendering the board field values directly. These commands reproduce the appended source blocks.

````bash
set -euo pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/BUG-REPLAY-BASE-round-1
{
  for path in tests/board-replay.test.mjs scripts/board-replay.mjs; do
    blob=$(git rev-parse "$base:$path")
    printf '## %s (%s)\n\n````%s\n' "$path" "$blob" "${path##*.}"
    git show "$base:$path"
    printf '````\n\n'
  done
} >> "$dispatch/brief.md"
````

## NOT_ESTABLISHED

- **Implementation within 40 calls.** The launcher uses the single-seat `fact-checker` fallback because it has no implementer role. The cap is untested for this ticket.
- **Seat behaviour.** The earlier dispatch spent 25 tool calls searching and wrote nothing. Whether the opening paragraph prevents that behaviour remains open.
- **Ticket evidence.** The host's exact failure message and whether a missing base object caused the failure remain unconfirmed.
- **Parallel check timing.** The Node 22 and Node 24 suites and the ticket test share the machine. Whether all three jobs finish within 600 seconds apiece remains open.
- **Live execution.** Proxy substitution, upstream availability, jail behaviour, setup timing, host checks and receipt packing remain unverified for this dispatch.
- **Local baseline.** The Node 22 checkout suite reported failures before it was stopped. Running the scratch-store offer test directly returned `spawnSync git EPERM`. The baseline on the dispatch host remains unverified.
- **Write cone and pins.** The Git audit covers committed, staged, unstaged and newly visible untracked paths. It cannot establish what happened to ignored files, pre-existing untracked contents, or edits restored before exit. Flag VAL-REFLECT-2 for re-pinning after a fix commit.
