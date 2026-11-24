## VAL-COACH validation report · Codex

Tested commit `b3005eadf7965b4d5269ffcbf0378092d9992f34` offline on Node `v22.23.4` with `NODE_PATH` unset. All five digests matched before testing. The repository suite passed 7/7 using Node’s in-process test mode. No tracked files were modified.

| File | SHA-256 read from disk |
|---|---|
| `coach/coach.mjs` | `980162ad3f0d13c8387aea6e1c9c1f9742b86ca10775f5090a34dd18a214de2b` |
| `coach/README.md` | `c17461aff1377d10fc742441fb9de33bee3184dfba6f419aae3d484669731082` |
| `tests/coach.test.mjs` | `26ec00c810edccee7efd7ee47f08179bf87be66a83b7923712587864c022f2fe` |
| `proposals/ownership/cone-check.mjs` | `07df45a94d94c18ed79e5510ba5b49f75fa2349c4abaf3cd451e48430b2f4e79` |
| `schemas/drafts/signed-bytes.mjs` | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |

| # | Result | Observation or reproduction |
|---|---|---|
| 1. Who may coach | **FAIL** | Call `admitCoach` with an `EYE` coach and a model string. It returns `ok: true` for a Claude builder when the coach claims `ANTHROPIC` or omits its lab. It also returns `ok: true` when both seats are `EYE`. For two model seats on different labs, matching stated lineage was correctly refused. |
| 2. A coach never approves | **PASS** | The module admits only `proceed`, `revise`, and `escalate`. Approval assessments and extra acceptance fields were refused. `proceed` carries no acceptance signal in the module’s interface. |
| 3. Findings | **PASS** | Blocking findings with missing or blank evidence or correction were refused. `unverified` is required and accepts a list of nonblank strings. |
| 4. The builder answers everything | **FAIL** | Return one answer with ID `alpha,beta` for blocking findings `alpha` and `beta`. The loop accepts it and can proceed. Separately, supply `work_sha256` as a one-element array containing a valid 64-character hex string. The loop accepts it and passes the array to the next coach turn. |
| 5. Disputes are carried | **FAIL** | Dispute a first-round finding. In the next `coachTurn`, clear the supplied `disputed` array and return `proceed`. The result has an empty dispute list, although the earlier answer remains in the log. Delivery to reviewers and The Eye is **NOT_ESTABLISHED** because the module has no active caller. |
| 6. The loop is bounded | **FAIL** | Return `revise` in rounds one and two with valid builder answers, then `proceed` in round three. The loop returns `proceed` at the bound, where the brief requires `unresolved`. Three consecutive `revise` packets correctly return `unresolved` after three rounds. |
| 7. Nothing from a refusal | **FAIL** | Return a `revise` packet with an otherwise valid blocking finding whose ID is the JSON number `10000000000000000`. The ID check admits it, then canonicalization rejects the `runCoach` promise with `NOT_CANONICAL` instead of returning `refused` or `unresolved`. A mismatched declared coach model correctly returned `unresolved`. Actual provider identity is **NOT_ESTABLISHED** in this offline, callback-only run. |
| 8. Rotation (C1) | **PASS** | Using contributions returned by `runCoach`, `validatorRefusal` refused the coach’s seat on a different lab and a different seat on the coach’s lab. |
| 9. The log | **FAIL** | Change a string value in the final line of a valid log while preserving canonical form, sequence number, and predecessor hash. `node coach/coach.mjs verify LOG` exits `0` and returns `ok: true` with a different head. The repository test confirms an earlier-line edit is refused. This reproduction edits a line and preserves the line count. |

**Raw run output SHA-256** `4c8eef1f55023bc15c8c767b064664551a8f149ca76c1576fa86ecdbc2006a94`

**Private held-out tests** 3,883 bytes. SHA-256 `db1a7ec5d31f6cfc59c2f07f2647a6fed9ddeb63248777829d5735df335d754b`