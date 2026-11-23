# VAL-SCH-V11 validation report · Codex

**Result: FAIL.** Tested commit `42f1f83bedc1a62782ad06fca0bf4ff99db77489`. All 18 file digests matched the brief. Validation covered SCH-1, SCH-2, SCH-3, and SCH-5. SCH-4 was verified by digest only. No tracked files changed.

The main findings are that `narrows()` accepts a child with unchanged authority despite the roadmap’s strict-subset rule, shell glob expansion differs from the reference prefix matcher, and S2’s wire rules omit the safe-integer requirement that S1 and the Merkle reference rely on.

## Verdicts

| Item | Verdict | Evidence |
|---|---|---|
| 1. Fields | **PASS** | The four in-scope schemas match §4 and the decided revisions in both property and `required` order. Every field is required and unknown fields are refused. |
| 2. Enumerations | **PASS** | The in-scope seat, lab, ceiling, event, and status values match §4 and the decisions. SCH-3 has the 11 expected events, including `REPORT_ISSUED`, and permits `null` for `provider_lab` as decided. |
| 3. R2 | **PASS** | All 256 combinations of lab subsets, the VPC-only flag, and representative lineage lists matched the four R2 rules. SCH-1 requires a lineage on `LOCAL_VPC`. Actual lineage identity depends on the signed allowlist. |
| 4. Cross-implementation agreement | **PASS** | Mini-schema, Ajv, and Python jsonschema agreed with the expected verdict on 2,323 independent cases, including 1,944 line-ending mutations. The six requested endings were tested on both sides of patterned values, including array items and records activating both L4 branches. |
| 5. Signed bytes | **PASS** | On S1/S2-compliant input, the byte vectors, UTF-16 key order, and cross-schema Ed25519 checks agreed. Key order and the record’s own signature produce the expected equivalences. The standalone canonicalizer serializes a lone surrogate as an escape, so callers depend on S2 to reject that input before canonicalization. |
| 6. S2 | **FAIL** | The `1.0` finding is confirmed. JavaScript reads it as `1`, while Python reads it as a `float`. **Reproduction:** parse the integer token `9007199254740993`. It passes the S2 row’s lexical exclusions, JavaScript rounds it to `9007199254740992`, and Python preserves it. A ledger with that token as `ts_epoch` can pass schema validation, while the Merkle reference refuses the value. S1 states the safe-integer bound. S2 needs to apply it to the exact wire token before rounding can occur. |
| 7. Other checks | **PASS** | The route challenger rule is fixed `true` and the rate is an integer in `0..1,000,000`. The ledger reference verifier rejects both lab/model null mismatches and both genesis predecessor mismatches. Merkle recomputation yields the empty root at genesis. The attestation check was excluded with SCH-4. |
| 8. SCH-5 part 2 | **PASS** | The draft and README encode the task-domain grammar, USD micros in both relevant schemas, build fallback order, signed replacement for withdrawal, and VPC fallback order. Eligibility, signature approval, and withdrawal are specified as verifier or router checks. |
| 9. Standing checks | **PASS** | The scoped suite passed **43/43**, with all four in-scope schemas compiled under Ajv 8.17.1. Differential fuzzing with seed `40871` found zero disagreements across 40,000 in-scope mutations and 10,000 allowlist cases. The private checks added independent mutations. The standing fuzzer works on parsed values, so it cannot generate duplicate wire keys, malformed UTF-8, BOMs, or alternate numeric spellings such as `1.0` and `-0`. It also cannot establish cross-record behavior or detect a shared misunderstanding of glob semantics. |
| 10. L9 | **PASS** | Confirmed that the ledger contract has no source of record for actual cost per verified merge. Mandates and route policies supply caps. `seats/ab.mjs` consumes caller-supplied cost figures, and the ledger defines no cost receipt or attribution rule. |
| 11. Open choices | **FAIL** | Several enforced choices are missing from the README. **Reproduction:** inspect both SCH-2 glob arrays for `maxItems: 256` and `uniqueItems: true`, and SCH-3 `artifact_cas_digests` for `maxItems: 4096`. M3 and L6 omit those caps, and M3 omits the uniqueness rule. The identifier documentation also omits first-character restrictions and the UUID version and variant restrictions. |
| 12. M1, M3, M6 | **FAIL** | The lexical checks passed for typed principals, lowercase Eye key IDs, token bounds, and the restricted path grammar. `covers()` is sound for the specified case-sensitive string-prefix semantics. **Shell reproduction:** put `src/.private` in a scratch tree. `covers("src/**", "src/.private")` is true, while Bash with `globstar` enabled and default dotfile handling omits that file. In a scratch repo with `src/linked` pointing to a sibling directory, Bash expands the schema-valid `src/linked/**` to a path whose resolved target is outside the repo. The pattern establishes lexical containment. Filesystem containment requires a separate check. |
| 13. M4 | **FAIL** | `narrows()` checks the six documented dimensions plus parent identity. Ceiling order matches §4. Dropping a parent prohibition is refused, and covering it with a broader prohibition preserves it under the specified matcher. **Reproduction:** clone a valid parent into a child, assign a new mandate ID and attempt token, and set `parent_mandate_id` to the parent’s ID. Keep all authorization fields equal. Both records pass shape validation and `narrows(child, parent)` returns `[]`. The child’s effective authority is unchanged despite §4’s strict-subset requirement. |
| 14. L4 | **PASS** | The 11 event kinds partition exactly once between the two branches. All four mandate/token nullability combinations were checked for each event kind across all three validators. Only the decided combinations passed. |
| 15. L2 | **PASS** | An independent implementation matched 74 roots and verified 2,701 inclusion proofs and 2,628 consistency proofs against the reference roots. The leaf is the UTF-8 JCS serialization of the full prior record, including its signature, with no signing prefix or file delimiter. The tree uses sequence order and excludes the current line. Proof computation and verification are compatible with the reference roots. |
| 16. A5 retention | **NOT_ESTABLISHED** | Skipped under the explicit SCH-4 scope change. |
| 17. S2 and repeatable roots | **FAIL** | NFC and NFD remained distinct in both signed bytes and roots. Equivalent JSON escapes, whitespace, and member order can yield the same canonical bytes by design. **Reproduction:** the two ledger timestamp spellings `9007199254740992` and `9007199254740993` collapse to the same JavaScript value but remain distinct in Python. The current reference refuses both, so this produces no reference-root collision. It shows why S2 needs the pre-rounding bound from item 6. Reader conformance remains with STRICT-JSON, including duplicate comparison after key unescaping, BOM detection before automatic removal, and fatal UTF-8 decoding. |

