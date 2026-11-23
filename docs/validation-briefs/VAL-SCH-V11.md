# Validation brief: VAL-SCH-V11 (the five v1.1 schema drafts, as revised for The Eye's decisions)

**Board ticket:** VAL-SCH-V11. **Commit:** `42f1f83bedc1a62782ad06fca0bf4ff99db77489`. **Seat:** Codex. **Source:** roadmap v1.1 section 4 (`docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md`), plus The Eye's decisions of 2026-11-23 (`docs/decision-packets/`, recorded on the board):
- EYE-D-SCH5 (R2 A, then R1 C, R3 A, R4 C, R6 A and R7 A);
- EYE-D-SIGBYTES B;
- EYE-D-SCH1 to EYE-D-SCH4, every item as its packet recommended;
- EYE-D-A5: at least ten years from a signed issuance.

There are five Draft 2020-12 JSON Schemas, plus two reference modules: `schemas/drafts/signed-bytes.mjs`, which builds the bytes each signature covers, and `schemas/drafts/merkle.mjs`, which builds a ledger line's Merkle root. **This brief replaces the ones written for `e9b7ae2`, `39116e7` and `c9d81fd`.** SCH-REV-3 revised SCH-1 to SCH-4 for the second set of decisions. Since `39116e7` the schema files and modules are byte-identical. Only three files changed:
- `tests/schemas-2-5.test.mjs` gained the six glob escapes the local builder found against the pattern at `8106de8`, as refused cases, and a test of what the glob pattern means.
- `tests/merkle.test.mjs` gained a test that text is hashed exactly as written (`c9d81fd` to `42f1f83`).
- The README records the glob finding, and makes two rules of the strict wire profile (S2 A) explicit: every reader on the path refuses a duplicated key, and nothing normalizes text or replaces invalid UTF-8.

These files are byte-identical to `e9b7ae2`, so your results on them carry over:
- SCH-5 (`model_route_policy.v1.json`);
- `signed-bytes.mjs` and its test;
- the shared checker (`tests/lib/mini-schema.mjs`);
- the Python cross-checkers for JSON Schema and JCS;
- the Ajv test.

What changed:
- SCH-1 changed only in two descriptions, because D6 B and D3 A are verifier and router checks.
- SCH-2, SCH-3 and SCH-4 changed in their rules.
- `merkle.mjs`, `tests/merkle.test.mjs` and `tests/cross/merkle_check.py` are new.

Earlier validations, including your SCH-1 rounds 1 and 2, apply to the v1 digests only (`schemas/drafts/VALIDATION.md`).

