# Decision packet: EYE-D-SCH5, the R2 conflict (VPC-only against two labs)

**Board ticket:** EYE-D-SCH5, state `ready`. **Unblocks:** SCH-FREEZE, and transitively 38 tickets. **Decides:** The Eye only.

## The question

Roadmap v1.1 contradicts itself in `DynamicModelRoutePolicy` (SCH-5, section 4):
- **The two-lab rule:** `eligible_provider_labs` needs "minimum 2 distinct labs … for build + review", and `require_distinct_challenger_lab` must be `true`.
- **The VPC-only flag:** `vpc_local_only: true` means only `LOCAL_VPC` may be dispatched.

`LOCAL_VPC` is one lab value, so **a VPC-only policy can never satisfy the two-lab rule.** Wave 6 still needs VPC-only, because the VPC appliance must have zero data egress.

The cross-lab rule itself (section 2) already says a review is refused when "`provider_lab` **or base weight lineage**" matches the author's. So the roadmap already treats lineage as its own axis. It just has no field for it: open question O9 in the ownership proposal.

## Options

| | Rule | What changes |
|---|---|---|
| **A** | **Distinct means distinct lab *or*, inside `LOCAL_VPC`, a distinct base-weight lineage.** A VPC-only policy needs two or more local checkpoints from different base lineages (e.g. two different model families), and the challenger must differ from the builder in lineage. | Changes to SCH-5 and SCH-1. They are then re-validated (VAL-SCH-V11 restarts for those two), and O9 closes. **SCH-5:** each eligible entry gains a lineage (for `LOCAL_VPC` only). **SCH-1:** the identity chain gains `base_weight_lineage`, so `cone-check.mjs`'s review rule can read it from a record instead of a CLI flag. |
| B | **VPC-only policies are exempt** from the two-lab rule. | One `if` in SCH-5. But a VPC-only build has no independent reviewer, so the monoculture ban doesn't hold exactly where clients pay for assurance (Wave 6). |
| C | **VPC-only is allowed only for tasks that are not reviewed** (read-only work, or work below `REVERSIBLE_WORKTREE`). | SCH-5 is tied to the mandate's reversibility ceiling. The VPC appliance can't build anything under review, which defeats Wave 6's purpose. |
| D | **Split `LOCAL_VPC` into one enum value per lineage** (e.g. `LOCAL_VPC_LLAMA`, `LOCAL_VPC_QWEN`). | P1 changes in all five schemas, and every new model family means a schema change. |

## Recommendation: A

It's the reading the roadmap's own quorum rule already gives (lab or lineage). It keeps the monoculture ban intact inside client perimeters, and it closes O9 rather than leaving lineage as an unrecorded CLI input.

**A's real limit:** lineage must be the *base* weights. Two fine-tunes of one base model are one lineage. Who declares a checkpoint's lineage, and against what evidence, is then part of EYE-02's VPC digests.

R1 and R3–R6 are smaller. I'd bring them as a second packet once R2 is settled, because A changes the record they sit in.

**To decide, say:** "EYE-D-SCH5: option A" (or B, C or D). I'll record it, revise SCH-5 and SCH-1, and send a new VAL-SCH-V11 brief for the changed digests.
