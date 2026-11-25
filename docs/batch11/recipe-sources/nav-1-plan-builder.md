You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the edit, made with the file tools, that creates the test file (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in.

Budget at most 16 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

This ticket is Task 1 of the navigator plan: the plan's text for it, its Global Constraints and Review Focus, and the spec's section 6.5 (the seat table) are in this brief, verbatim. `graph/seraphim-board.mjs` and `tests/graph-seraphim-board.test.mjs` are in this brief too: they show how a scratch board is built and how the board is read (`openStore`, `openRefs`, `treeSlots`); `readBoard` does the same but keeps each ticket's whole payload. The write cone is `navigator/board.mjs`, `navigator/seats.json`, `navigator/seats.mjs` and `tests/nav-board.test.mjs` (the plan names the test file in Task 1). Touch no other file. The tests you write must not hardcode ticket counts: the board changes.

1. Create `tests/nav-board.test.mjs` with the five tests of Step 1 of Task 1, using a scratch board built the way `tests/graph-seraphim-board.test.mjs` builds one. For the test about the live board's seat names, use the list "Seat names on the live board at the base commit" in this brief as the known-unmapped list for names the spec's table does not cover.
2. Run `node --test tests/nav-board.test.mjs` once. Expect red: the modules do not exist yet.
3. Create `navigator/board.mjs`, `navigator/seats.json` and `navigator/seats.mjs` as the plan's Interfaces block says (three create-file calls, or fewer).
4. Run `node --test tests/nav-board.test.mjs` once. Expect green. If a case fails, fix it with at most three edit calls and run it once more.
5. Run `env -u NODE_PATH SERAPHIM_NO_DASHBOARD=1 node --test tests/nav-board.test.mjs tests/graph-seraphim-board.test.mjs` once. Expect green.
6. Run `git checkout -b batch11/NAV-1`, `git add -- navigator/board.mjs navigator/seats.json navigator/seats.mjs tests/nav-board.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the navigator board reader and seat map'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted. After the commit run `node --test tests/nav-board.test.mjs` once more (the repository is now on a named branch).
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets NAV-1 --files navigator/board.mjs,navigator/seats.json,navigator/seats.mjs,tests/nav-board.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.
