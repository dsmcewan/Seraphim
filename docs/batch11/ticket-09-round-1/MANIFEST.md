# Ticket 9 of 10: XAI-2, round 1 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `22f7b79a8f615204f01e1c2e9d73e3ab5620844b` (`docs/dispatch/XAI-2-round-1/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEeC2D4qnYhtTRK4ka3` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session at 03:02 UTC; the host's `GEMINI_API_KEY`, `XAI_API_KEY` and `OPENAI_API_KEY` variables held the owner's `Dummy_Key`) |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 10 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 9 tool calls, 218.9 s; **one commit** `acb8c68ed9d34f49f4679cdccde04170ad2b5feb` on `batch11/XAI-2`, three files, all in the cone (428 insertions), pushed by the host once |
| Requests | 10 admitted, 10 answered (status 200), none refused, none failed after charge. Totals in `result.json`: 17,245 thinking and 7,062 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, three paths, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests 5 of 5; `npm test` Node 22: 309 + 337 (all pass, none skipped); Node 24: the same. The host found no `api.x.ai` string in the seat output or check logs |
| Board writer's reproduction | scratch worktree at the candidate: the five tests pass. **A defect**: `candidate_commit` is `^[0-9a-f]{64}`; compiled with Ajv (strict), the schema refuses the candidate's own git commit id `acb8c68ed9d34f49f4679cdccde04170ad2b5feb` (40 hex) and accepts a 64-hex string, so no review of a real commit could be recorded; the brief the seat was given said "digests as 64 lower-case hex" (B11-29). Served-equals-asked works in the cases tried (asked 4.7 served 4.6, asked 4.3 served 4.5, a model off the list: all refused). **Twelve mutations, six caught**: `candidate_commit` no longer required, file `digest` no longer required, top-level and finding `additionalProperties` opened, the served-equals-asked branches all deleted, the card's `tools: []` changed. Not caught (all five tests stay green): one of the seven branches removed, `activation_authority` no longer the constant `NONE`, the `severity` enum dropped, the commit digest pattern widened, the file digest pattern widened, the card's "never rule on acceptance" bullet deleted (B11-30). The card's `model: grok-4.6` goes with B11-28 |
| Archive | `receipts.tgz` 88,373 bytes, sha256 `067edf8c137c7b667e0ee30625530e32b9948ba9119076d91d11ac77cdcbc7cb` (printed by the host on its own labelled line before the parts), 8 base64 parts; reassembled by the board writer from the host's printed output, digest equal to the host's |
| Pack script | `pack-receipts.sh` ran as written, exit 0 |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket9` exit 0 ("clean; kept 0 changed file(s) and 14 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.XAI-2.jsonl` (10 rows) and `.outcomes.jsonl` (10 lines), copied from the receipts |
| Draft pull request | Seraphim#23 (draft, not for merge), opened by the board writer |

## Against the ticket

The ticket's five named tests (the schema accepts a valid result; refuses a missing digest; refuses an extra field; refuses a served model that differs from the one asked for; the role card says no tools and one turn) exist, pass, and the host's checks are green on Node 22 and 24. **Met in part**: the schema's `candidate_commit` pattern refuses a real git commit id (B11-29, partly the brief's fault), and the tests do not pin six of the twelve behaviours the board writer mutated (B11-30). No xAI endpoint was called and nothing was activated. Not accepted and not validated.
