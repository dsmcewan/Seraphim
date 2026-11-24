## VAL-SEAT-AB · Codex validation

Tested commit `b3005eadf7965b4d5269ffcbf0378092d9992f34` offline on Node `v22.23.4` with `NODE_PATH` unset and in-process test isolation. All three digests matched before testing. The repository suite passed 8/8. The held-out suite passed 6/7. No tracked files were modified.

| File | SHA-256 read from disk |
|---|---|
| `seats/ab.mjs` | `6b7259d188a6bc6e49feba1c077c47cc0a49c538f50b8de4fc13eb09233577d6` |
| `seats/README.md` | `d00436992148ba9a0979a385ca7208ead8340eec1490642cdf7ab6c7f0ae8c74` |
| `tests/seats-ab.test.mjs` | `893f0dab9a3dc173b6b03182f5b49c900b3cb52e15a3afd0c71bd79fe711443c` |

| Item | Result | Evidence |
|---|---|---|
| 1. Matched pairs only | **PASS** | Duplicate attempts counted once. Unmatched tasks from either arm were listed and left pair counts and scores unchanged. |
| 2. Live, requested model, independent lab | **PASS** for record filtering. **NOT_ESTABLISHED** for live provenance. | The module excluded records marked non-live, served-model mismatches, same-lab and unstated validators, and pairs with different validator labs. Real provider execution and judge identity could not be verified in the offline sandbox. |
| 3. Deciding measure | **PASS** | The supplied first-pass `gate` determined survival. `not_established` contributed zero passes. Changing costs changed the reported medians and left the decision unchanged. |
| 4. Decision | **PASS** | With documented defaults, decisions matched an independent exact binomial calculation across all disagreement counts for 19, 20, 21, and 37 pairs. Ties retained the incumbent, and all verdict branches returned their expected reasons. |
| 5. Order | **PASS** | Both arms went first across the sampled tasks. The same seed reproduced the assignments, and changing the seed changed them. |
| 6. Early stopping | **FAIL** | The module divides alpha across the supplied looks, but accepts a replacement schedule after results are available. The seeded replay reproduced the planned rate below 1%. The every-10-pair rate was 5.73%, which rounds to 5.7% at the README’s precision. |

**Item 6 reproduction.** Supply 100 valid matched pairs with six challenger-only passes and 94 concordant outcomes. With the default five looks, `decideSequential` returns `finished` and keeps the incumbent at per-look alpha `0.01`. Call it again with the identical trials and task order and `looks: [100]`. It returns `promote` at alpha `0.05` with exact p = `0.03125`.

Replay the checked-in simulation with seed 11, 6,000 runs, and both arms at a 0.6 pass probability. Logging the measured rates gives 344/6,000 false promotions (5.73%) with looks every 10 pairs and 49/6,000 (0.82%) with the five planned looks. A single final look gives 114/6,000 (1.90%).

**Run evidence**

- Raw output SHA-256 `78f5ed93e779d5e46d44041e2802b30145bf8ca4370876f165d4e14c7b5df44e`
- Private held-out tests, 5,560 bytes, SHA-256 `8212de55f82b31532f10bb62b703c8a8655485a93ec2efc4fe34dce671b10596`