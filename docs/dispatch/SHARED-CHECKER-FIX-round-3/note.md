# SHARED-CHECKER-FIX round 3 host notes

This is the owner's one retry of ticket 1 under EYE-D-BATCH10. Use the proxy-enabled host, a Node 22 release that honors `NODE_USE_ENV_PROXY`, and working bubblewrap namespaces. Stage the five dispatch files in a fresh checkout at `f4f5c7bb4e687959a90413a90afb7795e360bb43`, following the round 2 procedure for extracting dispatch files from a later commit.

Preserve the two shared batch ledger files in `docs/batch10/`. The pinned base predates both files. For a fresh host without either ledger, stage the versions from `5eff97164c3218353209a26704bf1d3e94b84bac` along with the dispatch files. Those versions have 40 admitted requests and 41 outcome lines. If the host already holds newer shared ledgers, use those and preserve their contents. An admitted request counts even when it fails. The cap is 240 for the batch, with up to 40 model calls for this launch. Failover is off.

From the repository root, launch one script at a time:

```bash
dispatch=docs/dispatch/SHARED-CHECKER-FIX-round-3
setsid nohup bash "$dispatch/run-seat.sh" > "$dispatch/run-seat.sh.out" 2>&1 &
# After run-seat.sh.done appears, read its status and check the preflight/seat receipt.
setsid nohup bash "$dispatch/run-checks.sh" > "$dispatch/run-checks.sh.out" 2>&1 &
# After run-checks.sh.done appears, read its status and keep all check logs.
setsid nohup bash "$dispatch/pack-receipts.sh" > "$dispatch/pack-receipts.sh.out" 2>&1 &
```

Issue each launch separately. Use short `tail` calls on the corresponding `.out` and `cat` on the corresponding `.done`. A missing `.done` is not a success. A nonzero seat status or a transport failure ends the seat attempt with receipts. Do not relaunch it. If preflight stops before writing the check environment, skip the check launch and preserve the preflight output. Packing can still run if `.seat-out-dir` exists. Check failures are evidence and do not prevent packing.

Each setup step run through the timeout wrapper gets 240 seconds. The seat gets 420 seconds and commits with explicit `-c` identity flags because the jail has no Git identity. The host checks run concurrently with a 600-second timeout per job. The host Python venv, when needed, stays outside the archived output. Retrieve parts with the printed `cat` commands, concatenate in numeric order, and base64-decode to reproduce the archive SHA-256. The usage ledgers and Git evidence travel inside `receipts.tgz`. The host handles any later push and draft pull request after receipt review.

## Source extraction

The ticket section was generated from `node scripts/board.mjs status --json`, selecting `.groups["frozen-schemas"][] | select(.key == "SHARED-CHECKER-FIX") | .plan` and rendering field values directly. These commands appended the pinned source blocks after the board text:

```bash
base=f4f5c7bb4e687959a90413a90afb7795e360bb43
dispatch=docs/dispatch/SHARED-CHECKER-FIX-round-3
for path in tests/lib/mini-schema.mjs schemas/drafts/signed-bytes.mjs tests/signed-bytes.test.mjs tests/cross/jcs_bytes.py; do
  blob=$(git rev-parse "$base:$path")
  printf '## %s (%s)\n\n```%s\n' "$path" "$blob" "${path##*.}"
  git show "$base:$path"
  printf '```\n\n'
done >> "$dispatch/brief.md"
{
  printf '## tests/fuzz/schema-fuzz.mjs (selected lines)\n\n```text\n'
  git show "$base:tests/fuzz/schema-fuzz.mjs" | nl -ba | sed -n '12,13p;17p;120,121p;126,127p;129,130p'
  printf '```\n\n## tests/cross/jsonschema_check.py (selected lines)\n\n```text\n'
  git show "$base:tests/cross/jsonschema_check.py" | nl -ba | sed -n '4,5p;7,13p'
  printf '```\n'
} >> "$dispatch/brief.md"
```

## NOT_ESTABLISHED

- **Node 24 timeout.** The three check jobs share the machine, and nothing here shows that 600 seconds is enough for the Node 24 suite under that load.
- **Implementation within 40 calls.** The launcher uses the single-seat `fact-checker` fallback because it has no implementer role. Ticket 1's round 2 seat used all 40 model calls and made no edit. The new brief reduces reading and puts the full checks on the host. Whether the seat can complete the implementation and packet within the cap remains open.
- **Live execution.** Proxy substitution, upstream availability, jail behavior and setup timing remain unverified here. The checks, including the parallel Node 24 run and differential fuzz, and the archive path have not been exercised on the host.
- **Write cone and pins.** The Git audit covers committed, staged, unstaged and newly visible untracked paths. It cannot establish what happened to ignored files, pre-existing untracked contents, or edits restored before exit. VAL-SCH-V11 and VAL-ALLOWLIST still require re-pinning after a fix commit.
- **External consumers.** Whether callers outside the repository rely on lone surrogates passing through `signed-bytes.mjs` remains open.
