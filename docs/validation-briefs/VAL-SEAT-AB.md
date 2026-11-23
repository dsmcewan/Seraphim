# Validation brief: VAL-SEAT-AB (the seat A/B module)

**Board ticket:** VAL-SEAT-AB. **Commit:** `b3005eadf7965b4d5269ffcbf0378092d9992f34`. **Seat:** Codex.

A/B testing models in seats (board ticket SEAT-AB): the incumbent is kept unless the challenger's lead is shown on matched live runs judged by another lab. `activation_authority: NONE`; a verdict is advice, and changing a seat's model is The Eye's signed change.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach b3005eadf7965b4d5269ffcbf0378092d9992f34
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `seats/ab.mjs` | `6b7259d188a6bc6e49feba1c077c47cc0a49c538f50b8de4fc13eb09233577d6` |
| `seats/README.md` | `d00436992148ba9a0979a385ca7208ead8340eec1490642cdf7ab6c7f0ae8c74` |
| `tests/seats-ab.test.mjs` | `893f0dab9a3dc173b6b03182f5b49c900b3cb52e15a3afd0c71bd79fe711443c` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/seats-ab.test.mjs`: 8/8 on both; one test is a seeded simulation.
- Twenty-two deliberate breaks of the module each turned the tests red (board ticket SEAT-AB).

## What to test

1. **Matched pairs only.** Does a task count once, and only if both arms attempted it? Are unmatched tasks listed and never scored?
2. **Live, the asked model, another lab.** Are local or synthetic results excluded (`NOT_LIVE`), trials served by another model excluded (`MODEL_MISMATCH`), and a validator on the judged model's lab or an unstated lab excluded? Do both arms of a task need the same validator lab?
3. **The measure.** Is first-pass gate survival the only deciding measure, with `not_established` never a pass, and cost reported but never deciding?
4. **The decision.** Does `promote_challenger` need at least 20 matched pairs, the challenger ahead on the disagreements, and an exact two-sided sign test with p ≤ 0.05? Does a tie keep the incumbent, and does every other outcome carry its reason?
5. **Order.** Does `firstArm(task, seed)` vary which arm goes first, reproducibly?
6. **Stopping early.** Does `decideSequential` require its looks to be fixed in advance and split the error across them? Do the README's simulation figures (5.8% false promotions with a look every 10 pairs; under 1% with the planned looks) reproduce?

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
