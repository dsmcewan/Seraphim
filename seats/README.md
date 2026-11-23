# A/B testing models in seats

```
activation_authority: NONE
```

Should a new model replace the one a seat runs on? The owner asked for this on 2026-11-23. The board already states the rule (COORD-102, COORD-115, COORD-141): **the incumbent stays unless the challenger's lead is shown on matched live runs.** `seats/ab.mjs` decides that from trial records. It runs no model, and nothing calls it yet.

## How a test works

1. Pick a seat, its incumbent model (arm A) and a challenger (arm B).
2. Both arms attempt the same tasks, live. `firstArm(task, seed)` fixes which arm goes first on each task, so neither always does.
3. A validator from a third lab judges both arms of a task.
4. `decide()` reads the trials and returns a verdict with its reason.

## What counts

| Rule | Detail |
|---|---|
| **Matched pairs only** | A task counts once, and only if both arms attempted it. Unmatched tasks are listed, never scored. |
| **Live only** | A local or synthetic result decides nothing (`NOT_LIVE`). |
| **The model that answered** | A trial served by a model other than the one asked for is excluded (`MODEL_MISMATCH`). |
| **Judged by another lab** | A validator on the same lab as the model it judged is excluded (`PROVIDER_MONOCULTURE`). An unstated lab is excluded (`LAB_UNKNOWN`). Both arms of a task need the same validator lab. |
| **The measure** | First-pass gate survival. `not_established` is not a pass. |
| **Cost never promotes** | Median cost per attempt and per pass are reported. They don't enter the decision. |

## The decision

`promote_challenger` needs all three:
- at least 20 matched pairs (`min_pairs`; the caller may change it);
- the challenger ahead on the tasks where the arms disagree;
- an exact two-sided sign test on those tasks giving p ≤ 0.05.

Anything else is `keep_incumbent`, with one of: `INSUFFICIENT_PAIRS`, `NO_DIFFERENCE`, `INCUMBENT_AHEAD`, `LEAD_NOT_ESTABLISHED`. A tie keeps the incumbent.

**This is stricter than the board's wording.** The board says the lead's confidence interval must exclude zero. The 95% interval is reported, but the exact test is always the stricter of the two. For example, 5 against 13 has an interval above zero and is not promoted. Deliberately breaking the code showed that a separate interval condition never changed a verdict, so it was removed from the decision.

**A verdict is advice.** Changing a seat's model is a signed roster or route-policy change, which is The Eye's.

## Tests

`tests/seats-ab.test.mjs` has 6 tests. Seventeen deliberate breaks each turned them red.

## Open choices for The Eye

| # | Question | Draft choice |
|---|---|---|
| AB1 | Is first-pass gate survival the only deciding measure? | Yes. The roadmap's scorecards also list boundary attempts, confabulation rate and drift (Wave 3). They aren't recorded yet. |
| AB2 | 20 pairs and p ≤ 0.05 | Starting values. Twenty pairs can only show a large lead: about 6 to 0 on the disagreements. A small real improvement needs many more tasks. |
| AB3 | Stopping a test early | Not allowed for. Checking the result repeatedly and stopping at the first win inflates false promotions. Fix the task count before the test starts. |
| AB4 | Where trials come from | The ledger (SCH-3), once frozen and written. Until then there are no live trials, so every verdict is `INSUFFICIENT_PAIRS`. |
| AB5 | Which tasks | Not defined. They should be the seat's real work, chosen before either arm runs. |
