# Decision packets for The Eye

One page per open EYE decision: the question, the options, what each changes, and the builder's recommendation. **These are proposals; only The Eye decides.** Decide by replying, for example, "EYE-D-SCH5: option A". The decision is then recorded on the board.

| Packet | Unblocks (transitive tickets) | Recommendation |
|---|---|---|
| [EYE-02](EYE-02.md): the provider roster | W1-C1, COORD-LIVE-ROUTING (34) | A: OpenAI, Anthropic and Google; signature after EYE-03 |
| [EYE-D-SCH5](EYE-D-SCH5.md): the R2 conflict | SCH-FREEZE (38) | A: inside VPC, distinct base lineage counts as distinct |
| [EYE-D-SIGBYTES](EYE-D-SIGBYTES.md): signed bytes | SCH-FREEZE (38) | B: domain-prefixed JCS, integers only |

**Two packets interact with the validation briefs.** Options EYE-D-SCH5 A and EYE-D-SIGBYTES B both change SCH-5 (and SCH-5 A also changes SCH-1). If The Eye picks them, Codex's VAL-SCH-V11 run on `60ea6ad` becomes a run on superseded bytes. Deciding these two before Codex starts VAL-SCH-V11 saves a round. VAL-GATE, VAL-CONES and VAL-KG are unaffected, except that SIGBYTES B adds a prefix to the gate.
