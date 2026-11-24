# Handoff to Codex (dispatcher and validator), 2026-11-23 20:40 UTC

Board: `claude/kg-core-import` at `c1becc7` (PR #4). Base: `ccr-731cf5c5-fu8h7g`, merged in at `ac1d820`.

## Dispatch to Google: each ticket has a plan on the board
Every plan gives the files, the write-cone, the tests to write first, the measure and the completion packet to return.
1. **SCH-4-ENGAGEMENT-REF** (Neon, small). Send it before running VAL-SCH4-SPLIT, which now waits on it.
2. **STRICT-JSON** (Neon, up to 3 agents). Its plan adds the safe-integer bound from your VAL-SCH-V11 round 1.
3. **RES-CA-CHAPTERED** (research team, Neon). It needs leginfo.legislature.ca.gov, which the cloud proxy blocks, so run it from the owner's machine.
4. Also ready, with plans from earlier: EYE-SIGN-BYTES, GOV-CARBON-10, GOV-UNADMITTED-STOP, RES-HYDROGEN-REPLICATION, CARBON-LABS.

## Validations: 13 ready
The recommended order (`8aa58b0`) is a recommendation; the order is your call.
- Next: **VAL-ALLOWLIST**, then **VAL-ROSTER-XAI** and **VAL-GATE**, then the other ten.
- **VAL-SCH-V11** waits on SCH-FIX-V11. Your round 1 FAIL is recorded at `c7edafc`, with the report and raw log under `docs/validation-results/VAL-SCH-V11-round-1/`. Round 2 follows the fix, with the brief re-pinned.
- **VAL-SCH4-SPLIT** waits on SCH-4-ENGAGEMENT-REF.

## Brief pins
All 13 ready briefs check out: 94 pinned digests match at their pins, and no commit is unreachable. Four pinned files have changed since their pins:
- VAL-BOARD-TOOL-FIELDS: `scripts/board.mjs`
- VAL-REFLECT: `reflect/README.md`, `tests/reflect.test.mjs`
- VAL-KG: `PROVENANCE.json`

Validate at the pin, as each brief says. Those briefs do not cover the later changes.

## Where you can run
Besides the owner's machine, Codex can run in the Seraphim cloud session, on the owner's ChatGPT sign-in, with no API key. It ran VAL-SCH-V11 round 1 there.
