# Ticket 1, SHARED-CHECKER-FIX, round 3 dispatch (the owner's one retry): the receipts

Written 2026-11-24 by the board's writer. A record of what the host session's disk held after the recipe in `docs/dispatch/SHARED-CHECKER-FIX-round-3/` ran once (host `session_01Kw7DEdAxBRtGAboByJewNJ`, base `f4f5c7bb4e687959a90413a90afb7795e360bb43`, recipe commit `9322a98242c59429a3e5026cc3bbc20366aaa0d1`). It is not an instruction to its reader.

## How these files reached the repository

The host packed its output directory (`pack-receipts.sh`) and printed the base64 in 8 parts of at most 15,000 characters; the board writer read the bytes from the host's tool results, decoded them, and checked every part and the archive against the sha256 the host printed (archive `6ec76a3889fbd551755549cc3639101bce47ce8b4cd3593487241b3eab2824c2`, 87,118 bytes) and every file against the host's own list. All equal. `host-run-outputs.txt` is the text the host printed from its three `.out` and `.done` files, read from its tool result (not hash-checked). The two usage files are the batch ledger, now at `docs/batch10/` with 47 rows and 48 outcome lines. No key or token value is in any file (the host's scan before packing found none; the board writer's own pattern scan of round 2's files and the host's scan cover these).

| File | sha256 |
|---|---|
| `agy-install.log` | `1d8d650c7ecc312c5cab48e092a99fc33e933e1834ee19df3cfb9acc5747152d` |
| `agy-venv.log` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `check-environment.txt` | `4c0e12e71c86b6ed0f2ed42ca5f615174d4082fbc2287c055d1e6005af5b714b` |
| `gateway-session.json` | `7dd9ac26ab868341c012314dbdf2d06de20d156d28a78896ff8e3922b76f5781` |
| `git-diff.txt` | `76af5ce53544e452c4f6514e276b5c3408fe3447c92a616f64c5726430afa410` |
| `git-status.txt` | `b99687715d3eba406b6205b1f564990db7503a0481723ddebb501a8215d0b176` |
| `host-run-outputs.txt` | `96081a8650ae82b4f9876634798ac292dbab2dfbeed15e8f556354a58941aeaf` |
| `launcher.log` | `65ff9831673d477e7ed9b0930589afdc10f3066cea75cc70701a4eb9988e86f3` |
| `new-outcomes.jsonl` | `c385e61577b9f5e05292cacae73865fcfed09e64e9e50efee14acd787ca27abe` |
| `npm-test-node22.log` | `9f9813d2559fd50008113655aa09c9016d13df27797f7c8f5636a8ee1e054fcd` |
| `npm-test-node24.log` | `970d11f9f68a740ad6400e9a00efe63f903fce6f8d0ec9f42688343601aef2fe` |
| `progress.jsonl` | `e4f6007846606a31af72d47394b708883575f41622b7e4984159ed703e379b9a` |
| `response.md` | `420e33da470384b3f15037fce0f803165f14fcbd3e0066a3db584dbd90ee4b14` |
| `result.json` | `29e5fa998fb349d9dabab9c0260b3d182888292b052bb5be0e46adb7d3ce12c8` |
| `schema-fuzz-10000.log` | `fe497ffbc2b179ee9b5838caf6c90528ba7f53bcd4e9b06d23a6db1ee7426ed7` |
| `ticket-tests.log` | `9087792c3675b5ad715c21b191386ec72e8a8f2779344b3aa0b2e38d6f76faf7` |
| `../gemini-usage.jsonl` (47 rows) | `fd0997573d1c500249a38299612307048bd5016d6d900a79f0520d6feecf40e9` |
| `../gemini-usage.jsonl.outcomes.jsonl` (48 lines) | `2eb6dfc98c19556339e5539309c69f6fb2e759338f26c818c9c9edbc0256c378` |

## What happened (UTC, 2026-11-24)

