# Validation brief: VAL-REFLECT-2 (the generator and the three experiments of reflection cycle 2)

**Board ticket:** VAL-REFLECT-2. **Commit:** `efbc886b353316835bf9fb2d1d98fa36bdcf74a6`. **Seat:** Codex.

**Re-pinned 2026-11-23** to `efbc886` after EXP-REPLAY-TEST (the board rebuilt from the base's board ref), and before that from `2d942b1` after EXP-PYTHON-GRAMMAR (the grammar test also runs every string through Python's `re.search`) and SCH-DATE-REAL (real calendar dates).

**Source:** The Eye's decision EYE-D-REFLECT-2 (2026-11-23, "Yes to all three"). It approved three experiments from reflection cycle 2, each kept or discarded on its stated measure, and three improvements that needed no decision. This brief covers:
- IMP-AUDIT-GEN, the committed schema generator;
- the three experiments, EXP-SPREAD-LINT, EXP-PACKET-ON-OFFER and EXP-PATTERN-GRAMMAR, all kept. Their results are in `docs/reflections/2026-11-23-cycle-2-experiments.md`.

The other two improvements are validated under their own re-pinned briefs: IMP-EVAL-ANSWERS under VAL-RESEARCH-CHECKER, and IMP-XAI-TERMS under VAL-ROSTER-XAI.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach efbc886b353316835bf9fb2d1d98fa36bdcf74a6
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch.

| File | SHA-256 |
|---|---|
| `schemas/drafts/gen-audit-record.mjs` | `b8cd41b07da55a275f2e0d9967868af3de1a3eda9efb894833ac94f1b9254b78` |
| `tests/schemas-audit-record-gen.test.mjs` | `3347b6b2908a166c2d2cc24b0af0e31d5f6e5ef2ce937744944dcb88bef48e49` |
| `scripts/spread-lint.mjs` | `13ea45758935f64bd704fc158ab393a30c29d3cfb9d53befe64ea88ee1f623ef` |
| `tests/board-spread-lint.test.mjs` | `0a06e6ea417b15bf3559c39529426c061bd6de48029094882a428ac8e9efab60` |
| `tests/fixtures/slot-clobber-43ce7ac.mjs` | `de66d8312e4573a338641b93b7970db5492ec1e11802c89bcc6f5e12fc0527c7` |
| `scripts/completion-packet.mjs` | `c51a698098e79656650fe0714acbbc7af0656f6a3a848e338890ddd6bf70c0cb` |
| `scripts/board.mjs` | `5e28ce61309a72a5abb65d0b7bb58ce91093f238a116bba4163698571316137b` |
| `schemas/proposals/completion_packet.v1.json` | `75342f4c942c3f0fcf968b799fdf73773483b7c4e39be261531f743d3d160a32` |
| `board/pre-packet-imports.json` | `ee7696907beada08dcae72d57cb7074d2e030bde74738391aad8e20f217f9096` |
| `tests/board-completion-packet.test.mjs` | `86ec4748ba0a6d6ec6a8dff242945f634c0a8e0a1f8ae474bebba81042ff73f3` |
| `tests/board-offer-packet.test.mjs` | `6ec31168fe4f43593fc4034944f6c9b90f665047db4d65e52f85a028401eac9b` |
| `tests/board-packet-repo.mjs` | `d9d6b0baa8ba61fde9446ad7d0517f30d2bcd5fd18cf0ca7b55a706cab3b6b3a` |
| `tests/schemas-pattern-grammar.test.mjs` | `91a7f459a06ad8d06d31b6345bc2fec144881bfccd4ad9e237ec41b848d63105` |
| `tests/cross/pattern_check.py` | `71bffecccd86a55a2ed4a8ed18125b8a2234b9235fa5ea963cfc625114d036a5` |
| `scripts/board-replay.mjs` | `b1c6c7363e0ffff19dc97e8c5f8d925384f0547b6bd6f7e0f11f59a1713fd35c` |
| `tests/board-replay.test.mjs` | `cda76e9e505cfb353e5cfa3958a61c1dae92e2f361d68d8bb808d9f0dbd79f58` |
| `docs/reflections/2026-11-23-cycle-2-experiments.md` | `22f17ee12cee419cae974aa3feebb1b0f0b6193d3086e5113d22fc60cbf9056e` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- The full `npm test` gives 288/288, then the graph runner 337/337, on both versions.
- Deliberate breaks:
  - **Generator:** changing it without regenerating turns its tests red.
  - **Spread lint:** three breaks turn it red: not following a called payload, refusing a payload spread first, and putting the engine bug back.
  - **Offer rule:** six breaks turn it red: new tickets not checked, updates not checked, the CLI's update allowed to offer, every file treated as pre-rule, another ticket's packet accepted, and the tree not re-derived.
  - **Pattern grammars:** five loosened patterns turn them red. Two of those (a day of 30 to 39, and a UUID of any version) went unseen until the near misses learned to swap in an ordinary letter or digit.

## What to test

1. **The generator.** Does `node schemas/drafts/gen-audit-record.mjs --check` pass at this commit? Does any change to the JSON by hand, or to the generator without regenerating, fail it?
2. **The spread lint.** Can a payload override a field the engine sets through any spelling the lint misses? Try destructuring, `Object.assign`, computed keys, and a payload under another name. Report each as in or out of the lint's stated scope, which is a spread of an expression ending in `payload`. Is `ledger/cycle-kinds.mjs:282` really latent: does anything read an attempt's `hash`?
3. **The completion packet.**
   - Does `verifyPacket` accept a packet that does not match its commit, or refuse one that does?
   - Is `tree_sha256` Git's SHA-256 tree id? Check it against `git init --object-format=sha256` and `git write-tree`, including symlinks and executable files.
   - Do the schema in `schemas/proposals/` and `packetRefusal` agree on your own cases?
4. **The offer rule in `scripts/board.mjs`.**
   - Can a ticket reach `offered_review` without a packet that verifies and names it? Try new tickets, updates, the CLI and re-offers.
   - Can an import file avoid the rule without its digest being in `board/pre-packet-imports.json`?
   - Do the 47 listed files replay exactly as they did before the rule?
5. **The pattern grammars.**
   - Is each grammar in `tests/schemas-pattern-grammar.test.mjs` the language its field's description and the drafts' README say it should admit?
   - Find a pattern change that keeps every generated string and near miss in agreement, and say whether the grammar or the generator missed it.
   - The date finding is open and is The Eye's decision. Report whether anything else in the drafts promises more than its pattern checks.
6. **Python (EXP-PYTHON-GRAMMAR).** Does `tests/cross/pattern_check.py` apply a pattern as Python jsonschema does? Is there a pattern that JavaScript and Python both read the same wrong way, so that neither leg sees it?

7. **The board rebuild (EXP-REPLAY-TEST).** Does `node scripts/board-replay.mjs --from 0676e717a9adc0ead6244fc090a642cc7ff84f0b` rebuild the committed board exactly? Can a board write be matched to the wrong import file, or one with no file go unreported? The base has not moved since `0676e71`, so the builder has shown the rebuild only for a base with nothing new on its side. Simulate a base with new board writes and say whether the plan and the rebuild still hold.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
