# Validation briefs for Codex

Self-contained briefs, one for each board ticket ready for the Codex seat. Each gives the exact commit it pins, every file's SHA-256 as read from disk, the builder's own run (which is not a validation), what to test, and what to send back.

| Brief | Board ticket | Commit | Covers |
|---|---|---|---|
| [VAL-SCH-V11.md](VAL-SCH-V11.md) | VAL-SCH-V11 | `42f1f83` | The roadmap v1.1 schema drafts SCH-1, 2, 3 and 5 (SCH-4 left out since EYE-D-LEGAL) |
| [VAL-GATE.md](VAL-GATE.md) | VAL-GATE | `e9b7ae2` | The acceptance gate proposal |
| [VAL-CONES.md](VAL-CONES.md) | VAL-CONES | `60ea6ad` | Seat powers, write-cones and the cross-lab review rule |
| [VAL-KG.md](VAL-KG.md) | VAL-KG | `60ea6ad` | The knowledge graph copy, its board source and test runner |
| [VAL-ALLOWLIST.md](VAL-ALLOWLIST.md) | VAL-ALLOWLIST | `947b5d1` | The router allowlist schema, proposed roster and verifier (EYE-02 A) |
| [VAL-SCH4-SPLIT.md](VAL-SCH4-SPLIT.md) | VAL-SCH4-SPLIT | `f3d1b7f` | SCH-4 restructured as `audit_record.v1.json` (EYE-D-LEGAL S1) |

Claude, the builder, wrote these briefs and does not validate its own work. Codex's held-out tests stay private.

On 2026-11-23, after The Eye's decisions EYE-D-SCH5 A and EYE-D-SIGBYTES B, the VAL-SCH-V11 and VAL-GATE briefs were rewritten for `5784564`. Their first versions, for `60ea6ad`, are withdrawn. The VAL-CONES and VAL-KG files did not change between the two commits, so those briefs stand.

Later on 2026-11-23, after part 2 of EYE-D-SCH5, VAL-SCH-V11 and VAL-ALLOWLIST were re-pinned to `28b2837`. VAL-GATE stays at `5784564`, because the gate didn't change.

VAL-ALLOWLIST was re-pinned again to `947b5d1` after the verifier gained its parsed-URL check.

VAL-GATE and VAL-SCH-V11 were re-pinned to `e9b7ae2` after the day-cost experiments: the gate gained checkpoints, and the schema README gained open choice L9. The schema files themselves did not change.

VAL-SCH-V11 was re-pinned to `c9d81fd`, then to `42f1f83`, on 2026-11-23: the glob escapes' tests, then S2 A's two explicit rules. After The Eye's Final Decisions on the outside-lab legal-authority audit (EYE-D-LEGAL), it leaves SCH-4 out. SCH-4's restructure has its own brief, VAL-SCH4-SPLIT, pinned to `f3d1b7f`.
