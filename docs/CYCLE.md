# The cycle check: ongoing reflection, coaching and evaluation

```
activation_authority: NONE
```

The owner asked on 2026-11-24 for ongoing coaching, evaluation and reflection for OPHANIM and Seraphim. Seraphim already had the parts (`reflect/reflect.mjs`, `coach/coach.mjs`, the validation records) and nothing that called them or said when they had fallen behind. `scripts/cycle.mjs` is that one caller. **It reports and decides nothing:** it writes no file, calls no model, and its DUE lines are advice to the reader, not a gate.

## Run it

```
npm run cycle                      # a table
node scripts/cycle.mjs check --json
node scripts/cycle.mjs check --strict   # also fail when something is due
```

On `claude/kg-core-import` at `559ee29`:

```
reflection  28 valid in 11 file(s); 5 commit(s) since the newest (limit 40)
coaching    0 verified log(s) with a coach round
evaluation  35 ticket(s) offered for review; 2 of 16 validation ticket(s) done, 13 open; 16 result(s) recorded
board       233 ticket(s): 51 done, 103 blocked
DUE     coaching: no verified coach log with a coach round in this tree
```

## What it checks

| | Broken (the command fails) | Due (advice) |
|---|---|---|
| **Reflection** | A file in `docs/reflections/` that is not a valid `seraphim.reflection/v1` | None recorded, or more than 40 commits since the newest (`--reflect-every N`) |
| **Coaching** | A `coach-log*.jsonl` whose hash chain does not verify | No log holding a coach round, or more than 80 commits since the newest (`--coach-every N`) |
| **Evaluation** | A directory in `docs/validation-results/` for a ticket the board does not have | A `VAL-` ticket the board calls done with no recorded result |

It also counts the tickets offered for review and the validation tickets still open, so the queue waiting on an evaluator is in view each time.

A coach round is a packet the coach module accepted. The module admits only a coach from another lab, so a same-lab review, a refused attempt and an empty log count for nothing here.

## Using it as the ongoing loop

- **Each seat, when it settles a piece of work:** run `npm run cycle`. If reflection is due, write one (`reflect/README.md`) and check it with `node reflect/reflect.mjs check FILE`. If coaching is due, the next piece of work gets a cross-lab coach round through `runCoach`, and its log is committed beside the work.
- **At a check-in:** the line counts are the agenda: what is offered and unevaluated, what is due.

## Not done here, and why

- **No scheduled run and no CI workflow.** Either would start something recurring on the owner's account: a workflow uses Actions minutes on a private repository, and a coach round spends model calls. Both are the owner's to switch on. A workflow would need three steps (`npm ci --ignore-scripts`, `npm test`, `node scripts/cycle.mjs check`), `contents: read` only, a full-history checkout, and actions pinned by commit hash.
- **No gate.** Nothing on the board's write path calls this. Requiring a reflection or a coach log before an offer for review is a change to `scripts/board.mjs` and a decision for The Eye (loop evaluation, gap S7).
- **Limits by commits, not by tickets.** A commit count is what git can state for certain; it is a rough clock. The limits are defaults, not findings.
- **It cannot tell a good reflection from a valid one,** or whether a coach's findings were acted on. It checks that the records exist, verify and are recent.

## OPHANIM

OPHANIM is archived and takes changes only as requests to The Eye, so nothing is changed there. The request is `docs/requests/2026-11-24-ophanim-ongoing-coaching.md`.
