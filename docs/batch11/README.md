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
| 1 | SCH-FIX-V11 | Google (implementer) | batch 10 ticket 2 ran; run again with the keepalive fix in the gateway |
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

## To be recorded before ticket 1 is claimed

Base commit, host session, recipe verification (sources, ticket text, receipts), and the new ledger's first digest.

## Files

`register.md` (held items `B11-n`), `LOG.md` (what happened to each ticket, in order, with receipts).
