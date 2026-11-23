# Validation brief: VAL-SCH-V11 (the five v1.1 schema drafts, as revised for The Eye's decisions)

**Board ticket:** VAL-SCH-V11. **Commit:** `e9b7ae27ea402ae20318b348138988fcad2cd1ab`. **Seat:** Codex. **Source:** roadmap v1.1 section 4 (`docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md`), plus The Eye's decisions of 2026-11-23: EYE-D-SCH5 (R2 A, then R1 C, R3 A, R4 C, R6 A and R7 A) and EYE-D-SIGBYTES B (`docs/decision-packets/`, recorded on the board).

There are five Draft 2020-12 JSON Schemas, and `schemas/drafts/signed-bytes.mjs`, which builds the bytes each signature covers. **This brief replaces the ones written for `60ea6ad`, `5784564` and `28b2837`.** The five schema files and `signed-bytes.mjs` are byte-identical to `28b2837`; only the README (open choice L9, and a note on two new checks) and the shared checker's users changed. If you already have results on `5784564`, they carry over for SCH-1, SCH-3 and SCH-4. In SCH-2, only `max_spend_micros`'s description changed. In SCH-5, only the R1, R4 and R7 changes are new. Those drafts were never validated, and every one of them has changed since. Earlier validations, including your SCH-1 rounds 1 and 2, apply to the v1 digests only (`schemas/drafts/VALIDATION.md`).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach e9b7ae27ea402ae20318b348138988fcad2cd1ab
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `schemas/drafts/agent_identity_chain.v1.json` (SCH-1) | `7f30a46b465ddd88437cf1fa98e99ba96507d954963ab007caff9c79b52b2d20` |
| `schemas/drafts/model_route_policy.v1.json` (SCH-5) | `6d54dfaec501cb198392b48ef7ca6dcd3d6bad02f6c0ef5a474b85e515b7355f` |
| `schemas/drafts/mandate_envelope.v1.json` (SCH-2) | `dcc096868c9b081b64d16986bcdde48a2867404ca07e3522faf8ba34ac20ab7b` |
| `schemas/drafts/ledger_line.v1.json` (SCH-3) | `8a494ad8e9140d9682c89a7cef2b8bb99d4c4a80515f07ef0c2a7beeab8d0b5d` |
| `schemas/drafts/ab1405_report.v1.json` (SCH-4) | `65e06f48f470d7c237d71b055b633680d4c7f8523cf523bfa521287157cb3e60` |
| `schemas/drafts/signed-bytes.mjs` (S1) | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `schemas/drafts/README.md` (choices and decisions) | `0d94823e8b56228bdd8597f79667edb86e235bdf9f1b023227cb9e9a7b2ad6c0` |
| `tests/schemas.test.mjs` | `4048a3872364675c29707a36588a72a507742b847135ac0d5218d74ff2efd5fc` |
| `tests/schemas-2-5.test.mjs` | `a06ac48e9f11ab304ea7b72debb5824e918dd94b34afa93db234499e35dfc392` |
| `tests/signed-bytes.test.mjs` | `f3ed963d72d59bd1f9d359418f69d687f3374ecd430ae74c2b5dec9f644e655b` |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |
| `tests/cross/jcs_bytes.py` | `98b425d5f9e08d9541fff25779725b55eb555d4f400ca32bf0505f9940d4f0d3` |

**Builder's own run here (Node 22.23.5, Python jsonschema 4.26.0):** `node --test tests/schemas.test.mjs tests/schemas-2-5.test.mjs tests/signed-bytes.test.mjs` gives 34/34. Thirteen deliberate breaks of the R2 and S1 rules, and ten of the part 2 rules, each turned it red. The full `npm test` gives 185/185. This is not a validation.

## What The Eye decided, which the drafts must encode

- **EYE-D-SCH5 A (R2).** Inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct.
  - SCH-1 gains `base_weight_lineage`, which must be a string on `LOCAL_VPC`.
  - SCH-5 gains `eligible_vpc_lineages`, enforced by four `allOf` rules (README, R2).
