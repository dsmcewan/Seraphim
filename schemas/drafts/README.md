# Schema drafts (roadmap v1.1)

The Claude seat writes these drafts; roadmap section 2 puts `schemas/drafts/` in Claude's write cone. **None of them is frozen.** Codex validates them (Claude never reviews Claude's output), and The Eye then freezes them into `schemas/frozen/` under its signature (board ticket SCH-FREEZE).

Since the adoption of [roadmap v1.1](../../docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md) there are **five** drafts. Each has exactly the fields v1.1 section 4 lists, in its order. Where the roadmap leaves a choice open, the draft makes one and lists it below. A listed choice is a proposal, not a decision.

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

## Choices across all drafts

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D1 | Timestamps in seconds or milliseconds | Seconds. The roadmap's own durations are in seconds (315,576,000 for ten years; 31,536,000 for twelve months). |
| D2 | How an Ed25519 public key is encoded | 64 lower-case hex characters. Signatures are 128 hex characters. |
| P1 | The lab enumeration | `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI`, `LOCAL_VPC`, exactly as v1.1 lists them. A new lab needs a schema change. |
| S1 | What each signature covers (`originator_sig_ed25519`, `controller_sig_ed25519`, `compliance_statement_sig`, `eye_approval_sig_ed25519`) | Not defined. The acceptance-gate proposal uses RFC 8785 of the record without its signature field. Decided under EYE-D-SIGBYTES. |

## agent_identity_chain.v1.json (SCH-1)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D3 | The form of `model_id` | The provider's own model name: 1 to 128 characters from `A-Z a-z 0-9 . _ : @ / -`, starting with a letter or digit. The configuration is pinned separately, by `model_config_sha256`. |
| D4 | Whether `parent_key_epoch_id` can be absent | Required. It is `null` only for an identity's first epoch. |
| D5 | Expiry after issue | A verifier check. JSON Schema cannot compare two fields. |
| D6 | A maximum key lifetime | Not set (NOT_ESTABLISHED). |

## model_route_policy.v1.json (SCH-5)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| R1 | The form of `task_domain` | An opaque id, such as `code.build`. No taxonomy is defined. |
| R2 | **`vpc_local_only` against two distinct labs** | **The roadmap conflicts with itself.** `eligible_provider_labs` needs at least 2 distinct labs, but a VPC-only policy can dispatch only `LOCAL_VPC`, so it cannot meet the cross-lab rule. The draft does not resolve this. The Eye decides whether two local checkpoints of different lineage count as distinct, or whether a VPC-only policy is exempt. |
| R3 | The cost unit | Millionths of the currency unit, an integer up to 2^53−1. The currency is not stated. |
| R4 | `fallback_order` | 1 to 5 unique labs. Each must be eligible, which the verifier checks. |
| R5 | `circuit_breaker_fail_rate` | A JSON number from 0 to 1. A fractional number has no canonical form in the acceptance-gate proposal's signed-bytes subset, so if this record is signed, RFC 8785 number handling, or an integer such as parts per million, must be chosen. |
| R6 | `eye_approval_sig_ed25519` before approval | `null` while the policy is a draft. A router must refuse an unapproved policy. |

## mandate_envelope.v1.json (SCH-2)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| M1 | The form of `originator_principal_id` | An opaque id. The controller and The Eye issue mandates. |
| M2 | `parent_mandate_id` | Required. It is `null` only for a root mandate. |
| M3 | Glob syntax | Repository-relative only, with no leading `/` and no `..` segment. The allowed characters are `A-Z a-z 0-9 . _ / * ? { } , @ + -`. The glob matcher must be pinned. |
| M4 | Attenuation | Child against parent, for globs and spend. A verifier check that needs the parent record. |
| M5 | Spend | An integer number of micros, 0 to 2^53−1. The currency is not stated. |
| M6 | `attempt_token` | An opaque id. No entropy requirement is set. |
| M8 | Expiry after issue | A verifier check. |
| M9 | `route_policy_id` | Must name an approved policy (SCH-5). Resolving it is a verifier check. |

## ledger_line.v1.json (SCH-3)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| L1 | Where the chain starts | `seq_no` starts at 0. `prev_line_sha256` is `null` exactly on line 0. |
| L2 | How `merkle_root_sha256` is built | Not defined. |
| L3 | `git_tree_sha256` | 64 hex characters, so Git's SHA-256 object format. The acceptance-gate proposal derives exactly this. |
| L4 | Whether every event has a mandate and an attempt | Required and non-null, as listed. |
| L5 | The form of `actor_uid` | An opaque id, so the controller and The Eye can act. |
| L6 | `artifact_cas_digests` | Bare lower-case SHA-256 hex, unique. The list may be empty. |
| L8 | `provider_lab` and `model_id` on an event with no model, such as `EYE_DECISION` | Both are `null` together, which the verifier checks. |

## ab1405_report.v1.json (SCH-4)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| A1 | Independence by mode | For `THIRD_PARTY_COVERED_AUDIT` and `SB813_IVO_ASSESSMENT`, the attestation must read `built_by_auditor: false`, `twelve_month_cooling_off_verified: true`, `fee_contingent_on_outcome: false` and `cross_lab_verifier_enforced: true`. `INTERNAL_GOVERNANCE` is not constrained. |
| A2 | Scope and the framework comparison | Free text, 1 to 65,536 code points. |
| A3 | Evidence | At least one unique digest. |
| A4 | Remediations | May be empty. Each entry has exactly `owner`, `action` and `due_ts_epoch`. |
| A5 | Retention | `issued_ts_epoch + 315576000` cannot be checked, because no issue time is listed. See EYE-D-A5. |
| A6 | `compliance_statement_sig` | `null` until the human lead signs. |
| A7 | Limitations | A non-empty list of non-empty strings. |
| A8 | What the schema establishes | Shape only. It establishes no statutory compliance, and the contents come from the roadmap's secondary source. |
| A9 | `evaluated_models` | 1 to 256 entries. Each has exactly `provider_lab`, `model_id` and `config_sha256`. |
| A10 | `cross_lab_verifier_enforced` | Required in the attestation for every mode, and must be `true` for the covered modes. |

## Pattern anchors (all drafts)

Every `pattern` starts with `^` and ends with `(?![\s\S])`, never `$`. In ECMA-262, the regex dialect JSON Schema specifies, `$` matches only at the end of the string. In Python's `re`, which `jsonschema` uses, `$` also matches just before a final line feed.

Codex found this while validating SCH-1 at `8d69c55`: Python jsonschema 4.26.0 accepted five fields with a trailing `\n`. `tests/schemas.test.mjs` and `tests/schemas-2-5.test.mjs` hold every draft to the anchor rule, and run the same cases through Python jsonschema when it is installed.
