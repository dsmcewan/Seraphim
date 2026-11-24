## VAL-REFLECT validation report

Tested detached commit `64c0e0a6768cee359151a99d27a4bf2e5841f8fa` with Node `v22.23.4` and `NODE_PATH` unset. All five pinned digests matched before testing. The scoped suite passed **35/35** using file-backed child-process I/O and in-process test isolation. The full `npm test` run and its fallback did not complete successfully in the sandbox. No tracked files changed.

| # | Check | Result |
|---|---|---|
| 1 | Teams | **FAIL.** All 1,186 Seraphim-owned paths checked in the team directories matched exactly one team. To reproduce the failure, pass the paths in `PROVENANCE.json` to `teamOf`. It assigns 44 copied paths to `graph` through `scripts/`, including `scripts/test-gates/check.mjs`. |
| 2 | Improvement evidence | **FAIL.** The validator refuses a bare mood as the observation and refuses empty evidence. To reproduce the failure, take a valid improvement and replace only its evidence with a generic exhortation that names no event or artifact. `reflectionRefusal` returns an empty list. |
| 3 | Alternative measure | **FAIL.** Required fields, cost values, and the three kinds are checked. To reproduce the failure, replace only a valid alternative’s `test` with a nonempty aspiration that specifies no measurement or success criterion. `reflectionRefusal` returns an empty list. |
| 4 | Bounds and merging | **FAIL.** Individual packets enforce the 5/3/3 limits, and a repeated observation with only case and punctuation changed merges with both contributors named. To reproduce the failure, merge two valid same-work reflections with distinct observations written entirely in Japanese. Both normalize to an empty key, and the merge returns one improvement attributed to both members. The merge also returned six distinct improvements from two individually valid packets. Whether the packet cap applies to the merge result is **NOT_ESTABLISHED** because the merge returns a partial record. |
| 5 | Experiment proposals | **FAIL.** Cost ordering, all three routes, `activation_authority: NONE`, and the six canonical control-plane prefixes passed. To reproduce the failure, add a leading `./` to an otherwise valid repository-relative control-plane path and pass the reflection to `experimentsFrom`. The packet is accepted and the experiment is classified as `PROPOSAL`. |
| 6 | First reflections’ evidence | **NOT_ESTABLISHED.** The cited commits and documents exist. Several establish the observations directly, while others establish only the resulting changes or record the builder’s account. Details below. |
| 7 | Experiment results | **NOT_ESTABLISHED.** The fuzzer counts, baseline ownership count, and checkpoint result reproduced. Ajv agreed on every case replayed, with an incomplete match to the reported corpus size. The seeded simulation reproduced the main result and yielded slightly different point estimates. Details below. |

### First reflections’ evidence

- **Schemas.** The brief history confirms the two re-pins, from `60ea6ad` to `5784564` to `28b2837`. S2 at `28b2837` documents the JavaScript/Python `1.0` difference and says it was found while building S1. The discovery circumstances are **NOT_ESTABLISHED** beyond that record.
- **Gate and ownership.** `5784564` corrects the ceremony ticket from EYE-02 to EYE-03. The reported day-long duration is **NOT_ESTABLISHED**. VAL-CONES records both the open-question discrepancy and the stale test count. `7f82fe8` records the URL-pattern correction and the test that prompted it.
- **Graph.** The dashboard snapshots contain 94 and 97 tickets. The `9f58fc8` commit message records the interrupted full suite. `60ea6ad` records the correction to the global-parser result and points to the pinned-parser fix.
- **Research and seats.** `1a1d77f` contains the subject-aware rule and integration test. The earlier failing run is **NOT_ESTABLISHED**. RO2 supports the claim that the 80% threshold lacked run data. The cited commits contain the coach seat check, marginal-stop coverage, and A/B interval change. The subject rule is already present in `1a1d77f`, before the cited `7215cf3`. `feb006b` records the interval mutation’s outcome, but the full four-survivor count is **NOT_ESTABLISHED** from the available records.

### Experiment replay

- **Differential fuzzing.** At `e9b7ae2`, seeds 1–3 produced **0 disagreements in 180,000 cases** across mini-schema, Ajv, and Python jsonschema. The historical planted control reproduced **59 disagreements in 10,000** for the identity schema.
- **Ajv.** The pre-experiment test replay produced **0 disagreements across 1,153 comparisons** with mini-schema, comprising 103 valid and 1,050 invalid. Strict compilation and unknown-keyword and unknown-format rejection passed in the scoped suite. The exact reported corpus of 1,161 cases is **NOT_ESTABLISHED**.
- **Sequential simulation.** The checked-in seed-11 replay over 6,000 runs gave **5.73%** false promotions with looks every ten pairs, **1.90%** for a final-only look, and **0.82%** with planned looks. The large lead used **53.94 pairs** on average. The small lead was detected **14.17%** of the time with planned looks and **26.75%** with a final-only look. The exact reported 5.8% is **NOT_ESTABLISHED**.
- **Anchored log and ownership.** The historical checkpoint test confirmed that ordinary replay accepts the truncated chain, checkpointed replay returns `LOG_BEHIND_CHECKPOINT`, and a different checkpointed head returns `CHECKPOINT_MISMATCH`. The historical ownership baseline reproduced **8 of 886** tracked paths. The three proposed ownership variants were **NOT_ESTABLISHED** by replay.
- **Network-dependent checks.** Direct verification of remote PR metadata, published dashboard behavior, and live research runs is **NOT_ESTABLISHED** in the offline sandbox.

### Digests

| Pinned file | SHA-256 read from disk |
|---|---|
| `reflect/reflect.mjs` | `525236a37cd52830962775740e1c359988db89685a99fb69ad4dcbb1cb4e251b` |
| `reflect/README.md` | `c7b2725811af2bf6bc9644f5e2435e57bba8e76f8274d36dd1d73016d0c3af29` |
| `tests/reflect.test.mjs` | `261c50e4d4e4c42633e9ffa31d399bad87584200a87b96cf52d3044d92d8385e` |
| `docs/reflections/2026-11-23.json` | `7cccb9dd3b3148d99c28fe83390bbfdb49dfc35043edd3114d43088c344427a8` |
| `docs/reflections/2026-11-23-experiments.md` | `13870a5f944d9e833f66c049ed3951f61f8ebd988c2d622fe2eb25a91fd8ad8f` |

- Raw run output SHA-256 `02fde32dd44f4855cc0423b4bee4b3be5a4edaefa224d4470768f36f949d5e88`. [raw.log](/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/val-reflect-r1/.codex-validation/raw.log)
- Private held-out tests, **4,113 bytes**, SHA-256 `5d9933e2b6bfaacf6e66f52611d168e65c3af424d80bf840c2b880e7d0c7f4c9`.