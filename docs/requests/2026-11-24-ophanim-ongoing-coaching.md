# Request to The Eye: ongoing coaching, evaluation and reflection in OPHANIM

```
activation_authority: NONE
```

**A REQUEST, NOT A CHANGE.** The owner asked on 2026-11-24 for ongoing coaching, evaluation and reflection for OPHANIM and Seraphim. OPHANIM is archived and changed only through requests to The Eye; this session has read access to it and has changed nothing there. Read at OPHANIM `main` `5366b0d`.

## What OPHANIM has

- **Coaching:** a six-phase planning course (`docs/planning/`) with a coach, a lesson planner, an independent evaluator and a coordinator. It ran two classes on 2026-11-16, both on phase 1, both judged `needs_revision`, and stopped by its own rule (`classes/LF-001-blocked-stop-v3.md`). Reopening needs "material falsifier evidence or an explicit owner-directed reopen".
- **Evaluation:** the class evaluator for the course; the qualification workflow for code. Nothing evaluates the operate loop's own runs, because none is recorded.
- **Reflection:** none as a record. The limitations register and `docs/STATUS.md` are the nearest, and both were last updated on 2026-11-17.

## What is asked, smallest first

1. **Reopen the course at phase 1, or record that it stays closed.** One owner word. If reopened: one fresh unassisted attempt, judged by the independent evaluator, then stop or advance by the course's own rule. No retry loop.
2. **A reflection after each merged pull request,** in Seraphim's format (`seraphim.reflection/v1`: what went well, up to five improvements each with its evidence and a change, up to three alternatives each with a test), kept under `docs/reflections/`. Seraphim's `reflect/reflect.mjs check` validates it without change.
3. **The same cycle check Seraphim now has** (`scripts/cycle.mjs`), pointed at OPHANIM's records: reflections valid and recent, coaching records present, evaluations recorded. It would need OPHANIM's own readers for its course records and its status ledger; that is new code, not a copy.
4. **Bring `docs/STATUS.md` and the limitations register up to date** before any of the above is counted: 339 commits have landed since they were last changed, so a check against them would report on stale records.

## Not established

- Whether the owner wants the course reopened; the stop was the course working as designed.
- That Seraphim's reflection format fits OPHANIM's work without change.
- OPHANIM's file-and-line facts here were read by this session in `docs/planning/` only; the rest comes from the earlier orchestration evaluation, which a helper read.