**Scope change (The Eye, 2026-11-23, EYE-D-LEGAL F1 and S1).** SCH-1, SCH-2, SCH-3 and SCH-5 now freeze without waiting on SCH-4. SCH-4 (`ab1405_report.v1.json`) is being restructured after an outside-lab legal-authority audit (SCH-REV-4; `docs/legal-audits/2026-11-23-authority-audit.md`) and will be validated separately (VAL-SCH4-SPLIT). **Leave SCH-4 out of this validation:** skip item 16 and the SCH-4 parts of the other items. Everything else stands, at the same commit and digests.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 42f1f83bedc1a62782ad06fca0bf4ff99db77489
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 | Since `e9b7ae2` |
|---|---|---|
| `schemas/drafts/agent_identity_chain.v1.json` (SCH-1) | `050f3c5b4422d260fb217b06795adaa1f353437d024a54b86b1cef4568c3458b` | descriptions only |
| `schemas/drafts/model_route_policy.v1.json` (SCH-5) | `6d54dfaec501cb198392b48ef7ca6dcd3d6bad02f6c0ef5a474b85e515b7355f` | unchanged |
| `schemas/drafts/mandate_envelope.v1.json` (SCH-2) | `de016359b8f1ae5e11a7f471a7f3d5389d53e039b88ad92ffe114e7ed768888a` | changed |
| `schemas/drafts/ledger_line.v1.json` (SCH-3) | `9e5ad73f5acad7ed0fb8a405dacc7b69c771e4033bad37861f62b892348d5229` | changed |
| `schemas/drafts/ab1405_report.v1.json` (SCH-4) | `e420b6b3cbe5249a8a070265d72f430395f0a8f27cc595e686f7413014f5216b` | changed |
| `schemas/drafts/signed-bytes.mjs` (S1) | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` | unchanged |
| `schemas/drafts/merkle.mjs` (L2 A) | `c1603c87b4d426e4abfcba3a04b61c8c292574c148a26f42d0aede581543fd7b` | new |
| `schemas/drafts/README.md` (choices and decisions) | `4186d1f1f3a39ab8bc5a20a8d44c9ccce6d60261f3079223ed1219cb8a8b4bae` | changed |
| `tests/schemas.test.mjs` | `4f2372b805d1e2feead86f5a7eb68cc5e7981f0eb786f99dfcf9a0b86957644a` | changed |
| `tests/schemas-2-5.test.mjs` | `0eaf771686bea899f7e46f5f387101250519621744f13a0a75e4dc7b96aa50f8` | changed |
| `tests/signed-bytes.test.mjs` | `f3ed963d72d59bd1f9d359418f69d687f3374ecd430ae74c2b5dec9f644e655b` | unchanged |
| `tests/merkle.test.mjs` | `9f0294cd88bcb4238e544452fc2145556e93c3ccd7dfaf5a405f133863782025` | new |
| `tests/schemas-ajv.test.mjs` | `5b352b2899ada85bb5ff86d3f71bacfc40424368eb92d68aed5735d14124b3b4` | unchanged |
| `tests/fuzz/schema-fuzz.mjs` | `5e154febde83b50bfc9d850ec9a770f688aa566d7d29461c1e6e91905a2acac1` | seeds changed |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` | unchanged |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` | unchanged |
| `tests/cross/jcs_bytes.py` | `98b425d5f9e08d9541fff25779725b55eb555d4f400ca32bf0505f9940d4f0d3` | unchanged |
| `tests/cross/merkle_check.py` | `61f751dd2e2be7ed91e78790394e9e871bcee8de955e4b998788e04d8087f5fc` | new |

**Builder's own run here** (Node 24.22.1 and 22.23.4, Python jsonschema 4.26.0, NODE_PATH unset): the schema, signed-bytes, Merkle and Ajv test files give 48/48. `node tests/fuzz/schema-fuzz.mjs --cases 10000` found no disagreement in 60,000 cases. Twenty-two deliberate breaks of the new rules each turned the tests red; they are listed at the end of the README. The full `npm test` gives 232/232, then the graph runner 337/337. This is not a validation.

## What The Eye decided, which the drafts must encode

- **EYE-D-SCH5 A (R2).** Inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct.
  - SCH-1 gains `base_weight_lineage`, which must be a string on `LOCAL_VPC`.
  - SCH-5 gains `eligible_vpc_lineages`, enforced by four `allOf` rules (README, R2).
- **EYE-D-SIGBYTES B (S1).** Each signature is Ed25519 over UTF-8 of `"seraphim-sig-v1\n"` + the schema's `$id` + `"\n"` + the RFC 8785 form of the record without its signature field. Integers only.
  - `circuit_breaker_fail_rate` becomes `circuit_breaker_fail_rate_ppm`.
  - `compliance_statement_sig` becomes `compliance_statement_sig_ed25519`.
  - `prev_line_sha256` covers the previous line's signature.
- **EYE-D-SCH5 part 2.** R1 C (`task_domain` grammar), R3 A (US-dollar micros), R4 C (`fallback_order` is the build order), R6 A (withdrawal only by a signed replacement), R7 A (`fallback_vpc_lineages`).
- **EYE-D-SCH1** (D1 to D5, D7: A; S2 A; D6 B).
  - A key lives at most 86,400 s, a verifier check.
  - The router checks `model_id` against the allowlist.
  - The strict wire profile (S2 A) is a reader, ticket STRICT-JSON, not a schema change.
- **EYE-D-SCH2** (M1 B, M3 B, M4 B, M6 B; M2, M8, M9: A).
  - Typed principal ids: `eye:<key_id>`, `controller:<id>` or `agent:<agent_uid>`.
  - Globs are exact paths or `/**` prefixes only.
  - A child narrows its parent's globs, forbidden paths, expiry, reversibility ceiling, route policy and spend cap.
  - `attempt_token` is 32 to 64 lower-case hex, used once.
- **EYE-D-SCH3** (L2 A, L4 B, L5 B; L3, L6, L8: A).
  - The RFC 6962 Merkle root over lines 0 to `seq_no − 1`.
  - An `EYE_DECISION` has `mandate_id` and `attempt_token` both `null`; every other event has both.
  - `actor_uid` is typed.
- **EYE-D-SCH4** (A3 B; A1, A2, A4, A7 to A10: A), plus counsel's review of the statutory content (COUNSEL-AB1405).
- **EYE-D-A5.**
  - `issued_ts_epoch` is added to SCH-4.
  - `retention_until_ts_epoch ≥ issued_ts_epoch + 315576000`.
  - The earliest `REPORT_ISSUED` ledger line naming the bundle's digest is the issuance that counts.
  - A margin inside the clock's stated accuracy is NOT_ESTABLISHED.

## What to test

1. **Field lists.** Each draft has exactly v1.1 section 4's fields, in order, except for the decided changes above. That includes SCH-4's `issued_ts_epoch`, placed before `retention_until_ts_epoch`. All fields are required, and `additionalProperties` is false.
2. **Enumerations** match v1.1 exactly, except where a decision changed them:
   - `seat_role`;
   - `provider_lab`;
   - `reversibility_ceiling`;
   - `event_kind`: v1.1's ten values plus `REPORT_ISSUED`, which EYE-D-A5 added;
   - `claim_status`;
   - `engagement_mode`.
3. **R2 as decided.** Is anything still admitted that the decision forbids? Unchanged since `e9b7ae2`.
4. **Cross-implementation agreement.** Every verdict agrees between `tests/lib/mini-schema.mjs` and a second Draft 2020-12 implementation. Include line endings (LF, CRLF, CR, U+2028, U+2029, U+0085) at both ends of every patterned field, at every depth, including array items and the `allOf`/`if`/`then` branches. That includes SCH-3's two new L4 branches.
5. **Signed bytes.** As before: equal bytes from different records, cross-schema prefixes, disagreements with RFC 8785. Unchanged since `e9b7ae2`.
6. **S2.** The fix is decided (S2 A). Confirm or refute the finding (`1.0` is read as 1 by JavaScript and as a float by Python), and say whether the profile as listed in the README (no fraction or exponent, no `-0`, no duplicated key, no lone surrogate, no byte-order mark) is complete. The reader itself is STRICT-JSON, a separate ticket.
7. **Other checks.**
   - Route policy: the challenger rule is fixed `true`, and the rate stays within 0 to 1,000,000 ppm.
   - Audit bundle: covered modes still require the four attestation values.
   - Ledger: lab and model are `null` together, and the genesis rule holds.
8. **Part 2 as decided.** Unchanged since `e9b7ae2`.
9. **The standing checks.** `tests/schemas-ajv.test.mjs` compiles every schema under Ajv as a third implementation, and `tests/fuzz/schema-fuzz.mjs` compares the three on random mutations of valid records. Run it with seeds and mutations of your own, and say what kinds of record it can never generate.
10. **L9.** Still open: no ledger line carries a cost. Confirm or refute that "cost per verified merge" has no source of record.
11. **Open choices.** Are all choices the drafts still make, where neither v1.1 nor a decision speaks, listed in the README? Name any that's missing.
12. **M1, M3 and M6 as decided.** Try to get through:
    - an untyped or mistyped principal;
    - an `eye:` key that isn't 64 lower-case hex;
    - a glob with any wildcard other than a trailing `/**`;
    - a `.` or `..` segment, an empty segment, or a path over 256 characters;
    - a token outside 32 to 64 lower-case hex.

    Is "child inside parent" a sound prefix test on this glob form (`covers()` in `tests/schemas-2-5.test.mjs`)? The pattern at `8106de8` admitted brace and `?` forms that leave the repository (`{,/etc/passwd}`, `src/.?/controller/gate.ts`). Try to find any string the current pattern admits that a glob matcher or a shell would expand or match outside the stated path. The three implementations agree on such a string, so the fuzzer cannot find one.
13. **M4 as decided.** Check the reference `narrows()` against the descriptions and the README.
    - Is any narrowing The Eye decided missing, or any added?
    - Is the enum's order the right order for `reversibility_ceiling`?
    - Can a child widen its parent through the forbidden list?
14. **L4 as decided.** Can any record carry one `null` and one string, or a mandate on an `EYE_DECISION`, or no mandate on another event? Do the two branches' event-kind lists cover every kind exactly once?
15. **L2 as decided.** Check `merkle.mjs` against RFC 6962 section 2.1 and your own vectors. Can inclusion and consistency proofs be computed and verified from it as specified? Is "the full canonical bytes, signature included, of lines 0 to `seq_no − 1`" unambiguous?
16. **A5 as decided.** Is "the earliest `REPORT_ISSUED` line naming the bundle's digest" well defined, given that the digest covers the whole canonical bundle, signature included? Check the reference `retention()` in `tests/schemas-2-5.test.mjs` against the README, including the clock-accuracy margin. Whether the rule meets the statute is counsel's question, not this validation's.
17. **S2 A's two explicit rules, and repeatable roots.** Is the README's S2 row enough for two independent verifiers to compute the same Merkle root from the same ledger file? Check that `signed-bytes.mjs` and `merkle.mjs` never normalize text (`tests/merkle.test.mjs`, NFC against NFD), and look for any other way two readers could turn the same bytes into different canonical bytes, or different bytes into the same ones. The strict reader itself is STRICT-JSON's to build and validate, not this ticket's.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
