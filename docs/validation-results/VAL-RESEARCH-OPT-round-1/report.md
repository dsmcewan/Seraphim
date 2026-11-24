## VAL-RESEARCH-OPT · Codex validation

Tested commit `b3005eadf7965b4d5269ffcbf0378092d9992f34` on Node `v22.23.4` with `NODE_PATH` unset and test isolation disabled. All five digests matched before testing. The shipped suite passed **7/7**. The private held-out suite passed **6/9**. No tracked files changed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Effort rule | **PASS** | Across ceilings 0–19, `planEffort` allowed zero specialists for facts, the lesser of subject count and ceiling for comparisons, and the ceiling for investigations. |
| 2 | No overlap | **FAIL** | Two overlap cases reproduced below. The scripted team run confirmed that ordinary duplicate refusals occur before session start and billing. The coordinator bypassed refusal. |
| 3 | Guard | **PASS** | The scripted team received `EFFORT_RULE` and `DUPLICATE_DELEGATION` for refused specialists. The team file matched the brief’s digest and remained unchanged. Independent comparison with the upstream OPHANIM copy is **NOT_ESTABLISHED** offline. |
| 4 | Tool-call tiers | **PASS** | The guard capped the runner’s bound at 10 for a fact coordinator and 15 for comparison specialists. It preserved already-lower bounds. |
| 5 | Yield | **PASS** | The last record determined each member’s contribution, with separate coordinator rounds counted separately. Failed records contributed zero evidence. Yield ratios were `null` with zero requests and tokens. |
| 6 | Advice and model mismatches | **FAIL** | `marginalStop` required two billed rounds and returned advice. `servedModelMismatches` omitted a known fallback model when the answer failed report validation. |
| 7 | Citation integrity | **NOT_ESTABLISHED** | The local attribution ratio, binary faithfulness ratio, and harmonic mean matched the checked arithmetic. The local document does not specify partial-credit weighting or how to identify verifiable claims in the input. Source 5 was unavailable for independent comparison. |
| 8 | Source fidelity | **NOT_ESTABLISHED** | The sandbox had no network access. This applies individually to all seven sources: Anthropic, MAST, LiveResearchBench, Dr. Bench, DREAM, *Not Worth Another Token*, and Shimomoto’s account. |

### Reproductions

- **2, missed duplicate.** Under an investigation plan with two available slots, give two distinct specialist IDs the same question, “What is it and why is it as it is?”, and the same nonempty scope. Both reach the runner. The question leaves no tokens after filtering, so its similarity to itself is scored as zero.
- **2, false duplicate.** Under a comparison plan for `C` and `R` with two available slots and a shared scope, submit “For C, document compiler and runtime performance.” followed by the same question for `R`. The second call throws `DUPLICATE_DELEGATION`. Tokenization drops the single-letter names, and substring matching finds both letters in the shared wording.
- **6, omitted model mismatch.** Pass `servedModelMismatches` a node with `state: "failed"`, `error.code: "INVALID_REPORT"`, a requested `seat.model`, and a different, known `served_model`. It returns `[]`. The team records the serving model before validating the report, so such a node can have received an answer.

### SHA-256 digests read from disk

| File | SHA-256 |
|---|---|
| `research/optimize.mjs` | `10d474c7911c435d6120459bdc8ed0c985605710a2e26e1774b8a9b73ddf465b` |
| `research/README.md` | `4d0322e5de00c83d527366cf058c176fff963d857b75b137c45955bd9b4be026` |
| `tests/research-optimize.test.mjs` | `e26258518d8f5cb1373f016655f25dc0d3e68a5ebd6728b77a3e21328366c3b6` |
| `docs/research/research-on-research.md` | `855243e7d0c58f27a2fcf21960e0ff69ce4337015449826217aa3f1e8493c1d5` |
| `pantheon/src/antigravity/research.mjs` | `10a05d43cbc08b08dd828ef99e30d91c310d39b428f0464d19f138f2f0d1f38a` |

**Raw run output** (`.codex-validation/raw-run.txt`) SHA-256 `d0d4a129df79a7c31bb76c0d9b871f9fe9ef316cc53596cf5f748f63b9df340a`.

**Private held-out suite** was 5,409 bytes, SHA-256 `4b38a5e614b75b7cc13ba78eb2ccc5c5cc3308b2f2ecf751ee5057c4cdf63bd0`.