- **EYE-D-SIGBYTES B (S1).** Each signature is Ed25519 over UTF-8 of `"seraphim-sig-v1\n"` + the schema's `$id` + `"\n"` + the RFC 8785 form of the record without its signature field. Integers only. This means:
  - `circuit_breaker_fail_rate` becomes `circuit_breaker_fail_rate_ppm`;
  - `compliance_statement_sig` becomes `compliance_statement_sig_ed25519`;
  - `prev_line_sha256` covers the previous line's signature.

- **EYE-D-SCH5 part 2.**
  - **R1 C:** `task_domain` is lower case, with 2 to 4 dot-separated parts.
  - **R3 A:** micros are millionths of a US dollar, in SCH-5 and SCH-2 (M5).
  - **R4 C:** `fallback_order` is the build-dispatch order; an eligible lab not listed only reviews and challenges.
  - **R6 A:** a policy is withdrawn only by a signed replacement.
  - **R7 A:** `fallback_vpc_lineages` is ordered the same way. It is non-empty exactly when `LOCAL_VPC` is in `fallback_order`, and each lineage in it must be eligible.

## What to test

1. **Field lists.** Each draft has exactly v1.1 section 4's fields, in order, except for the four changes above. All fields are required, and `additionalProperties` is false.
2. **Enumerations** match v1.1 exactly:
   - `seat_role`;
   - `provider_lab`;
   - `reversibility_ceiling`;
   - `event_kind` (10 values);
   - `claim_status`;
   - `engagement_mode`.
3. **R2 as decided.** On your own matrix, check that:
   - a VPC-only policy passes only with `eligible_provider_labs` exactly `["LOCAL_VPC"]` and two or more distinct lineages;
   - a mixed policy needs at least one lineage whenever `LOCAL_VPC` is eligible;
   - a lineage without `LOCAL_VPC` is refused;
   - lineage ids are lower case, so that `Base-a` and `base-a` can't count as two lineages.

   Is anything still admitted that the decision forbids?
4. **Cross-implementation agreement.** Every verdict agrees between `tests/lib/mini-schema.mjs` and a second Draft 2020-12 implementation. The checker gained `allOf` and `contains`, so test both, including `contains` on a non-array. Include line endings (LF, CRLF, CR, U+2028, U+2029, U+0085) at both ends of every patterned field, at every depth, including array items and the `allOf`/`if`/`then` branches.
5. **Signed bytes.** Build the bytes yourself from the decided rule and compare them with `signedBytes()` for each signed draft. Try to find:
   - two different records that give the same bytes;
   - a record whose signature still verifies under another schema's prefix;
   - an input on which `signed-bytes.mjs` and RFC 8785 disagree, such as non-ASCII keys or lone surrogates.

   A fraction or an unsafe integer must be refused.
6. **S2, found while building this.** A number written `1.0` in received JSON is read by JavaScript as the integer 1, which is signed, and by Python as a float, which is refused. Confirm or refute the finding, and say whether the README's suggested fix is sound: refuse any number token with a fraction or an exponent before parsing.
7. **Other checks.**
   - Route policy: the challenger rule is fixed `true`, and the rate stays within 0 to 1,000,000 ppm.
   - Audit bundle: covered modes still require the four attestation values.
   - Ledger: lab and model are `null` together, and the genesis rule holds.
8. **Part 2 as decided.** Try to get the domain grammar to admit two spellings of one domain. Try to get a VPC fallback through with no lineage order, or a lineage that isn't eligible. Say whether "unlisted means review only" is expressible and testable as written.
9. **Two new standing checks.** `tests/schemas-ajv.test.mjs` compiles every schema under Ajv as a third implementation, and `tests/fuzz/schema-fuzz.mjs` compares the three on random mutations of valid records (`node tests/fuzz/schema-fuzz.mjs --cases 10000 --seed N`). The builder's runs gave no disagreement in 180,000 cases. Run it with seeds and mutations of your own, and say what kinds of record it can never generate.
10. **L9, found while checking what the ledger can record.** No ledger line carries a cost. Confirm or refute that "cost per verified merge" has no source of record in the drafts.
11. **Open choices.** Are all choices the drafts still make where neither v1.1 nor a decision speaks listed in the README? That includes D7's form and R7 (fallback within `LOCAL_VPC`). Name any that's missing.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
