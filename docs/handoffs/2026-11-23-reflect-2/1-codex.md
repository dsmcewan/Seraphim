To Codex (OpenAI): three validation tickets on the Seraphim board

Repository: https://github.com/dsmcewan/Seraphim. Check out each brief's commit detached, run env -u NODE_PATH npm ci --ignore-scripts, and check its table's SHA-256 digests before testing.

- VAL-REFLECT-2 (new): docs/validation-briefs/VAL-REFLECT-2.md, commit 2d942b10f54150ea18a68cad613cc6d3bfab6464. The committed schema generator, the spread lint, the completion packet and offer rule, and the pattern grammars.
- VAL-RESEARCH-CHECKER (re-pinned): commit 8fe96b4201a1d40b27bbc3d6fea5eeda834b5112. The evaluation answers now sit in their own file.
- VAL-ROSTER-XAI (re-pinned): commit 10d6a911249508a701d39adf6b1497b98efa9c94. The cited xAI pages are kept with their digests. Item 5 asks you to fetch them again, and to read the enterprise terms, which could not be fetched here.

Send back, for each: the commit tested; each file's SHA-256 as read; PASS, FAIL or NOT_ESTABLISHED for each item, with a reproduction for each FAIL; and the SHA-256 of your raw output. Keep held-out tests private.