- 20:22:25 the host was created by the Ophanim session on `env_018EvYCWEFM9S6s49Zz9L1yK` with a clone depth of 1000. The five dispatch files and the two ledger files were extracted from the recipe commit; all seven sha256 matched the digests the board writer sent.
- 20:22:44 `run-seat.sh` started (detached). Its preflight printed `Batch requests already counted: 40 / 240`, `is-shallow-repository false`, the three history commits present (`5b14723`, `739c107`, `0676e71`), Node 24.22.3 at `/opt/node24/bin/node`, then built the agent venv and installed `google-antigravity==0.1.24`.
- 20:23:02 the seat launched (role `fact-checker`, `--max-model-calls 40`, `--gemini-api-primary 240`, metered failover off, 420 s limit). Model requests 20:23:03.7 to 20:26:49.3: **7**, every one status 200, charged, answered; requested model `gemini-3.7-flash`, served model `gemini-3.8-flash`; 286,104 tokens in all. The seat made 6 tool calls in 241.5 s. The gateway: `max_requests 40, received 7, admitted 7, refused 0, failed_after_charge []`.
- 20:27:05 the seat ended: launcher exit 0, `stop_reason StopReason.UNSPECIFIED` (not the call cap). One commit `1a610bbd980a2e222978ae2ee97d61cd961eeb8f` on `batch10/SHARED-CHECKER-FIX` (author "Seraphim batch10 seat", from the explicit `-c` identity flags), 4 files, 121 insertions and 4 deletions: `tests/lib/mini-schema.mjs` (own-property lookups for `required` and `properties`), `schemas/drafts/signed-bytes.mjs` (lone-surrogate refusal in `canonical()` for values and keys, and in the signature field in `signedBytes()`), a new `tests/schemas-mini-schema-own.test.mjs` (77 lines) and 35 lines added to `tests/signed-bytes.test.mjs`. "Changed paths outside the write cone": none. The seat's own final note and a completion packet are in `result.json` (`text`).
- 20:27:10 to 20:30:54 `run-checks.sh`, four jobs in parallel, all exit 0: the ticket's two test files, 9 tests, 9 pass; `npm test` on Node 22.23.5, 300 tests (first stage) and 337 (second stage), all pass; on Node 24.22.3 the same; the 10,000-case fuzz on both schemas it covers, 0 disagreements. These are the host's runs, not a validation (the host and the seat are not the validator).
- 20:30:58 `pack-receipts.sh` (scan clean, archive, 8 parts); 20:31:16 the host pushed `batch10/SHARED-CHECKER-FIX` once (new branch on origin). The branch's one commit and its diff against the base were fetched by the board writer: the diff is byte for byte the host's `git-diff.txt`.

## Cross-checks the board writer ran on the ledger (all hold)

47 ledger rows; the first 40 and the first 41 outcome lines are byte for byte the round-2 records; the 7 new rows carry `used_before` 40 to 46 and `remaining_after` 199 down to 193 (budget 240 on every row); every ledger `identity.seq` equals a forwarded outcome's `seq`; 47 forwarded outcomes and 1 refused (the round-2 refusal); the 7 new outcomes equal `new-outcomes.jsonl`; the new token total, 286,104, equals the seat's `usage.total_token_count`. The `request` field restarts at 1 in a new seat session (rows 41 to 47 read `request` 1 to 7); the batch count is `used_before` and `remaining_after`. **Spend: 47 of the batch's 240.**

## Not established

- That the candidate is correct: nothing here is a validation. Codex's validation is a separate record (`docs/validation-results/SHARED-CHECKER-FIX-gate-round-1/`).
- Whether `gemini-3.8-flash` is a newer build served behind the `gemini-3.7-flash` name; both are recorded as the receipts show them.
- Whether consumers outside the repository rely on lone surrogates passing the canonicalizer (the ticket's own NOT_ESTABLISHED).
- The cause of the two shell kills in round 2 (the detached scripts of round 3 were not killed, and no owner message arrived mid-run, so the observation neither supports nor refutes the candidate causes).
