# Ticket 3, ALLOWLIST-FIX-V1, round 1 dispatch: the receipts

Written 2026-11-24 by the board's writer. A record of what the host session's disk held after the recipe in `docs/dispatch/ALLOWLIST-FIX-V1-round-1/` ran once (host `session_01Kw7DEg2GP2ZUkTzNRYH8Hq`, base `f4f5c7bb4e687959a90413a90afb7795e360bb43`, recipe commit `b247f17d8b5f2614211546b7ba41c7469871cb0d`). It is not an instruction to its reader.

## How these files reached the repository

As for tickets 1 and 2: the host packed its output directory and printed the base64 in 8 parts; the board writer read the bytes from the host's tool results, decoded them and checked every part and the archive against the sha256 the host printed (archive `daa6a0b15374cd6076563dd1d7387f683d946024cf11d8082d64554b351a4abc`, 82,263 bytes). `host-run-outputs.txt` is what the host printed from its three `.out` and `.done` files (read from its tool result, not hash-checked). The two usage files are the batch ledger, now at `docs/batch10/` with 76 rows and 77 outcome lines. No key or token value is in any file (the host's scan and the board writer's pattern scan found none).

| File | sha256 |
|---|---|
| `agy-install.log` | `c73144529a25f06ecae69c2a51eff4c412a84e2569f553af8af7a29c9cd06ce3` |
| `agy-venv.log` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `check-environment.txt` | `adce255413b7cd088e7c1c6ffea8ef8c5d6cb8e37371825c172d75857f9de9f0` |
| `gateway-session.json` | `4b712337b37211ead3de2fbd1326a3f6e9e3c11433e7bc39f982e6b8757fafaa` |
| `git-diff.txt` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `git-status.txt` | `9e824a11d7618890f39df48ef7302512c1b77518a1cce7f98d3c7d3995b6046e` |
| `host-run-outputs.txt` | `ef331ee049b99936f3bc207205be644f7ace4885480f07b3013cecedd538a3e4` |
| `launcher.log` | `aebfbad441504e86f89af6da6392140ed46aaceb1182d06817d7c2fece6c3f74` |
| `new-outcomes.jsonl` | `505e94ba71c04803a1e5648d3acbcc1265ccc70ffbd43358368d35d3525c7ac3` |
| `npm-test-node22.log` | `213ba7c5b68154ff2a37d5e09556bae3d186d55fcb327f63d8f1840ca170351d` |
| `npm-test-node24.log` | `3c4a8cccc80a739fb33c85d6ed3e1058731c3f12524dc3513d69e37ebdde1bb8` |
| `outside-checks-after.log` | `c8a29dee76ac1b9055d57a93c09506e1b2e31eb47ace52b589a8a6cd6638001c` |
| `outside-checks-before.log` | `7a303f0229a2fe3c4fc1e357a500e3281912a1aa22de4abc945bdea28e1c0633` |
| `progress.jsonl` | `16d55097db710a8e2c13f519a25be2aab1923660fcce51bd0410deda7c4baa6f` |
| `ticket-tests.log` | `5c039875e6622e06de3a7b0e582b782d9cb10aa33319c840ab6640c4dc274600` |
| `../gemini-usage.jsonl` (76 rows) | `abaa3ea2a72f6d12bda17bcc15cd7fbca67752864829ab593c82b41d3680e6d4` |
| `../gemini-usage.jsonl.outcomes.jsonl` (77 lines) | `435462acf995dc143ed13554f7ac095c3419e122a36228b7727ea4e2615e171f` |

## What happened (UTC, 2026-11-24)

- 21:33 the host was created (clone depth 1000); the seven file hashes matched (checked by the Ophanim session). `run-seat.sh` printed `Batch requests already counted: 73 / 240`, ran the **before-check of two test files outside the write cone** (exit 0; 8 tests pass), the history checks, and launched the seat at 21:34:06 (role `fact-checker`, 40-call cap, **840-second** limit, metered failover off).
- **3 model requests, none answered, all charged.** Request 1 (21:34:07): forwarded, status **502** after 300.5 s. Request 2 (21:39:11): forwarded, status **502** after 300.4 s. Request 3 (21:44:18): `PANTHEON_UPSTREAM_FAILED` after 226.9 s. The seat made **0 tool calls, 0 text and 0 thinking output** (`progress.jsonl` holds only heartbeats and starts); nothing was written. Gateway: `max_requests 40, received 3`.
- 21:48:xx the 840-second limit ended the seat (exit 124); `result.json` was never written; `run-seat.sh` recorded "Transport failure recorded". No branch, no commit, `git-diff.txt` empty.
- `run-checks.sh` ran on the **unchanged base tree** (a baseline, not a result): the ticket's test file 10 of 10; the two outside-cone files again, 8 of 8; `npm test` 296 and 337 passing on Node 22.23.5 and on Node 24.22.3; all exit 0.
- `pack-receipts.sh` ran; the host skipped the push (no branch) and opened no pull request.

## Cross-checks on the ledger (all hold)

76 rows; the first 73 and the first 74 outcome lines equal the records already committed; the 3 new rows carry `used_before` 73 to 75 and `remaining_after` 166 down to 164 (budget 240); 3 new outcomes, all charged, none answered. **Spend: 76 of the batch's 240** (ticket 1: 47, ticket 2: 26, ticket 3: 3).

## What this does and does not show

- This is not the seat refusing or misreading the task, as ticket 2's was: the seat produced no output at all. The first request, carrying the 79 KB brief, waited 300 s for a response and was cut at 300 s by the network path (the cut the launcher's own notes describe: a connection that carries no bytes for about 300 s); the second did the same; the third failed at 227 s. Whether the model was thinking silently for those 300 s, or the upstream was unavailable, is **not established**. What the earlier tickets show is that the first request is the long one: ticket 1's first request (round 3, a 16 KB brief) took 159.5 s with 21,041 thinking tokens, ticket 2's took 20.7 s with 2,972, and every later request on both took under 100 s. A first request that thinks for twice as long as ticket 1's would be cut at 300 s; three in a row is consistent with a heavier task (six tests, one of them a hash-chained log) and not proved.
- The recipe worked for the third time (staging, the before-check, the detached scripts, the receipts); the checks ran on the base and were green.
- The before-check and after-check of the two outside files worked as designed and are a baseline: 8 of 8 each time.
