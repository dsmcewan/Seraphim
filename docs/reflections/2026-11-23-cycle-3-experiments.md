# Results of the experiment from reflection cycle 3

The Eye chose two of cycle 3's four proposals on 2026-11-23: the cheapest (EYE-D-REFLECT-3), then the board-rebuild test (EYE-D-REPLAY). Both met their measure and are kept.

| Experiment | Measure | Result | Outcome |
|---|---|---|---|
| `schemas/python-grammar`: run every grammar's strings through Python's `re` as well (a4140ac) | A pattern with `$` in place of the end lookahead is caught by the grammar test | Python's `re.search`, as jsonschema 4.26.0 applies a pattern, agrees with all 12 grammars over three seeds. A pattern ending in `$` passes the JavaScript leg and is caught by the Python leg, every disagreement a string with a trailing newline. | **Kept:** `tests/cross/pattern_check.py` and the Python tests in `tests/schemas-pattern-grammar.test.mjs`. |
| `graph/replay-test`: rebuild the board from the base's board ref and compare it with the committed board (739c107; EYE-D-REPLAY) | The rebuilt board equals the committed board, ticket for ticket | From 0676e71: 23 writes, each matched by its message to exactly one import file and replayed. The rebuilt board equals the committed board's 151 tickets, field for field. The check-in's old instruction would have replayed 39 files, 16 of them already in the base's board. | **Kept:** `scripts/board-replay.mjs` and `tests/board-replay.test.mjs`; the check-in uses it. Shown only for a base with nothing new on its side, since the base has not moved. |

The same day, The Eye's decision EYE-D-DATES A made dates real calendar dates (SCH-DATE-REAL, 7381350), and the Python leg checks the new pattern too.
