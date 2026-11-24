# Ticket 2, SCH-FIX-V11, round 1 dispatch: the receipts

Written 2026-11-24 by the board's writer. A record of what the host session's disk held after the recipe in `docs/dispatch/SCH-FIX-V11-round-1/` ran once (host `session_01Kw7DEgoGZqs6nV9UTqMhzN`, base `f4f5c7bb4e687959a90413a90afb7795e360bb43`, recipe commit `ced9079fd0c672bb47c22acce8cce71e0bca43a8`). It is not an instruction to its reader.

## How these files reached the repository

The host packed its output directory (`pack-receipts.sh`) and printed the base64 in 8 parts; the board writer read the bytes from the host's tool results, decoded them, and checked every part and the archive against the sha256 the host printed (archive `9c6874d10a48830dbcc4d3aa42501d23c104c6adeb7f96a5623ba6474c3f1825`, 86,931 bytes) and, for the ledger, against the host's own list. `host-run-outputs.txt` is the text the host printed from its three `.out` and `.done` files (read from its tool result, not hash-checked). The two usage files are the batch ledger, now at `docs/batch10/` with 73 rows and 74 outcome lines. No key or token value is in any file (the host's scan before packing and the board writer's pattern scan found none).

| File | sha256 |
|---|---|
| `agy-install.log` | `74961ad849f542f3de12fbdf7785024fca10c2bfeda42381e1c1b33958ed8f03` |
| `agy-venv.log` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `check-environment.txt` | `1b22eab3890aa320845daea5455aa334d44b2fcd85daef337abe6aa16711fc29` |
| `gateway-session.json` | `0d8830f63d1ae4387977ddc37e033b5d067a9127b4cc12da3def232e00ed3082` |
| `git-diff.txt` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `git-status.txt` | `7d637df2a0b67fcc0ffb11e28d5ee566d6b902c479d9185e2df489864796560f` |
| `host-run-outputs.txt` | `b25c05b2c04a1022bc434f8be595589affb956b9d5d6671b28f1bb13f4482d4f` |
| `launcher.log` | `de353d56efa3663bb07ce579e11528056b218bbde00e0b7235444be6dfdec4fc` |
| `new-outcomes.jsonl` | `fbe01059724a90548fd3fd2e845273370b88c442cf12cee824ba6322c31b1f0d` |
| `npm-test-node22.log` | `b68da4a89d2b6ff253bbbc06ec86d21609f1341528414d1293dc9d72496b6c33` |
| `npm-test-node24.log` | `48399e3a9f56da4e17a8db05f10904138296578a1b2b83752e5fc0751c34b324` |
| `progress.jsonl` | `7f8548ae432819d4aaa39f7375ee0101c89a6749470ea728669039fab7798a66` |
| `ticket-tests.log` | `dd0082d54c64056c83c4b99348bab9663632e5b57e37bb2f4d2ec11c463a2e97` |
| `../gemini-usage.jsonl` (73 rows) | `01d4cd018eead9b5763122496c8bb8b472fc1013ccd2609fb91f6710d3b1d00e` |
| `../gemini-usage.jsonl.outcomes.jsonl` (74 lines) | `847e996cda1d051c67e0a809d10b8b51468b9776362361e518cc62f930675068` |

## What happened (UTC, 2026-11-24)

- 21:07:24 the host was created with a clone depth of 1000; its seven file hashes had matched (checked by the Ophanim session before creation). `run-seat.sh` printed `Batch requests already counted: 47 / 240`, the history check passed, the agent venv was built, and the seat launched at 21:08:22 (role `fact-checker`, 40-call cap, 420-second limit, metered failover off).
- **26 model requests**, 21:08:23.9 to 21:14:54.4. Requests 1 to 25: status 200, charged, answered, requested `gemini-3.7-flash`, served `gemini-3.8-flash`; two were slow (request 18: 89.7 s, request 19: 55.3 s). **Request 26** (21:14:54, after 28.1 s): `PANTHEON_UPSTREAM_FAILED`, no status, charged, not answered. Gateway: `max_requests 40, received 26, admitted 26`, `failed_after_charge []`, session closed.
- The seat made **25 tool calls, all `run_command`, and wrote nothing**. Its calls were `git status`, `ls` and `cat` of the host's `note.md`, a `grep` of the brief, three python scripts reading the schema files, `grep -rn` of the repository for the decision names (`EYE-D-M4-STRICT`), `git log`, `git show` of two commits, `git log -S`, `grep -rn` for "six dimensions", "attenuat", "six", "route_policy" and "rp-" over `src/`, `tests/`, `schemas/` and `docs/`, and six `grep -n` of `schemas/drafts/README.md`. It never edited a file, ran a test or made a commit. `git-diff.txt` is empty, `git status` shows only the staged dispatch files, and no branch `batch10/SCH-FIX-V11` exists.
- 21:15:22 the fixed 420-second `timeout` ended the seat (exit 124). `result.json` was never written (`ENOENT`); `run-seat.sh` recorded "Transport failure recorded" because of request 26. The stop reason is unavailable. The seat's own 40-call cap was not reached (26 used).
- 21:15:2x to 21:18:3x `run-checks.sh` ran, **on the unchanged base tree** (the seat changed nothing): the ticket's test file 26 of 26; `npm test` on Node 22.23.5 and on Node 24.22.3, each 296 and 337 tests, all passing, exit 0. This is a baseline, not a result for the candidate: there is none.
- 21:18:39 `pack-receipts.sh`; the host skipped the push (no branch, nothing committed), opened no pull request, and sent one line per script to the board writer.

## Cross-checks the board writer ran on the ledger (all hold)

73 ledger rows; the first 47 and the first 48 outcome lines are byte for byte the records already committed; the 26 new rows carry `used_before` 47 to 72 and `remaining_after` 192 down to 167 (budget 240); 25 forwarded outcomes with status 200 and one `PANTHEON_UPSTREAM_FAILED` outcome, all 26 charged, 25 answered; `new-outcomes.jsonl` holds the 26 new outcome lines. **Spend: 73 of the batch's 240** (round 2 of ticket 1: 40, round 3 of ticket 1: 7, ticket 2: 26).

## What this does and does not show

- The recipe's checks and packing worked unchanged on a second ticket (detached scripts, `.done` markers, archive in 8 parts, one-line messages from the host).
- The seat did not do the task. Why is **not established**; what the receipts show is a seat running the launcher's `fact-checker` role that searched for facts for 390 seconds instead of writing the tests that the brief's plan tells it to write first, in spite of the plan's "read nothing" and "do not run `cat`" and the decisions' text being in the brief. Whether the 96 KB brief, the role, or the task is the cause was not tested.
- The 420-second limit ended the run with 14 of the 40 calls unused: the limit, not the call cap, was binding.
