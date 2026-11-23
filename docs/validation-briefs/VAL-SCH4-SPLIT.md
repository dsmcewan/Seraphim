# Validation brief: VAL-SCH4-SPLIT (SCH-4 restructured as audit_record.v1.json)

**Board ticket:** VAL-SCH4-SPLIT. **Commit:** `7381350f20550cc4bf5e5c0a72743550974d676e`. **Seat:** Codex.

**Re-pinned 2026-11-23** from `f3d1b7f` after SCH-DATE-REAL (The Eye's decision EYE-D-DATES A): the date pattern now encodes the Gregorian calendar, and the schema is regenerated from its committed generator.

**Source:**
- The Eye's Final Decision EYE-D-LEGAL S1 (2026-11-23): restructure SCH-4 so that counsel reviews a concrete draft.
- The outside-lab legal-authority audit it answers, restated as findings LA-1 to LA-20 in `docs/legal-audits/2026-11-23-authority-audit.md`.

`schemas/drafts/audit_record.v1.json` replaces the `ab1405_report.v1.json` draft, which stays in place, marked superseded, until The Eye freezes SCH-4 (SCH-4-FREEZE). The other four schema drafts are VAL-SCH-V11's, not this brief's.

**What this validation is not.** Every statutory element in the draft is the audit's reading. The statute text could not be read in the builder's environment, so those elements are `NOT_ESTABLISHED` until counsel confirms them (COUNSEL-AB1405). This validation tests the schema, the reference verifier and the agreement between implementations. It does not test whether the law says what the audit says. Where a test depends on that, mark it NOT_ESTABLISHED.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 7381350f20550cc4bf5e5c0a72743550974d676e
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch.

| File | SHA-256 |
|---|---|
| `schemas/drafts/audit_record.v1.json` | `9ef69db6bd9d9f64cc7fc3ac61c62a3fe5e5ae5253d3a564a85eedf258286193` |
| `schemas/drafts/README.md` (section "audit_record.v1.json") | `5da5587d344456b4350b80e8fcd1fd6635ef02f3a78da78fea297e323e84cf07` |
| `tests/schemas-audit-record.test.mjs` (tests and the reference verifier) | `27fc5d34e29210f9d6854c3b9c8b98556be596f57c2800edecd403bfaaccc5bf` |
| `schemas/drafts/signed-bytes.mjs` | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |
| `tests/schemas-ajv.test.mjs` | `0f073387fd91b72c7750d032970cb0caa19187fcf2b141891010aa6dd48371e3` |

**Builder's own run** (Node 24.22.1 and 22.23.4, Python jsonschema 4.26.0, NODE_PATH unset). This is not a validation.
- `node --test tests/schemas-audit-record.test.mjs` gives 8/8. Python jsonschema and Ajv agree with the hand-written checker on every one of its 300-odd cases.
- Ten deliberate breaks of the schema each turned the tests red. Each removed or loosened one rule: the self-review condition, the cross-lab rule, the IVO block's exclusion from a covered audit, `statutory_audit: false`, the covered audit's retention class, `established_by` for an ESTABLISHED reading, an obligation finding's authority, the date pattern, the IVO fee condition, and the IVO block being required.
- The full `npm test` gives 247/247, then the graph runner 337/337.

## What to test

1. **The shape.** Can any record carry more than one engagement block, none, or one that does not match `engagement_type`? Can an internal review claim a statutory audit? Can a covered audit use a retention class other than `AB1405_AUDIT_DOCUMENTATION`?
2. **Independence.** For a covered audit, can any of the eight conditions or the cross-lab rule be false, missing or another type, and still pass? Can a covered audit pass with an IVO fee or an IVO block?
3. **Authority records.** Do the kinds and applicability values match `proposals/roadmap-v1.2/CROSSWALK.md` section 1? Can an `ESTABLISHED` reading pass without `established_by`? Can an impossible date pass (month 13, day 32, a trailing newline), or an `authority_id` in lower case?
4. **Findings.** Can an `APPLICABILITY` or `OBLIGATION_SATISFIED` finding pass with no authority?
5. **The reference verifier** (`verifyRecord` in the test file). Does an `OBLIGATION_SATISFIED` finding pass as `ESTABLISHED` on any of these?
   - proposed guidance, a voluntary policy or an executive direction;
   - an authority whose applicability is `NOT_APPLICABLE` or `NOT_ESTABLISHED`;
   - an unestablished reading;
   - unchecked exceptions;
   - a law whose operative date is after the record's issue, or unknown.

   Does every finding name only listed authorities and evidence?
6. **Retention.** Is `AB1405_AUDIT_DOCUMENTATION` measured as at least 315,576,000 s from the ledger's earliest `REPORT_ISSUED` line, as EYE-D-A5 and EYE-D-LEGAL T1 decided? Is a margin inside the clock's accuracy `NOT_ESTABLISHED`? Do the other classes carry no ten-year rule? The calendar-year question was decided by The Eye, and its legal reading is counsel's, so don't re-litigate it here.
7. **The signature.** Does `record_sig_ed25519` cover the whole record except itself, under this schema's `$id` (EYE-D-SIGBYTES B)? Is it kept apart from the signer's own `signer_sig_ed25519` on the compliance statement?
8. **Agreement.** Run your own cases through the hand-written checker, Python jsonschema and Ajv. Report any disagreement.
9. **What a schema cannot say.** Is there any rule in the README's "audit_record.v1.json" section that neither the schema nor the reference verifier enforces?
10. **Dates (EYE-D-DATES A).** Does the date pattern admit exactly the real Gregorian dates from 0000-01-01 to 9999-12-31: each month's own length, and February 29 only in years divisible by 4 and, for a century, by 400? Check all three implementations.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs counsel, the three-lab review, and The Eye's freeze (SCH-4-FREEZE).
- If a requirement is ambiguous, or depends on what a statute says, mark it NOT_ESTABLISHED and say why. Don't guess.
