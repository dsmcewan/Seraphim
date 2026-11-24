# Ticket 7, SCH-4-ENGAGEMENT-REF, round 1 dispatch: the receipts

Written 2026-11-24 by the board's writer. A record of what the host session's disk held after the recipe in `docs/dispatch/SCH-4-ENGAGEMENT-REF-round-1/` ran once (host `session_01Kw7DEeSZov4oZHzQvzihnt`, created by the Ophanim session on `env_018EvYCWEFM9S6s49Zz9L1yK`, clone depth 1000; base `f4f5c7bb4e687959a90413a90afb7795e360bb43`; recipe commit `4d0a78c1c084d4f3526efb486a9c3d2d6a00115c`). It is not an instruction to its reader.

## How these files reached the repository

As for ticket 6: the host packed its output directory and printed the base64 in 9 parts; the board writer read the bytes from the host's tool results, decoded them and checked the archive against the sha256 the host printed (archive `f693c704caff556042c37e372a459a24cdc0edf9009b99324949ea943b491a9b`, 97,096 bytes, equal). `host-run-outputs.txt` is what the host printed from its `.out` and `.done` files and its branch check and push, read from its tool results (not hash-checked). The two usage files are the batch ledger, now at `docs/batch10/` with **113 rows and 114 outcome lines**; the first 104 rows and 105 outcome lines equal the records committed before this dispatch. No key or token value is in any file: the host's scan found none, and the board writer's scan with the wider patterns (`sk-proj-`, `xai-`, `AIza`, `sk-` and 20 characters) found none.

| File | sha256 |
|---|---|
| `agy-install.log` | `25df2d1bf2473112049d82ba5c257bbfb7ab7d6a329af0a6e1ea1bf7f4699afd` |
| `agy-venv.log` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `check-environment.txt` | `1e6150b982252da0ed2c4fac3028e2e1be69d3f68e3edfa097ce21219de2c9d2` |
| `gateway-session.json` | `b7917cc8a5ee14f0b57daabe5b7a71603c0f957800ec8983658c2b4a2afb6bde` |
| `git-diff.txt` | `206ae1246ce93e6eab1b949b2c241c1746281aac842a308a58a5cc86e88074fa` |
| `git-status.txt` | `19b66e1941863f3197d72838e50191d698c3d27f8c3a76ec68e85e9e46a40358` |
| `host-run-outputs.txt` | `d9df7e2f0496cc506f56de4cacbceafa6119bace27ddac0cb560456293b63367` |
| `key-probe.json` | `7bee1892c8abf5d83de64809b49a84192075c2df6fa760e8f850797fdf68f121` |
| `launcher.log` | `b6bcf682391b12412b84fdf0df171c1c2c56e980b298a41166e49f97b0186245` |
| `new-outcomes.jsonl` | `d43d391e0121acfafa8b3f985563802f4071fe3b3ef5e2c373166422591b4d6f` |
| `npm-test-node22.log` | `7ec3cd465c621b0ad1aec0d372321f596bc38db6bf1a19b5270765c4ec79f772` |
| `npm-test-node24.log` | `6771a9b4c920334f3732d4f60e0fe7d67aa0602b5d7ce413685beafb44c579b6` |
| `progress.jsonl` | `b1f45f5f42663805762f9c7c6728d48736bddbd9a60fad25a5a304813513d913` |
| `response.md` | `39b7c6a261dbfc7466a8b124b7e563a9aa7a862c21c63e211110cc600be5c7e3` |
| `result.json` | `5032118ce2e1f298034558dc221fc515e5c8a3108d79ebe1dccfb8fea0967030` |
| `schema-fuzz-10000.log` | `8d2139745a01acac7a5bbae0f7a6ddac7f72fc34f7aca08aee4dcc61201e60de` |
| `ticket-tests.log` | `006ba1e3fb117ac13f9435e28f005856e0a85934130193a5bac76606779a3552` |
| `../gemini-usage.jsonl` (113 rows) | `7958309503dbecfe72fc40983e0c0cbd961b32e47834276a885805b944c839c9` |
| `../gemini-usage.jsonl.outcomes.jsonl` (114 lines) | `4b401981da67446faaac1aad17c4c7894fb9ebb721b7a5aa9f1174ceebc695c2` |

