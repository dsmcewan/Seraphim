# Why the seat's requests time out, and other methods (research note, read-only)

Written 2026-11-25 by the board's writer, after ticket 10's seat was cut and at the owner's word "If it times out you need to research another method." A record, not an instruction. Nothing here was dispatched or applied; each option needs a ticket or the owner's decision (EYE-D-BATCH10 bounds 3, 4 and 6). Sources: the committed ledger `docs/batch10/gemini-usage.jsonl.outcomes.jsonl` (8 dispatches, 126 requests), `pantheon/scripts/agy-seat.py`, `docs/batch10/ticket-*/` receipts, and the METR session's messages (second-hand, marked).

## What the ledger shows

| Dispatch | Requests | Answered | First request | Longest answered (thinking tokens) | Failed requests |
|---|---|---|---|---|---|
| ticket 1 round 2 | 41 | 40 | 4.8 s | 25.9 s (3,627) | one refusal (403) |
| ticket 1 round 3 | 7 | 7 | 159.5 s, 21,041 thinking tokens | 159.5 s | none |
| ticket 2 | 26 | 25 | 20.7 s | 89.7 s (12,367) | one upstream failure (28.1 s) |
| ticket 3 | 3 | 0 | **502 after 300.5 s** | none | **502 at 300.5 s, 502 at 300.4 s**, upstream failure at 226.9 s |
| ticket 6 | 28 | 28 | 5.9 s | 18.1 s (504) | none |
| ticket 7 | 9 | 8 | upstream failure at 130.4 s | 222.2 s (26,155) | one upstream failure |
| ticket 9 | 7 | 7 | 151.6 s, 21,337 thinking tokens | 151.6 s | none |
| ticket 10 | 6 | 5 | **502 after 300.2 s** | 276.7 s (38,328) | one 502 at 300.2 s |

1. **Duration is the number of tokens generated.** Over the 120 answered requests with usage, seconds = 2.6 + 6.61 ms × (thinking + output tokens), R² = 0.997. A request therefore reaches 300 s at about **45,000** generated tokens. Every long request in the batch is a request that thought for 21,000 to 38,000 tokens.
2. **Three requests were cut at exactly the proxy's silent-connection limit** (300.5, 300.4 and 300.2 s: tickets 3, 3 and 10). The METR session's diagnosis (second-hand, not tested by the board writer): the cloud proxy cuts a connection that carries no byte for 300 s, and the runtime streams no thought text, so a long thought sends nothing. The seat's results agree with the second half: `thought_chars` is 0 in every `result.json`.
3. **The brief's size is not the cause.** Ticket 10 had the smallest prompt of the batch (10,915 tokens) and the longest thinking (38,328 tokens in the retry, 23 s short of the cut). Ticket 6 and ticket 1 round 2, with larger prompts, never thought long.
4. **The sentence "Keep your reasoning short" in the brief did nothing visible:** tickets 7, 9 and 10 carried it and thought for 26,155, 21,337 and 38,328 tokens. It is not a control.
5. **The SDK retries after a 502** (4 s later in ticket 10) and every attempt is charged, so one cut costs a request but not the dispatch. In ticket 10 the retry itself came within 23 s of the cut.
6. **The seat configures no thinking limit.** `pantheon/scripts/agy-seat.py` builds `ModelTarget(name, types, endpoint)` and `BudgetConfig(max_model_calls, max_tool_calls, max_output_tokens=60000)`; thinking is at the model's default. `--max-output-tokens` is a launcher flag.

## Other methods (none applied)

| # | Method | What it would do | Cost, and what is not established | Whose |
|---|---|---|---|---|
| 1 | **Keep the connection alive:** the gateway asks for thought summaries (`generationConfig.thinkingConfig.includeThoughts: true`) on a streamed request that leaves it unset | bytes flow while the model thinks, so the 300 s idle cut cannot fire; METR reports a 523 s call finished with it | METR's patch is draft PR #10 and 4 of 4 loopback tests; `gateway.mjs` is pinned in `PROVENANCE.json`, so it needs a divergence entry and a ticket; not established that the seat's runtime accepts thought parts | the owner (a pinned control-plane-adjacent file) |
| 2 | **Cap what is generated:** pass `--max-output-tokens 30000` on the launch line (a recipe change only) | if the model's output limit counts thinking, no request can generate more than 30,000 tokens, which the fit puts at about 200 s | not established that the limit counts thinking tokens; a capped request may end early with a truncated answer; testable with one cheap request, which needs a dispatch the batch no longer allows | the board writer, in a recipe, once a dispatch is allowed |
| 3 | **Ask for a thinking level or budget** through the SDK's model target | bounds thinking directly | not established that the SDK exposes one (its configuration was not read in full here) | a ticket |
| 4 | **Smaller tickets** | fewer things to think about | does not follow from the data (point 3); ticket 6's research task did not think long, ticket 10's test task did | the planner |
| 5 | **A different implementer route** | removes this proxy path | an owner decision on the seat arrangement (EYE-D-SEATS); not tested | the owner |
| 6 | **Stop the loop that wastes calls:** tell the seat to write the test file once and run the long test only once | fewer requests exposed to a cut | does not help a single long first request | the planner |

Methods 1 and 2 address the measured cause and can be combined: 1 removes the cut, 2 keeps any single request short. A cheap way to learn whether the fixes held, as the owner asked ("do another batch to see if fixes applied"), is to rerun the batch's three failed first requests' kind (tickets 2, 3 and 10) after method 1 or 2 is in place, and read the first-request time and status from the ledger as above.

## What this does not show

The token counts of the three cut requests are unknown (a failed request reports no usage); that they would have passed 45,000 tokens is the fit's reading. The fit is one model on one account in one afternoon. The cause of ticket 10's harness kill (exit code -9 at 773.8 s) is a separate matter (`docs/batch10/ticket-10-round-1/REPRODUCTION.md`).
