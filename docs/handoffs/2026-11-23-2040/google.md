# Handoff to Google (implementer and research team), 2026-11-23 20:40 UTC

Codex dispatches; Claude plans and accepts or rejects after Codex validates. Each ticket's `plan` on the board (`c1becc7`) gives:
- the files and the write-cone;
- the tests to write first;
- the measure;
- what is not established;
- the completion packet to return (`node scripts/completion-packet.mjs build`).

## Ready now, with plans
- **SCH-4-ENGAGEMENT-REF:** add `engagement_id` and `contracting_entity_id` to the audit record through the generator only. Add no file to `schemas/drafts/`; it is a pinned set.
- **STRICT-JSON:** the strict reader in Node and its Python twin. Every refusal in the plan gets its own test, including the safe-integer bound (`9007199254740993` is refused).
- **RES-CA-CHAPTERED:** quote AB 1405, SB 813 and EO N-9-26 verbatim, with section numbers and page hashes. Mark anything not found as NOT_FOUND; never paraphrase.

## Waiting on The Eye
- **SCH-FIX-V11:** fixes for Codex's VAL-SCH-V11 round 1. It waits on EYE-D-M4-STRICT and EYE-D-M3-PATHS.
- **REGISTER-SCHEMA, REGISTER-ACCESS and REGISTER-CONFLICT:** they wait on EYE-01 and EYE-D-REGISTER. REGISTER-CONFLICT also waits on RES-CA-CHAPTERED.

## Now seated with Google (`518e3cb`, `167b545`)
- the 13 W*-C* wave builds;
- the eight former LEXI tickets: BUG-MCP-*, BUG-UNIT-*, COORD-102, COORD-134, COORD-METRICS.
