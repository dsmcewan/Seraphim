# Validation brief: VAL-SCH-V11 (the five v1.1 schema drafts, as revised for The Eye's decisions)

**Board ticket:** VAL-SCH-V11. **Commit:** `5784564dfb2129eabbb9b11100eb498adbcb477a`. **Seat:** Codex. **Source:** roadmap v1.1 section 4 (`docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md`), plus The Eye's decisions of 2026-11-23: EYE-D-SCH5 option A and EYE-D-SIGBYTES option B (`docs/decision-packets/`, recorded on the board).

There are five Draft 2020-12 JSON Schemas, and `schemas/drafts/signed-bytes.mjs`, which builds the bytes each signature covers. **This brief replaces the one written for `60ea6ad`.** Those drafts were never validated, and every one of them has changed since. Earlier validations, including your SCH-1 rounds 1 and 2, apply to the v1 digests only (`schemas/drafts/VALIDATION.md`).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 5784564dfb2129eabbb9b11100eb498adbcb477a
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `schemas/drafts/agent_identity_chain.v1.json` (SCH-1) | `7f30a46b465ddd88437cf1fa98e99ba96507d954963ab007caff9c79b52b2d20` |
| `schemas/drafts/model_route_policy.v1.json` (SCH-5) | `4e4f02e52033755bb43f5b7027378d7e5df58a57c2195ede3b27709809906a44` |
| `schemas/drafts/mandate_envelope.v1.json` (SCH-2) | `f6f0945bdc299458e7e0d8dfb10ea75127493441aa5e9668937f159f61c03730` |
| `schemas/drafts/ledger_line.v1.json` (SCH-3) | `8a494ad8e9140d9682c89a7cef2b8bb99d4c4a80515f07ef0c2a7beeab8d0b5d` |
| `schemas/drafts/ab1405_report.v1.json` (SCH-4) | `65e06f48f470d7c237d71b055b633680d4c7f8523cf523bfa521287157cb3e60` |
| `schemas/drafts/signed-bytes.mjs` (S1) | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `schemas/drafts/README.md` (choices and decisions) | `a17fd8529edee7d5c11e1145e515f4c1bff3f970d74576e963e4da3683629b8e` |
| `tests/schemas.test.mjs` | `4048a3872364675c29707a36588a72a507742b847135ac0d5218d74ff2efd5fc` |
| `tests/schemas-2-5.test.mjs` | `e0ad5316deb2e9c2b3906986b3c735c36f3671a804ace978658f5394d59739cd` |
| `tests/signed-bytes.test.mjs` | `f3ed963d72d59bd1f9d359418f69d687f3374ecd430ae74c2b5dec9f644e655b` |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |
| `tests/cross/jcs_bytes.py` | `98b425d5f9e08d9541fff25779725b55eb555d4f400ca32bf0505f9940d4f0d3` |

**Builder's own run here (Node 22.23.5, Python jsonschema 4.26.0):** `node --test tests/schemas.test.mjs tests/schemas-2-5.test.mjs tests/signed-bytes.test.mjs` gives 33/33. Thirteen deliberate breaks of the new rules each turned it red (they are listed in the README). The full `npm test` gives 175/175. This is not a validation.

## What The Eye decided, which the drafts must encode

- **EYE-D-SCH5 A (R2).** Inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct.
  - SCH-1 gains `base_weight_lineage`, which must be a string on `LOCAL_VPC`.
  - SCH-5 gains `eligible_vpc_lineages`, enforced by four `allOf` rules (README, R2).
- **EYE-D-SIGBYTES B (S1).** Each signature is Ed25519 over UTF-8 of `"seraphim-sig-v1\n"` + the schema's `$id` + `"\n"` + the RFC 8785 form of the record without its signature field. Integers only. This means:
  - `circuit_breaker_fail_rate` becomes `circuit_breaker_fail_rate_ppm`;
  - `compliance_statement_sig` becomes `compliance_statement_sig_ed25519`;
  - `prev_line_sha256` covers the previous line's signature.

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
8. **Open choices.** Are all choices the drafts still make where neither v1.1 nor a decision speaks listed in the README? That includes D7's form and R7 (fallback within `LOCAL_VPC`). Name any that's missing.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
