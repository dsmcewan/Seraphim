# Validation briefs for Codex

Self-contained briefs, one for each board ticket ready for the Codex seat. Each gives the exact commit it pins, every file's SHA-256 as read from disk, the builder's own run (which is not a validation), what to test, and what to send back.

| Brief | Board ticket | Commit | Covers |
|---|---|---|---|
| [VAL-SCH-V11.md](VAL-SCH-V11.md) | VAL-SCH-V11 | `42f1f83` | The roadmap v1.1 schema drafts SCH-1, 2, 3 and 5 (SCH-4 left out since EYE-D-LEGAL) |
| [VAL-GATE.md](VAL-GATE.md) | VAL-GATE | `e9b7ae2` | The acceptance gate proposal |
| [VAL-CONES.md](VAL-CONES.md) | VAL-CONES | `b3005ea` | Seat powers, write-cones and the cross-lab review rule |
| [VAL-KG.md](VAL-KG.md) | VAL-KG | `b3005ea` | The knowledge graph copy, its board source and test runner, the ledger fix and the depth fix |
| [VAL-ALLOWLIST.md](VAL-ALLOWLIST.md) | VAL-ALLOWLIST | `947b5d1` | The router allowlist schema, proposed roster and verifier (EYE-02 A) |
| [VAL-SCH4-SPLIT.md](VAL-SCH4-SPLIT.md) | VAL-SCH4-SPLIT | `7381350` | SCH-4 restructured as `audit_record.v1.json` (EYE-D-LEGAL S1) |
| [VAL-ROSTER-XAI.md](VAL-ROSTER-XAI.md) | VAL-ROSTER-XAI | `10d6a91` | The roster amendment adding xAI (EYE-D-THIRD-LAB) |
| [VAL-COACH.md](VAL-COACH.md) | VAL-COACH | `b3005ea` | The coach module (EYE-D-COACH C1 to C5 decided) |
| [VAL-REFLECT.md](VAL-REFLECT.md) | VAL-REFLECT | `b3005ea` | The reflection module, the first reflections' evidence and the experiments' results |
| [VAL-RESEARCH-OPT.md](VAL-RESEARCH-OPT.md) | VAL-RESEARCH-OPT | `b3005ea` | The research optimization module |
| [VAL-SEAT-AB.md](VAL-SEAT-AB.md) | VAL-SEAT-AB | `b3005ea` | The seat A/B module |
| [VAL-RESEARCH-CHECKER.md](VAL-RESEARCH-CHECKER.md) | VAL-RESEARCH-CHECKER | `8fe96b4` | The claim checker (RO3) |
| [VAL-ENGINE-FIX.md](VAL-ENGINE-FIX.md) | VAL-ENGINE-FIX | `eca4309` | The six board-engine fixes, each a recorded divergence (EYE-D-ENGINE-FIX) |
| [VAL-REFLECT-2.md](VAL-REFLECT-2.md) | VAL-REFLECT-2 | `efbc886` | The committed schema generator and the three kept experiments of reflection cycle 2 (EYE-D-REFLECT-2) |
| [VAL-BOARD-TOOL-FIELDS.md](VAL-BOARD-TOOL-FIELDS.md) | VAL-BOARD-TOOL-FIELDS | `15fc72b` | The board tool refuses reserved fields on a new ticket (BOARD-TOOL-FIELDS) |

Claude, the builder, wrote these briefs and does not validate its own work. Codex's held-out tests stay private.

On 2026-11-23, after The Eye's decisions EYE-D-SCH5 A and EYE-D-SIGBYTES B, the VAL-SCH-V11 and VAL-GATE briefs were rewritten for `5784564`. Their first versions, for `60ea6ad`, are withdrawn. The VAL-CONES and VAL-KG files did not change between the two commits, so those briefs stand.

Later on 2026-11-23, after part 2 of EYE-D-SCH5, VAL-SCH-V11 and VAL-ALLOWLIST were re-pinned to `28b2837`. VAL-GATE stays at `5784564`, because the gate didn't change.

