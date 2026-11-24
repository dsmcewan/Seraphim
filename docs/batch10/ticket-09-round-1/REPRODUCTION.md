# Ticket 9, DECISION-CLASH-FLAG: the board writer's reproduction of the candidate (commit 6c87229)

Written 2026-11-24 by the board's writer. Checked: the candidate `6c8722900f853ae95544a245b655c5967c46a9b9` on `batch10/DECISION-CLASH-FLAG` (draft pull request Seraphim#12) in a clean checkout with `npm ci` run; scripts and outputs in `reproduction/`. This ticket has no separate validation ticket in the batch, so this is the only independent reading it gets; it is not a validation by Codex.

## Result in one line

The candidate does what its four tests ask and **breaks the board's replay test**: the ticket's own measure, "npm test green on Node 22 and 24", is **not met**. The cause is the candidate's 11-line check in `scripts/board.mjs`, and nothing else in its diff.

## What was run

| # | Run | Result |
|---|---|---|
| 1 | The ticket's four tests on the candidate (`reproduction/1-ticket-tests.log`) | 4 of 4 pass |
| 2 | The 11-line check removed from `scripts/board.mjs`, then the four tests (`2-mutation-check-removed.log`) | exactly the first test turns red, as the ticket's measure asks; the other three still pass |
| 3 | `tests/board-replay.test.mjs` on the candidate (`3-replay-candidate.log`, 132 s) | **1 of 3 fails**: "the measure: the board rebuilt from the base's ref and the plan equals the committed board, ticket for ticket" |
| 4 | The same replay test with only the 11-line check removed (`4-replay-check-removed.log`, 179 s) | **3 of 3 pass** |

Runs 3 and 4 together show the check is the whole cause. The host saw the same failure on Node 22.23.5 and 24.22.3 (299 of 300 in the first stage); here it is Node 22.23.4.

## Why the check fails on the board's own history

The check (`scripts/board.mjs`, in the `updates` loop of `import`) refuses an update that sets `decision` on a ticket that already holds one, unless the two have the same top-level `option` or the new one carries a matching `supersedes`. It reads `prev.decision.option`, and many recorded decisions have none:

- `board/final-decisions-2026-11-23.json` updates EYE-D-COACH, whose decision is a map of sub-decisions (`C1` to `C5`, a `question`, `options_offered`, `implemented_in`) with no top-level `option`. The check reads `option` as `undefined` and refuses: `board: update EYE-D-COACH: decision clashes with recorded option "undefined" (, )`. The replay then fails every later file that needs a ticket this file created: "no such ticket on the board" (ROSTER-XAI, VAL-ROSTER-XAI, SCH-DATE-REAL and others). EYE-D-QUORUM is refused in the same way.
- On the board today, **20 of the 41 tickets that hold a decision have no top-level `option` string** (for example EYE-D-BATCH10, EYE-D-COACH, EYE-D-FED-ADVISOR, EYE-D-FEDERATION, EYE-D-GOOGLE-LEADS, EYE-D-LEGAL, EYE-D-LOOP-BORED, EYE-D-LOOP-PRINCIPLE). The check would refuse a re-statement of any of them.
- The ticket's wording is "a different option **or content**"; the candidate compares options only, and not content.

This is the failure the brief warned the seat about ("any change in behaviour for an existing import fails" the replay test). The seat's plan ran only its own test file (step 5), so nothing made it run the replay test; its result note lists no replay run. That is a gap in the recipe, not only in the seat (B10-36).

## What this does not show

- That a narrower check (compare only where both sides carry an `option` string; say what "content" means for a map of sub-decisions) would pass the replay and the ticket's tests: plausible, not tried; it would be a new ticket (B10-37).
- Whether the four tests would still pass under such a check.

## The decision

**Not accepted: the measure is not met.** The candidate stays an unmerged draft (Seraphim#12). Held items B10-36 to B10-38.
