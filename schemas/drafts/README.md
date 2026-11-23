# Schema drafts (roadmap v1.1)

The Claude seat writes these drafts; roadmap section 2 puts `schemas/drafts/` in Claude's write cone. **None of them is frozen.** Codex validates them (Claude never reviews Claude's output), and The Eye then freezes them into `schemas/frozen/` under its signature (board ticket SCH-FREEZE).

Since the adoption of [roadmap v1.1](../../docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md) there are **five** drafts. Each has exactly the fields v1.1 section 4 lists, in its order, except where The Eye has decided otherwise (below). Where the roadmap leaves a choice open, the draft makes one and lists it below. A listed choice is a proposal, not a decision, unless it is marked **Decided**.

The v1 drafts, and the validations made of them, stay in Git history and in [VALIDATION.md](VALIDATION.md).

| Ticket | Draft | v1.1 item |
|---|---|---|
| SCH-1 | `agent_identity_chain.v1.json` | 1 |
| SCH-5 | `model_route_policy.v1.json` (new in v1.1) | 2 |
| SCH-2 | `mandate_envelope.v1.json` | 3 |
| SCH-3 | `ledger_line.v1.json` | 4 |
| SCH-4 | `ab1405_report.v1.json` | 5 |

## What v1.1 changed

- **AgentIdentityChain.**
  - `seat_role` is now `BUILDER_CODE`, `BUILDER_POLICY`, `CHALLENGER` or `INSPECTOR`.
  - `provider_lab` is added: `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI` or `LOCAL_VPC`.
  - `model_digest` is replaced by `model_id` and `model_config_sha256`.
- **DynamicModelRoutePolicy** is new.
- **SignedMandateEnvelope** gains `route_policy_id`.
- **LedgerEvidenceLine** gains `provider_lab` and `model_id`, and the event kinds `MODEL_DISPATCHED` and `PROVIDER_FAILOVER`.
- **AB1405AuditBundle** gains `evaluated_models` and `independence_attestation.cross_lab_verifier_enforced`.

## What The Eye's decisions of 2026-11-23 changed

The Eye decided EYE-D-SCH5 option A and EYE-D-SIGBYTES option B ([packets](../../docs/decision-packets/)). Board ticket SCH-REV-1 carries the revision.

- **AgentIdentityChain** gains `base_weight_lineage`, after `provider_lab` (D7).
- **DynamicModelRoutePolicy:**
  - gains `eligible_vpc_lineages`, after `eligible_provider_labs` (R2);
  - `circuit_breaker_fail_rate` becomes the integer `circuit_breaker_fail_rate_ppm` (R5);
  - after part 2 of EYE-D-SCH5 (R1 C, R3 A, R4 C, R6 A, R7 A; ticket SCH-REV-2), `task_domain` has a grammar, micros are US dollars, `fallback_order` is the build order, and `fallback_vpc_lineages` is added after it.
- **AB1405AuditBundle:** `compliance_statement_sig` becomes `compliance_statement_sig_ed25519` (A6).
- **Every signed draft** names its signature field and signed bytes in an `x-seraphim-signature` annotation (S1). [`signed-bytes.mjs`](signed-bytes.mjs) builds the bytes.
- **LedgerEvidenceLine:** `prev_line_sha256` is defined to cover the previous line's signature (L1).

## Choices across all drafts

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D1 | Timestamps in seconds or milliseconds | Seconds. The roadmap's own durations are in seconds (315,576,000 for ten years; 31,536,000 for twelve months). |
| D2 | How an Ed25519 public key is encoded | 64 lower-case hex characters. Signatures are 128 hex characters. |
| P1 | The lab enumeration | `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI`, `LOCAL_VPC`, exactly as v1.1 lists them. A new lab needs a schema change. |
| S1 | What each signature covers (`originator_sig_ed25519`, `controller_sig_ed25519`, `compliance_statement_sig_ed25519`, `eye_approval_sig_ed25519`) | **Decided (EYE-D-SIGBYTES B).** Ed25519 over UTF-8 of `"seraphim-sig-v1\n"` + the schema's `$id` + `"\n"` + the RFC 8785 (JCS) form of the record without its own signature field. Only strings, safe integers, booleans, null, arrays and objects; a fraction is refused. The prefix stops one record type's signature from verifying as another's. SCH-1 has no signature field, so S1 does not apply to it. |
| S2 | A number written `1.0` on the wire | Open, found while building S1. JavaScript reads `1.0` as the integer 1 and signs `1`. Python reads it as a float, which is refused. JSON Schema 2020-12 counts `1.0` as an integer. A verifier should refuse any number token with a fraction or exponent before parsing, so that every implementation reads the same bytes; `signed-bytes.mjs` works on parsed values and cannot see the token. |

