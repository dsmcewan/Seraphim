# Decision packet: EYE-D-SCH3 (LedgerEvidenceLine)

**Board ticket:** EYE-D-SCH3, state `ready`. **Draft:** `schemas/drafts/ledger_line.v1.json` at `28b2837`. **Unblocks:** SCH-FREEZE. **Decides:** The Eye only.

Already settled: **L1** (the chain covers the previous line's signature) and **L7** (the signature's bytes), both under EYE-D-SIGBYTES B.

| # | Question | Options | Recommendation |
|---|---|---|---|
| L2 | How `merkle_root_sha256` is built | **A** RFC 6962 (the Certificate Transparency Merkle tree) over the full canonical bytes of lines 0 to `seq_no − 1`. Line 0 carries the empty tree's root. · B the root over this line too · C undefined (today) | **A.** A line can't include itself, so it commits to everything before it. A standard tree gives an auditor inclusion and consistency proofs without the whole log. That's what Wave 3's offline replay and an AB 1405 evidence bundle need. |
| L3 | `git_tree_sha256` | **A** Git's SHA-256 tree id, as the gate derives it | **A, keep.** |
| L4 | Whether every event has a mandate and an attempt | A always, non-null (today) · **B** always, except an `EYE_DECISION`, where `mandate_id` and `attempt_token` are `null` together | **B.** The Eye acts on its own authority, not under a mandate. Today it would have to invent one to record a decision such as withdrawing a policy. The verifier checks that the two are null together and only on `EYE_DECISION`, as L8 does for lab and model. |
| L5 | The form of `actor_uid` | A opaque (today) · **B** the typed id from M1: `eye:<key_id>`, `controller:<id>` or `agent:<agent_uid>` | **B.** It ties every line's actor to a key or an identity chain, and it's the same form the mandate uses. |
| L6 | `artifact_cas_digests` | **A** bare lower-case SHA-256 hex, unique, possibly empty | **A, keep.** |
| L8 | Lab and model on an event with no model | **A** both `null` together (a verifier check) | **A, keep.** |

**What changes if you take every recommendation**
- **L2:** a defined construction, plus a reference implementation and test vectors. Codex validates them.
- **L4:** one more verifier rule.
- **L5:** the typed-id pattern.
- After that, SCH-3 is re-briefed.

**To decide, say:** "EYE-D-SCH3: L2 A, L3 A, L4 B, L5 B, L6 A, L8 A". Any item can take a different option.
