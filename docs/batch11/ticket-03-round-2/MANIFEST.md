# Ticket 3 of 10: BUG-REPLAY-BASE, round 2 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `1e36cd3da7f34b63db0f29118d40166348a074a7` (`docs/dispatch/BUG-REPLAY-BASE-round-2/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEgz5CVgTB5MkFYutUu` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session), one of three hosts of wave A |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 8 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 6 tool calls, 558.47 s; **one commit** `1fb3b00b7ced009420e2175e8be6abdba12611fe` on `batch11/BUG-REPLAY-BASE`, one file (`tests/board-replay.test.mjs`, +101, -8), in the cone, pushed by the host once |
| Requests | 8, all answered (status 200), none failed after charge. Request 1: 284.6 s, 39,430 thinking tokens (under 300 s: not a test of the keepalive); the rest 2.8 to 30 s. Totals in `result.json`: 42,995 thinking and 6,965 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, one path, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit **1**) | ticket tests: 6 tests, 5 pass, **1 fail**; `npm test` Node 22.23.5: first stage 307 tests, 306 pass, **1 fail** (the second stage did not run, `&&`); Node 24.22.3: the same. The one failure in all three: the seat's own test "base: a clone made with --depth 1 reports the missing base in one sentence and does not fail the suite for an unrelated reason" (`shallow clone should have no reachable base`, expected null, actual the clone's own HEAD `1fb3b00…`) |
| Board writer's reproduction | worktree at the candidate: with a **detached HEAD** the two `base:` tests pass 2 of 2; the same commit on a **named branch** gives 1 pass, 1 fail with the host's assertion. The test depends on HEAD being detached (B11-14) |
| Archive | `receipts.tgz` 46,839 bytes, sha256 `3fa696f7212e44ee8df8ce739cfce8d2163690f20418c8b6295cb0fa99b2d04a`, 5 base64 parts; reassembled from the host's printed output by the board writer (dropping the `sha256sum` line printed after the last part), digest equal to the host's |
| Pack script | the recipe's `pack-receipts.sh` stopped with exit 2 (the recipe's fault, B11-11, not a key hit); the host packed with `pack-receipts-hostfix.sh` (sha256 `52116b45…476eba`, a copy whose only changes are the ledger basenames and its own name in the trap), labelled as such |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket3` exit 0 ("clean; kept 0 changed file(s) and 17 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.BUG-REPLAY-BASE.jsonl` (8 rows) and `.outcomes.jsonl` (8 lines), copied from the receipts |
| Draft pull request | Seraphim#16 (draft, not for merge), opened by the board writer |

## Against the ticket

The measure is "npm test green on Node 22 and 24" and the ticket's tests. **Not met**: the candidate's own new test fails once the repository is on a named branch, on the host in three jobs and in the board writer's reproduction. The seat's own test runs happened on the host checkout's detached HEAD, where the test passes; the receipts do not keep what those runs printed, so what the seat saw is not established. The seat then ran `git checkout -b` and committed. The ticket's other tests pass (5 of 6 in the host's ticket-test run). VAL-REFLECT-2's brief would need re-pinning to a fix commit; there is none to validate.