## agent_identity_chain.v1.json (SCH-1)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D3 | The form of `model_id` | The provider's own model name: 1 to 128 characters from `A-Z a-z 0-9 . _ : @ / -`, starting with a letter or digit. The configuration is pinned separately, by `model_config_sha256`. |
| D4 | Whether `parent_key_epoch_id` can be absent | Required. It is `null` only for an identity's first epoch. |
| D5 | Expiry after issue | A verifier check. JSON Schema cannot compare two fields. |
| D6 | A maximum key lifetime | Not set (NOT_ESTABLISHED). |
| D7 | `base_weight_lineage` (EYE-D-SCH5 A) | **Decided field; its form is a draft choice.** A lower-case id of 1 to 64 characters from `a-z 0-9 . _ -`, so case can't make two lineages distinct. It must be a string on `LOCAL_VPC`, and may be `null` on a frontier lab, whose lab already distinguishes it. Fine-tunes of one base model share a lineage. Who declares a checkpoint's lineage, and on what evidence, is listed with the VPC digests in `router/allowlist.json` (EYE-02). |

## model_route_policy.v1.json (SCH-5)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| R1 | The form of `task_domain` | **Decided (EYE-D-SCH5 R1 C).** Lower case, with 2 to 4 dot-separated parts of `a-z 0-9` and inner hyphens, at most 128 characters (e.g. `code.build`). The Eye keeps the list of domains in use in `router/allowlist.json` (`task_domains`), so a new domain is a signed amendment, not a schema change. |
| R2 | `vpc_local_only` against two distinct labs | **Decided (EYE-D-SCH5 A).** Inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct, enforced by four rules in `allOf`:<br>(1) with `vpc_local_only` true, `eligible_provider_labs` is exactly `["LOCAL_VPC"]` and there are at least 2 lineages;<br>(2) with it false, at least 2 labs;<br>(3) `LOCAL_VPC` eligible requires at least 1 lineage;<br>(4) a lineage requires `LOCAL_VPC`.<br>Lineages are unique, 0 to 16. |
| R3 | The cost unit | **Decided (EYE-D-SCH5 R3 A).** Millionths of a US dollar, an integer up to 2^53−1. The router converts at the labs' published price lists. |
| R4 | `fallback_order` | **Decided (EYE-D-SCH5 R4 C).** It is the order labs are tried for build dispatch: 1 to 5 unique labs, each eligible (a verifier check). An eligible lab not listed serves review and challenge only. A failover never moves a review onto the builder's lab; that is enforced at run time (Wave 1's SoD check), not here. |
| R5 | The failure rate | **Decided (EYE-D-SIGBYTES B): integers only.** `circuit_breaker_fail_rate_ppm`, an integer from 0 to 1,000,000. |
| R6 | `eye_approval_sig_ed25519` | **Decided (EYE-D-SCH5 R6 A).** The approval stays in the record, and is `null` while the policy is a draft. A router refuses an unapproved policy. A policy is withdrawn only by a signed policy that replaces it, recorded as an `EYE_DECISION` ledger line. |
| R7 | Fallback inside `LOCAL_VPC` | **Decided (EYE-D-SCH5 R7 A).** `fallback_vpc_lineages` orders lineages for build dispatch, each in `eligible_vpc_lineages` (a verifier check). It is non-empty exactly when `LOCAL_VPC` is in `fallback_order` (two more `allOf` rules). An eligible lineage not listed serves review and challenge only. |

## mandate_envelope.v1.json (SCH-2)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| M1 | The form of `originator_principal_id` | An opaque id. The controller and The Eye issue mandates. |
| M2 | `parent_mandate_id` | Required. It is `null` only for a root mandate. |
| M3 | Glob syntax | Repository-relative only, with no leading `/` and no `..` segment. The allowed characters are `A-Z a-z 0-9 . _ / * ? { } , @ + -`. The glob matcher must be pinned. |
| M4 | Attenuation | Child against parent, for globs and spend. A verifier check that needs the parent record. |
| M5 | Spend | **Decided (with EYE-D-SCH5 R3 A).** An integer number of millionths of a US dollar, 0 to 2^53−1. |
| M6 | `attempt_token` | An opaque id. No entropy requirement is set. |
| M8 | Expiry after issue | A verifier check. |
| M9 | `route_policy_id` | Must name an approved policy (SCH-5). Resolving it is a verifier check. |

