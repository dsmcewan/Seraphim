# SCH-FIX-V11 round 1 host notes

This is the first dispatch of SCH-FIX-V11 under EYE-D-BATCH10. The finished template is `docs/dispatch/SHARED-CHECKER-FIX-round-3/`. Its receipt manifest records seven model calls and green host checks. Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the five dispatch files and both batch ledger files from that commit.

```bash
set -o pipefail
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/SCH-FIX-V11-round-1
usage=docs/batch10/gemini-usage.jsonl
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${recipe:?Set recipe to the recipe commit}" -- "$dispatch" "$usage" "$outcomes" |
  tar -xf -
```

The pinned base predates both ledger files. The staged versions have 47 admitted requests and 48 outcome lines. Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch.

| File | SHA-256 |
|---|---|
| `docs/batch10/gemini-usage.jsonl` | `fd0997573d1c500249a38299612307048bd5016d6d900a79f0520d6feecf40e9` |
| `docs/batch10/gemini-usage.jsonl.outcomes.jsonl` | `2eb6dfc98c19556339e5539309c69f6fb2e759338f26c818c9c9edbc0256c378` |

If the host already holds newer shared ledgers, preserve their contents and use those. An admitted request counts even when it fails. The cap is 240 for the batch, with up to 40 model calls for this launch. Failover is off.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/SCH-FIX-V11-round-1
setsid nohup bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Issue each launch separately. Use short `tail` calls on the corresponding `.out` and `cat` on the corresponding `.done`. A missing `.done` is not a success. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 420 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently with a 600-second timeout per job. The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit touches only the two write-cone files.

```bash
branch=batch10/SCH-FIX-V11
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  git diff --quiet --no-renames "$base" "$branch" -- . \
    ':(exclude)schemas/drafts/README.md' ':(exclude)tests/schemas-2-5.test.mjs' &&
  git push origin "$branch"
```

Issue the push once. Do not open a pull request.

## Source extraction

The ticket section was generated from `node scripts/board.mjs status --json`, recursively selecting `.. | objects | select(.key == "SCH-FIX-V11")` and rendering `.detail` and the plan field values directly. These commands appended the pinned source blocks after the board text:

```bash
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/SCH-FIX-V11-round-1
for path in schemas/drafts/README.md tests/schemas-2-5.test.mjs \
  schemas/drafts/agent_identity_chain.v1.json schemas/drafts/mandate_envelope.v1.json \
  schemas/drafts/ledger_line.v1.json schemas/drafts/model_route_policy.v1.json; do
  blob=$(git rev-parse "$base:$path")
  printf '## %s (%s)\n\n```%s\n' "$path" "$blob" "${path##*.}"
  git show "$base:$path"
  printf '```\n\n'
done >> "$dispatch/brief.md"
```

## NOT_ESTABLISHED

- **Parallel check timing.** The focused check and both full suites share the machine. Whether the Node 22 and Node 24 suites both finish within 600 seconds under that load remains open.
- **Implementation within 40 calls.** The launcher uses the single-seat `fact-checker` fallback because it has no implementer role. The README is 27 KB, and nothing shows that 40 calls are enough to edit it correctly and return the packet.
- **Live execution.** Proxy substitution, upstream availability, jail behavior and setup timing remain unverified for this dispatch. The host checks and archive path have yet to run for this ticket.
- **Write cone and pins.** The Git audit covers committed, staged, unstaged and newly visible untracked paths. It cannot establish what happened to ignored files, pre-existing untracked contents, or edits restored before exit. VAL-SCH-V11 still requires re-pinning after a fix commit.
- **Real-path and symbolic-link checks.** These belong to W1-C3 and W1-L1.
