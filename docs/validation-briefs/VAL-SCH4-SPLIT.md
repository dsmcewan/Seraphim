# Validation brief: VAL-SCH4-SPLIT (SCH-4 restructured as audit_record.v1.json)

**Board ticket:** VAL-SCH4-SPLIT. **Commit:** `c3da92353d71065e14c7fb2faddae4b0844e8231`. **Seat:** Codex.

**Re-pinned 2026-11-24** from `7381350f20550cc4bf5e5c0a72743550974d676e` to the fix of SCH-4-ENGAGEMENT-REF (batch ticket 7, EYE-D-BATCH10): commit `c3da92353d71065e14c7fb2faddae4b0844e8231` on the branch `batch10/SCH-4-ENGAGEMENT-REF` (draft pull request Seraphim#9, unmerged), one commit over the base `f4f5c7bb4e687959a90413a90afb7795e360bb43`. It adds the two required envelope fields `engagement_id` and `contracting_entity_id` and changes six files. The owner approved re-pinning this brief once, after that fix (2026-11-23). Earlier: **re-pinned 2026-11-23** from `f3d1b7f` after SCH-DATE-REAL (The Eye's decision EYE-D-DATES A): the date pattern now encodes the Gregorian calendar, and the schema is regenerated from its committed generator.

**Source:**
- The Eye's Final Decision EYE-D-LEGAL S1 (2026-11-23): restructure SCH-4 so that counsel reviews a concrete draft.
- The outside-lab legal-authority audit it answers, restated as findings LA-1 to LA-20 in `docs/legal-audits/2026-11-23-authority-audit.md`.

`schemas/drafts/audit_record.v1.json` replaces the `ab1405_report.v1.json` draft, which stays in place, marked superseded, until The Eye freezes SCH-4 (SCH-4-FREEZE). The other four schema drafts are VAL-SCH-V11's, not this brief's.

**What this validation is not.** Every statutory element in the draft is the audit's reading. The statute text could not be read in the builder's environment, so those elements are `NOT_ESTABLISHED` until counsel confirms them (COUNSEL-AB1405). This validation tests the schema, the reference verifier and the agreement between implementations. It does not test whether the law says what the audit says. Where a test depends on that, mark it NOT_ESTABLISHED.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach c3da92353d71065e14c7fb2faddae4b0844e8231
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch.

| File | SHA-256 |
|---|---|
| `schemas/drafts/audit_record.v1.json` | `ac3be17a15c7f4c02364a7f142e5c500c2cd58cbdb3f9fbeeb1031d5e4fd4ffe` |
| `schemas/drafts/README.md` (the whole file; the section is "audit_record.v1.json") | `f68f54cd123635c1db33608fcc4743b7a1550db8fe69bf4411310811a04573d6` |
| `tests/schemas-audit-record.test.mjs` (tests and the reference verifier) | `c7840e83f783849ebde9978e2513bf1f3a6cb5189c81dbe215877a3f1948a8b0` |
| `schemas/drafts/signed-bytes.mjs` | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |
| `tests/schemas-ajv.test.mjs` | `0f073387fd91b72c7750d032970cb0caa19187fcf2b141891010aa6dd48371e3` |
| `schemas/drafts/gen-audit-record.mjs` | `16ed3fce3e380d22146a2e5c69a57e140a9a14acdc6569151c5b6b0d70829b31` |
| `tests/schemas-audit-record-gen.test.mjs` | `87d413c7df534e147d8882b557a3bd1b6ebd915431824ca38548f1ce91dfe890` |
| `tests/fuzz/schema-fuzz.mjs` | `57b6aa10d45bf5279a86326b2014ca5ea25d29f3a0a202aa7b4fa4c26a67c5cc` |

**The candidate's own runs** (the seat's, then the host's). These are not a validation.
- The Google implementer seat reports the six new tests red on the base (9 failing in its first run) and 15 of 15 green in `tests/schemas-audit-record.test.mjs` and `tests/schemas-audit-record-gen.test.mjs`, with Python jsonschema 4.26.0 present.
- The host's checks on the candidate tree: the same two files 15 of 15; `npm test` 301 and 337 pass on Node 22.23.5 and 24.22.3; the 10,000-case fuzz (`node tests/fuzz/schema-fuzz.mjs --cases 10000`) 0 disagreements. There is no lint script in this repository.
- The earlier builder's run at `7381350` (not repeated): ten deliberate breaks of the schema each turned the tests red.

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

11. **The two new envelope fields (SCH-4-ENGAGEMENT-REF).** Are `engagement_id` and `contracting_entity_id` both required and both closed to the `ID` pattern, so that a record without either, or with a value that has a space, a leading punctuation mark, a trailing newline or more than 128 characters, is refused by the hand-written checker, Ajv and Python jsonschema alike? Does changing either field change the record's signed bytes? Does the fuzz record builder carry both (`tests/fuzz/schema-fuzz.mjs`)? Does the README's SCH-4 envelope row name both and say the open choice (one engagement per record)? Were the six new tests red on the base for the reason in the schema (run them against `f4f5c7bb4e687959a90413a90afb7795e360bb43`'s schema and say which fail and why)? Did the commit touch only the six files of the write cone: `schemas/drafts/gen-audit-record.mjs`, `schemas/drafts/audit_record.v1.json`, `schemas/drafts/README.md`, `tests/schemas-audit-record.test.mjs`, `tests/schemas-audit-record-gen.test.mjs`, `tests/fuzz/schema-fuzz.mjs`? Mark NOT_ESTABLISHED, with the reason, whether the register's ids use this grammar (REGISTER-SCHEMA decides) and whether one record may cover more than one engagement.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude drafted the restructured SCH-4 (SCH-REV-4) and Claude does not validate it. The change under test, SCH-4-ENGAGEMENT-REF, is the Google implementer seat's work. Codex wrote the dispatch recipe that seat worked from (a dispatch under EYE-D-SEATS); whether writing it counts as coaching under EYE-D-COACH C1 ("the seat or lab that coached a piece of work never validates it") is not decided. If you judge that you coached this work, say so first and mark the items it affects NOT_ESTABLISHED.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs counsel, the three-lab review, and The Eye's freeze (SCH-4-FREEZE).
- If a requirement is ambiguous, or depends on what a statute says, mark it NOT_ESTABLISHED and say why. Don't guess.
