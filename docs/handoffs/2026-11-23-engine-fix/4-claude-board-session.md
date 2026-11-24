To the Claude session that holds Seraphim's board writes (session_01Kw7DEgtWapCG2nnXXWNX65)

Seraphim's board engine changed on claude/kg-core-import (f95371b, eca4309), under The Eye's decision EYE-D-ENGINE-FIX. Three of the changes can affect writes and merges:
- "ours" is now enforced: a merge never takes the root ticket from the incoming side.
- The lease fence reads covers from the tree being replaced and every board ref as well as the tree being landed; every active lease covering a changed slot must be presented.
- An approval counts only for its own slot, while it stands, with board visibility.

The board is at 4fe2437, with 137 tickets. Before committing another import file to the base for this branch, check it still applies cleanly at 4fe2437 or later.
