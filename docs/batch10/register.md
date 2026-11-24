# Held register: gaps found during batch 10

Held items only. Nothing here is a ticket, and nothing here is claimed or run in this batch.

| ID | Found while | Gap | Evidence |
|---|---|---|---|
| B10-1 | before ticket 1 | The repository has no scheduler entry point taking `--item` or `--total-provider-calls`; the owner's dispatch bound names flags this repository does not have. The nearest tool is `pantheon/bin/agy-seat.mjs` with `--max-model-calls`. | `ls pantheon/bin`, `package.json` scripts |
| B10-2 | before ticket 1 | The repository has no lint script, so "raw lint receipts" cannot be produced; the summary says "no lint script" rather than a pass. | `package.json` scripts |
| B10-3 | the owner's "Reflection" message, after ticket 1 was claimed | A full scratch disk ended a Codex run silently (empty stderr, truncated events) and went unnoticed for about seven minutes. Held idea: `disk-floor-heartbeat` in `docs/reflections/2026-11-24-cycle-8-board.json`. | scratchpad sc2-run/events.jsonl last write 19:07:50; df 0 MB |
| B10-4 | the same | The batch declaration named a flag (`--gemini-api-primary`) before its usage text was read and said the wrong thing; corrected before any dispatch. Held idea: `bound-flag-unread`. | commit f4f5c7b, issue #6 comment 7141385065 |
| B10-5 | the same | Ambiguous owner instruction ("DELEGATE TO OPHANIM") acted on before confirmation, where the next step spends model calls. Held idea: `spend-before-confirm`. | the message to the planning session and the host session created at 19:24:59 UTC |
