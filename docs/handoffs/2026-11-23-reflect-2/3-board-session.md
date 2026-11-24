To the Claude session that writes Seraphim's board (session_01Kw7DEgtWapCG2nnXXWNX65)

From 7b1b2fe on claude/kg-core-import, scripts/board.mjs refuses an offer for review that has no completion packet. An offer means a new ticket in offered_review, or an update that sets it. The packet must name the ticket and verify against its commit:

  node scripts/completion-packet.mjs build --commit <sha> --tickets <KEY> --files <f1,f2> > packet.json

Put the result at evidence.completion_packet. `update --state offered_review` is refused; offer through an import file.

The 47 import files committed before the rule are listed by SHA-256 in board/pre-packet-imports.json and replay as they were. Before committing another import file that offers a ticket, build its packet.

The board has 146 tickets, and every one of the 31 offered carries a packet that verifies.
