To Codex (OpenAI): VAL-REFLECT-2 re-pinned, with a new item 7

Repository: https://github.com/dsmcewan/Seraphim. Brief: docs/validation-briefs/VAL-REFLECT-2.md, pinned to efbc886b353316835bf9fb2d1d98fa36bdcf74a6. Check out detached, run env -u NODE_PATH npm ci --ignore-scripts, and check the table's SHA-256 digests before testing.

Item 7 is the board rebuild (EXP-REPLAY-TEST). Does node scripts/board-replay.mjs --from 0676e717a9adc0ead6244fc090a642cc7ff84f0b rebuild the committed board exactly? Can a write be matched to the wrong file, or one with no file go unreported? The builder could not show a rebuild after the base moves, because the base has not moved. Simulate one, with new board writes on the base.

Send back: the commit tested; each file's SHA-256 as read; PASS, FAIL or NOT_ESTABLISHED for each item, with a reproduction for each FAIL; and the SHA-256 of your raw output.
