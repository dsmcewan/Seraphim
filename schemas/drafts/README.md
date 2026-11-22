# Schema drafts

These drafts are written by the Claude seat (roadmap section 2: `schemas/drafts/` is in Claude's write cone). **None of them is frozen.** The Eye freezes them into `schemas/frozen/` under its signature (board ticket SCH-FREEZE), and Codex validates them before that (Claude never reviews Claude's output).

Each draft carries exactly the fields roadmap section 4 lists for it. Where the roadmap leaves a choice open, the draft makes one and lists it here. A listed choice is a proposal, not a decision.

## agent_identity_chain.v1.json (SCH-1)

| # | Open in the roadmap | Draft choice | Why |
|---|---|---|---|
| D1 | Timestamps are "integer Unix-epoch seconds or milliseconds" (section 2) | Seconds | The roadmap's own durations are in seconds (315,576,000 for ten years; 31,536,000 for twelve months). One unit per schema avoids a factor-1000 misread. |
| D2 | The encoding of `ephemeral_pubkey_ed25519` | 64 lower-case hex characters (the raw 32-byte key) | Matches the hex used for every SHA-256 field. |
| D3 | The form of `model_digest` ("pinned provider/model identifier") | `provider/model`, e.g. `anthropic/<model-id>` | The roadmap calls it an identifier, not a hash. If The Eye wants a hash of a model manifest instead, this field changes. |
| D4 | Whether `parent_key_epoch_id` can be absent | Required, `null` only for an identity's first epoch | A rotation chain must say where each link comes from; the first link has no parent. Its format is an opaque id until the ledger defines key epochs. |
| D5 | `expires_ts_epoch` after `issued_ts_epoch` | Required, checked by the verifier | JSON Schema cannot compare two fields. `tests/schemas.test.mjs` shows the check. |
| D6 | A maximum key lifetime | Not set (NOT_ESTABLISHED) | The roadmap says "short-lived" and gives no bound. Setting one is a policy decision. |

## mandate_envelope.v1.json (SCH-2)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| M1 | The form of `originator_principal_id` | An opaque id, not a UUID. The controller and The Eye issue mandates, and they are principals, not agents. |
| M2 | Whether `parent_mandate_id` can be absent | It is required, and `null` only for a root mandate. |
| M3 | Glob syntax | Repository-relative only. The allowed characters are `A-Z a-z 0-9 . _ / * ? { } , @ + -`. No leading `/`, and no `..` path segment (`a..b` is allowed). The schema does not define what `**` or `{a,b}` match: the verifier's glob matcher must be pinned. |
| M4 | How attenuation is checked | `child ⊂ parent` for globs and `child spend ≤ parent remaining` both need the parent record, so they are verifier checks, not schema rules. For globs that aren't literal, glob containment needs a definition. |
| M5 | Spend | An integer from 0 to 2^53−1 (the largest integer every JSON parser keeps exact). The currency unit is not stated in the roadmap. |
| M6 | The form of `attempt_token` | An opaque id. No entropy requirement is set. |
| M7 | What the signature covers | 128 lower-case hex characters (64 bytes). Which bytes are signed is not defined: for example, the record without the signature field, canonicalized by RFC 8785. Same open question as L7 and A6. |
| M8 | Expiry after issue | A verifier check, as in SCH-1 D5. |

## ledger_line.v1.json (SCH-3)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| L1 | Where the chain starts | `seq_no` starts at 0. `prev_line_sha256` is `null` exactly on line 0, which is a verifier check. |
| L2 | How `merkle_root_sha256` is built | Not defined. The schema checks only its form. |
| L3 | `git_tree_sha256` | 64 hex characters. Git's default object format is SHA-1 (40 hex), which this refuses, so the field needs SHA-256 repositories or a defined tree hash. |
| L4 | Whether `mandate_id` and `attempt_token` are always present | Required and non-null, as listed. Whether every event kind (for example `EYE_DECISION`) has a mandate and an attempt is open. |
| L5 | The form of `actor_uid` | An opaque id, so the controller and The Eye can be actors. An agent's UUID also matches. |
| L6 | `artifact_cas_digests` | Bare lower-case SHA-256 hex with no `sha256:` prefix, unique. The list may be empty. |
| L7 | What the signature covers | Same as M7. |

## ab1405_report.v1.json (SCH-4)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| A1 | Independence values | For `THIRD_PARTY_COVERED_AUDIT` and `SB813_IVO_ASSESSMENT`, the schema requires `built_by_auditor: false`, `twelve_month_cooling_off_verified: true` and `fee_contingent_on_outcome: false` (an `if`/`then`). `INTERNAL_GOVERNANCE` is not constrained: the roadmap lists the values without a condition, but an internal review is not a covered audit. |
| A2 | Structure of `scope_and_objectives` and `internal_framework_comparison` | Free text, 1 to 65,536 code points. The roadmap lists what the scope must contain (digests, period, statute, label), but a structured form is a later decision. |
| A3 | `results_and_evidence_cids` | At least one unique SHA-256 digest. |
| A4 | `deficiency_remediations` | May be empty. Each entry has exactly `owner` (an opaque id), `action` and `due_ts_epoch` (seconds). |
| A5 | Retention | The roadmap defines `retention_until_ts_epoch` as `issued_ts_epoch + 315576000`, but lists no `issued_ts_epoch` field. The rule cannot be checked; the schema only requires at least 315,576,000. Adding the field is a change to the field list, which only The Eye makes. |
| A6 | `compliance_statement_sig` | `null` until the qualified human lead signs. Whose key it is and what it covers are not defined. |
| A7 | Limitations | A non-empty list of non-empty strings, as the roadmap requires. |
| A8 | What the schema establishes | Only the record's shape. It does not make a report compliant with AB 1405 or SB 813, and the statutory report contents were taken from the roadmap's secondary source, not checked against the statute text. |

**Pattern anchors (all drafts).** Every `pattern` starts with `^` and ends with `(?![\s\S])`, never `$`. In ECMA-262, the regex dialect JSON Schema specifies, `$` matches only at the end of the string; in Python's `re`, which `jsonschema` uses, `$` also matches before a final line feed. With `$`, Python jsonschema 4.26.0 accepted `agent_uid`, `model_digest`, `sandbox_profile_sha256`, `ephemeral_pubkey_ed25519` and `parent_key_epoch_id` with a trailing `\n`, and the Node checker refused them (Codex, validating SCH-1 at `8d69c55`). `(?![\s\S])` ("no character follows") is a true end of string in both. `tests/schemas.test.mjs` holds every draft to this rule and runs the same cases through Python jsonschema when it is installed.

**Not in the schema, on purpose:** the signature over this record, and the binding to the workload binary hash and config digest that roadmap Wave 1 item 1 mentions. Section 4 lists neither as a field, so adding them is a change to the frozen field list, which only The Eye makes.