VAL-ALLOWLIST was re-pinned again to `947b5d1` after the verifier gained its parsed-URL check.

VAL-GATE and VAL-SCH-V11 were re-pinned to `e9b7ae2` after the day-cost experiments: the gate gained checkpoints, and the schema README gained open choice L9. The schema files themselves did not change.

VAL-SCH-V11 was re-pinned to `c9d81fd`, then to `42f1f83`, on 2026-11-23: the glob escapes' tests, then S2 A's two explicit rules. After The Eye's Final Decisions on the outside-lab legal-authority audit (EYE-D-LEGAL), it leaves SCH-4 out. SCH-4's restructure has its own brief, VAL-SCH4-SPLIT, pinned to `f3d1b7f`.

On 2026-11-23 every ready validation ticket was checked for a brief. Six had none (VAL-ROSTER-XAI, VAL-COACH, VAL-REFLECT, VAL-RESEARCH-OPT, VAL-SEAT-AB, VAL-RESEARCH-CHECKER); each now has one, pinned to `b3005ea`. VAL-KG was re-pinned from `60ea6ad`, which predated the ledger fix, the depth fix and the frozen records; VAL-CONES was re-pinned because the ownership README gained the shared-cone variants. VAL-GATE, VAL-ALLOWLIST and VAL-SCH4-SPLIT were unchanged since their pins; VAL-SCH-V11's later changes concern only SCH-4, which it leaves out.

VAL-ENGINE-FIX was added on 2026-11-23, pinned to `eca4309`, after The Eye's decision EYE-D-ENGINE-FIX. It changes five copied files, which are recorded in `PROVENANCE.json` `diverged`. VAL-KG stays pinned to `b3005ea`: every digest in its table holds at that commit. The engine's divergences are this brief's to validate, not VAL-KG's.

VAL-REFLECT stays pinned to `b3005ea`. The second reflection cycle (2026-11-23) added a record, a test and a README section, but `reflect/reflect.mjs` is unchanged, and the new record is not in that validation's scope.

VAL-RESEARCH-CHECKER was re-pinned to `8fe96b4` after IMP-EVAL-ANSWERS moved the evaluation set's answers into their own file. The checker module is unchanged.

VAL-ROSTER-XAI was re-pinned to `10d6a91` after IMP-XAI-TERMS kept the cited xAI pages and corrected the README. `amend.mjs` and the entry are unchanged.

VAL-SCH4-SPLIT and VAL-REFLECT-2 were re-pinned to `7381350` after SCH-DATE-REAL (EYE-D-DATES A) and EXP-PYTHON-GRAMMAR changed files both pin.

VAL-REFLECT-2 was re-pinned to `efbc886` after EXP-REPLAY-TEST added the board-rebuild tool and its test.

VAL-BOARD-TOOL-FIELDS was added on 2026-11-23, pinned to `15fc72b`, after EYE-D-CLAUDE-WORK A. BOARD-TOOL-FIELDS was the only Claude-built candidate that no brief covered.

VAL-ENGINE-FIX gained a "Round 2 note" on 2026-11-24 after round 1 came back NOT_ESTABLISHED on items 1 to 7: the validator declined to run the repository's own regression tests as "vulnerability reproductions". The note says what they are and asks again; nothing else in the brief changed and its pin is unchanged. VAL-GATE, VAL-CONES and VAL-COACH are to be reissued and re-pinned for round 2 after GATE-FIX-1, CONES-FIX-1 and COACH-FIX-1 land; the wording of VAL-GATE item 3 and VAL-COACH item 6 is corrected then.

VAL-BOARD-TOOL-FIELDS, VAL-REFLECT and VAL-KG were re-pinned to `64c0e0a` on 2026-11-24 after later work changed files they pin (the offer rule in `scripts/board.mjs`, reflection cycles 2 to 5's additions, the engine fixes' `diverged` entries). Each brief says what changed. Their table rows above still show the earlier pin.
