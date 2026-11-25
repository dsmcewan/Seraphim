# XAI-2 round 1 host notes

This is ticket 9 of 10 under EYE-D-BATCH11. It follows the batch 10 recipes (docs/dispatch/BUG-REPLAY-BASE-round-1/ and the others). Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces.

From the repository root in a fresh checkout, set `recipe` to the board writer's recipe commit. Stage the dispatch files, both batch ledger files and the three host tools from that commit.

```bash
set -o pipefail
base=68106067bd103ee20ca8783e3266d30ae217c354
dispatch=docs/dispatch/XAI-2-round-1
usage=docs/batch11/gemini-usage.XAI-2.jsonl
outcomes="$usage.outcomes.jsonl"
git checkout --detach "$base" &&
  git archive "${recipe:?Set recipe to the recipe commit}" -- "$dispatch" "$usage" "$outcomes" docs/batch11/tools |
  tar -xf -
```

The pinned base predates the ledger files. The `ledger_floor` is 0. The board writer fills in both digests below from the staged ledger files (0 rows and 0 lines: both files are empty, so each digest is the SHA-256 of the empty string). Run `sha256sum "$usage" "$outcomes"` and compare both digests before launch. If the host already holds newer shared ledgers, preserve their contents and use those.

| File | SHA-256 |
|---|---|
| `docs/batch11/gemini-usage.XAI-2.jsonl` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `docs/batch11/gemini-usage.XAI-2.jsonl.outcomes.jsonl` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |

An admitted request counts even when it fails. This ticket has its own ledger and a cap of 40 requests (the batch's 240 are divided by the board writer across the tickets in flight); the seat may make up to 40 model calls and at most 200000 output tokens (thinking included) in 1500 seconds. Failover is off.

Host tools in `docs/batch11/tools/` are copies, byte for byte, of three scripts from the head of Seraphim pull request 13 (`cf5a853`), which is reviewed and not merged. `candidate-gate.mjs` is put in `scripts/` by `run-checks.sh` for its own run and removed after. Their digests are in `docs/batch11/README.md`.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/XAI-2-round-1
setsid nohup env -u PANTHEON_AGY_PYTHON bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Launch `run-seat.sh` with `env -u PANTHEON_AGY_PYTHON`, as above: the host's environment sets that variable, and this keeps the venv path that tickets of batch 10 ran. Issue each launch separately. Use short `tail` calls on the `.out` file and `cat` on the `.done` file; watch for `.done` with a monitor that also shows the heartbeat, not with a fixed wait. A missing `.done` is not a success.

Exit statuses of `run-seat.sh`: 2 a preflight refused (nothing spent); 3 the seat's own status; 4 required history missing; 5 less than 600 MB free; 7 fewer than 40 requests remain; 9 the free key probe was refused; 1 a transport failure was recorded. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. Exit statuses of `run-checks.sh`: 4 the candidate gate refused (no commit, a path outside the write cone, or an uncommitted change to a tracked file), in which case the suites are not run on the seat's tree and the gate's verdict is in `candidate-gate.json`; 5 a job was refused (disk floor); 1 a job failed or did not end. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing. Do not run `run-checks.sh` on a tree you did not get from `run-seat.sh` in this session.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 1500 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently under `run-detached.sh` (600 seconds each, a cap of 300 processes, a disk floor of 1024 MB, a heartbeat file next to each log). The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. After receipt review, push only if the branch has exactly one commit over the base and the commit touches only the paths in the write cone.

```bash
branch=batch11/XAI-2
[[ $(git branch --show-current) == "$branch" ]] &&
  git merge-base --is-ancestor "$base" "$branch" &&
  [[ $(git rev-list --count "$base..$branch") == 1 ]] &&
  git diff --quiet --no-renames "$base" "$branch" -- . \
    ':(exclude)seats/xai/adversarial-reviewer.md' ':(exclude)seats/xai/review_result.v1.json' ':(exclude)tests/xai-review-result.test.mjs' &&
  git push origin "$branch"
```

Issue the push once. Do not open a pull request.

## Source extraction

The ticket sections were generated from `node scripts/board.mjs status --json` at the base, selecting the ticket whose `key` is `XAI-2` and rendering its board fields directly. The source blocks are `git show 68106067bd103ee20ca8783e3266d30ae217c354:<path>` for: docs/plans/2026-11-24-xai-review-seat.md schemas/drafts/mandate_envelope.v1.json tests/schemas-ajv.test.mjs tests/lib/mini-schema.mjs pantheon/.agents/agents/pantheon-reviewer/agent.md.

## NOT_ESTABLISHED

- **Implementation within 40 calls.** The launcher uses the single-seat `fact-checker` fallback because it has no implementer role.
- **Whether the keepalive helps.** The base includes the gateway keepalive of EYE-D-GATEWAY-KEEPALIVE. Whether a request that thinks for more than 300 seconds now survives is not established for this ticket.
- **Live execution.** Proxy substitution, upstream availability, jail behaviour, setup timing, host checks and receipt packing remain unverified for this dispatch.
- **Write cone and pins.** The Git audit covers committed, staged, unstaged and newly visible untracked paths. It cannot establish what happened to ignored files, pre-existing untracked contents, or edits restored before exit.
- **Authority.** The ticket's text says nothing is built until The Eye answers EYE-D-XAI-SEAT. The board's record of that decision was made by a vote of three Claude sessions; the owner then accepted its five answers ("accept the five EYE-D-XAI-SEAT answers", relayed by the METR session, recorded as EYE-D-XAI-SEAT-ACCEPTED). The candidate is a draft: it activates nothing and calls no xAI endpoint.
- **Equality of two properties.** JSON Schema cannot compare the model asked for with the model served; the seat chooses how to express the rule (a reference check in the test, or a branch per allowed model) and says which. Whether the launcher (XAI-1) writes a result in this shape is not established: the two tickets are independent.
- **The builder role.** Not established for this ticket: that 16 tool calls, 40 requests and 200,000 output tokens suit it.
