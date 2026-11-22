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

**Pattern anchors (all drafts).** Every `pattern` starts with `^` and ends with `(?![\s\S])`, never `$`. In ECMA-262, the regex dialect JSON Schema specifies, `$` matches only at the end of the string; in Python's `re`, which `jsonschema` uses, `$` also matches before a final line feed. With `$`, Python jsonschema 4.26.0 accepted `agent_uid`, `model_digest`, `sandbox_profile_sha256`, `ephemeral_pubkey_ed25519` and `parent_key_epoch_id` with a trailing `\n`, and the Node checker refused them (Codex, validating SCH-1 at `8d69c55`). `(?![\s\S])` ("no character follows") is a true end of string in both. `tests/schemas.test.mjs` holds every draft to this rule and runs the same cases through Python jsonschema when it is installed.

**Not in the schema, on purpose:** the signature over this record, and the binding to the workload binary hash and config digest that roadmap Wave 1 item 1 mentions. Section 4 lists neither as a field, so adding them is a change to the frozen field list, which only The Eye makes.
