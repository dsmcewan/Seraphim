# Results of the experiments from reflection cycle 2

The Eye chose three experiments on 2026-11-23 (EYE-D-REFLECT-2, "Yes to all three"): the three that need no other lab's key. Each was judged on the measure its reflection stated (`docs/reflections/2026-11-23-cycle-2.json`). All three met their measure and are kept.

| Experiment | Measure | Result | Outcome |
|---|---|---|---|
| `graph/spread-lint`: refuse a payload spread after fields the literal sets (09bf401) | Flags both SLOT-CLOBBER sites on 43ce7ac's engine, none at eca4309, and a third site planted on purpose | All six pre-fix sites found, each with the fields it could override. None in `pantheon/src/board` now. Five planted spellings found; a payload spread first is allowed. Over all of `pantheon/src`, it finds one more site: `ledger/cycle-kinds.mjs:282`, already noted as latent. | **Kept:** `scripts/spread-lint.mjs` and `tests/board-spread-lint.test.mjs`. |
| `graph/packet-on-offer`: an offer for review carries a completion packet (b79752a) | The tool refuses an offer with no packet, or with a tree digest that does not re-derive; every ticket now offered can be given a valid packet | Refused: no packet, a wrong tree, another ticket's packet, a malformed packet, a bare offering update, and an offer through the CLI's update. **25 of 25** offered tickets were given a packet that verifies, and all 69 file digests recorded in their evidence match their commits. The tree digest equals what a SHA-256 Git repository computes for the same files. | **Kept:** `scripts/completion-packet.mjs`, `schemas/proposals/completion_packet.v1.json`, and the rule in `scripts/board.mjs`. The 47 import files already committed are listed in `board/pre-packet-imports.json` and replay as they were. |
| `schemas/pattern-grammar`: a grammar for every pattern in the drafts (e6ef8df) | With M3 B's glob pattern reverted, it finds all six known escapes; on the current drafts it reports none | With the pattern as it was at 8106de8, generation alone finds braces, `?` wildcards and `.` segments admitted, and all six known escapes disagree. The current drafts show no disagreement across 12 patterns, 50 uses and three seeds. | **Kept:** `tests/schemas-pattern-grammar.test.mjs`. A draft pattern with no grammar now fails the suite. |

## What the experiments found besides their measure

- **The grammar test's own gap.** Its first deliberate breaks caught one of three loosened patterns. A day of 30 to 39 and a UUID of any version went unseen, because the near misses never swapped in an ordinary letter or digit. With that edit added, all five breaks are caught.
- **Dates (open, The Eye's decision).** The date pattern admits `2027-02-30` and `2026-04-31`, and nothing checks the calendar. Yet `schemas/drafts/README.md` says "Dates are real `YYYY-MM-DD` dates". The test pins this as an open finding. The choices are:
  - the pattern encodes the calendar;
  - a verifier checks it;
  - the README says shape only.
- **The board does not replay from its seed.** Replaying all 47 committed import files from the seed fails for 36, with or without the new rule. They need tickets the board got from other writes, such as CLI adds and the base's board ref. The check-in's replay step starts from the base's board ref, not the seed, but whether that rebuilds this board has not been tested.
- **The schema drafts' set is pinned.** The completion packet's schema first went into `schemas/drafts/`, and two schema suites refused an eighth file there. It now lives in `schemas/proposals/`.