## Evidence digests

The sandbox returned `EPERM` on Node’s pipe-based child-process I/O. The successful run used scratch copies of the runners, file-backed I/O for the unchanged Python checkers, and Node’s in-process test mode. The run used Node 22.23.4, Ajv 8.17.1, and Python jsonschema 4.26.0.

| Evidence | Bytes | SHA-256 |
|---|---:|---|
| [Raw run output](/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/val-sch-v11/.codex-validation/raw.log) | 20,428 | `2e005dde9d043e82371095829b1dd4401e093cdf3f9d0733cb91a775a4d97532` |
| Private differential and Merkle checks | 7,630 | `6bb3b6e8a6827fdffc349ca165b024bf2cb37fec03a015e4b1136b7b7282fad9` |
| Private findings checks | 2,978 | `3737aed80874e5cb2cd94595c978a2608e328012cfe4a702729a8bd302d35c33` |

<details>
<summary>All 18 SHA-256 digests read from disk</summary>

```text
050f3c5b4422d260fb217b06795adaa1f353437d024a54b86b1cef4568c3458b  schemas/drafts/agent_identity_chain.v1.json
6d54dfaec501cb198392b48ef7ca6dcd3d6bad02f6c0ef5a474b85e515b7355f  schemas/drafts/model_route_policy.v1.json
de016359b8f1ae5e11a7f471a7f3d5389d53e039b88ad92ffe114e7ed768888a  schemas/drafts/mandate_envelope.v1.json
9e5ad73f5acad7ed0fb8a405dacc7b69c771e4033bad37861f62b892348d5229  schemas/drafts/ledger_line.v1.json
e420b6b3cbe5249a8a070265d72f430395f0a8f27cc595e686f7413014f5216b  schemas/drafts/ab1405_report.v1.json
81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5  schemas/drafts/signed-bytes.mjs
c1603c87b4d426e4abfcba3a04b61c8c292574c148a26f42d0aede581543fd7b  schemas/drafts/merkle.mjs
4186d1f1f3a39ab8bc5a20a8d44c9ccce6d60261f3079223ed1219cb8a8b4bae  schemas/drafts/README.md
4f2372b805d1e2feead86f5a7eb68cc5e7981f0eb786f99dfcf9a0b86957644a  tests/schemas.test.mjs
0eaf771686bea899f7e46f5f387101250519621744f13a0a75e4dc7b96aa50f8  tests/schemas-2-5.test.mjs
f3ed963d72d59bd1f9d359418f69d687f3374ecd430ae74c2b5dec9f644e655b  tests/signed-bytes.test.mjs
9f0294cd88bcb4238e544452fc2145556e93c3ccd7dfaf5a405f133863782025  tests/merkle.test.mjs
5b352b2899ada85bb5ff86d3f71bacfc40424368eb92d68aed5735d14124b3b4  tests/schemas-ajv.test.mjs
5e154febde83b50bfc9d850ec9a770f688aa566d7d29461c1e6e91905a2acac1  tests/fuzz/schema-fuzz.mjs
7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c  tests/lib/mini-schema.mjs
80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413  tests/cross/jsonschema_check.py
98b425d5f9e08d9541fff25779725b55eb555d4f400ca32bf0505f9940d4d3  tests/cross/jcs_bytes.py
61f751dd2e2be7ed91e78790394e9e871bcee8de955e4b998788e04d8087f5fc  tests/cross/merkle_check.py
```

</details>