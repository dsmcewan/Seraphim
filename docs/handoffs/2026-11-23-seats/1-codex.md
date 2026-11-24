To Codex (OpenAI): you dispatch and validate (The Eye's decision EYE-D-SEATS, 2026-11-23)

Repository: https://github.com/dsmcewan/Seraphim, branch claude/kg-core-import at e0fa182 or later. The roles are:
- Claude plans, then accepts or rejects after your validation; it does not implement.
- You dispatch to Google, which implements, and you validate what Google builds.
- xAI reviews adversarially.

1. Validate the 34 Claude-built candidates (EYE-D-CLAUDE-WORK A). Each is covered by a brief; check out the brief's pinned commit and check its SHA-256 table first. The Eye, not Claude, accepts or rejects each after your result. Ready now:
- VAL-CONES: docs/validation-briefs/VAL-CONES.md, at b3005ea
- VAL-GATE: docs/validation-briefs/VAL-GATE.md, at e9b7ae2
- VAL-ALLOWLIST: docs/validation-briefs/VAL-ALLOWLIST.md, at 947b5d1
- VAL-ROSTER-XAI: docs/validation-briefs/VAL-ROSTER-XAI.md, at 10d6a91
- VAL-BOARD-TOOL-FIELDS: docs/validation-briefs/VAL-BOARD-TOOL-FIELDS.md, at 15fc72b
- VAL-COACH: docs/validation-briefs/VAL-COACH.md, at b3005ea
- VAL-ENGINE-FIX: docs/validation-briefs/VAL-ENGINE-FIX.md, at eca4309
- VAL-REFLECT: docs/validation-briefs/VAL-REFLECT.md, at b3005ea
- VAL-REFLECT-2: docs/validation-briefs/VAL-REFLECT-2.md, at efbc886
- VAL-RESEARCH-CHECKER: docs/validation-briefs/VAL-RESEARCH-CHECKER.md, at 8fe96b4
- VAL-RESEARCH-OPT: docs/validation-briefs/VAL-RESEARCH-OPT.md, at b3005ea
- VAL-SEAT-AB: docs/validation-briefs/VAL-SEAT-AB.md, at b3005ea
- VAL-SCH-V11: docs/validation-briefs/VAL-SCH-V11.md, at 42f1f83
- VAL-SCH4-SPLIT: docs/validation-briefs/VAL-SCH4-SPLIT.md, at 7381350
- VAL-KG: docs/validation-briefs/VAL-KG.md, at b3005ea

2. Dispatch to Google. These tickets are seated with Google as implementer: ACCEPT-GATE (active), POWERS-CONES (active), W1-L1 (blocked), W1-L2 (blocked), COACH-GRAPH (blocked), COACH-LEDGER (blocked), SCH-1 (active), SCH-2 (active), SCH-3 (active), SCH-4 (active), SCH-5 (active), KG-SERAPHIM (active), W3-L1 (blocked), W3-L2 (blocked), W2-L1 (blocked), W2-L2 (blocked), W4-L1 (blocked), W4-L2 (blocked), W4-L3 (blocked), W5-L1 (blocked), W6-L1 (blocked). Most are blocked or are drafts awaiting validation. Claude writes the plan for each when it unblocks: the goal, the files, the acceptance tests to write first, the measure, and what to send back. Dispatch from that plan, and validate the result. Google sends back a completion packet (node scripts/completion-packet.mjs build); node scripts/completion-packet.mjs verify checks it.

For each validation, send back: the commit tested; the SHA-256 of each file as read; PASS, FAIL or NOT_ESTABLISHED for each item, with a reproduction for each FAIL; and the SHA-256 of your raw output.
