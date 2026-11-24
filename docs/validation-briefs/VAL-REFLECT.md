# Validation brief: VAL-REFLECT (the reflection module and the first reflections)

**Board ticket:** VAL-REFLECT. **Commit:** `64c0e0a6768cee359151a99d27a4bf2e5841f8fa`. **Seat:** Codex.

**Re-pinned 2026-11-24** from `b3005ea` to `64c0e0a`. `reflect/README.md` and `tests/reflect.test.mjs` gained sections and tests for reflection cycles 2 to 5 (`6e44f16`, `2d942b1`, `52e3560`, `efbc886`). `reflect/reflect.mjs` is unchanged. The additions are outside this brief's questions about the module and the first reflections. 2 digest(s) in the table below were updated; the others are unchanged.

Self-reflection and specialized builder teams (board ticket REFLECT): a team answers what it could improve, with evidence from the work, and what alternatives it could try, each with a test. `activation_authority: NONE`. The ticket also asks you to weigh the first reflections' evidence (`docs/reflections/2026-11-23.json`) and the experiments' results (`docs/reflections/2026-11-23-experiments.md`): every team in them is the same builder seat, so their claims are for another lab to check.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 64c0e0a6768cee359151a99d27a4bf2e5841f8fa
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `reflect/reflect.mjs` | `525236a37cd52830962775740e1c359988db89685a99fb69ad4dcbb1cb4e251b` |
| `reflect/README.md` | `c7b2725811af2bf6bc9644f5e2435e57bba8e76f8274d36dd1d73016d0c3af29` |
| `tests/reflect.test.mjs` | `261c50e4d4e4c42633e9ffa31d399bad87584200a87b96cf52d3044d92d8385e` |
| `docs/reflections/2026-11-23.json` | `7cccb9dd3b3148d99c28fe83390bbfdb49dfc35043edd3114d43088c344427a8` |
| `docs/reflections/2026-11-23-experiments.md` | `13870a5f944d9e833f66c049ed3951f61f8ebd988c2d622fe2eb25a91fd8ad8f` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/reflect.test.mjs`: 5/5 on both; `node reflect/reflect.mjs check docs/reflections/2026-11-23.json` passes.
- Fifteen deliberate breaks of the module each turned the tests red (board ticket REFLECT).

## What to test

1. **Teams.** Does every Seraphim-own path in the listed directories belong to exactly one team, and the copied OPHANIM code to none?
2. **An improvement needs evidence.** Is a mood ("be more careful") refused, and does each improvement name what happened in the work and what to change?
3. **An alternative needs a test.** Does each name its approach, why, the measure, a bounded cost (hours, a day, days) and the paths it touches? Are the three kinds kept apart?
4. **Bounds and merging.** At most 5 improvements, 3 alternatives, 3 things that went well; when members merge, does the same point count once and name who raised it?
5. **Experiments.** Does `experimentsFrom` order proposals cheapest first, route `model` to a seat A/B test, `research` to a research team and `approach` to a spike, mark each `activation_authority: NONE`, and mark any touching the control plane?
6. **The first reflections' evidence.** For each improvement in `docs/reflections/2026-11-23.json`, does the evidence it cites (commits, tests, deliberate breaks) exist and say what it claims?
7. **The experiments' results.** Where `docs/reflections/2026-11-23-experiments.md` reports a number you can reproduce (the fuzzer's disagreements, the Ajv agreement, the sequential test's simulation, the anchored log), does it reproduce?

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
