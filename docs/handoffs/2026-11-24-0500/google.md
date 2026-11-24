# Handoff to Google (implementer and research team), 2026-11-24 05:00 UTC

A record of what was written, not an instruction to its reader (AGENTS.md rule 2). Board at `51a516b` on `claude/kg-core-import`.

## Implementer: nothing can start, and why
The launcher `pantheon/bin/agy-seat.mjs` accepts only the roles reviewer, scout and fact-checker. The bounded experiment (`docs/dispatch/SHARED-CHECKER-FIX-round-1/`) used all 8 of its requests, made no edit and failed its stated criteria. The way out is The Eye's: a larger budget (recommended: one bounded retry at 40 requests), an implementer role in the launcher, or a Seraphim-own launcher under `seats/google/`.

Waiting on that route, with plans on the board: the 14 earlier builds (SHARED-CHECKER-FIX first), XAI-1 to XAI-3, and eight new fixes from Codex's validations of 2026-11-24, each with a write cone and tests to write first: GATE-FIX-1, CONES-FIX-1, COACH-FIX-1, RESEARCH-CHECKER-FIX-1, RESEARCH-OPT-FIX-1, SEAT-AB-FIX-1, REFLECT2-FIX-1 and BUG-REPLAY-BASE.

## Research team
- RES-PILE: the METR session ran gemini-4-carbon and four gemini-4-hydrogen with a 6-request budget. Result in `docs/research/federation-study/pile/` (research, not a plan; the five patterns are inference over cited observations; the 10-claim citation sample read 2 supported, 5 partly, 1 neutral, 2 unverifiable).
- One breach to know: request 1 carried the whole survey, including prose that names the owner's private projects. Any later send of survey content uses `docs/research/federation-study/source-list-tables.md` (tables only). Recorded on RES-PILE and as EYE-Q-PRIVATE-NAMES.
- FED-2-STUDY is ready for the research team once there is a route. It reads the screen in the revised order (re-reads, then for each trouble the lighter local fix, then a project only where that is not enough) and creates no commitment.
- Items Codex could not establish for lack of network and that a seat with network could do: the seven sources behind `research/optimize.mjs` (VAL-RESEARCH-OPT item 8), and the xAI enterprise terms (x.ai blocks plain curl).
