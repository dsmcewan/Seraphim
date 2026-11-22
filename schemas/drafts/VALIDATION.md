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