## ledger_line.v1.json (SCH-3)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| L1 | Where the chain starts, and what it hashes | `seq_no` starts at 0. `prev_line_sha256` is `null` exactly on line 0. **Decided (EYE-D-SIGBYTES B):** it is the SHA-256 of the previous line's full canonical bytes, signature included, so a re-signed line breaks the chain. |
| L2 | How `merkle_root_sha256` is built | Not defined. |
| L3 | `git_tree_sha256` | 64 hex characters, so Git's SHA-256 object format. The acceptance-gate proposal derives exactly this. |
| L4 | Whether every event has a mandate and an attempt | Required and non-null, as listed. |
| L5 | The form of `actor_uid` | An opaque id, so the controller and The Eye can act. |
| L6 | `artifact_cas_digests` | Bare lower-case SHA-256 hex, unique. The list may be empty. |
| L9 | Cost on the ledger | **Open, found 2026-11-23.** No ledger line carries a cost; spend appears only as a cap on the mandate and the route policy. So the roadmap's "cost per verified merge" and an A/B test's cost figures have no source of record. Adding a spend field to the line is a schema change for The Eye (EYE-D-SCH3). |
| L8 | `provider_lab` and `model_id` on an event with no model, such as `EYE_DECISION` | Both are `null` together, which the verifier checks. |

## ab1405_report.v1.json (SCH-4)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| A1 | Independence by mode | For `THIRD_PARTY_COVERED_AUDIT` and `SB813_IVO_ASSESSMENT`, the attestation must read `built_by_auditor: false`, `twelve_month_cooling_off_verified: true`, `fee_contingent_on_outcome: false` and `cross_lab_verifier_enforced: true`. `INTERNAL_GOVERNANCE` is not constrained. |
| A2 | Scope and the framework comparison | Free text, 1 to 65,536 code points. |
| A3 | Evidence | At least one unique digest. |
| A4 | Remediations | May be empty. Each entry has exactly `owner`, `action` and `due_ts_epoch`. |
| A5 | Retention | `issued_ts_epoch + 315576000` cannot be checked, because no issue time is listed. See EYE-D-A5. |
| A6 | `compliance_statement_sig_ed25519` | **Renamed and defined (EYE-D-SIGBYTES B).** It is the human lead's Ed25519 signature over the whole bundle, under S1, and `null` until the lead signs. |
| A7 | Limitations | A non-empty list of non-empty strings. |
| A8 | What the schema establishes | Shape only. It establishes no statutory compliance, and the contents come from the roadmap's secondary source. |
| A9 | `evaluated_models` | 1 to 256 entries. Each has exactly `provider_lab`, `model_id` and `config_sha256`. |
| A10 | `cross_lab_verifier_enforced` | Required in the attestation for every mode, and must be `true` for the covered modes. |

## Pattern anchors (all drafts)

Every `pattern` starts with `^` and ends with `(?![\s\S])`, never `$`. In ECMA-262, the regex dialect JSON Schema specifies, `$` matches only at the end of the string. In Python's `re`, which `jsonschema` uses, `$` also matches just before a final line feed.

Codex found this while validating SCH-1 at `8d69c55`: Python jsonschema 4.26.0 accepted five fields with a trailing `\n`. `tests/schemas.test.mjs` and `tests/schemas-2-5.test.mjs` hold every draft to the anchor rule, and run the same cases through Python jsonschema when it is installed.

## Tests

Two further checks came from the builder team's reflection experiments (2026-11-23). `tests/schemas-ajv.test.mjs` compiles every schema under Ajv, a third implementation. `tests/fuzz/schema-fuzz.mjs` mutates valid records at random and compares the three implementations: 180,000 cases over three seeds gave no disagreement, and with the original trailing-newline bug planted it finds it 59 times in 10,000.

| File | What it checks |
|---|---|
| `tests/schemas.test.mjs` | SCH-1 |
| `tests/schemas-2-5.test.mjs` | SCH-2 to SCH-5, including R2's four rules |
| `tests/signed-bytes.test.mjs` | S1. Each signed draft names its field. The exact bytes are checked, and are independent of key order and of the signature. A fraction is refused. A signature binds one record type. A second construction in Python (`tests/cross/jcs_bytes.py`) gives the same bytes. |

The Node checker (`tests/lib/mini-schema.mjs`) now also implements `allOf` and `contains`, and accepts the `x-seraphim-signature` annotation without letting it change a verdict. Thirteen deliberate breaks of the new rules each turned the tests red. Each break was one of:
- one of R2's four rules removed;
- lineages not unique;
- the rate a number again;
- SCH-1's VPC rule removed;
- an upper-case lineage allowed;
- the prefix dropped;
- the signature kept in its own bytes;
- fractions allowed;
- `contains` ignored;
- `allOf` ignored.
