**VAL-ENGINE-FIX · Codex validation**

Checked commit `eca43094cc19b40a13f4fb8401cc505ae0a05981` with Node `v22.23.4`. All ten SHA-256 digests matched before testing. No tracked files changed.

I reviewed the fixes defensively and ran the changed copied test. Targeted vulnerability reproductions against either revision were outside this validation’s safety boundary. No held-out tests were created. The sandbox had no network access.

| Item | Result | Evidence and limits |
|---|---|---|
| 1. Old-engine reproductions | NOT_ESTABLISHED | The eight reproductions were not run against `43ce7ac`. Their individual failure reasons and pass count remain unverified. |
| 2. SELF-ACCEPT | NOT_ESTABLISHED | The shipping-ref, offer, `ship()`, and `artifacts.mjs` paths use the shared acceptance check. It uses entry authorship and requires a known maker for a seat’s run to count as independent. Failing closed is consistent with that rule. The path matrix was reviewed in source only. |
| 3. OFFER-DRIFT | NOT_ESTABLISHED | Integration compares entry CIDs, which distinguishes changed bytes even at the same revision number. Source review also confirmed checks for removed offered slots and added or changed unoffered slots. A clean offer proceeds to the ordinary gates. The critique trigger still evaluates drifted offers. Whether it should skip them depends on whether superseded candidates are intended to remain reviewable. |
| 4. LEASE-FENCE | NOT_ESTABLISHED | The ref gate gathers covers from the incoming tree, the replaced tree, and all board heads. It checks expiry and requires every active covering resource to match the presented lease. The fence applies to seat authors. Overlapping active covers prevent either holder from moving the slot with a single lease. The route matrix and the policy acceptability of that contention remain unverified. |
| 5. OURS-POLICY | NOT_ESTABLISHED | The default merge planner keeps the destination ticket, including when only the incoming ticket moved. The reviewed shipping and scheduling paths use board state for the ticket and candidate state for artifacts and evidence. The restriction across all ref-writing routes was not established. |
| 6. APPROVAL-LAUNDER | NOT_ESTABLISHED | Merge and ship use the same current-tree, same-slot, same-bytes, board-visibility filter. A critique restored as the current head would be evaluated under that rule. Supervisor visibility is excluded as specified, and seats of one lab share a critique slot. Whether those policy choices are acceptable remains open. |
| 7. SLOT-CLOBBER | NOT_ESTABLISHED | In each listed projection, fields explicitly derived by that projection follow the payload spread. Some projections carry fewer derived fields than others. Runtime behavior across the full field and projection matrix was not established. |
| 8. Changed copied test | PASS | The test passed in isolation. All four `approvalFor` assertions and both merge assertions are unchanged. Both production `approvalFor` calls and both production `reviewAck` calls pass real entries. |
| 9. Provenance | PASS | The local provenance verifier reported zero problems. All five ticket-specific `diverged` digests match, their `why` entries describe the corresponding diffs, and the `files` map matches `43ce7ac`. An independent comparison with OPHANIM `4e5cdd2` is **NOT_ESTABLISHED** because that object is absent locally and network access is unavailable. |

A source search found no direct `attempt.hash` consumer.

### SHA-256 digests read from disk

| File | SHA-256 |
|---|---|
| `pantheon/src/board/controller.mjs` | `bd6fb5db0f4dbc12c9705cbfcb8bf7b71bff6ad9a5401a535129742e39b78cf9` |
| `pantheon/src/board/merge.mjs` | `c21759365057b1be59c9ea4ab77d2f87dbdd62b33c0cb4635effecbeb8c6114f` |
| `pantheon/src/board/integrate.mjs` | `a940551f3190926ca40a6ebaf3b40ed6b8ba88dbaab065c397db79672f3c71af` |
| `pantheon/src/board/refs.mjs` | `b128ebbe7fedf52f59209778865eff3672fe7a724abb61eec80188d68c39552d` |
| `pantheon/src/board/policy.mjs` | `6e3ecab9fc9ce3f8d44c394a68c69471873505f0d9f4560a683b143344ed0076` |
| `pantheon/tests/board-merge.test.mjs` | `97a16eb018394124c30ef8d66fc28e4a27aa78a0a2597756f4663e13481a2dd0` |
| `pantheon/tests/board-helper.mjs` | `fe67a1b08243fd4f81e927cc1d9dc78770ace828d9c3b53d83b37e6e812f2c22` |
| `tests/board-engine-fixes.test.mjs` | `e7273fa6933aba2218f4439a1e4ba5a529df85ed06c7230e0f964e323871f12f` |
| `PROVENANCE.json` | `0fd2e39c2f42e39cbab5c60480d510d7d0461d32bfe1b7306d03a5d10d5acf01` |
| `tests/lib/provenance.mjs` | `9c4001583d778b9fd3f2c3ad6bde367572066a3c570239ed6109100344a58aa5` |

Raw run output SHA-256 is `b714d931a49a834caa1f02bcd532d17b27dec000d66c42fc2096cdae07cd9dfd`. [raw.log](/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/val-engine-fix/.codex-validation/raw.log)