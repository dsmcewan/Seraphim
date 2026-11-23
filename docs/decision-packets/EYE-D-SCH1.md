# Decision packet: EYE-D-SCH1 (AgentIdentityChain, plus the choices shared by all drafts)

**Board ticket:** EYE-D-SCH1, state `ready`. **Draft:** `schemas/drafts/agent_identity_chain.v1.json` at `28b2837`. **Unblocks:** SCH-FREEZE. **Decides:** The Eye only.

This packet covers D1, D2, P1 and the open finding S2, which apply to every draft, and SCH-1's own D3 to D7. **Keep** means the draft stays as it is.

| # | Question | Options | Recommendation |
|---|---|---|---|
| D1 | Timestamps: seconds or milliseconds | **A** seconds · B milliseconds | **A, keep.** The roadmap's own durations are in seconds (315,576,000 s is ten years; 31,536,000 s is twelve months). |
| D2 | How keys and signatures are written | **A** lower-case hex (64 characters for a key, 128 for a signature) · B base64url | **A, keep.** It's one unambiguous form, and the gate and the allowlist already use it. |
| P1 | The lab list | **A** a closed list: `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI`, `LOCAL_VPC` · B any string | **A, keep.** A new lab is then a deliberate schema change plus a signed roster amendment, never a typo. |
| S2 | A number written `1.0` on the wire (found while building S1) | **A** a strict wire profile, applied before parsing: refuse any number with a fraction or exponent (`1.0`, `1e3`), `-0`, a duplicated object key, a lone surrogate and a byte-order mark · B accept `1.0` as 1, and require every implementation to convert it the same way | **A.** Every implementation then signs the same bytes, because nothing ambiguous is ever parsed. It's a new reader, for Codex to build and validate. |
| D3 | The form of `model_id` | **A** the provider's own name, up to 128 characters · B a Seraphim-assigned id | **A, keep,** with one addition: the router refuses any `model_id` not listed for that lab in the signed allowlist. The schema checks the form, and the allowlist decides what's allowed. |
| D4 | `parent_key_epoch_id` | **A** required, `null` only on an identity's first epoch · B optional | **A, keep.** A missing parent can't be confused with a first epoch. |
| D5 | Expiry after issue | **A** a verifier check | **A, keep.** JSON Schema can't compare two fields. |
| D6 | Maximum key lifetime | A none (today) · **B** 24 hours (86,400 s) · C 1 hour | **B.** The roadmap calls these keys short-lived and ephemeral, with no standing privilege. A cap of 24 hours bounds a stolen key without forcing a long build to re-key mid-task. The router may still issue shorter keys. This is a verifier check: `expires − issued ≤ 86400`. |
| D7 | The form of `base_weight_lineage` | **A** a lower-case id up to 64 characters, required on `LOCAL_VPC` (today) | **A, keep.** It already matches your R2 decision and the allowlist. |

**What changes if you take every recommendation**
- **S2:** a strict-JSON reader, as new work for Codex.
- **D3:** a router rule for W1-C1, checking `model_id` against the allowlist.
- **D6:** one verifier check.
- No SCH-1 field changes, and nothing about SCH-1 needs re-briefing for D1–D5 or D7.

**To decide, say:** "EYE-D-SCH1: D1 A, D2 A, P1 A, S2 A, D3 A, D4 A, D5 A, D6 B, D7 A". Any item can take a different option.
