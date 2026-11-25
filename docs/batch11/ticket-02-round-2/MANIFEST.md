# Ticket 2 of 10: ALLOWLIST-FIX-V1, round 2 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `1e36cd3da7f34b63db0f29118d40166348a074a7` (`docs/dispatch/ALLOWLIST-FIX-V1-round-2/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEddboqcxkHaFsS9cen` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session), one of three hosts of wave A |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 14 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 13 tool calls, 410.06 s; **one commit** `270d800242b5cc62fbf570be507981d37cdf0b51` on `batch11/ALLOWLIST-FIX-V1`, four files, all in the cone, pushed by the host once |
| Requests | 14, all answered (status 200), none failed after charge. Request 1: 232.5 s, 31,396 thinking tokens; the rest 2.8 to 37 s. Totals in `result.json`: 44,229 thinking and 12,303 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, four paths, all in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests: 16 tests, 15 pass, 0 fail, 1 skipped; `npm test` Node 22.23.5: 310 + 337, 309 + 337 pass, 1 skipped; Node 24.22.3: the same |
| Board writer's reproduction | worktree at the candidate: the test file gives 15 pass, 0 fail, 1 skipped; with the base versions of `allowlist.mjs`, `router_allowlist.v1.json` and `README.md` under the candidate's tests, **5 new tests fail** (agreement_ref of spaces; signature not 128 lower-case hex; port 0 and host over 253 characters; AL1 amendment chain; AL3 shared destination host) and 10 pass, 1 skipped |
| Archive | `receipts.tgz` 93,904 bytes, sha256 `fa74936867c2a53758a278fe9c9d966bc61c85ae3b4b13079cdb26f950572b0c`, 9 base64 parts; the board writer reassembled it from the host's printed output (dropping the `sha256sum` line the host printed after the last part) and the digest equals the host's |
| Pack script | the recipe's `pack-receipts.sh` stopped with exit 2 (a fault of the recipe, B11-11, not a key hit); the host packed with `pack-receipts-hostfix.sh`, a copy whose only change is the ledger basenames, labelled as such |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket2` exit 0 ("clean; kept 0 changed file(s) and 16 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.ALLOWLIST-FIX-V1.jsonl` (14 rows, sha256 `4170cfb4a50062028136a0629ff8bdea110742604e91d33f10a74a90bbbaa001`) and `.outcomes.jsonl` (14 lines, `5e738199aa4254716ee34749c5c09299bfc9cae553fbd01b322bc552b04e65ef`), copied from the receipts |
| Draft pull request | Seraphim#15 (draft, not for merge), opened by the board writer |

## Against the ticket

The measure: "npm test green; each of Codex's round 1 reproductions is a named test that fails before its fix". Five of the six reproductions are named tests that fail on the base source and pass on the candidate. The sixth (AL1's rollback through the gate's hash-chained log) is a test skipped with `NOT_ESTABLISHED`: it needs `proposals/acceptance-gate/gate.mjs`, outside the write cone, as the plan told the seat to report. One existing test's helper was changed (`d.labs = [d.labs[0]]`) so the new shared-host rule does not refuse its fixture. Validation by Codex (VAL-ALLOWLIST round 2) has not run; VAL-ALLOWLIST's brief needs re-pinning to this commit.
