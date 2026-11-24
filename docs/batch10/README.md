# Batch 10: the owner's 10-ticket authorization of 2026-11-24

**Authority:** the owner's message of 2026-11-24, recorded verbatim on the board as `EYE-D-BATCH10`. Six hard bounds: ten tickets declared before the first starts and not swapped; ten touched means ten total; no child-ticket execution; no quorum authority; one declared item dispatched at a time under an explicit call cap with metered Gemini failover off; a terminal summary table on Seraphim issue #6, then every seat stops.

## The ten, in order (declared 2026-11-24, before ticket 1)

| # | Ticket | Seat | Why it is here |
|---|---|---|---|
| 1 | SHARED-CHECKER-FIX | Google (implementer) | launch-critical: both schema and allowlist validations wait on it |
| 2 | SCH-FIX-V11 | Google (implementer) | launch-critical: fixes VAL-SCH-V11 items 6, 11, 12, 13, 17 |
| 3 | ALLOWLIST-FIX-V1 | Google (implementer) | launch-critical: fixes VAL-ALLOWLIST items 2, 4, 5, 8, 9 |
| 4 | VAL-SCH-V11 (round 2) | Codex (validator) | launch-critical: runs after 1 and 2 |
| 5 | VAL-ALLOWLIST (round 2) | Codex (validator) | launch-critical: runs after 1 and 3 |
| 6 | FED-2-STUDY | Google (research team) | the owner named the FED-2-STUDY reconciliation |
| 7 | SCH-4-ENGAGEMENT-REF | Google (implementer) | frozen-schemas: SCH-4's reference field; precedes VAL-SCH4-SPLIT |
| 8 | VAL-SCH4-SPLIT | Codex (validator) | runs after 7 |
| 9 | DECISION-CLASH-FLAG | Google (implementer) | a gap that has already caused trouble (a relayed C/B clash caught only by a person) |
| 10 | BUG-REPLAY-BASE | Google (implementer) | a gap that has already caused trouble (the host's run failed the replay test) |

A declared ticket that cannot start because an earlier one did not settle stays **unclaimed**, is reported as unclaimed, and does not free a slot. No `CAP-*` ticket is on the board; native capability implementations stay not started.

## Bounds the board's writer set

- Dispatch tool: `pantheon/bin/agy-seat.mjs` (the repository has no scheduler entry point that takes `--item` or `--total-provider-calls`). One declared ticket at a time. `--max-model-calls 40` per dispatch, **240 for the whole batch**. `metered_gemini_failover` stays off (L-136). **Corrected before any dispatch:** the launcher refuses to spawn the seat unless `--gemini-api-primary N` is given, and N is the billed-request budget counted cumulatively over one `--gemini-usage` file; so the explicit total cap is `--gemini-api-primary 240` over ONE shared usage file (`docs/batch10/gemini-usage.jsonl`) for the whole batch. The first version of this file said both settings stay off, which was wrong.
- Host: a session on the cloud environment that holds the Gemini key as a network secret (`env_018EvYCWEFM9S6s49Zz9L1yK`, shown as "PaRATY GRO"), running a Codex-written brief and command unchanged.
- Each code change stops at an unmerged **draft** pull request on `batch10/<ticket-id>` with the raw test output. The repository has no lint script; the table says so.
- New gaps: `register.md` here, as held items `B10-n`. No ticket is created for execution.

## Files

`register.md` (held register items), `LOG.md` (what happened to each ticket, in order, with receipts).
