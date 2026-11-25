You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the single edit, made with the file tools, that writes the four ticket tests (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did.

Budget at most 14 tool calls.

Do not run npm test. Do not start a background process. For the focused `node --test` calls, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes; for the board replay in step 5, set it to 900000. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Write the failing clash test and the three compatibility tests in one edit (create the file) `tests/board-decision-clash.test.mjs`. The sources, including a test file to copy the harness pattern from and the shapes of the board's decisions, are in this brief; do not read them again.
2. Run `node --test tests/board-decision-clash.test.mjs` once. Confirm every new regression test selected is red for a reason in the code under test. A new test that passes before the fix, or only asks a reference, proves nothing about the fix. Keep the planned passing cases as compatibility assertions.
3. Make the fix in `scripts/board.mjs` with the edit-file tool, at most three calls. Compare options only where both the recorded decision and the new one carry a string `option` (see "Shapes of the data the check reads"); a missing or non-string `option` is never a clash.
4. Run `node --test tests/board-decision-clash.test.mjs` once. Expect green.
5. Run `node --test tests/board-replay.test.mjs` once, with `WaitMsBeforeAsync` 900000. Expect green: it replays every import file under `board/` through `scripts/board.mjs`, so a check that refuses an existing import fails it. It takes several minutes; do not run it twice. If it is red, fix `scripts/board.mjs` with at most two more edit calls and run it once more; if it is still red, stop and report the failing import file and the refusal text.
6. Run `git checkout -b batch11/DECISION-CLASH-FLAG`, `git add -- scripts/board.mjs tests/board-decision-clash.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Flag conflicting board decisions'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets DECISION-CLASH-FLAG --files scripts/board.mjs,tests/board-decision-clash.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED. Flag VAL-BOARD-TOOL-FIELDS and VAL-REFLECT-2 for re-pinning to the fix commit.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.
