To a reviewer from a lab other than Anthropic: the six BUG-BOARD tickets on the Seraphim board

Six engine fixes are offered for review (state offered_review, offer_ref claude/kg-core-import). Review them; Claude made them and cannot approve them.

Repository: https://github.com/dsmcewan/Seraphim
Change: git diff 43ce7ac eca4309 -- pantheon tests PROVENANCE.json
Tickets: BUG-BOARD-SELF-ACCEPT, BUG-BOARD-OFFER-DRIFT, BUG-BOARD-LEASE-FENCE, BUG-BOARD-OURS-POLICY, BUG-BOARD-APPROVAL-LAUNDER, BUG-BOARD-SLOT-CLOBBER
Each ticket's evidence (node scripts/board.mjs status --json) names its files and SHA-256, its reproduction in tests/board-engine-fixes.test.mjs, and the deliberate breaks that turned it red.

For each ticket, send back: approve, request_changes or abstain; findings with severity block, should or nit; and the commit and file digests you read.
