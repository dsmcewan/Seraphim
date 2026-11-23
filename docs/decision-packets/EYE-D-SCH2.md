# Decision packet: EYE-D-SCH2 (SignedMandateEnvelope)

**Board ticket:** EYE-D-SCH2, state `ready`. **Draft:** `schemas/drafts/mandate_envelope.v1.json` at `28b2837`. **Unblocks:** SCH-FREEZE. **Decides:** The Eye only.

Already settled: **M5** (US-dollar micros, with EYE-D-SCH5 R3 A) and **M7** (the signature's bytes, EYE-D-SIGBYTES B).

| # | Question | Options | Recommendation |
|---|---|---|---|
| M1 | Who issued a mandate (`originator_principal_id`) | A an opaque id (today) · **B** a typed id: `eye:<key_id>`, `controller:<id>` or `agent:<agent_uid>` | **B.** A verifier has to know whose key checks `originator_sig_ed25519`. A typed id says which key, so no lookup table has to be trusted. The same form serves the ledger's actor (L5). |
| M2 | `parent_mandate_id` | **A** required, `null` only for a root mandate | **A, keep.** |
| M3 | What a write glob may say | A full globs with `* ? { } ,` and a pinned glob library (today) · **B** exact paths and directory prefixes ending in `/**` only | **B.** Under A, checking that a child's globs fall inside its parent's (M4) means comparing two arbitrary globs, which is hard to get right. Under B it's a prefix check, the same rule `cone-check.mjs` already enforces for write-cones. This rejects a test example such as `src/leases/*.ts`; `src/leases/**` takes its place. |
| M4 | What a child mandate must narrow | A globs and spend (today) · **B** globs, spend, expiry, reversibility ceiling and route policy | **B.** A child can't outlive its parent, can't raise its `reversibility_ceiling` above its parent's, and can't name a different route policy. The verifier checks these against the parent record. "Spend remaining" depends on the ledger, so the controller enforces it at run time. |
| M6 | `attempt_token` | A any opaque id (today) · **B** 32 to 64 lower-case hex characters (128 to 256 random bits), used once | **B.** Agy's Wave 1 challenge includes stale-token spoofing, so a token must be unguessable. "Used once" is the controller's check against the ledger. |
| M8 | Expiry after issue | **A** a verifier check | **A, keep.** |
| M9 | `route_policy_id` | **A** must name a policy The Eye approved (a verifier check) | **A, keep.** |

**What changes if you take every recommendation**
- **M1:** a typed-id pattern, with the same form used in the ledger (L5).
- **M3:** a tighter glob pattern, and the test examples change.
- **M4:** three more verifier checks.
- **M6:** a hex pattern for the attempt token.
- After that, SCH-2 is re-briefed.

**To decide, say:** "EYE-D-SCH2: M1 B, M2 A, M3 B, M4 B, M6 B, M8 A, M9 A". Any item can take a different option.
