# Coaching record for this study

**Cross-lab coach, 2026-11-24.** Gemini (gemini-4-carbon, seat AGY, lab GOOGLE) coached the study through `runCoach`, admitted by the module's cross-lab rule (`run-coach.mjs`; log `coach-log.jsonl`, 4 lines, verified by `node coach/coach.mjs verify`). Round 1: six blocking findings, all answered as addressed (`answers/round-1.json`). Round 2: `proceed`, nothing open or disputed. Turns are cached in `turns/` so the log rebuilds the same way.

The owner asked, on 2026-11-24, for coaching to be tracked as the work goes. Seraphim's coach module (`coach/`) defines what counts: a coach from another lab reads the work, returns a packet of findings, and the builder answers every blocking finding. Its turns go in a hash-chained log.

**Before the Gemini coach ran**, the findings below came from Claude subagents (the attempt agents of the pilot and v2 rounds). The builder is also Claude, and the module refuses them as coaches: `admitCoach` returns `SELF_REVIEW` ("CLAUDE never reviews CLAUDE output").

So `2026-11-23-task-construction.json` is a **findings record**, not a coach log. It holds:

- the work's SHA-256 before and after (over `attempt.py` and `build_tasks.py` at `4a0bd5b` and `4d3cb49`);
- the findings as one coach packet (`seraphim.coach-packet/v1`), and the builder's answers, both accepted by the module's own `packetRefusal` and `answerRefusal`;
- who raised each finding, and the module's admission result for each of those models.

| Finding | Severity | Raised by | Answer |
|---|---|---|---|
| provenance-output | blocking | Fable | addressed, 4d3cb49 |
| missing-context | blocking | Haiku, Fable | addressed, 4d3cb49 |
| cross-task-leak | blocking | Sonnet | addressed: one task per agent |
| batch-room | blocking | Haiku | addressed: one task per agent |
| web-only-task | blocking | Haiku, Opus | addressed: 10d6a911 excluded |
| stray-tools | advisory | Haiku | brief limited to file reads and writes |

**Going on:** each new finding is added to `record.mjs` (or a new dated record) with who raised it and the answer, then `node research/metr-3b1/coaching/record.mjs` rewrites the record and re-runs both validators. If a cross-lab coach is run, its turns go through `runCoach` into a coach log beside this file, and `node coach/coach.mjs verify LOG` checks the chain.

Not recorded as coaching: problems the builder found itself (the scorer's timeout handling, grok-4.7 answering as an agent, the network proxy cutting calls at 300 s). Those are in the commit history and the study README.
