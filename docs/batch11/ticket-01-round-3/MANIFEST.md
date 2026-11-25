# Ticket 1 retry: SCH-FIX-V11, round 3 (builder role; an eleventh run, EYE-D-BATCH11-RETRY1): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `3a61fda857bd8bcc09a9ec89823d6c0283c5ec97` (`docs/dispatch/SCH-FIX-V11-round-3/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEfcSQzm2bkTnvk7A22` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session), the third host of wave A |
| Role / model | `--role builder`, requested `gemini-3.7-flash`; all 10 outcome rows record `served_model: gemini-3.8-flash` (the host's report says "served model gemini-3.7-flash", which reads `result.json`'s `model` field, the requested model) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 8 tool calls, 646.88 s; **one commit** `f5bccbbcf8f7a7bea50276a9a21702861af815ba` on `batch11/SCH-FIX-V11`, two files, both in the cone, pushed by the host once |
| Requests | 10, 9 answered (status 200) and **1 failed after charge** (`PANTHEON_UPSTREAM_FAILED`, request 5, 22.4 s, charged, counted: the SDK went on and request 6 answered). **Request 1: 422.2 s, 62,912 thinking tokens, answered**: past the proxy's 300 s cut (B11-15). Totals in `result.json`: 84,422 thinking and 14,471 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, two paths, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests: 30 tests, 30 pass; `npm test` Node 22.23.5: 308 + 337 (all pass); Node 24.22.3: the same |
| Board writer's reproduction | worktree at the candidate: the test file gives 30 of 30; the ticket's measures: **allowing an equal child to pass turns tests 27 and 28 red; deleting one cap (`maxItems 4096`) from the README turns test 29 red**; with the base README under the candidate's tests, tests 29 and 30 fail; the four schema JSON files are byte-identical to the base |
| Archive | `receipts.tgz` 97,109 bytes, sha256 `9fe34ef157b176f1c9b69035541589a8bf04122f55b9fbeb3279441a64cf3ae4`, 9 base64 parts; reassembled from the host's printed output by the board writer, digest equal to the host's |
| Pack script | the recipe's `pack-receipts.sh` stopped with exit 2 (the recipe's fault, B11-11, not a key hit); the host packed with `pack-receipts-hostfix.sh` (sha256 `478832de…bf1b`, only the ledger basenames and its own name in the trap changed), labelled as such |
| Key scan | the host's scan found nothing; the board writer's scan of these files found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket1r3` exit 0 ("clean; kept 0 changed file(s) and 17 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.SCH-FIX-V11-r3.jsonl` (10 rows) and `.outcomes.jsonl` (10 lines), copied from the receipts |
| Draft pull request | Seraphim#17 (draft, not for merge), opened by the board writer |

## Against the ticket

The measure: "npm test green on Node 22 and 24 with NODE_PATH unset; letting an equal child pass turns a test red; deleting one cap from the README turns a test red". **Met** on the host (both suites green) and in the board writer's reproduction (both mutations turn tests red). Not accepted and not validated: Codex's round 2 of VAL-SCH-V11 has not run (not a ticket of this batch); VAL-SCH-V11's brief needs re-pinning to this commit. This is the owner's single retry; round 2's partial work (`docs/batch11/ticket-01-round-2/`) was not given to this seat.
