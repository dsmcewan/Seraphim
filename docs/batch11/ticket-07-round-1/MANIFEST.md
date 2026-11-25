# Ticket 7 of 10: NAV-1, round 1 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `226e8d6ee76656384533cd2377cd181d0694c03c` (`docs/dispatch/NAV-1-round-1/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEfW8eqVoKg98skBDX6` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session) |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 11 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 10 tool calls, 214.0 s; **one commit** `d95062da92bb4bf01c26089d40d1781f650b724b` on `batch11/NAV-1`, four files, all in the cone (311 insertions), pushed by the host once |
| Requests | 11 admitted, 11 answered (status 200), none refused, none failed after charge. Totals in `result.json`: 21,778 thinking and 6,113 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, four paths, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests 5 of 5; `npm test` Node 22: 309 + 337 (all pass, none skipped); Node 24: the same |
| Board writer's reproduction | scratch worktree at the candidate: the five tests pass. Five mutations, each turning exactly one test red: a 16-step cap on `downstream` (test 2), the `NO_BOARD` code removed (test 3), `Agy` moved to `google` (test 4), an unmapped name folded into `other` (test 4), the ticket payload cut to its key (test 1). Test 5 (live board names) not mutated. Two faults in the ticket's own text, not the seat's (B11-24) |
| Archive | `receipts.tgz` 87,669 bytes, sha256 `f435da39a319e029cee33f9841c87e890a0429b9fbe416df3dd309109ebe4701` (printed by the host on its own labelled line before the parts), 8 base64 parts; reassembled by the board writer from the host's printed output, digest equal to the host's |
| Pack script | `pack-receipts.sh` ran as written, exit 0 |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket7` exit 0 ("clean; kept 0 changed file(s) and 14 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.NAV-1.jsonl` (11 rows) and `.outcomes.jsonl` (11 lines), copied from the receipts |
| Draft pull request | Seraphim#20 (draft, not for merge), opened by the board writer |

## Against the ticket

The measure: the five tests the ticket names pass, the reader keeps the whole ticket payload and throws `NO_BOARD`, `downstream` and `upstream` run past the graph's 16-step ceiling, `seatOf` keeps an unknown name as its own group, and `npm test` is green on Node 22 and 24. **Met as stated**: the host's checks all exit 0, and each of five mutations the board writer tried turns one test red. Two faults sit in the ticket's own text rather than the seat's work (B11-24): the spec's `claude` name `Claude (module; the checker seat ...)` is not the board's `Claude (module); the checker seat ...`, so that name is mapped to nothing and only the live-board test's known-unmapped list hides it; and the ticket's step 1 makes the live-board test fail on any new seat name, against the spec's line that a new board name does not fail the tests. Not accepted and not validated.
