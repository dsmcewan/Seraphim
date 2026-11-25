# Batch 11: the owner's direction of 2026-11-25

**Authority:** the owner's message in the board writer's session on 2026-11-25, "Review PR 13 and run the next batch", recorded verbatim on the board as `EYE-D-BATCH11` with the board writer's reading. The owner gave **no ticket count, no list and no cap**; the ten tickets, the six bounds (those of `EYE-D-BATCH10`) and the 240-call cap are the board writer's reading, and the owner may change any of them.

## The six bounds (carried from EYE-D-BATCH10)

1. Ten IDs declared before ticket 1 starts; no swaps.
2. Ten touched means ten total; no refunds. A ticket that cannot start stays unclaimed.
3. No child-ticket execution; new gaps go to `register.md` as held items `B11-n`.
4. No quorum authority; a code change stops at an unmerged DRAFT pull request on `batch11/<ticket-id>` with raw receipts.
5. No watch, serve or unscoped tick; one declared item at a time; at most 40 model calls per dispatch and 240 for the batch on one new ledger (`gemini-usage.jsonl`); `metered_gemini_failover` off.
6. After the tenth settles: one summary table on Seraphim issue #6, then every seat halts; nothing dispatches again without a new owner directive.

## The ten, in order (declared 2026-11-25, before ticket 1)

| # | Ticket | Seat | Why it is here |
|---|---|---|---|
| 1 | SCH-FIX-V11 | Google (implementer, builder role) | batch 10 ticket 2 ran; run again with the keepalive fix and the builder role |
| 2 | ALLOWLIST-FIX-V1 | Google (implementer) | batch 10 ticket 3 ran; run again |
| 3 | BUG-REPLAY-BASE | Google (implementer) | batch 10 ticket 10 returned no candidate |
| 4 | DECISION-CLASH-FLAG | Google (implementer) | batch 10 ticket 9's candidate broke the replay test |
| 5 | STRICT-JSON | Google (implementer) | wave 1, ready; shares `schemas/drafts/README.md` with ticket 1 |
| 6 | EYE-SIGN-BYTES | Google (implementer) | coordination, ready; 3 files, 3 acceptance tests |
| 7 | NAV-1 | Google (implementer) | coordination, ready; Task 1 of the navigator plan, 3 new files and 1 test |
| 8 | XAI-1 | Google (implementer) | coordination, ready; the xAI launcher |
| 9 | XAI-2 | Google (implementer) | coordination, ready; shares its cone with XAI-1 |
| 10 | RES-XAI-TERMS | Google (research team) | coordination, ready; the xAI terms page may not be reachable through the proxy, which would be reported as NOT_ESTABLISHED |

XAI-3 and RES-CA-CHAPTERED are not in the ten. The ten were proposed by the METR session (a relay); they are here because the board writer checked them against the board.

## Base, ledger, host tools

- **Base commit (frozen, every ticket):** `68106067bd103ee20ca8783e3266d30ae217c354` on `claude/kg-core-import`, the commit that records `EYE-D-BUILDER-ROLE` (suite on that tree: 304 of 304 and 337 of 337). It includes the gateway keepalive of `EYE-D-GATEWAY-KEEPALIVE` (merged from Seraphim PR 10) and the builder role of `EYE-D-BUILDER-ROLE` (merged from Seraphim PR 14, merge commit `989878d`). The batch decision commit `e1bc876` (the first recorded base) carries a trailer that names a model, against AGENTS.md rule 8 (B11-1).
- **Ledgers:** ticket 1 used `docs/batch11/gemini-usage.jsonl` (with `.outcomes.jsonl`; 3 requests). From ticket 2 each ticket has its own pair, `docs/batch11/gemini-usage.<KEY>.jsonl`, empty at its start (SHA-256 of the empty string, `e3b0c442...b855`), with `--gemini-api-primary 40`. The batch total is the sum of the files and may not exceed 240. A ticket is launched only if used plus 40 per ticket in flight plus 40 for the new one is at most 240.
- **Host tools (`tools/`):** byte-for-byte copies of three scripts from the head of Seraphim PR 13 (`cf5a853b3ee60d6016f9dd3ab8197088225a5df6`), reviewed and not merged: `candidate-gate.mjs` `afb1a4ba...cc7`, `run-detached.sh` `744aac36...060`, `host-clean-exit.sh` `a6eb8019...14b`. PR 13's own tests pass 13 of 13 at that head.
- **Recipes** are written by the board writer with `recipe-sources/mkrecipe.py` from the board and `git show <base>:<path>`, not by Codex (Codex validates; EYE-D-COACH C1). Each recipe's spec, seat plan and generated facts are in `recipe-sources/`.
- **Host:** a session created by the Ophanim session on the environment that holds the Gemini key as a network secret; one host per ticket.

## Files

`register.md` (held items `B11-n`), `LOG.md` (what happened to each ticket, in order, with receipts).

## Roles

By the owner's answer in the board writer's session ("Merge PR 14 now, builder from ticket 1", `EYE-D-BUILDER-ROLE`), the implementer tickets run under `--role builder` (the SDK's file tools). RES-XAI-TERMS, which needs web reads, runs under a role that has web tools, if its recipe is built at all: the builder has none.

## Parallel dispatch (`EYE-D-BATCH11-PARALLEL`)

The owner chose, through the METR session's relay, "Parallel, independent only": tickets of the ten that do not depend on another of the ten may run at the same time. The board writer sets at most 3 hosts at once. The board has one writer, so claims and settlements are written one at a time. `no watch, serve or unscoped tick` stays; ten tickets and stop.

## Retry of ticket 1 (`EYE-D-BATCH11-RETRY1`)

Ticket 1 returned no candidate because of a setting (B11-7). The owner chose, through the METR relay, to run it once more as an **eleventh run** ("B"); it replaces none of the ten. It has its own recipe (`docs/dispatch/SCH-FIX-V11-round-3/`) and ledger (`docs/batch11/gemini-usage.SCH-FIX-V11-r3.jsonl`), and counts as one ticket in flight under the 240 rule. No further retry.
