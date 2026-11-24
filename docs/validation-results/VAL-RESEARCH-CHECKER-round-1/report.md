# VAL-RESEARCH-CHECKER — Codex validation

**Commit tested:** `8fe96b4201a1d40b27bbc3d6fea5eeda834b5112`  
**Environment:** Node `v22.23.4`, `NODE_PATH` unset, offline, with in-process test isolation disabled. All seven pinned digests matched before testing. The repository suite passed **12/12**. The held-out suite passed **7/10**. Tracked files were untouched.

| Item | Status | Evidence |
|---|---|---|
| 1. Who may check | **FAIL** | The four restrictions worked for ordinary model seats, with zero calls. To reproduce the failure, call `checkClaims` on one readable finding with researcher seat `AGY`, lab `GOOGLE`, and a checker with `seat: "EYE"`, a nonempty `model`, and no lab. The checker is admitted and called once. `EYE` was also admitted and called with the same lab, with the same lineage, and when both seats were `EYE`. The ownership policy identifies `EYE` as a human seat, and `checkClaims` accepts it as a checker. |
| 2. Support needs a quote | **FAIL** | All three grounded verdicts rejected edited, borrowed, normalized, missing, and overlength quotes. Whole-source quotes passed at or below 2,000 UTF-16 code units. To reproduce the byte mismatch, return `🦉` as the source and return `supported` with only its leading UTF-16 surrogate as the quote. The module accepts it, although the quote’s UTF-8 encoding does not occur in the source’s UTF-8 bytes. |
| 3. Failures are never support | **FAIL** | Thrown checker calls, refusal-only responses, malformed responses, and invalid verdicts produced `unverifiable`. A reader returning `null` produced `unverifiable` with zero checker calls. To reproduce the failure, use one cited finding and an async `readSource` that rejects with `EACCES`. The checker receives nothing, but `checkClaims` rejects instead of returning an `unverifiable` record. |
| 4. Aggregation | **PASS** | A contradiction took precedence in every source position against every other valid verdict through `checkClaims`. |
| 5. Evaluation set | **NOT_ESTABLISHED** | Every non-null answer quote occurs byte-for-byte in its cited text. The fixture carries only an answer-file reference and matching SHA-256, and each turn received exactly one argument containing `claimId`, `claim`, `ref`, `version`, and `text`. The five planted IDs match the answer labels classified as unsupported. The semantic classification of F19 remains ambiguous. The source supports planned compression but gives no release date, and the brief gives no rule for scoring a composite claim with an unsupported date. The current answer file and the historical fixture at `b3005ea` expose the full key. `research/README.md` gives enough hints to identify the five planted claims. A fresh checker given only the turn payloads and denied access to repository material through tools, retrieval, and prior context is sufficient to close those direct disclosure paths. Enforcement in the real run was not established. |
| 6. Measure | **PASS** | `plantedRecall` and `citationIntegrity` agreed on the exact unsupported claim identities across every valid verdict and an uncited record. A scripted checker labeled all 20 findings `supported` using short verbatim excerpts from their cited sources. All 20 answers passed the quote gate, and recall failed with all five plants missed. An always-`neutral` checker passed the specified recall threshold and produced 15 `false_flags`, which the score reports. Real-model performance is **NOT_ESTABLISHED** because the sandbox has no network. |

## File digests

| File | SHA-256 read from disk |
|---|---|
| `research/claim-checker.mjs` | `34bd1bc4d1f6581461665ebba0fcc32f5ac1bbb811fde39f6771f26afb3e17d5` |
| `research/fixtures/claim-check-eval.json` | `5621e17d83570013ae3a4054d52cd99c104f91952ea4dafe5fc24cd20e198630` |
| `research/fixtures/claim-check-answers.json` | `0552d4aa8e6ddc2c996441f5a6503fbe07b000faaa77977122c0e7cfaa30d19e` |
| `research/README.md` | `4d0322e5de00c83d527366cf058c176fff963d857b75b137c45955bd9b4be026` |
| `tests/research-claim-checker.test.mjs` | `96ec3acabc1965cb75c16a3c94acebe830b6d5634400bcbb95ee76838df418fd` |
| `research/optimize.mjs` | `10d474c7911c435d6120459bdc8ed0c985605710a2e26e1774b8a9b73ddf465b` |
| `proposals/ownership/cone-check.mjs` | `07df45a94d94c18ed79e5510ba5b49f75fa2349c4abaf3cd451e48430b2f4e79` |

**Private held-out suite:** 7,967 bytes, 152 lines. SHA-256 `e9290465710aa259d206e3b6f7c347cfa9596ad20ddc709a3a2065e9e7339f54`  
**Raw run output:** `.codex-validation/raw-run.log`. SHA-256 `911c48e6fe19f629ff497814f141e8d32f9d6f23ee9caa9dbef193e62c1a8c5b`