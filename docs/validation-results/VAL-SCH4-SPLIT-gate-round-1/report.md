# VAL-SCH4-SPLIT validation report

Tested `c3da92353d71065e14c7fb2faddae4b0844e8231` against parent `f4f5c7bb4e687959a90413a90afb7795e360bb43`. All ten file hashes matched. Git confirmed exactly the six authorized paths changed, and the tracked tree was unchanged after validation.

**Verdict by item** · 8 PASS, 3 FAIL. The two focused test files passed 15 of 15 with file-backed subprocess I/O on Node 22.23.4. The independent checks found failures in items 5, 8 and 9.

I treated the documented dispatch as dispatch for this run. Formal classification under EYE-D-COACH remains unresolved. The full `npm test` suite on Node 22 and 24 and the 10,000-case fuzz run are **NOT_ESTABLISHED** for this sandbox and were left to the board writer as directed. Statutory readings remain **NOT_ESTABLISHED** pending counsel.

| Item | Verdict | Evidence |
|---|---|---|
| 1. Shape | **PASS** | All three validators rejected missing, mismatched and multiple engagement blocks, `internal_review.statutory_audit: true`, and covered audits using any other retention class. |
| 2. Independence | **PASS** | All three rejected flipped, omitted and wrong-type values for each of the eight conditions and the cross-lab rule. They also rejected a covered record with an IVO block or an extra IVO fee field, and an IVO assessment with a contingent fee. |
| 3. Authority records | **PASS** | Both enums matched Crosswalk §1. All three rejected an `ESTABLISHED` reading with a missing, null or empty `established_by`, as well as the specified malformed dates and lowercase authority ID. |
| 4. Findings | **PASS** | All three rejected `APPLICABILITY` and `OBLIGATION_SATISFIED` findings with missing or empty `authority_ids`. |
| 5. Reference verifier | **FAIL** | Reproductions below. The verifier rejected the tested proposed, voluntary and executive authorities, nonapplicable and unresolved applicability, unestablished readings, unchecked exceptions, and future-trigger laws with an unknown or later operative date. All three finding kinds rejected unlisted authority and evidence references. |
| 6. Retention | **PASS** | The separate retention helper used the earliest matching `REPORT_ISSUED` in an unsorted ledger. It accepted exactly 315,576,000 seconds at zero clock uncertainty, failed one second short, and returned `NOT_ESTABLISHED` for margins within the tested clock accuracy. All three other classes returned `NOT_APPLICABLE`. |
| 7. Signature | **PASS** | An Ed25519 round trip confirmed the schema `$id` domain prefix. Changing any other top-level field or the nested signer signature invalidated the record signature. Setting `record_sig_ed25519` preserved the signed bytes. |
| 8. Agreement | **FAIL** | Three disagreements in 146 independent full-record cases. Reproduction below. |
| 9. README enforcement | **FAIL** | `verifyRecord` leaves ledger retention and evidence provenance unchecked, accepts an invalid record signature, and permits a structured statutory-compliance claim in an internal review. Reproductions below. |
| 10. Gregorian dates | **PASS** | All four date fields share the same pattern. The hand-written checker, Ajv and Python jsonschema 4.26.0 each agreed with the Gregorian calculation on 4,620,009 inputs, including every year from `0000` to `9999`, month values `00` through `13`, day values `00` through `32`, and malformed strings. Each accepted 3,652,426 inputs, including `null`. |
| 11. Envelope fields | **PASS** | All three required both IDs, rejected each requested malformed value including trailing newlines, and accepted the 128-character boundary. Changing either ID changed the signed bytes. The fuzz builder includes both fields. The README names both and identifies one engagement per record as an open choice. The six base checks failed as detailed below. Register ID grammar is **NOT_ESTABLISHED** pending `REGISTER-SCHEMA`. Whether one record may cover multiple engagements is **NOT_ESTABLISHED** because the design choice remains open. |

## Failure reproductions

