# Ticket 1 of 10: SCH-FIX-V11, round 2 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction.

| Item | Value |
|---|---|
| Recipe commit | `85625685fe1d8e5a99daa5390547b6710f989501` (`docs/dispatch/SCH-FIX-V11-round-2/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEhjwfAgTPMNjRZFpJN` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session), clone depth 1000 |
| Role / model | `--role builder` (first real use), requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all three requests |
| Seat result | exit 0, `stop_reason` `StopReason.MAX_OUTPUT_TOKENS_EXCEEDED`, 3 tool calls (edit file, run command, edit file), no final text, 412.25 s; **no commit, no branch, nothing pushed** |
| Left in the tree | an uncommitted edit to `tests/schemas-2-5.test.mjs` only (+106, -9 by the diff's own count): the reference `narrows()` rewritten to require a strictly narrower child, and three new tests; no README edit |
| Requests | 3 (all answered, status 200, all charged): #1 348.5 s, 50,744 thinking and 1,622 output tokens; #2 3.9 s, 143 and 78; #3 58.7 s, 9,303 and 951. Totals in `result.json`: 60,190 thinking and 2,651 output tokens against the launcher's default budget of 60,000 output tokens |
| `thought_summaries` | `gateway` on all three outcome rows (the keepalive added `includeThoughts`); `thought_chars` 73,222 |
| Gate | `candidate-gate.json`: refused, reasons "the candidate changes no file" and "uncommitted changes to tracked files" (the two ledger files and the test file). The suites were NOT run. The ledger reason is a fault in the recipe (the ledger files are tracked at the base): B11-6 |
| Archive | `receipts.tgz` 11,046 bytes, sha256 `38e3aa3d7c7030f106bd589d7d1973cd77d8271cc905725dea48555085522e44`, one base64 part; the board writer reassembled it from the host's printed output and the digest equals the host's |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket1` exit 0 ("clean; kept 3 changed file(s) and 12 untracked file(s)"), `git status` empty, HEAD `68106067` detached: its first run on a host |
| Ledger | `docs/batch11/gemini-usage.jsonl` (3 rows, sha256 `ea539504a73f509b88f273b1651a5de4ea64c2f7eb31981411f17a485963e681`) and `.outcomes.jsonl` (3 lines, `28171c1100b98544f247b4ed43d568865915d3bf457b28f072eee52bc99a0e4c`), copied from the receipts. Batch total after this ticket: **3 of 240** |

## What the receipts show

- The builder role works in the jail: both `edit_file` calls succeeded and changed the file (B11-9).
- The keepalive worked on a real request: request 1 took 348.5 s, past the proxy's 300 s cut that ended three requests in batch 10, and was answered (B11-8). One request; not a controlled comparison.
- The seat did not finish because its first request spent about 52,000 of its 60,000 output tokens on thinking, so the budget ended the conversation after the third request (B11-7).
- Nothing was accepted, validated or merged. No candidate means nothing for Codex to validate.
