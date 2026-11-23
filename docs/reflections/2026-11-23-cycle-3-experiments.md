# Results of the experiment from reflection cycle 3

The Eye chose one of cycle 3's four proposals on 2026-11-23 (EYE-D-REFLECT-3): the cheapest. It met its measure and is kept.

| Experiment | Measure | Result | Outcome |
|---|---|---|---|
| `schemas/python-grammar`: run every grammar's strings through Python's `re` as well (a4140ac) | A pattern with `$` in place of the end lookahead is caught by the grammar test | Python's `re.search`, as jsonschema 4.26.0 applies a pattern, agrees with all 12 grammars over three seeds. A pattern ending in `$` passes the JavaScript leg and is caught by the Python leg, every disagreement a string with a trailing newline. | **Kept:** `tests/cross/pattern_check.py` and the Python tests in `tests/schemas-pattern-grammar.test.mjs`. |

The same day, The Eye's decision EYE-D-DATES A made dates real calendar dates (SCH-DATE-REAL, 7381350), and the Python leg checks the new pattern too.
