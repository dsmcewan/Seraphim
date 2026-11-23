## Plan: SCH-4-ENGAGEMENT-REF

I wrote this plan only from the facts in the brief. I have not seen the generator, the schema, the test harness or the repo. Every point about file contents below is an assumption to check, not a fact.

### Goal
Add two fields to `audit_record.v1.json` before SCH-4 freezes, by changing the generator only:
- an opaque engagement reference;
- a reference to the contracting legal entity.

Both fields are identifiers that use the project identifier pattern. All three validators (mini-schema, Ajv, Python jsonschema) must give the same verdict on every test case. Both fields must sit inside the signed canonical bytes. No real client data may enter the repo.

Working names are `engagement_ref` and `contracting_entity_ref`. The implementer renames them to match the schema's existing naming style.

The schema can only check the shape of a value. It cannot make a value opaque: `AcmeCorp-2026` passes the pattern. Opacity depends on how the values are issued, and this ticket does not cover that.

### Decisions needed before dispatch (for The Eye)
- **D1. Required or optional?** This depends on whether any v1 records have already been signed.
  - If they have, required fields would make those records invalid.
  - They also cannot be backfilled: the fields would change the canonical bytes, the records would need signing again, and model seats never sign.
  - My recommendation: required only if no v1 records exist; otherwise optional.
- **D2. What exactly is "the contracting legal entity"?** It could be our own entity or the client's, and it could be a name or a reference.
  - If it is the client's name, it conflicts with "no client name in the repository" wherever records or fixtures live in the repo.
  - My recommendation: an opaque reference, not a name. No `enum`, `const`, `default` or `examples` on either field.
  - An LEI would pass the pattern, but anyone can look it up and get the client's name. The Eye should rule on whether an LEI counts as a client name.
- **D3. Is SCH-4 still unfrozen, and what state is VAL-SCH4-SPLIT in?** If that validation is running now, changing its pinned file makes it stale partway through, so the two need ordering.

### Files
**The implementer (Google) may:**
- edit `schemas/drafts/gen-audit-record.mjs`;
- regenerate `schemas/drafts/audit_record.v1.json`, only by running the generator and never by hand;
- add `tests/schemas-audit-record-engagement.test.mjs` (new; `tests/` is not a pinned set as far as the facts say);
- add cases to the existing harness that runs all three validators. The brief does not give its path, so Codex names it at dispatch.

If D1 is "required", the existing valid fixtures need the new fields. That is allowed only for fixtures Codex lists at dispatch, and only by editing them, never by adding files.

**The implementer must not:**
- add any file under `schemas/drafts/`;
- edit any other file there;
- edit `tests/lib/mini-schema.mjs`. If it does not support something, stop and report; don't patch the validator under test;
- edit `tests/schemas-audit-record-gen.test.mjs`. That gate must not be weakened;
- touch the canonicalization or signing code;
- touch the VAL-SCH4-SPLIT brief or the board;
- produce new signed fixtures with any key.

If the work needs any other file, stop and send the list back to the planner to amend.

### Tests to write first (each must fail before the generator change)
- **T1. Schema shape.** Both properties exist with `type: string`. Their `pattern` must be the same string as the pattern on an existing identifier field, so the generator reuses its existing definition rather than retyping it. No `enum`, `const`, `default` or `examples`. Required-ness follows D1.
- **T2. Cross-validator table.** Each case runs through mini-schema, Ajv and Python jsonschema. Each validator must give the expected verdict, and all three must agree.
  - Accept:
    - `e`
    - a 128-character value
    - `eng-0001`
    - `a.b_c:d-e`
  - Reject:
    - an empty string
    - a 129-character value (this proves the end anchor exists; the pattern as quoted shows no `$`)
    - a value starting with `-`, `.`, `_` or `:`
    - a space inside the value
    - `/`
    - `x@example.invalid` (blocks email-shaped values)
    - non-ASCII such as `é`, or a fullwidth digit
    - an embedded NUL
    - a leading newline
    - **a trailing newline, `eng-0001\n`**
    - a number, `null`, an array, an object
    - a missing field, per D1

  The trailing newline is the expected break between validators. Python jsonschema matches with `re.search`, and Python's `$` also matches just before a final newline, so Python would accept a value that Ajv rejects. If the test confirms this, the gap affects every identifier in every schema, not just these two fields. The implementer stops and routes it to me and The Eye as a separate ticket. The fix is not to change the pattern for these two fields only.
- **T3. Canonical bytes**, using the existing canonicalizer without changing it:
  - both fields and their values appear in the canonical output;
  - changing either value changes the bytes;
  - an existing fixture without the fields gives byte-identical canonical output before and after the change, so existing signatures still verify.
- **T4. Existing generator gate.** `tests/schemas-audit-record-gen.test.mjs` stays green after regeneration, unchanged.

Fixture values must follow an obviously synthetic convention, such as `eng-test-0001` and `entity-test-0001`. A test that searches for real client names cannot exist, because it would have to put those names in the repo. That check falls to the reviewer.

### Measure of done
1. The generator is changed, the regenerated JSON is committed, and the byte-identical test passes.
2. T1 to T3 pass, and all three validators agree on every case. The trailing-newline case either agrees or has been ruled on by The Eye.
3. No earlier fixture changes its verdict, except under a D1 = required decision.
4. The diff under `schemas/drafts/` shows exactly two modified files and no added files.
5. VAL-SCH4-SPLIT is pinned again to the new `audit_record.v1.json`.
6. Codex validates against the re-pinned brief.
7. xAI reviews adversarially, including the synthetic-values check and canonical-bytes coverage, and its findings are resolved.
8. Then I accept or reject. The Eye merges and signs.

### Not established
- What the generator, the schema and the harness actually contain:
  - the harness path;
  - the naming style;
  - whether `additionalProperties` is false;
  - whether the generator has a shared identifier definition;
  - which JSON Schema draft is in use;
  - which keywords mini-schema supports.
- Whether the real pattern ends in `$`.
- Whether any signed v1 records exist (D1).
- Which party "contracting legal entity" means, and whether it is a name or a reference (D2).
- Whether SCH-4 is frozen and what state VAL-SCH4-SPLIT is in (D3).
- Where the canonicalizer lives and which scheme it uses, and whether it is driven by the schema.
- Whether any other brief pins `gen-audit-record.mjs`.
- Who issues engagement references.
- Where audit records are stored, inside or outside the repo.

### Not mine, and where it goes
- **Re-pinning VAL-SCH4-SPLIT:** the facts don't say who owns it. Probably Codex as validator, but The Eye should assign it.
- **D1 to D3:** The Eye.
- **Putting this plan and any follow-up ticket on the board:** this needs an import file with its own message. I have not written one, because I was told not to use files or tools.
- **The trailing-newline gap, if confirmed:** a separate ticket, routed to me to plan and The Eye to decide.
