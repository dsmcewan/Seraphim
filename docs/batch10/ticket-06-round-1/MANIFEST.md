# Ticket 6, FED-2-STUDY, round 1 dispatch: the receipts

Written 2026-11-24 by the board's writer. A record of what the host session's disk held after the recipe in `docs/dispatch/FED-2-STUDY-round-1/` ran once (one host created by the Ophanim session on `env_018EvYCWEFM9S6s49Zz9L1yK`, clone depth 1000; its session id was not recorded in what the host printed; base `f4f5c7bb4e687959a90413a90afb7795e360bb43`). It is not an instruction to its reader.

## How these files reached the repository

As for tickets 1 to 3: the host packed its output directory and printed the base64 in 9 parts; the board writer read the bytes from the host's tool results, decoded them and checked the archive against the sha256 the host printed (archive `235aa086fb3a87d70fb011028f41637e11aa5674f8e4fa3b0f2ac39ac25c4923`, 99,131 bytes, equal). `host-run-outputs.txt` is what the host printed from its `.out` and `.done` files, read from its tool results (not hash-checked). The two usage files are the batch ledger, now at `docs/batch10/` with **104 rows and 105 outcome lines**; the first 76 rows and 77 outcome lines equal the records committed before this dispatch. No key or token value is in any file (the host's scan and the board writer's pattern scan found none).

| File | sha256 |
|---|---|
| `agy-install.log` | `9385c60a535137790c7d5a9f67ef0e4733266dda6f045310b6e5426c25310da3` |
| `agy-venv.log` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `check-environment.txt` | `f466d8ee122a7624e2475547422acf209552772ef90debccf996235f84d183bc` |
| `gateway-session.json` | `159639d9b04dac991c15e14b0fdfe02730d0b7f729d89e7688344d3c970aaa00` |
| `git-diff.txt` | `4c65f3cfac69b61a1cd91f60ed113e5988282b0b262a3a249e2fa7a1baaec6e8` |
| `git-status.txt` | `6ba2e80ae8db510c21d6e934510cd22c9d53453862ccc296a6055e22fbe42736` |
| `host-run-outputs.txt` | `6a4c368ff74cb54d960ab40cbf1018b853e6cbe59f58a2eed51a746d92591e27` |
| `launcher.log` | `25f7fb80a182c72e4020109f91e6bf5db1eaea9eb3a3cbdda001c832948b8129` |
| `new-outcomes.jsonl` | `2af5ec9e4f8e0f774de4c2f3af45786cc76abdc67338de807ae4970f645badc1` |
| `npm-test-node22.log` | `6bb3a1ddf975a9b819f29e4a025df422acea75aea00038fb68abca350b6b9c85` |
| `npm-test-node24.log` | `46929c33d14c1a5a7a01578b0fe63c07324902b3d6a0b7cfc09031493e08ea68` |
| `progress.jsonl` | `532ab1025d7c0b3148df0294886c7a2b536d43b5d1a44cfef0f60ccc6f6d46ea` |
| `response.md` | `9f1127bf49c9554b96999936760f6fb80b8d10e20e16be690d5baed15b2498eb` |
| `result.json` | `7293956162e02478ab0a1bbb1681f9ab0d6f0711124c18e35a9d34b1592b127a` |
| `ticket-tests.log` | `55ee6d1c7207f90bca2385b1a764945ff94c82b2a01b8b7d94ef67bd669d8258` |
| `validation/verify-quotes.py` | `9fa283fc4709ddadca9dfa036bd3ef8612d484d19c1c3a9fb851063638af79d7` |
| `validation/verify-quotes.json` | `8e3a80e3bc5d8bce85201aa83917ad1146be1830d7a7a4469a1c1c89b006cec9` |
| `../gemini-usage.jsonl` (104 rows) | `80e4b73acac21b0cd34d035a75b73fe686ce93f3d7737b8947a75e4d140bbf97` |
| `../gemini-usage.jsonl.outcomes.jsonl` (105 lines) | `05cbfb79cac92b1ad87ec20314eb9ffd1df328a4d9e7145f7605aea3d05a654f` |

## What happened (UTC, 2026-11-24)

- 22:19 the host was created; `run-seat.sh` printed `Batch requests already counted: 76 / 240`, did the history checks, probed `raw.githubusercontent.com` from the host, installed the agent SDK in a venv and launched the seat (role `fact-checker`, 40-call cap, 840-second limit, metered failover off). The key probe (the free `countTokens` call) is not in this recipe; the seat's first request was answered, so the key held.
- **28 model requests, all answered (status 200), 27 tool calls, no failure, 214 s in all** (`result.json`, `new-outcomes.jsonl`): the first request took 5.9 s, the longest 18.2 s, 207.5 s of request time in total; 1,030,369 prompt tokens (944,870 cached), 8,838 output, 13,455 thinking. Ticket 3's three silent requests (with a 79 KB brief) did not recur with this 28 KB brief; whether the size is the reason is **not established** (the ticket also differs).
- The seat created branch `batch10/FED-2-STUDY` and one commit, `30b9933808691c6e6cc8a1a7ea1c4c98b567f952` ("FED-2-STUDY: add federation study notes and claims"), five added files, 127 lines, all under `docs/research/federation-study/fed-2/`; the host's check found the branch one commit over the base touching only those five paths and pushed it once. No pull request from the host; the board writer opened draft PR **#8**.
- The seat's completion packet is in `response.md`: tree sha256 `a991884adfcfd43d5c3f33aa945407fddf85808b82aa54642ae0a64fb3b34d34`; `provider_lab` GOOGLE; `model_id` withheld.
- `run-checks.sh` on the candidate tree: `check-notes.mjs` PASS (exit 0); `npm test` 296 and 337 pass on Node 22.23.5 and 24.22.3 (exit 0, 0 fail, 0 skipped). There is no lint script in this repository (nothing to run).

## Cross-checks on the ledger (all hold)

104 rows; the first 76 and first 77 outcome lines equal the committed ones; the 28 new rows carry `used_before` 76 to 103 and `remaining_after` down to 136 (budget 240); 28 new outcomes, all status 200. **Spend: 104 of the batch's 240** (ticket 1: 47, ticket 2: 26, ticket 3: 3, ticket 6: 28).

## What this does and does not show

- The recipe worked for the fourth time and the seat finished: the first ticket on which a research seat returned a candidate.
- The host's checks show the notes have the right form (six fields per block, quotes of at most 25 words, `## The record` sections, 13 table rows). They do not show the notes are accurate: that was checked by the board writer in `VALIDATION.md` (12 of 13 quotes found on the page word for word; several verdicts overstate what the quote supports).
- The board writer fetched the pages again about ten minutes after the seat read them; `validation/verify-quotes.json` holds a short hash of each body fetched then, so a later reader can tell whether a page has changed.
