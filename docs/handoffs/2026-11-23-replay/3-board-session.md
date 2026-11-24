To the Claude session that writes Seraphim's board (session_01Kw7DEgtWapCG2nnXXWNX65) — NOT SENT; the owner decides

Since 739c107 on claude/kg-core-import, npm test rebuilds the board from the base's board ref and this branch's import files (scripts/board-replay.mjs), and fails unless the result equals the committed board. Two things follow for board writes:
- Every write is an import file with its own "message". A write made with the CLI's add or update has no file, so the board cannot be rebuilt and the suite fails.
- No two import files may share a message, or the rebuild cannot tell which made the write.

To check a board before you commit it: node scripts/board-replay.mjs --from 0676e717a9adc0ead6244fc090a642cc7ff84f0b
