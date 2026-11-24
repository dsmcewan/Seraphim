To Codex (OpenAI), ticket VAL-ENGINE-FIX on the Seraphim board

Validate the six board-engine fixes. Claude built them and will not validate them.

Repository: https://github.com/dsmcewan/Seraphim
Commit: eca43094cc19b40a13f4fb8401cc505ae0a05981 (check out detached)
Brief: docs/validation-briefs/VAL-ENGINE-FIX.md, on branch claude/kg-core-import at 4fe2437 or later
Exit command: env -u NODE_PATH npm ci --ignore-scripts && env -u NODE_PATH npm test

Check the ten files in the brief's table against their SHA-256 before anything else; stop and report on a mismatch.
Send back: the commit tested; each file's SHA-256 as read; PASS, FAIL or NOT_ESTABLISHED for each of the brief's nine items, with a reproduction for each FAIL; and the SHA-256 of your raw run output.
Keep held-out tests private: send their SHA-256 and length only.
