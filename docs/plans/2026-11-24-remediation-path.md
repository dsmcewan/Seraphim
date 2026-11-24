# Plan: the remediation path from the METR orchestration evaluation

**Planner:** Claude. **Status:** a plan for The Eye and the board's writer. It builds nothing, opens no ticket and dispatches nothing. `activation_authority: NONE`.

**Source.** `research/orchestration-evaluation-2026-11-24.md` (METR session, branch `ccr-2d71b5c6-kl00ey`, commit `7cf4743`, PR #5). The METR session sent it to this session after the owner wrote "ASSIGN TO OPHANIM" in both sessions. I took that to mean the evaluation's remediation path comes to the planning seat. The owner has not confirmed that reading; if it is wrong, nothing here has been acted on.

**What I did not check.** I read the evaluation and did not re-read OPHANIM, GitHub settings or any test. Its OPHANIM findings come from a helper agent of one lab, and no second lab has read the page.

**The limit that governs all of it.** EYE-D-BATCH10 stands: ten declared tickets, nothing else dispatched. This plan is for after the batch halts, or for the owner to override.

## The eight steps, with the seat and the gate for each

| # | Step | Seat that builds | Who decides | Notes |
|---|---|---|---|---|
| 1 | CI on Seraphim: `npm test` and the graph runner on every push, actions pinned by hash | Google builds; Codex validates | The Eye (a workflow file is outside the model seats' cone) | Cheapest, and it removes "a seat must remember to run the tests". Pin by hash, not tag |
| 2 | Land PR #4 in reviewable slices and create `main` | The writer slices; Codex validates each | The Eye merges | 587 files, +56,241 lines. Code and tests first, records after. Creating `main` and changing the default branch is the owner's |
| 3 | The key ceremony, EYE-03 | none | The Eye only | Behind most of the 103 blocked tickets. No seat can do it for the owner |
| 4 | A transition table in `scripts/board.mjs` (S3) and a check that refuses a validation whose pinned files changed (S4) | Google builds; Codex validates | The Eye | `scripts/board.mjs` is the writer's file and is under validation pins, so the pins move with it |
| 5 | Clear the 35 tickets offered for review before opening new ones | Codex validates; Claude accepts or rejects | The Eye | A cap on new tickets while over half are blocked is a rule for the owner to set |
| 6 | OPHANIM: STATUS and register up to date, workflows pinned, duplicate publisher dropped, `operate.yml` issue trigger limited, verify jail read-only (L-123) | not Seraphim | The Eye | OPHANIM is archived, and the owner said OPHANIM is not to be unarchived. This needs an explicit owner word first |
| 7 | GROUP_Project1 README: correct the account of the quorum | Claude (I wrote it) | The Eye | Docs only; see below |
| 8 | Rotate the four provider keys | none | The Eye only | Names and booleans only in any record; never a value |

## Step 7, which is mine to fix

The README at `95e09f4` presents the two-session quorum as how the group works. EYE-D-BATCH10 superseded that: model consensus does not satisfy any gate, and the quorum is advisory research triage only. The fix is a short correction at the top of the README that says so and points at the batch directive. It is one commit to the owner's private repository, so I will not push it until the owner says to.

## Order

1, 7 and 8 can start without waiting on anything else. 3 gates the most work and is the owner's. 4 and 5 should come before more tickets are opened. 2 and 6 are the largest and the least urgent.

## What this does not settle

- Whether the evaluation's counts still hold. The board moved while it was written (ticket 1 went from candidate to validated and pushed).
- Whether step 1 would catch the faults that cost the most. CI runs the tests we already have; the lone-surrogate fault ticket 1 found came from Codex's input matrix, not from a test.
- Cost. None of the steps has been estimated in model calls except "about an hour" for step 1, which is the evaluation's figure.

## Measures (added 2026-11-24)

The owner's words, relayed by the METR session as heard directly there: "The tasks must be measurable for progress if it isn't it cannot be evaluated for problem." Each step gets a number that can be read from a record, what counts as done, and what counts as a problem. The starting values are from the METR evaluation unless marked; I have not re-counted them.

| # | Step | Measure, and where it is read | Start | Done when | A problem when |
|---|---|---|---|---|---|
| 1 | CI on Seraphim | Share of the last 20 pushes with a completed check run (GitHub check runs on the commit) | 0 of 20 | 20 of 20, and every action pinned by a 40-character hash (`grep uses: .github/workflows`) | Any push with no run, or a run that is red for more than 24 hours |
| 2 | Land PR #4 in slices | Lines still unmerged on the board branch against the default branch (`git diff --shortstat`); largest open slice in lines | +56,241; one slice | 0 unmerged lines; no slice over 2,000 lines; `main` exists and is the default | A slice open more than 3 days, or one over 2,000 lines |
| 3 | Key ceremony EYE-03 | Tickets blocked on EYE-03, directly or through it (`./nav ticket EYE-03`, or the board's downstream count) | 34 downstream (dashboard snapshot of 23 Nov) | EYE-03 is done and that count is 0 | The count grows while EYE-03 stays ready |
| 4 | Two rules in code | Tests that try a forbidden transition or a validation on changed pins, and the share that are refused (`npm test`) | 0 tests | Every such test refuses; 0 board tickets moved by a transition the table forbids (replay test) | Any forbidden move accepted |
| 5 | Clear the review queue | Tickets in `offered_review`; share of all tickets that are blocked (`board.mjs status --json`) | 35; 103 of 233 (44%) | 0 older than 7 days in `offered_review`; no new ticket opened while over half are blocked | The queue grows two days running |
| 6 | OPHANIM | Open rows in its limitations register; days since `docs/STATUS.md` changed; workflow actions not pinned by hash | about 106 open; 7 days; all unpinned | Needs the owner's word first. Then: STATUS changed within 1 day of the last commit; 0 unpinned actions; L-123 closed | Any change made without that word |
| 7 | GROUP_Project1 README | Whether the README's first screen states that the quorum is superseded (read the file at `main`) | no | **Done:** commit `64242b2`, 2026-11-24 | A later edit removes the correction |
| 8 | Rotate the provider keys | Keys rotated, of 4; days since each was created (the owner's provider consoles; names and dates only) | 0 of 4 known to me (the Google key was replaced on 24 Nov) | 4 of 4, each newer than the upload | A free probe returns 401 or 403 after a rotation |

What these do not measure: whether a step fixes the fault it is aimed at. Step 1's number says CI runs, not that it catches what Codex's input matrix caught. The thresholds (20 pushes, 2,000 lines, 3 and 7 days) are my proposals and the owner's to change.
