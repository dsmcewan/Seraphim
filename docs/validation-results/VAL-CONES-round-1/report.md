# VAL-CONES validation report

**Seat** Codex  
**Commit tested** `b3005eadf7965b4d5269ffcbf0378092d9992f34`

All five SHA-256 digests matched before testing.

| File | SHA-256 read from disk |
|---|---|
| `proposals/ownership/OWNERSHIP.proposed.json` | `cf94f16c67ed2b30d70634dcce24d9b568f6bd4b047153c6a6f7738bff7a6e86` |
| `proposals/ownership/cone-check.mjs` | `07df45a94d94c18ed79e5510ba5b49f75fa2349c4abaf3cd451e48430b2f4e79` |
| `proposals/ownership/README.md` | `1e82c5447de2432509fb58e499627beffc451e59bd1c18543682df4e4ce27e70` |
| `tests/ownership.test.mjs` | `250b93cd27123f59a4bdf5f3a5d3d53efbe13a14b7556c0e13ad55d79e77de16` |
| `docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md` | `23e7f78a42a481e061be4ec30510ecee79fa133c72f23906f05341440c24ea9e` |

| # | Check | Result | Evidence and reproduction |
|---|---|---|---|
| 1 | Roadmap table | **PASS** | All five seats match the roadmap’s repository-path entries. The Eye owns `router/allowlist.json`, and CODEX alone has `src/router/` in its write cone. The roadmap also describes OS and action restrictions outside the path lists. |
| 2 | Cone checks | **FAIL** | Forbidden precedence, default deny, control-plane refusal, repository-relative path validation, and checking both sides of a rename passed. AGY modifications and additions with a mismatched supplied token were refused. To reproduce the failure against the brief, commit an addition under `challenges/fixtures/<token>/` and run `cone --seat AGY --base A --head B` with `--attempt` omitted. It exits 0. Whether the intended policy permits omission is **NOT_ESTABLISHED** because O3 specifies the check applies “when a token is given.” Absolute and traversal paths were checked through `checkCone` directly because Git cannot represent them in a commit. |
| 3 | Router lock | **FAIL** | A CODEX change under `src/router/` returned `CONTROL_PLANE_PROPOSAL` with `activation_authority: NONE`. To reproduce the failure, make a separate commit adding a file under `controller/` or `telos/`, or adding `router/allowlist.json`, and run `cone --seat CODEX --base A --head B` for each range. All three writes are refused, but each returns `classification: "IN_CONE"` and omits `activation_authority`. |
| 4 | Cross-lab review | **PASS** | With the pinned ownership file, matching labs and matching stated lineages each returned `PROVIDER_MONOCULTURE`. Missing and unknown labs returned `LAB_UNKNOWN`. Only The Eye could approve. |
| 5 | Malformed ownership files | **FAIL** | The loader refused the direct malformed cases for default allow, missing or extra seats, model/control-plane overlap, model/model overlap, model approval, and out-of-repository write paths. To reproduce two gaps, make separate copies of the pinned JSON. Set `seats.CONTROLLER.may_approve` to `true` in one and append `../outside/` to `control_plane` in the other. Both copies load. With the first copy, `review --ownership FILE --author CODEX --reviewer CONTROLLER --approve yes` exits 0 and returns `MAY_APPROVE`. |
| 6 | Open questions | **FAIL** | Compare the README’s O1–O7 with the JSON’s O1–O6, O8, and O9. O7 is missing from the JSON, O8 and O9 are missing from the README, and README O4 still says model-calling code has no assigned path. To reproduce the count, enumerate tracked paths with `git ls-tree -r --name-only -z HEAD` and check each as an addition against all five seats. **1,037 of 1,047** tracked paths belong to no seat. CLAUDE’s `schemas/drafts/` accounts for all 10 covered paths. The README’s 176 of 182 figure is historical. Its test count is also stale at 10. |

The checked-in suite passed **12/12** on Node 22.23.4 with TypeScript 5.9.3. The run used in-process test isolation and a file-backed child-process I/O adapter after the stock run hit `EPERM`. Commit signing was disabled for local test fixtures. Network-dependent verification is **NOT_ESTABLISHED** in this sandbox. Tracked files were left unchanged.

| Run artifact | SHA-256 | Length |
|---|---|---:|
| `.codex-validation/raw.log` | `906ef1b75cea483a66a3722fe1ccc7adb40cd0cb1a3d0c3729d46c545e296375` | |
| Private held-out tests | `df976691959eb708ad7ec13f654b4940263a8adc325d6b8b9247ac514e0bd7dc` | 8,275 bytes |