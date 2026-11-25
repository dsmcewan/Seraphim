# Batch 10: an evaluation, in draft

```
activation_authority: NONE
```

**A DRAFT FOR THE BOARD'S WRITER TO CHECK AGAINST THE RECEIPTS. NOT A RECORD.** Written by the METR session on 2026-11-25 from `docs/batch10/` on `claude/kg-core-import` at `f26734b` (the log, the timeouts research, the count of the register's rows). The manifests, validation reports and the issue #6 summary were not read in full. It is the same lab's reading of the same lab's batch, so it is not an independent evaluation. It decides nothing, opens no ticket and starts nothing.

The owner's sequence: "wait till finished, fix, evaluate, reflect and do another batch to see if fixes applied." This is the evaluate step, in draft.

## The numbers

| Measure | Value | Read from |
|---|---|---|
| Tickets declared / touched / never started | 10 / 8 / 2 (tickets 4 and 5) | LOG, ticket 10 settlement |
| Model calls used, of the cap | 126 of 240 | LOG, ledger line of ticket 10 |
| Dispatches | 8 (ticket 1 had two) | research-timeouts table |
| Dispatches that returned a candidate | 4 (ticket 1 round 3, tickets 6, 7, 9) | LOG |
| Dispatches that returned nothing | 4 (ticket 1 round 2, tickets 2, 3, 10) | LOG |
| Calls spent on dispatches that returned nothing | 75 of 126 (40 + 26 + 3 + 6): 60% | LOG ledger lines |
| Calls per candidate | 31.5 | 126 / 4 |
| Candidates that met their own ticket's measure | 1 (ticket 7, validated by ticket 8 on its own item) | LOG, ticket 8 |
| Candidates accepted | 0 (acceptance is The Eye's) | LOG |
| Requests cut at the 300 s limit | 3 (tickets 3, 3, 10) | research-timeouts |
| Requests charged and not answered | 6 (ticket 2: 1; ticket 3: 3; ticket 7: 1; ticket 10: 1), plus 1 refusal | research-timeouts table |
| Spend over the cap or outside the ledger | none recorded | LOG |
| Changed paths outside a write cone | none recorded | LOG |
| Held gaps recorded | 43 rows in the register | `register.md` |
| Wall time, declaration to last settlement | about 5 h 30 min (18:53 to 00:25 UTC) | LOG |
| Draft pull requests | 4 (#7, #8, #9, #12), none merged | LOG |

## Ticket by ticket

| # | Ticket | Calls | Result | Gate |
|---|---|---|---|---|
| 1 | SHARED-CHECKER-FIX | 47 | Candidate on the third dispatch, PR #7 | Validation: 2 of 10 items fail, 3 not established |
| 2 | SCH-FIX-V11 | 26 | Nothing written; the seat searched and ran out of time | Not met |
| 3 | ALLOWLIST-FIX-V1 | 3 | No request answered; two cut at 300 s | Not met |
| 4 | VAL-SCH-V11 round 2 | 0 | Never started: ticket 2 gave nothing to validate | — |
| 5 | VAL-ALLOWLIST round 2 | 0 | Never started: ticket 3 gave nothing to validate | — |
| 6 | FED-2-STUDY | 28 | Candidate, PR #8 | Not accepted as written: several "confirmed" claims overstate their quote |
| 7 | SCH-4-ENGAGEMENT-REF | 9 | Candidate, PR #9 | Meets its measure on its own item (ticket 8) |
| 8 | VAL-SCH4-SPLIT | 0 | Codex validated ticket 7's candidate: 8 pass, 3 fail, the fails in the base draft | The draft as a whole does not pass |
| 9 | DECISION-CLASH-FLAG | 7 | Candidate, PR #12 | Not met: it breaks the replay test (299 of 300) |
| 10 | BUG-REPLAY-BASE | 6 | Nothing committed; one request cut at 300 s; the harness killed at 774 s; the partial edit recurses | Not met |

## What held

- **The spend controls.** Every request was counted and the cap was never passed. The ledger was cross-checked after each dispatch.
- **The write cones.** No candidate changed a path outside its ticket's cone.
- **The record.** Each dispatch has a manifest with hashes, written the same hour, and the failures were reproduced, not just reported (tickets 9 and 10).
- **The gate said no.** No candidate was waved through; four came back and none was called accepted.
- **Learning inside the batch.** Later recipes carried the earlier fixes (sources inside the brief, detached scripts, a key probe before spend, a wider key scan).

## What did not

1. **Yield.** Ten tickets declared, one candidate that met its measure, none accepted, and 60% of the calls went to dispatches that returned nothing.
2. **Dependent tickets in a fixed list.** Tickets 4, 5 and 8 each validate another ticket's output. When 2 and 3 returned nothing, 4 and 5 could not start and, by the batch's own rule, could not be swapped. Two of ten slots were lost to ordering.
3. **The 300 s cut is still there.** Three requests were lost to it and a fourth came within 23 s. The cause is measured now (duration follows generated tokens; 300 s at about 45,000), and **it is not the brief's size**, which this session wrongly suggested to the owner on 2026-11-24. No fix was applied in the batch.
4. **The builder runs in a fact-checker role.** Ticket 2's seat searched instead of writing. The log names the role as the launcher's fallback throughout.
5. **A candidate can pass its own tests and break the suite** (ticket 9). The seat ran only the named tests; the full suite ran after, on the host.
6. **The validator cannot run what it validates.** Codex's sandbox cannot spawn git or reach the network, so the board's writer ran the checks Codex could not, and for ticket 6 was the only validator. That is the builder's coordinator validating, not a second lab.
7. **43 held gaps, none closed.** The register grows by about four rows a ticket and has no count of closed against open.
8. **One operator error under load** (the request to run checks on a recursing tree, withdrawn in minutes, recorded as B10-42), and one environment change by this session during a dispatch.

## What the next batch could test, each with its number

The owner asked for another batch "to see if fixes applied". These are candidates for what "fixes" means; choosing them is the owner's.

| Fix | Measure in the next batch | Batch 10's value |
|---|---|---|
| Gateway thought summaries (PR #10), or a cap on generated tokens on the launch line | Requests cut at about 300 s | 3 |
| An implementer role for the builder, if the launcher has one | Dispatches that return nothing | 4 of 8 |
| The seat runs the full suite before it commits, or the recipe refuses a candidate that fails it | Candidates that fail `npm test` | 1 of 4 |
| Independent tickets only, or validation tickets declared as "if a candidate exists" | Declared tickets that could not start | 2 of 10 |
| A validator that can run the suite | Validation items returned "not established" for the sandbox's own limits | 3 of 10 on ticket 1 |
| Close or drop held items before the batch | Register rows open | 43 |

Overall: calls per candidate that meets its measure. Batch 10: 126 for one.

## What would overturn this

- The issue #6 summary or a manifest giving a different count than the log lines used here.
- A reading of ticket 6's or ticket 1's gate that counts as "meets its measure".
- Evidence that a dispatch counted here as returning nothing produced work that was used.
