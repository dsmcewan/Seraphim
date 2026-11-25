You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the single edit, made with the file tools, that writes the six failing tests (step 2 below). If something looks missing, say so in your final response; do not go looking for it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did.

Budget at most 15 tool calls. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Read nothing else. The sources are in this brief. Do not run `cat` on these files again. If one more file is needed, use one call to `run_command` with `sed -n` for the needed lines. Use `run_command` with `cat` or `sed -n` for any necessary file read. Never use the view or search tools.
2. Write the failing tests in one edit to `tests/router-allowlist.test.mjs`, with one named test for each of the six lines under Tests to write first.
3. Run `node --test tests/router-allowlist.test.mjs` once. CONFIRM each of the six new tests is red for a reason in the code under test. Rewrite any new test that passes before the fix or that only asks a reference and never calls the verifier.
4. Make the fixes in `allowlist.mjs`, the JSON schema file, and the README named under Files. Make the edits with the edit-file tool, at most three calls in this step.
5. Run `node --test tests/router-allowlist.test.mjs` once. Expect green.
6. Run `git checkout -b batch11/ALLOWLIST-FIX-V1`, `git add` only the four write-cone files, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m '<a plain message with no model name>'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets ALLOWLIST-FIX-V1 --files proposals/router-allowlist/router_allowlist.v1.json,proposals/router-allowlist/allowlist.mjs,proposals/router-allowlist/README.md,tests/router-allowlist.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED. Flag that VAL-ALLOWLIST's brief needs re-pinning to the fix commit.

If the gate's log cannot be imported or used without touching a file outside the four, stop on the AL1 rollback test, report it as NOT_ESTABLISHED with the reason, and finish the other five tests. Do not widen the cone or write the head into any other file. If you cannot finish all six tests within the cap, say which are unfinished. Do not ask for more calls.
