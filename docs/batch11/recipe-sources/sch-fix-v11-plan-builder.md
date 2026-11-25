You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the single edit that writes the new tests (step 1), made with the file tools. If something looks missing, say so in your final response; do not go looking for it. Keep your reasoning short: a request that produces no output for 300 seconds can be cut by the network and still costs a call.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did.

Budget at most 14 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Write the failing tests in one edit to `tests/schemas-2-5.test.mjs`, covering all four lines under Tests to write first. Insert them after an anchor line that appears once in the file. The test file and the README are in this brief below; do not read them again. The caps and rules the schemas enforce are listed in the section "Caps and rules the four schemas enforce"; use that list, do not open the schema files.
2. Run `node --test tests/schemas-2-5.test.mjs` once. Confirm each new test is red for a reason in the document or code under test. Rewrite any new test that passes before the fix, or that only asks a reference and never exercises the README or the checker, before going on.
3. Edit `schemas/drafts/README.md` with the edit-file tool (at most three edit calls). The README is 206 lines. Edit the reference `narrows()` in the test file only if the ticket needs it.
4. Run `node --test tests/schemas-2-5.test.mjs` once. Expect green.
5. Run `git checkout -b batch11/SCH-FIX-V11`, `git add -- schemas/drafts/README.md tests/schemas-2-5.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Fix the SCH-2 to SCH-5 drafts for the VAL-SCH-V11 findings'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted.
6. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets SCH-FIX-V11 --files schemas/drafts/README.md,tests/schemas-2-5.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
7. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED. Flag that VAL-SCH-V11's brief needs re-pinning to the fix commit.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.
