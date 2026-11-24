# VAL-SCH4-SPLIT gate, round 1: what was run and what the board's writer makes of it

Written 2026-11-24 by the board's writer. A record, not an instruction to its reader. The candidate is `c3da92353d71065e14c7fb2faddae4b0844e8231` on `batch10/SCH-4-ENGAGEMENT-REF` (base `f4f5c7bb4e687959a90413a90afb7795e360bb43`; draft pull request Seraphim#9), the fix of SCH-4-ENGAGEMENT-REF (batch ticket 7). The validation is batch ticket 8 under EYE-D-BATCH10: Codex validated against `docs/validation-briefs/VAL-SCH4-SPLIT.md`, re-pinned to the candidate (eleven items; item 11 is the two new fields). Codex's report is `report.md`; its raw output is `validation-raw.log` (15,319 bytes, SHA-256 `20d9cc25e63ec5ad85086f914a8e63366b1b92e25ea9fc832b6ed882b3685c28`, equal to the hash Codex gave). Codex's four held-out files stay private, as the brief asks: the board writer drafted the schema under test and did not read them; its own reproductions below are written from the report's recipes.

**Coaching.** Codex wrote the dispatch recipe the implementer seat worked from. The brief asks Codex to say first if it judges it coached the work. It wrote: "I treated the documented dispatch as dispatch for this run. Formal classification under EYE-D-COACH remains unresolved." Held for the owner as B10-31.

## The eleven items

| # | Item | Codex | Board writer's reading |
|---|---|---|---|
| 1 | Shape: one engagement block, matching the type; internal review is not statutory; retention class | PASS | not repeated |
| 2 | Independence conditions and the cross-lab rule | PASS | not repeated |
| 3 | Authority records: kinds, applicability, `established_by`, dates, lower-case id | PASS | not repeated |
| 4 | Findings need authority | PASS | not repeated |
| 5 | Reference verifier | **FAIL** | **confirmed** (`reproduction/probe-items.mjs`): an `ENACTED_OPERATIVE` authority with `operative_date` `2029-01-01` or `null`, on a record issued in 2027, is accepted by the schema and by `verifyRecord` (0 errors); the same authority as `ENACTED_FUTURE` is refused. The check runs only for `ENACTED_FUTURE`. The brief's item 5 names "a law whose operative date is after the record's issue, or unknown". Not in the candidate's diff. |
| 6 | Retention | PASS | not repeated |
| 7 | Signature | PASS | agrees on the part the candidate touches: making the signed bytes ignore `engagement_id` turns exactly the sixth new test red (mutation 5 below) |
| 8 | Agreement of the three implementations | **FAIL** | **confirmed**: a record with an own property named `toString`, `constructor`, `__proto__` or `hasOwnProperty` is accepted by the hand-written checker and refused by Ajv and by Python jsonschema. It is the defect batch ticket 1 fixes (SHARED-CHECKER-FIX, draft pull request Seraphim#7, not accepted, not merged): with that candidate's `tests/lib/mini-schema.mjs` in place all three refuse all four names (checked here, and restored). Not in the candidate's diff. |
| 9 | What a schema cannot say | **FAIL** | Codex's reproductions are about `verifyRecord` (it does not check retention against a ledger, does not check the signature, and lets an internal review hold an established statutory-compliance finding). Not re-run here; the first two follow from reading `verifyRecord`, which checks neither. Whether a verifier should do these is a design question for the SCH-4 freeze; the brief asked whether any README rule is unenforced, and the answer is yes. Not in the candidate's diff. |
| 10 | Gregorian dates | PASS | not repeated |
| 11 | The two new envelope fields | **PASS** | **confirmed** (below) |

**Result: 8 PASS, 3 FAIL, 0 NOT_ESTABLISHED except the two sandbox limits and the two open design questions Codex named** (the register's id grammar, one engagement per record). The three FAILs are in the SCH-REV-4 draft and its reference verifier at the base; the candidate's diff (six files, 131 insertions, 11 deletions) touches none of the code they concern.

## The board writer's reproduction (not a validation; Codex is the validator)

On a clean checkout of `c3da923` with its own `node_modules` from `npm ci` (`reproduction/`, scripts and outputs):

- **The candidate as committed:** the two test files 15 of 15 (`00-candidate.log`).
- **The candidate's tests on the base's schema and generator** (`01-base-red.log`): 12 of 15 fail, including all six new tests. Reading why: five of the six stop at their positive fixture (the base's closed object refuses the two new properties) before they reach the refusal they name, and the generator test stops at the assertion that `required` holds both fields. So on the base they are red because the fields do not exist, which is a reason in the code under test, but those five do not by themselves prove the refusals; the mutations below do.
- **Four mutations of the generator, each followed by regenerating the schema** (so the byte-for-byte test stays satisfied by the mutation and only the behavioural tests can notice): removing `engagement_id` from `required` turns two tests red (the missing-field refusal and the generator's `required` check); the same for `contracting_entity_id`; replacing either field's `ID` pattern by a bare string type turns the ID-pattern test red (one test). **Mutation 5**, in `signed-bytes.mjs` (the signed bytes ignore `engagement_id`): exactly the sixth test, "changing engagement_id changes the record's signed bytes", turns red; the file was restored. The ticket's measure, "removing either field from `required` turns a test red", holds.
- **The ID grammar on three implementations** (`03-probe-id.out`; 30 values: empty, punctuation leads, whitespace and control characters, trailing and leading newlines, accented and Arabic-Indic and full-width characters, 128 and 129 characters, non-strings): hand-written checker, Ajv and Python jsonschema agree on all 30 for both fields, and the two fields behave identically. 0 disagreements.
- **Fuzz, 10,000 cases:** 0 disagreements (`04-fuzz.log`).
- **`npm test`:** Node 22.23.4: 301 and 337 tests, all passing, exit 0; Node 24.22.1: 301 and 337, all passing, exit 0, run side by side (`05-npm-test-node22.log`, `06-npm-test-node24.log`). The host's own run on the candidate (Node 22.23.5 and 24.22.3): 301 and 337, all passing.

## What the candidate's tests do and do not show

- The six tests map one to one to the ticket's "Tests to write first" and each requirement the ticket names is guarded by at least one of them (mutations above).
- The ID-pattern test lists four bad values (a space, two leading punctuation marks, 129 characters). It does not name a trailing newline or a non-ASCII value; the pattern's end anchor refuses both (checked in `03-probe-id.out` and by Codex), so this is a thinner test than the rule, not a hole in the schema.
- The README row names both fields and says one engagement per record is an open choice, as the ticket's NOT_ESTABLISHED asks.

## The decision

**Ticket 7's candidate (SCH-4-ENGAGEMENT-REF): meets its measure on the evidence; validated by Codex on its own item (11: PASS), with the board writer's reproduction; not accepted** (acceptance is The Eye's; draft pull request Seraphim#9 stays open and unmerged).
**Ticket 8 (VAL-SCH4-SPLIT): the SCH-4 draft as a whole does not pass** (8 PASS, 3 FAIL). Items 5, 8 and 9 are findings against the base draft, held as B10-32 to B10-34. Item 8 is already addressed by an unmerged candidate (ticket 1); items 5 and 9 would need tickets, which this batch does not open (bound 3). The SCH-4 freeze (SCH-4-FREEZE) is not served by this result: it needs counsel, the three-lab review and The Eye.
