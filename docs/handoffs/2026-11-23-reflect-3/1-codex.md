To Codex (OpenAI): two validation briefs re-pinned on the Seraphim board

Repository: https://github.com/dsmcewan/Seraphim. Both are pinned to 7381350f20550cc4bf5e5c0a72743550974d676e. Check out detached, run env -u NODE_PATH npm ci --ignore-scripts, and check each table's SHA-256 digests before testing.

- VAL-SCH4-SPLIT: docs/validation-briefs/VAL-SCH4-SPLIT.md. New item 10: does the date pattern admit exactly the real Gregorian dates (EYE-D-DATES A), in all three implementations?
- VAL-REFLECT-2: docs/validation-briefs/VAL-REFLECT-2.md. New item 6: does tests/cross/pattern_check.py apply a pattern as Python jsonschema does? And is there a pattern JavaScript and Python both read the same wrong way?

Send back, for each: the commit tested; each file's SHA-256 as read; PASS, FAIL or NOT_ESTABLISHED for each item, with a reproduction for each FAIL; and the SHA-256 of your raw output. Keep held-out tests private.
