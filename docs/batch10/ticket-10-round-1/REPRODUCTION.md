# Ticket 10, BUG-REPLAY-BASE: the board writer's reading of what the seat left behind

Written 2026-11-25 by the board's writer. The seat produced no candidate (no commit, no branch, no result note). This page records what its uncommitted edit of `tests/board-replay.test.mjs` does when run, because the owner asked for the cause of the cut and because the host could otherwise run it unaware. It is not a validation.

## What was run

The seat's diff (`git-diff.txt`, 135 insertions and 12 deletions) was applied to a clean checkout of the base `f4f5c7bb4e687959a90413a90afb7795e360bb43`, and `node --test --test-reporter=spec tests/board-replay.test.mjs` was run on it (Node 22.23.4), detached, under a stall monitor, at 00:11 UTC on 2026-11-25. It had not finished after 5 minutes (the file takes about 2 minutes on the base) and was stopped by hand at about 00:16 (exit 137).

## What it did: it recurses

The seat's new test `base: clone made with --depth 1 reports the missing base in one sentence ...` (diff lines 70 to 77) makes a temporary directory `board-replay-depth1-XXXX`, runs `git clone --depth 1` of the repository into it, **copies the whole `tests/board-replay.test.mjs` into the clone**, and runs that copy with `node`. The copy contains the same test, so inside the clone it makes another clone and runs another copy, and so on. Nothing stops the nesting. After about 5 minutes the process listing showed the chain (printed at 00:16 UTC):

```
bash -c ... node --test ... tests/board-replay.test.mjs
 \_ node --test tests/board-replay.test.mjs
     \_ /opt/node22/bin/node tests/board-replay.test.mjs
         \_ /opt/node22/bin/node /tmp/board-replay-depth1-FpRBkw/tests/board-replay.test.mjs
             \_ /opt/node22/bin/node /tmp/board-replay-depth1-vmCnfq/tests/board-replay.test.mjs
                 \_ /opt/node22/bin/node /tmp/board-replay-depth1-bUfbAY/tests/board-replay.test.mjs
                     \_ /opt/node22/bin/node /tmp/board-replay-depth1-M0E5qr/tests/board-replay.test.mjs
```

At the stop there were 12 distinct `board-replay-depth1-*` directories and 13 processes alive; the machine's disk had reached 100% (385 MB free; it was about 1% lower before) and was recovered by deleting the directories and the board writer's finished scratch checkouts.

## What this explains, and what it does not

- It explains why the seat's run of the full file, started at 630 s with a 400-second wait, never came back: each nested copy runs its own replay, and the chain does not end. The harness process was killed with code -9 at 773.8 s, 143 s into that command. **That the recursion is what sent the SIGKILL is not established** (no memory or disk log was kept by the host; the seat's quick run of the `base:` tests at 585 s returned in under a second, on its first version of the file).
- It is a defect in the seat's own work, separate from the cut: the first request was also lost to the proxy's 300-second cut (`docs/batch10/research-timeouts.md`).
- The recipe told the seat to run the whole file once at the end (step 5) and to name the quick tests `base:`; it did not tell the seat to guard a test that runs the test file inside a clone (B10-40).
- The dispatch's `run-checks.sh` runs the same file three ways (the ticket-tests job and the first stage of both `npm test` jobs), so it would have recursed on the host too: the host did not launch it at first; the board writer's later request to run it was a mistake, and it confirmed the recursion on the host (`.done` 124 from the 600-second timeouts, about 1,025 processes and about 1,060 clones alive before they were killed and deleted, by the host's report) (B10-42).

## The decision

**No candidate. Ticket 10 is settled as returned with no candidate**, as ticket 2 and ticket 3 were: nothing to validate, not retried (the batch allows no retry), the seat's partial edit recorded and not offered. Held items B10-39 to B10-43.
