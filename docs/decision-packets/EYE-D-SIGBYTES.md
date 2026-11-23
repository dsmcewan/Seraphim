# Decision packet: EYE-D-SIGBYTES, which bytes each signature covers

**Board ticket:** EYE-D-SIGBYTES (open choice S1), state `ready`. **Unblocks:** SCH-FREEZE, and transitively 38 tickets. **Decides:** The Eye only.

## The question

Four fields carry signatures, and none of the schemas says what bytes they sign:
- `originator_sig_ed25519` (mandate);
- `controller_sig_ed25519` (ledger line);
- `compliance_statement_sig` (AB 1405 bundle);
- `eye_approval_sig_ed25519` (route policy).

Until the bytes are fixed, two correct implementations can disagree on whether the same record is validly signed. That makes the schemas unfreezable.

## What already exists

The acceptance-gate proposal answers this for its own record only: it signs **RFC 8785 (JCS) canonical JSON of the record without its signature field**, allowing only strings, safe integers, booleans, null, arrays and objects. That rule is tested (12/12) but not yet validated (VAL-GATE).

Two things in the drafts make that rule incomplete:
1. **A fractional number.** `circuit_breaker_fail_rate` (SCH-5, R5) is the only one in the five drafts, and the gate's subset refuses fractions.
2. **Nothing names the record type in the signed bytes.** The signature doesn't say which kind of record or which version was signed. Today that's safe only because the field sets differ. A later schema version, or a new record with overlapping fields, could make one signed record verify as another kind.

## Options

| | Signed bytes | What changes |
|---|---|---|
| A | JCS of the record without its own signature field: the gate's rule, as is. | Nothing in the gate. R5 must still be settled separately (a fraction can't be signed). No protection against reading one kind of record as another. |
| **B** | **A, with a domain prefix and integers only.** Sign `"seraphim-sig-v1\n" + <schema $id> + "\n" + JCS(record without its signature field)`. Every number is an integer: `circuit_breaker_fail_rate` becomes `circuit_breaker_fail_rate_ppm` (0 to 1,000,000). | **SCH-5** changes one field. **The gate** adopts the same prefix for its decision record (a small change, then VAL-GATE re-runs). Each of the five schemas states its prefix. Settles S1 and R5 together. |
| C | Sign the SHA-256 of B's bytes (prehash, Ed25519ph). | Helps only if The Eye's hardware key can't sign a message of a few kilobytes. That's a question for EYE-03, not a reason to choose now. |

## Also to settle (I'd take these as part of B)

- **The ledger chain.** `prev_line_sha256` hashes the previous line's full canonical bytes, *including* its signature, so a re-signed line breaks the chain.
- **The AB 1405 signature.** `compliance_statement_sig` is the human lead's Ed25519 signature over the whole bundle, under the same rule. It gets renamed `compliance_statement_sig_ed25519`, so the algorithm is in the name like the other three.

## Recommendation: B

It keeps the gate's tested core, fixes the two gaps above, and settles R5 at the same time.

The cost is one SCH-5 field rename, a prefix in the gate, and re-running VAL-GATE and VAL-SCH-V11 on the new digests. Both are cheaper before the freeze than after.

**To decide, say:** "EYE-D-SIGBYTES: option B" (or A or C, and yes or no on the two extras). I'll record it, revise the drafts and the gate together, and send fresh validation briefs.
