# The friction test

**Status:** for the board's LOOP-FRICTION-TEST, written under EYE-D-LOOP-PRINCIPLE (2026-11-24). EYE-D-LOOP-BORED is decided by the three sessions' vote: (a) C, so friction is limited to gaps that caused trouble and gaps that caused none are left open on purpose; (b) fenced, so it stops at the control plane. The board's writer checked it against the evaluations. A document, not code; the vote is one lab's agreement and The Eye can overrule it.

## The test

**A new control, check or required step needs a ticket that names the trouble it prevents.** The trouble is a real failure that already happened, shown by a ticket, a commit or a finding. No named trouble, no new friction.

## How to apply it

When someone proposes adding a rule, a gate, a required field, a test that blocks, or a step in the loop, ask in this order:

1. **What went wrong?** Point at the ticket, commit or finding. "It could go wrong" is not a failure that happened.
2. **Would it have caught that failure?** If the proposed friction would not have stopped the named failure, it is not the fix.
3. **Is there a smaller fix?** A note, a test, a convention already in `AGENTS.md`, or a change to one existing check. Prefer the smallest that stops the named failure.
4. **What is the least friction that does it?** Refuse only the wrong thing. The decision clash flag is the model: it adds nothing when there is no clash.

If the answer to 1 is "nothing yet", the idea goes on the open list (`open-list.md`) with the event that would make it worth doing. It is not rejected, and it is not built.

## What it does not cover

**The control plane.** The acceptance gate, signatures, the cross-lab review rule, the router allowlist and the write cones are outside this test (EYE-D-LOOP-BORED (b), decided). A gap there that has caused trouble is closed. A gap there that has caused none is not left open for the loop's sake, and the test is not a reason to delay closing it. Those items wait on their own decisions (for example the key ceremony, EYE-03).

## Examples from the evaluations

| Proposal | Named trouble | Result |
|---|---|---|
| DECISION-CLASH-FLAG | A relayed decision answered C in one session and B in another, and only the planner caught it | Passes: friction added, narrowly |
| Commit the handoffs under `docs/handoffs/` | Handoffs lived only in a scratch folder | Passes: no new code |
| CI on every push (SP6) | None yet | Open list, not built |
| Transition rules in the board tool (SP1) | None yet | Open list; revisit if a wrong-state import happens |

## One caution

"Just enough" is a judgement. The test makes the judgement visible, because the trouble has to be written down. It does not make it correct. Re-read the open list when a failure happens, because that is when a left-open gap may have become the named trouble.
