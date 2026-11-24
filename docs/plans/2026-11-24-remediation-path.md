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