## What happened (UTC, 2026-11-24)

- 22:45 the host was created. Before anything ran, Ophanim and the host checked the five recipe files and both ledger files against the hashes in the go message (all equal). `run-seat.sh` printed `Batch requests already counted: 104 / 240`, did the history checks, **ran the free key probe (`key-probe.json`: HTTP 200, one token counted, nothing spent)**, built the venv in its scratch directory (the install log is non-empty and the venv path is the scratch one, so the host took the path of tickets 1 to 6, before the `PANTHEON_AGY_PYTHON` variable that was added at 22:47 could apply) and launched the seat at about 22:46:15 (role `fact-checker`, 40-call cap, 840-second limit, metered failover off).
- **9 model requests, 8 answered, 1 failed upstream, all 9 charged.** Request 1 (22:46:25): `PANTHEON_UPSTREAM_FAILED` after 130.4 s (the second failure form after ticket 2's 28 s one; not the 300 s cut). Request 2 (22:48:39): answered after **222.2 s** with 26,155 thinking tokens and 8,627 output tokens, 78 s short of the 300 s cut. Requests 3 to 9 took 3 to 31 s each. The seat made **7 tool calls** and finished in 434 s (`result.json`). The `served_model` of every answered request is `gemini-3.8-flash` although `gemini-3.7-flash` was requested (the same as tickets 1 and 6).
- The seat created branch `batch10/SCH-4-ENGAGEMENT-REF` and one commit, `c3da92353d71065e14c7fb2faddae4b0844e8231` ("Add audit record engagement references"), six files changed (131 insertions, 11 deletions), all in the write cone. The host's check found the branch one commit over the base touching only those six paths and pushed it once. No pull request from the host; the board writer opened draft PR **#9**.
- `run-seat.sh` printed `Transport failure recorded` and exited 1 (so `run-seat.sh.done` held `1`) although the seat exited 0 and left a result and a commit: the one failed request counts as a transport failure. The host read the whole output, judged that the seat itself had finished, and went on.
- The seat's completion packet is in `response.md`: tree sha256 `6d5618a6c041909bb5242365c3daeca116a6852443fff499426ce2226a64c4fc`; `provider_lab` GOOGLE; `model_id` withheld. Its result note says the six new tests failed on the base (9 failing tests in its first run) and then passed; Python `jsonschema` 4.26.0 was present, so no Python comparison was skipped; it lists two NOT_ESTABLISHED items and flags VAL-SCH4-SPLIT for re-pinning.
- `run-checks.sh` on the candidate tree, four jobs in parallel (exit 0): the ticket's two test files 15 of 15; `npm test` 301 and 337 pass on Node 22.23.5 and 24.22.3 (0 fail, 0 skipped); the 10,000-case fuzz 0 disagreements (audit record: 1,935 valid, 8,065 invalid; router allowlist: 1,223 valid, 8,777 invalid). There is no lint script in this repository (nothing to run).

## Cross-checks on the ledger (all hold)

113 rows; the first 104 and first 105 outcome lines equal the committed ones; the 9 new rows carry `used_before` 104 to 112 and `remaining_after` down to 127 (budget 240); 9 new outcomes, 8 with status 200 and one `PANTHEON_UPSTREAM_FAILED`, all charged. **Spend: 113 of the batch's 240** (ticket 1: 47, ticket 2: 26, ticket 3: 3, ticket 6: 28, ticket 7: 9).

## What this does and does not show

- The recipe worked for the fifth time, and the seat finished with a candidate on the first ticket that asked it to write code and tests since ticket 1.
- The host's checks show the candidate passes its own tests, the fuzz and both suites. They do not show the tests are the right tests: the independent validation is batch ticket 8, VAL-SCH4-SPLIT (not yet run; its brief is pinned to an older commit and has to be re-pinned to `c3da923`).
- A 54 KB brief did not stop the first request from being answered: the first request failed after 130 s, the second succeeded after 222 s. Whether the failed one was the proxy, the provider or something else is **not established**.
