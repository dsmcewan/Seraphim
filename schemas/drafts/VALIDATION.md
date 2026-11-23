# Validation record for the schema drafts

Each entry is a technical validation by a seat other than the author, recorded as received. **A validation is not acceptance.** Freezing a draft, settling its draft choices and signing it belong to The Eye alone (board ticket SCH-FREEZE). The receipts themselves are kept by the validating seat; this file records their digests.

## SCH-1: AgentIdentityChain v1

Author: Claude. Validator: Codex.

### Round 1: finding, at `8d69c55396399b3f65cc262c5b8bc39780f42b9f`

- **Schema bytes SHA-256:** `e904fbed95d064cb01165168f5bccec7a92edba1f913566cc7aa5eddc42926e8`.
- **Repository tests:** the five repository tests passed in bwrap.
- **Finding:** a second Draft 2020-12 implementation, Python `jsonschema` 4.26.0, accepted a trailing line feed on `agent_uid`, `model_digest`, `sandbox_profile_sha256`, `ephemeral_pubkey_ed25519` and `parent_key_epoch_id`, which the Node checker refused.
- **Codex's independent local result:** SHA-256 `d89c7d91e4ed770c15a513f1371ad2bb72b12f29058a999d4a89b5053dc84bd5`.

### The fix, at `782b96c350a79994acba98e3c623bfbf33f2b9de`

Each pattern now ends with `(?![\s\S])` instead of `$` (see README, "Pattern anchors"), and there are new regression tests. Schema bytes SHA-256: `1bd81d4837ac6938ce323abc37ad1ef391950be8058627377bcf09944d9915b8`.

### Round 2: recheck, at `782b96c350a79994acba98e3c623bfbf33f2b9de`

- **Schema bytes SHA-256:** `1bd81d4837ac6938ce323abc37ad1ef391950be8058627377bcf09944d9915b8`.
- **Complete repository test command:** 102/102 passed in network-isolated bwrap, with zero skips, cancellations, failures and TODOs.
- **Codex's 36-input matrix,** run through the repository's Node checker and through Python `jsonschema` 4.26.0 on both revisions:
  - On `8d69c55`, Python admitted 5 invalid inputs.
  - On `782b96c`, both implementations matched all 36 expectations (72 verdicts).
  - Inputs covered: valid first-epoch and rotated records, all eight missing fields, unexpected properties, and five line endings across five fields.
- **Outcome:** the trailing-newline finding is **closed on this exact digest**.
- **Codex's independent raw receipt:** SHA-256 `dfe7974e51fc28f21663676746b1c17ede5702cdd43fdbb2a9b85fa74c88ba12`.
- **Still open, with The Eye:** the freeze, the policy choices D1 to D6, and the signature. Codex's recheck message carries no signed acceptance.

## SCH-1 to SCH-4: owner-requested schema check at `97c3e5bde6591a711c209cfec6b63e617b306baa`

Requested by the owner. Run by Codex's local bwrap verifier on a detached checkout of the exact commit.

- **Schema bytes:** all four drafts matched their committed bytes.

  | Draft | SHA-256 |
  |---|---|
  | `ab1405_report.v1.json` | `51acfbf6cfb68589dff51cb0387307c04d3c3afbc1e22a7cdd6a60277de21ea8` |
  | `agent_identity_chain.v1.json` | `1bd81d4837ac6938ce323abc37ad1ef391950be8058627377bcf09944d9915b8` |
  | `ledger_line.v1.json` | `099e8c0be79e4b9fa48f755a6be6117f3e4854771aab12d41d10b6c6262185a3` |
  | `mandate_envelope.v1.json` | `56f8c85e02af826d82b23b55fc0fca01a1df33d049a51abad62257433129bd03` |
- **`npm test`:** 118 passed; 0 failed, skipped, cancelled or TODO. The worktree was clean.
- **Raw verification receipt:** SHA-256 `9afe90c6e47103ac8885289cf33a56df6787b786189ef7bc949f3f4215946929`.
- **Scope:**
  - The check established that the committed drafts are the ones tested, and that the repository's own tests pass on them, including the Python jsonschema cross-check they contain.
  - For SCH-1, it reran its tests under the extended `tests/lib/mini-schema.mjs` (`144f46a9…2975`).
  - It reports no independent input matrix for SCH-2 to SCH-4 (as Round 2 was for SCH-1), and no review of their field semantics or of the choices M1 to M8, L1 to L7 and A1 to A8.
- **Still open:** three-lab review, the signed freeze, and every policy choice remain with The Eye. The record carries no signed acceptance.

## Roadmap v1.1 adopted: earlier validations apply to v1 bytes only

On the owner's instruction, the drafts were re-written for roadmap v1.1. Its section 4 changes the field lists of all four v1 schemas and adds a fifth, DynamicModelRoutePolicy.

**Every validation above stays true of the digests it names.** None of those digests is the current draft: each draft's bytes changed. The v1 SCH-1 draft `1bd81d48…15b8` and the v1 SCH-2 to SCH-4 drafts at `97c3e5b` remain in Git history.

The five v1.1 drafts have not been validated by anyone other than their author. Board ticket VAL-SCH-V11 asks Codex for that validation. The trailing-newline lesson carries over: every v1.1 pattern uses the validated anchor, and the Python cross-check runs on all five.

## The Eye's decisions of 2026-11-23: the v1.1 drafts revised before any validation

The Eye decided EYE-D-SCH5 option A and EYE-D-SIGBYTES option B. Board ticket SCH-REV-1 revised all five drafts (see README, "What The Eye's decisions of 2026-11-23 changed"). No one had validated the first v1.1 digests, at `60ea6ad`, so no validation is superseded. The VAL-SCH-V11 brief written for `60ea6ad` is withdrawn, and a new brief pins the revised digests.
