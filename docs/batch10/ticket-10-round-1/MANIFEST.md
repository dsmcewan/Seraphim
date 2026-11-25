# Ticket 10, BUG-REPLAY-BASE, round 1 dispatch: the receipts

Written 2026-11-25 by the board's writer. A record of what the host session's disk held after the recipe in `docs/dispatch/BUG-REPLAY-BASE-round-1/` ran once (host `session_01Kw7DEezbdmEq1j7FrL27mc`, created by the Ophanim session on `env_018EvYCWEFM9S6s49Zz9L1yK`, clone depth 1000; base `f4f5c7bb4e687959a90413a90afb7795e360bb43`; recipe commit `5f71c4fa77fb4febe870f8f7fbc181e12fcdcf6f`). It is not an instruction to its reader.

## How these files reached the repository

As for tickets 6, 7 and 9: the host packed its output directory and printed the base64 (2 parts, 21,116 bytes); the board writer decoded it and checked the archive against the sha256 the host reported in its message (archive `4c819080c8724208b90cc2c383260eb2f0416d87cb39f23c5db64734c0dba74d`, equal). `host-run-outputs.txt` is what the host printed from `run-seat.sh.out` and `.done` and from `pack-receipts.sh`, read from its tool results (not hash-checked). The two usage files are the batch ledger, now at `docs/batch10/` with **126 rows and 127 outcome lines**; the first 120 rows and 121 outcome lines equal the records committed before this dispatch. No key or token value is in any file: the host's scan and the board writer's wider scan (`sk-proj-`, `xai-`, `AIza`, `sk-` and 20 characters) found none. **There is no `response.md`, no `npm-test-*.log` and no `ticket-tests.log`:** the seat produced no result note, and the host stopped at the seat's exit status 3 (as its instructions say) and packed the receipts without running `run-checks.sh`. The board writer then asked it to run the checks, **a mistake** (the seat's edit recurses, below): `run-checks.sh` ended with `.done` 124, every job killed by its 600-second timeout, and the host reported about 1,025 `board-replay` processes and about 1,060 `/tmp/board-replay-*` clones alive on its machine (disk 32 GB used, 38 GB free) before it killed them all and deleted the clones; nothing was repacked (the archive above stands) and **no check result was obtained**.

| File | sha256 |
|---|---|
| `agy-install.log` | `d5714c60e6149b443bfdc9f3e4a488892693ba1cb51595e4844b404aed4d8ffd` |
| `agy-venv.log` | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `check-environment.txt` | `9b58c1d2c9fe5e95c188068db64749613a5ef567991203d16c20769bc7069255` |
| `gateway-session.json` | `561eedddad43c8ff995a44bc732ea9104902ff677b7eccc8b0a956806a3c7b7d` |
| `git-diff.txt` | `8fc9b8d86a9ad05309202fb7a2303c95e1e45f0467a51dba3c8d27af65b50716` |
| `git-status.txt` | `eba434e31027c7abe2771a845cc637b75837167e368b0f275563dd8fab230da2` |
| `host-run-outputs.txt` | `110f824b4e4b83315ead72d9357efb8f9c451391bc29bdfc27bee3708c086676` |
| `key-probe.json` | `7bee1892c8abf5d83de64809b49a84192075c2df6fa760e8f850797fdf68f121` |
| `launcher.log` | `99810675422a96cf384874c6025b73d09cd5ad751f08f2d80b0f2e7ca1a718be` |
| `new-outcomes.jsonl` | `cb1e7384537a4251600b57c02e0038e785f80b520c7b6773250153ec0c6f8821` |
| `progress.jsonl` | `6b4939f1680d00639bf0b8791c39530feda67438280f077123483dfb1e6ffadf` |
| `result.json` | `cae411f581bc5cb213c725cdc5db69af031ad9b82ca28cee57bb327fe24ac251` |
| `../gemini-usage.jsonl` (126 rows) | `ce7051c01c4501714b75a533de493f02174e704bb66d4405c358fb27a3697300` |
| `../gemini-usage.jsonl.outcomes.jsonl` (127 lines) | `1d7dff54564f0148968ba01f63620ebbb2615646ad9c26d0b55a5d44ecc77fbf` |

## What happened (UTC, 2026-11-24 and 25)

- 23:55 the host was created. Ophanim and the host checked the five recipe files and both ledger files against the hashes in the go message (all equal). `run-seat.sh`, launched with `env -u PANTHEON_AGY_PYTHON`, printed `Batch requests already counted: 120 / 240`, did the history checks, ran the free key probe (`key-probe.json`: HTTP 200, nothing spent), built the venv in its scratch directory and launched the seat at 23:56:04 (role `fact-checker`, 40-call cap, 60 tool calls, **the seat's own timeout 900 s inside the outer 840-second limit**, metered failover off).
- **6 model requests, 5 answered, 1 failed with a 502, all 6 charged** (`new-outcomes.jsonl`). Request 1 (23:56:04): forwarded, **502 after 300.2 s** (the proxy's silent-connection cut: the same 300-second cut that ended two of ticket 3's requests). The SDK retried after 4 s: request 2 (00:01:08) was **answered after 276.7 s with 38,328 thinking tokens** (23 s short of the cut), prompt 10,915 tokens (the smallest of the batch). Requests 3 to 6 took 2 to 38 s.
- The seat made **4 tool calls** (progress events): at 581 s it wrote the new test file (a whole-file `cat >`), at 585 s it ran the quick tests (`--test-name-pattern='^base:'`, as the plan says), at 624 s it rewrote the file, and at 630 s it started `node --test tests/board-replay.test.mjs` with `WaitMsBeforeAsync` 400000: the long replay run the plan tells it to run once at the end. **At 773.8 s the harness process was killed (`exited with code -9`)** while that command was still running (the replay run alone takes about 130 to 180 s, so it had been running about 140 s). `result.json` holds `ok: false` and that error; no result note, no commit, no branch.
- Seat exit status **3** (not 124: the outer 840-second `timeout` did not fire; the seat's own limit is 900 s and was not reached either). `run-seat.sh` printed `Transport failure recorded`. What sent the SIGKILL is **not established** (candidates: memory pressure while the replay test spawns its many board imports inside the seat's jail; a limit of the harness that this log does not name).
- The seat left `tests/board-replay.test.mjs` modified and uncommitted in the host's workspace: 135 insertions, 12 deletions (`git-diff.txt`). Nothing outside the write cone changed (`git-status.txt`). Nothing was pushed (no branch, no commit).

## Cross-checks on the ledger (all hold)

126 rows; the first 120 and first 121 outcome lines equal the committed ones; the 6 new rows carry `used_before` 120 to 125 and `remaining_after` down to 114 (budget 240); 6 new outcomes, 5 with status 200 and one 502, all charged. **Spend: 126 of the batch's 240** (ticket 1: 47, ticket 2: 26, ticket 3: 3, ticket 6: 28, ticket 7: 9, ticket 9: 7, ticket 10: 6).

## What this does and does not show

- **The seat did not finish and returned no candidate.** What it left is a partial, uncommitted edit of the one write-cone file; the board writer ran it separately (`REPRODUCTION.md`) and it is not a candidate: it was never committed, never checked by the host and not reviewed.
- The first request failed at the proxy's 300-second cut on the smallest brief of the batch, so brief size does not explain the failures: thinking length does (38,328 thinking tokens in the next request took 276.7 s). `docs/batch10/research-timeouts.md` sets the batch's seven dispatches side by side.
