# The coach

```
activation_authority: NONE
```

The owner asked for the Codex coach to be built into OPHANIM (2026-11-23). OPHANIM is archived, and its copy here stays byte-identical ([PROVENANCE.json](../PROVENANCE.json)). So the coach is Seraphim's own module, built to sit in OPHANIM's lifecycle between **implement** and **review** (`ophanim/operate/stages.mjs`). Nothing calls it yet. Codex validates it (VAL-COACH).

## What a coach is

A coach is a seat from a lab other than the builder's. It reads a piece of work before review and validation, and returns corrections. Today that is Codex coaching Claude in a chat thread. This module makes that a recorded stage that any eligible seat can fill.

```
implement ──► coach ⇄ builder (at most 3 rounds) ──► review ──► validate ──► outcome
```

## The rules

| Rule | Detail |
|---|---|
| **Who may coach** | The cross-lab rule of `proposals/ownership`. The coach is never the builder's own seat, its lab, or its stated base-weight lineage. An unstated lab is refused, not assumed. |
| **A coach never approves** | A packet's assessment is `proceed`, `revise` or `escalate`. `proceed` means "I have no blocking finding". It is not acceptance. Acceptance stays with the gate and The Eye. |
| **Findings** | Each finding is `blocking` or `advisory`. A blocking finding names its evidence and a correction. A packet also lists what the coach could not verify. |
| **The builder answers everything** | Every blocking finding is answered exactly once: `addressed`, or `disputed` with a reason. The answer carries the new work's SHA-256, and the next round coaches that digest. |
| **Disputes are carried** | A dispute goes on to the reviewers and The Eye. Neither side overrules the other. |
| **The loop is bounded** | At most 3 rounds. It ends on `proceed` or `escalate`. At the bound it ends as `unresolved`, never `proceed`. |
| **Nothing from a refusal** | A refused coach, a malformed packet, an incomplete answer, or an answer from a model other than the one asked each end the loop as `refused` or `unresolved`. |
| **Rotation** | The seat or lab that coached a piece of work never validates that work (C1). |
| **The record** | Every turn is one line of a hash-chained log, in the canonical form the signed records use. `node coach/coach.mjs verify LOG` re-derives the chain. |

The module calls no provider. The caller supplies `coachTurn` and `builderTurn`, the same way the research team is given `runNode`.

## Choices (all decided by The Eye, 2026-11-23)

| # | Question | Draft choice |
|---|---|---|
| C1 | Can the coach also validate the same work? | **Decided (The Eye, 2026-11-23): rotate.** The seat or lab that coached a piece of work never validates it; Agy coaches what Codex validates. `validatorRefusal` enforces it from the recorded contributions (`COACH_VALIDATES`). |
| C2 | Is the coach always Codex? | **Decided (The Eye, 2026-11-23): no.** Any model seat that passes the cross-lab rule. |
| C3 | Is coaching mandatory? | **Decided (The Eye, 2026-11-23): optional for now.** Nothing calls this module yet, and Codex has not validated it (VAL-COACH). |
| C4 | Log lines are unsigned | **Decided (The Eye, 2026-11-23): the log moves onto the signed ledger (SCH-3) once the schemas are frozen** (board ticket COACH-LEDGER). Until then the chain detects edits, and, as with the gate's log, cutting lines off the end needs an external anchor. |
| C5 | Coach turns as a graph source | **Decided (The Eye, 2026-11-23): later** (board ticket COACH-GRAPH, after VAL-COACH). The log's form would let the knowledge graph index findings and disputes per ticket. |

## Tests

`tests/coach.test.mjs` has 7 tests. Fourteen deliberate breaks of the module each turned them red.