- **Item 5.** Start with a valid covered record issued in 2027. Set its obligation finding to `ESTABLISHED` and give it an `ENACTED_OPERATIVE` authority with `APPLIES`, an established reading, and checked exceptions. Set `operative_date` to `2029-01-01` or `null`. `verifyRecord` returns `[]` in both cases because its date check runs only for `ENACTED_FUTURE`. With an otherwise grounded `ENACTED_FUTURE` finding and `issued_ts_epoch` set to `8640000000001`, the schema accepts the record and `verifyRecord` throws `RangeError`. The verifier also accepts `CONDITIONAL` without a separate demonstration that the condition was met. Whether `CONDITIONAL` itself is intended to attest that the condition was met is **NOT_ESTABLISHED**.
- **Item 8.** Add an own JSON property named `toString`, `constructor` or `__proto__` with value `1` to a valid covered record. The hand-written checker accepts each record. Ajv and Python reject all three under `additionalProperties: false`.
- **Item 9.** Set a covered record’s `retention_until_ts_epoch` equal to `issued_ts_epoch` and supply no ledger. `verifyRecord` returns `[]`. The separate retention helper returns `NOT_ESTABLISHED` with no ledger and `FAILED` with matching issuance. `verifyRecord` checks evidence references against the envelope’s digest list, so an envelope digest can pass without ledger evidence. Set `record_sig_ed25519` to 128 zeroes and `verifyRecord` returns `[]`, while Ed25519 verification with the test public key fails. For an `INTERNAL_GOVERNANCE` record, keep `statutory_audit: false` and add an `ESTABLISHED` obligation finding grounded in an established, applicable enacted authority with exceptions checked. `verifyRecord` returns `[]` even when the finding explicitly claims statutory compliance.

## Six checks on the base

I confirmed the supplied base files matched the parent commit, then ran the six candidate checks in scratch against the base schema and generator. All six failed. The missing-`engagement_id`, missing-`contracting_entity_id`, malformed-ID, unknown-extra-field and signed-bytes tests all stopped at their positive fixture check. The base schema rejects the fixture’s two new properties under `additionalProperties: false`. Those failures occur before the individual mutations or signature comparison. The generator test stopped at the assertion that `required` includes `engagement_id`. The base generator omits both IDs.

## Verified SHA-256 digests

| File | SHA-256 |
|---|---|
| `schemas/drafts/audit_record.v1.json` | `ac3be17a15c7f4c02364a7f142e5c500c2cd58cbdb3f9fbeeb1031d5e4fd4ffe` |
| `schemas/drafts/README.md` | `f68f54cd123635c1db33608fcc4743b7a1550db8fe69bf4411310811a04573d6` |
| `tests/schemas-audit-record.test.mjs` | `c7840e83f783849ebde9978e2513bf1f3a6cb5189c81dbe215877a3f1948a8b0` |
| `schemas/drafts/signed-bytes.mjs` | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |
| `tests/schemas-ajv.test.mjs` | `0f073387fd91b72c7750d032970cb0caa19187fcf2b141891010aa6dd48371e3` |
| `schemas/drafts/gen-audit-record.mjs` | `16ed3fce3e380d22146a2e5c69a57e140a9a14acdc6569151c5b6b0d70829b31` |
| `tests/schemas-audit-record-gen.test.mjs` | `87d413c7df534e147d8882b557a3bd1b6ebd915431824ca38548f1ce91dfe890` |
| `tests/fuzz/schema-fuzz.mjs` | `57b6aa10d45bf5279a86326b2014ca5ea25d29f3a0a202aa7b4fa4c26a67c5cc` |

The raw run output is `.codex-validation/raw.log`, 15,319 bytes, SHA-256 `20d9cc25e63ec5ad85086f914a8e63366b1b92e25ea9fc832b6ed882b3685c28`.

| Private held-out file | Bytes | SHA-256 |
|---|---:|---|
| Full-record and verifier checks | 10,158 | `d9ea86e66db24a93bd46b3d064145a7b20cc16a8096c70c29099fb4fea0341bf` |
| Cross-validator result comparison | 579 | `842eacb8bb43999a2e63ca82b714fa958e235dbae20fd412ff9e325da7b24414` |
| Node date matrix | 1,679 | `82b98db4b43ba52f34fd5c0e43396fab281acc76f118be40c853e639bbc50d47` |
| Python date matrix | 1,057 | `3cc11b7c0227a52a0ba4017ef0a0c4f448546d36b39a4cb7517aff33d94c40e5` |