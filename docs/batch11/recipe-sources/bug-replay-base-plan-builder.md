You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the single edit, made with the file tools, that writes the four ticket tests (step 2 below). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in: a test in this ticket that runs the replay in a shallow clone must run the replay CLI, not the test file.

Budget at most 12 tool calls.

Do not run npm test. Do not start a background process. For the focused `node --test` call in step 3, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. For the full replay in step 5, set it to 400000. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Read nothing else. The sources are in this brief. Do not run `cat` on these files again. If one more file is needed, use one call to `run_command` with `sed -n` for the needed lines. Use `run_command` with `cat` or `sed -n` for any necessary file read. Never use the view or search tools.
2. Write the ticket tests in one edit to `tests/board-replay.test.mjs`. Start each new quick test name with `base:`. Use that prefix only for tests that do not replay the whole board.
3. Run `node --test --test-name-pattern='^base:' tests/board-replay.test.mjs` once. Confirm every new regression test selected is red for a reason in the code under test. A new test that passes before the fix, or only asks a reference, proves nothing about the fix. Keep the planned passing cases as compatibility assertions. Leave the full replay measure for step 5.
4. Make the fixes in `tests/board-replay.test.mjs`. Make at most three edits in this step.
5. Run `node --test tests/board-replay.test.mjs` once. Expect green and confirm the measure ran with the real base and reported zero problems and differences. The full replay measure takes about two minutes on its own. Run the full file only here, with `WaitMsBeforeAsync` set to 400000.
6. Run `git checkout -b batch11/BUG-REPLAY-BASE`, `git add -- tests/board-replay.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Resolve the board replay base in tests'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets BUG-REPLAY-BASE --files tests/board-replay.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed and what remains NOT_ESTABLISHED. Flag VAL-REFLECT-2 for re-pinning to the fix commit.

If you cannot finish within the cap, say which cases are unfinished. Do not ask for more calls.
