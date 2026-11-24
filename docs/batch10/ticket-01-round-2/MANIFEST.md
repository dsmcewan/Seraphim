# Ticket 1, SHARED-CHECKER-FIX, round 2 dispatch: the receipts

Written 2026-11-24 by the board's writer. A record of what the host session's disk held after one run of `docs/dispatch/SHARED-CHECKER-FIX-round-2/run.sh` (host session `session_01Kw7DEgfgugmpuv2MKQch3e`, base `f4f5c7bb4e687959a90413a90afb7795e360bb43`). It is not an instruction to its reader.

## How these files reached the repository

The host cannot push (the brief allows one push, of a branch the seat did not make). At the board writer's request it packed its output directory with `tar | gzip` and printed the base64 in parts; the board writer read the bytes from the host session's tool results (not from its prose), decoded them, and compared every file with the sha256 the host computed on its own disk. All match. Two small files were not in the archives: `ticket-tests.log` (read from a tool result; its sha256 matches) and `response.md` (the host quoted it in its message; the 154 bytes were rebuilt from that quote and their sha256 matches the host's). `result.json` (1746 bytes, sha256 `42530582d91d58d3d2881d2da64b6153671594960db5be6e3f91f84b5c9ec929`) is recorded below by digest; see "result.json" at the end. No file here holds a key or token value (`grep` for `AIza`, `sk-` plus 20 characters, and `token/secret/bearer = 24+ characters` found nothing, on the host before packing and again here).

| File | Bytes | sha256 |
|---|---|---|
| `gateway-session.json` | 50175 | `1e5ad49862ea7ca1d60f0a11ad7a02ae44d1f257d09815077a929b05dae67842` |
| `launcher.log` | 87702 | `bd54154ffd40b8c6b2141a13598bc28e968bbadc82e44ddd895834af6ad98a96` |
| `npm-test-node22.log` | 75019 | `84d4cf197bd5d05732032644fcbfb9232d58a6e56d3b37286325b1072c27251e` |
| `npm-test-node24.log` | 34009 | `55ca9c7205f57258fc66a2bff1c54d49bf0b26c8467c9e7c40801b9018eb9d87` |
| `progress.jsonl` | 45682 | `c1c5037f7fde31dd9f54b86391d3c412f96d4562e357a45abad1c6893652ec38` |
| `response.md` | 154 | `33d89ca5d3dfa0b603b8aa5aa8cce7944d44b56bbfb6387b889eb2f3b43711b6` |
| `run.out` (the host's captured stdout of `run.sh`) | 12749 | `cdfe03f10a7dd70f515347e97d9128318e4a67b1b6119b8d7ce138d7dc02666d` |
| `schema-fuzz-10000.log` | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` (empty) |
| `ticket-tests.log` | 1347 | `8ffe6dd098ecabf2eee82d91987b95f0eedd7774636b3258e277c13ca8a79fdd` |
| `../gemini-usage.jsonl` (the batch ledger, 40 lines) | 38203 | `1ab0e559d04ca95af2d54e2a77d58953f1765da843cbec99242a862d20c4f4aa` |
| `../gemini-usage.jsonl.outcomes.jsonl` (41 lines; the same bytes as the seat directory's `relay-outcomes.jsonl`, not stored twice) | 22581 | `6202f30fdef87415d9bb778256b12a4bbea06476ab99ac8fa39a2d3b56cac9b8` |

## What happened, in order (UTC, 2026-11-24)

- 19:34:36 the host started `run.sh` in its foreground shell. It printed `Batch requests already counted: 0 / 240`, ran its preflight, and started the seat (role `fact-checker`, `--max-model-calls 40`, `--gemini-api-primary 240`, metered failover off).
- 19:34:52 to 19:38:36 the 40 model requests (one per row of the ledger). Every forwarded request: status 200, charged, answered; requested model `gemini-3.7-flash`, served model `gemini-3.8-flash`. One more request, the 23rd (19:37:25), was for `gemini-2.5-flash-lite`: the gateway refused it on the wire (`PANTHEON_MODEL_NOT_ALLOWED`, 403, never sent, never charged), from a different SDK session than the 40.
- The seat made 27 tool calls: 19 `run_command`, 7 `view_file`, 1 `search_directory`. All eight `view_file` and `search_directory` calls returned 12 to 36 characters (the files they named are thousands of characters long), so they gave the seat nothing; it read by `cat` through `run_command` instead. It read AGENTS.md's neighbours, the brief, `tests/lib/mini-schema.mjs`, `schemas/drafts/signed-bytes.mjs`, `tests/signed-bytes.test.mjs`, `tests/cross/jcs_bytes.py`, the fuzz script and `package.json`, and ran four small `node -e` probes (own-property behaviour of `__proto__`, `toString`, lone surrogates). It wrote no file.
- 19:37:15 (its 20th tool call) the seat ran `env -u NODE_PATH npm test`, which the brief told it to run. That run took until 19:39:19 (about 124 s). The seat then spent 7 further tool calls on `ps aux | grep node` and its final text was "Writing tests and implementation... waiting for current test run to finish.Waiting for background test suite to complete...Waiting for test run to finish.". The 40th model request went out at 19:38:36.
- 19:39:19 the seat stopped: `stop_reason StopReason.MAX_MODEL_CALLS_EXCEEDED`, 266.6 s, 1,336,298 tokens in the ledger's per-request totals. Launcher exit 0. No branch `batch10/SHARED-CHECKER-FIX`, no commit, no change to any tracked file (`git diff --stat` and `git stash list` empty; the only untracked paths were the dispatch files and the two usage files).
- 19:39:19 to 19:41:22 `run.sh` ran `npm test` on Node 22.23.5: 296 tests, 295 pass, 1 fail (`not ok 115`, the board replay test, 117 s). 19:41:22 to 19:43:45 on Node 24.22.1: 296 tests, 295 pass, 1 fail, the same test, 137 s (its log uses the spec reporter, not TAP). The ticket tests (`ticket-tests.log`) ran 5 of 5 passing: they are the five tests already in `tests/signed-bytes.test.mjs` at the base, because `tests/schemas-mini-schema-own.test.mjs` does not exist (the seat did not write it); the log shows only those five. This passing run says nothing about the fix.
- 19:43:45.9 `schema-fuzz-10000.log` was created (0 bytes) and `run.out` received its last write in the same second. Within seconds the host's shell was killed ("stopped by the user or by the app", exit 137). The fuzz never produced output; the final usage print of `run.sh` never ran. Why the shell was killed is **not established**: the host's own tool timeout was 600 s and the kill came about 549 s after `run.sh` started (19:34:36), so the 10-minute cap does not fit the timestamps; the host found no out-of-memory evidence (`free` 16 GB, nothing in `dmesg`).

## The 7 failing replay files (both Node versions)

All with status 2: `reflect-2-offered-2026-11-23` (packet commit `5b1472344c25023af43b90783c1157168929c7fb` is not a commit in the host's clone), `replay-offered-2026-11-23` (`739c10709434513bf5cca531fc91a529aa7e49ce`, same), `reflect-3-decision`, `reflect-3-offered`, `seats`, `seats-rationale` and `val-reflect2-round1` (tickets they depend on are not on the replayed board). Both named commits exist in this repository (`git cat-file -t` says commit), so the host's clone lacked history. This is the territory of BUG-REPLAY-BASE (ticket 10 in the batch), not of the seat's work.

## Cross-checks the board's writer ran on the ledger (all hold)

40 ledger rows, `request` 1 to 40 contiguous, `used_before + 1 == request`, last `remaining_after` 200, budget 240 on every row; 41 outcome rows, 40 forwarded and 1 refused; the ledger's `identity.seq` values equal the forwarded outcomes' `seq` values; every forwarded outcome charged and answered; the sum of the forwarded `total_token_count` is 1,336,298, equal to the figure in the seat's result; the gateway session reports `max_requests 40, received 41, admitted 40, outcomes 40, failed_after_charge []`. Spend: **40 of the batch's 240**.

## Not established

- Whether the seat can implement this ticket at all: it never wrote a line.
- Why the host's shell was killed at 19:43:45 to 19:43:50. One observation, not a finding: the owner sent the host session a message ("STATUS", 19:38:24, while `run.sh` was running) and the board writer's own foreground shell was later reported "stopped by the user or by the app" (exit 137) in the same way while a message from the owner arrived; whether an arriving message ends a foreground command is untested. A command run detached (`setsid nohup`) with its output in a file does not depend on the answer.
- Whether `gemini-3.8-flash` is a newer build served behind the `gemini-3.7-flash` name; both names are recorded as the receipts show them.
- Whether the full suite is green on a clone with full history (the host's clone lacked it).
