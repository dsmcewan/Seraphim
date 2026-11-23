# Validation brief: VAL-SCH-V11 (the five v1.1 schema drafts)

**Board ticket:** VAL-SCH-V11. **Commit:** `60ea6add0e35b7b3db29028d80ef11a35009a1d0`. **Seat:** Codex. **Source:** roadmap v1.1, section 4 (`docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md`).

These are five Draft 2020-12 JSON Schemas, one for each record type in roadmap v1.1 section 4. They replace the v1 drafts. Earlier validations, including your SCH-1 rounds 1 and 2, apply to the v1 digests only (`schemas/drafts/VALIDATION.md`).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 60ea6add0e35b7b3db29028d80ef11a35009a1d0
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `schemas/drafts/agent_identity_chain.v1.json` (SCH-1) | `9d827dceb9a34db264d90b954c6f3fdfbac977784ca9b4b374cb7ffddccc9e49` |
| `schemas/drafts/model_route_policy.v1.json` (SCH-5, new) | `4147d3dcd25053b6d6dd407c9ad1498449fc76f922e7936cc9711d58bad6e134` |
| `schemas/drafts/mandate_envelope.v1.json` (SCH-2) | `87ca9167b27f4e3c17eb8e8469eba960b13ab9b0105f04fdb66cfa9dae6fd2a4` |
| `schemas/drafts/ledger_line.v1.json` (SCH-3) | `2dbaacff28c1ccc9d7e68cea0c23e302d241b67a9737c6c28954e18ee42d5aac` |
| `schemas/drafts/ab1405_report.v1.json` (SCH-4) | `e246e0a8436260f783b43a30f6313834752a7ed534f2366eea92024b1e17d438` |
| `schemas/drafts/README.md` (open choices) | `20a3111fc61e3850c382b2090d3f1eb15465df8179f80ebf2cb7ab27d15314ed` |
| `tests/schemas.test.mjs` | `156b8d277e79b9d5d7d3977eaf4182573a95ba1232481bf34d1d238a7d87ca58` |
| `tests/schemas-2-5.test.mjs` | `11ebb4a305c2490bb9056a5c2b884a9459641ef699f0c27a03c55a5f583deb13` |
| `tests/lib/mini-schema.mjs` | `144f46a9ce08efd60724f5dea4c3bec8f1404ea6c1a364e9bdf9acac55142975` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |

**Builder's own run here (Node 22.23.5, Python jsonschema 4.26.0):** `node --test tests/schemas.test.mjs tests/schemas-2-5.test.mjs` gives 26/26. This is not a validation.

## What to test

1. **Field lists.** Each draft has exactly the fields v1.1 section 4 lists for it, in the same order. All are required, and `additionalProperties` is false.
2. **Enumerations.** These match v1.1 exactly:
   - `seat_role`;
   - `provider_lab` (`OPENAI | ANTHROPIC | GOOGLE | XAI | LOCAL_VPC`);
   - `reversibility_ceiling`;
   - `event_kind` (10 values, including `MODEL_DISPATCHED` and `PROVIDER_FAILOVER`);
   - `claim_status`;
   - `engagement_mode`.
3. **Cross-implementation agreement.** On your own input matrix, every verdict agrees between Node (`tests/lib/mini-schema.mjs`) and a second Draft 2020-12 implementation, such as Python jsonschema. Include the SCH-1 lesson: a leading or trailing LF, CRLF, CR, U+2028, U+2029 or U+0085 on every patterned field, at every depth (array items and the `if`/`then` branch included).
4. **Route policy (SCH-5).**
   - Fewer than two distinct labs is refused.
   - `require_distinct_challenger_lab` must be `true`.
   - `circuit_breaker_fail_rate` stays within 0 to 1.
   - An unapproved policy is `null`.
5. **Audit bundle (SCH-4).**
   - For `THIRD_PARTY_COVERED_AUDIT` and `SB813_IVO_ASSESSMENT`, the attestation must be `false`, `true`, `false`, `true` (including `cross_lab_verifier_enforced`).
   - `INTERNAL_GOVERNANCE` is not constrained.
6. **Ledger line (SCH-3).** `provider_lab` and `model_id` are `null` together on an event with no model, which the verifier checks.
7. **Open choices.** Every choice the drafts make where v1.1 is silent is listed in the drafts README (D, P, R, M, L, A, S). Name any that's missing, and say whether **R2** really is a contradiction in v1.1: `vpc_local_only` against the requirement of at least two distinct labs.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
