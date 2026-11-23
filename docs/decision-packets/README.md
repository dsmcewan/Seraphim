# Decision packets for The Eye

One page per open EYE decision: the question, the options, what each changes, and the builder's recommendation. **These are proposals; only The Eye decides.** Decide by replying, for example, "EYE-D-SCH5: option A". The decision is then recorded on the board.

| Packet | Unblocks (transitive tickets) | Recommendation |
|---|---|---|
| [EYE-02](EYE-02.md): the provider roster | W1-C1, COORD-LIVE-ROUTING (34) | A: OpenAI, Anthropic and Google; signature after EYE-03 |
| [EYE-D-SCH5](EYE-D-SCH5.md): the R2 conflict | SCH-FREEZE (38) | A: inside VPC, distinct base lineage counts as distinct |
| [EYE-D-SIGBYTES](EYE-D-SIGBYTES.md): signed bytes | SCH-FREEZE (38) | B: domain-prefixed JCS, integers only |
| [EYE-D-SCH5, part 2](EYE-D-SCH5-2.md): R1, R3, R4, R6, R7 | SCH-FREEZE (38) | R1 C (domain grammar), R3 A (US dollars), R4 C (fallback is build order), R6 A (signature in the record), R7 A (lineage fallback order) |

**Two packets interact with the validation briefs.** Options EYE-D-SCH5 A and EYE-D-SIGBYTES B both change SCH-5 (and SCH-5 A also changes SCH-1). If The Eye picks them, Codex's VAL-SCH-V11 run on `60ea6ad` becomes a run on superseded bytes. Deciding these two before Codex starts VAL-SCH-V11 saves a round. VAL-GATE, VAL-CONES and VAL-KG are unaffected, except that SIGBYTES B adds a prefix to the gate.

**Decided on 2026-11-23:** EYE-02 A, EYE-D-SCH5 A for R2, and EYE-D-SIGBYTES B, all recorded on the board. Part 2 of EYE-D-SCH5 is open.
