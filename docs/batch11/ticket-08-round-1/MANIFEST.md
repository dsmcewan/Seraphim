# Ticket 8 of 10: XAI-1, round 1 (builder role): receipts

Written by the board writer on 2026-11-25 from the host's printed receipts. A record, not an instruction. Nothing here is accepted or validated.

| Item | Value |
|---|---|
| Recipe commit | `964a74f795663c004e48d35101b29c842676f2fe` (`docs/dispatch/XAI-1-round-1/`) |
| Base the seat worked at | `68106067bd103ee20ca8783e3266d30ae217c354` |
| Host | session `session_01Kw7DEgwSgvFkLbinGbPFgn` on `env_018EvYCWEFM9S6s49Zz9L1yK` (created by the Ophanim session at 02:53 UTC; the host's `GEMINI_API_KEY`, `XAI_API_KEY` and `OPENAI_API_KEY` variables held the owner's `Dummy_Key`) |
| Role / model | `--role builder`, requested `gemini-3.7-flash`, served `gemini-3.8-flash` on all 8 requests (B11-10) |
| Seat result | exit 0, stop reason `StopReason.UNSPECIFIED` (a normal end), 7 tool calls, 322.2 s; **one commit** `7353a37c08ba84dcbad928f013531cbe0b49f293` on `batch11/XAI-1`, two files, both in the cone (467 insertions), pushed by the host once |
| Requests | 8 admitted, 8 answered (status 200), none refused, none failed after charge. Totals in `result.json`: 34,658 thinking and 6,283 output tokens against the 200,000 budget |
| Gate | `candidate-gate.json`: ok (one commit over the base, two paths, in the cone, nothing uncommitted) |
| Host checks (`runs/`, each exit 0 under `run-detached.sh`) | ticket tests 5 of 5; `npm test` Node 22: 309 + 337 (all pass, none skipped); Node 24: the same. The host reports no sign of a real `api.x.ai` request in the seat or check logs (the URL appears only as the launcher's default `baseURL` string; the host did not test it) |
| Board writer's reproduction | scratch worktree at the candidate: the five tests pass. **A bug**: with the `openai` package missing, the launcher appends a `request` row to the usage file before it builds the client, then refuses with exit 2; run four times with `--xai-budget 3` and a throwaway usage file, three launches each recorded a request never sent and the fourth said the budget was exhausted (B11-26). **Ten mutations, four caught**: both budget checks removed together, the first usage row not written before the client is built, a failed request marked as a pass, the failed outcome row not written. Not caught (all five tests stay green): the no-budget guard removed, the proxy guard removed (the missing `openai` package also exits 2), the cumulative-budget check removed alone, the in-flight budget check removed alone, `NODE_USE_ENV_PROXY` no longer set, and streaming switched off (B11-27). Three launcher choices that do not match what The Eye accepted or the ticket says: default model `grok-4.6` where Q1 starts on `grok-4.7`; a literal placeholder key when `XAI_API_KEY` is unset; an optional usage file (B11-28) |
| Archive | `receipts.tgz` 85,890 bytes, sha256 `def8218934253bf1c5986cc4d6b0923c7b9762006eca9d665d6cae547e94f4e4` (printed by the host on its own labelled line before the parts), 8 base64 parts; reassembled by the board writer from the host's printed output, digest equal to the host's |
| Pack script | `pack-receipts.sh` ran as written, exit 0 |
| Key scan | the host's scan found nothing; the board writer's scan of these files and the ledger found nothing |
| Clean exit | `host-clean-exit.sh /tmp/keep-ticket8` exit 0 ("clean; kept 0 changed file(s) and 14 untracked file(s)"), `git status` empty |
| Ledger | `docs/batch11/gemini-usage.XAI-1.jsonl` (8 rows) and `.outcomes.jsonl` (8 lines), copied from the receipts |
| Draft pull request | Seraphim#22 (draft, not for merge), opened by the board writer |

## Against the ticket

The ticket's five named tests (refuses with no budget; refuses a second request past a budget of one; writes the usage row before sending; refuses when the proxy is not in use; a failed request is logged and not counted as a pass) exist, pass, and the host's checks are green on Node 22 and 24. **Met in part**: the launcher has a bug the tests do not see (a refused launch records an unsent request and burns budget, B11-26), the tests do not pin six of the ten behaviours the board writer mutated (B11-27), and three choices do not match what The Eye accepted or the ticket says (B11-28). No xAI endpoint was called and nothing was activated. Not accepted and not validated.
