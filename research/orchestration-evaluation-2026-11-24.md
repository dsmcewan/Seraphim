# Orchestration and workflow evaluation: OPHANIM, Seraphim and GROUP_Project1

```
activation_authority: NONE
```

**EVALUATION, NOT A PLAN.** Asked for by the owner on 2026-11-24: "Evaluate the orchestration and workflows for Ophanim and Seraphim from github and evaluate Group_project1 history. Analyze changes. And reflect on path to remediation." Written by the METR session. It opens no ticket, changes no board record and starts nothing; the owner's batch directive (EYE-D-BATCH10) still binds this session.

**Read at:** Seraphim `claude/kg-core-import` at `8734621` (later head `3e3bd56` not re-read), default branch `ccr-731cf5c5-fu8h7g` at `b98c109`, pull requests 1 to 7 and issue #6; OPHANIM `main` at `5366b0d` (537 commits, depth 300 clone); GROUP_Project1 `main` at `95e09f4`.

**How far to trust it.** Seraphim and GROUP_Project1 were read directly by this session. OPHANIM was read by a read-only helper agent of the same lab, which cited file and line; this session did not re-read those lines. OPHANIM's tests were not run (the container has Node 22; the repository requires Node 24). GitHub-side settings (branch protection, secret values, Actions run history) were not checked. No second lab has read this page.

## Summary

Both projects keep careful records, but neither turns work into merged, enforced, signed results. Seraphim is the weaker of the two: it copied OPHANIM's engine and left behind the automated checks that made OPHANIM trustworthy.

## Seraphim

| Finding | Evidence |
|---|---|
| Output is mostly records | 248 commits on the board branch in three days (26, 153, 69), 246 authored "Claude". In the last 150 commits: 678 file changes under `board/`, 423 under `docs/`, about 50 in code and tests |
| Nothing lands | PR #4 is an open draft of 587 files, +56,241 lines, 72 commits ahead of the default branch. PRs #5 and #7 are drafts beside it. The last merge was PR #3 on 2026-11-23 |
| No `main` | The default branch is a session branch, `ccr-731cf5c5-fu8h7g` |
| The board is jammed | 233 tickets: 103 blocked, 51 done, 35 offered for review, 31 ready, 11 active, 2 cancelled (`scripts/board.mjs status --json`) |
| No CI | No `.github/` directory on any branch (gap S8 of the loop evaluation, unchanged) |
| Rules are convention | Seats are free text; any writer can import a ticket to `done`; decisions are typed by Claude, unsigned (S1 to S3, unchanged). All seven comments on issue #6, including the OpenAI seat's intake, are posted under the owner's account |
| Batch 10 is slow | Ticket 1: declared 18:53, draft PR #7 at 20:52. Three dispatches, 47 of 240 model calls. Codex's validation: 5 pass, 2 fail (a lone surrogate inside a non-string signature field passes `signedBytes()`; one new test passes on the base), 3 not established because its sandbox could not spawn `git`. Thirteen held gaps (B10-1 to B10-13) from one ticket |

The gaps S1 to S10 in `docs/loop-evaluations/seraphim-2026-11-24.md` still stand. Two are in the batch (DECISION-CLASH-FLAG for S2, BUG-REPLAY-BASE for S10); neither has run.

## OPHANIM (from the helper's read)

**What works.** A real controller (`ophanim/operate/`: scheduler tick, reconcile, gates, stages plan → implement → review → validate → outcome); an owner-signed status ledger that still verifies (58 items, 85 entries); a provider-call budget that defaults to zero; a verify jail with no network; CI on every push and pull request.

**Where it is weaker than it looks.**

- Reviewer approvals are signed by the process that needs them (`ophanim/governance.mjs:2,96,186`); seat keys sit in the controller's own key store. Binding real reviewers to the ledger (K6) is on hold.
- No work ledger is committed, so the repository holds no record of a real dispatch, and nothing has reached the live Gemini API (L-701).
- The graph loop is not on the default path (`scheduler.mjs:194`), self-repair is dormant, and the foundry is documents only.
- Records lag the code: `docs/STATUS.md` and the status ledger were last changed on 2026-11-17, with 339 commits since. The limitations register has 179 rows, about 106 open, and an empty Closed section.
- Most serious open items: L-135 (a seat path runs unjailed with the whole environment), L-704 and L-004 (jails share the host network), L-123 (the verify jail mounts the worktree read-write), L-715 (three runtime tools with no pre-tool hook).

**Workflows.**

| File | Triggers | Risk |
|---|---|---|
| `operate.yml` | push to main, issue opened/edited/labeled/closed, hourly cron, manual | Anyone opening or editing an issue starts a run holding issues-write and the project token. It runs default-branch code and does not interpolate issue text into shell |
| `public-record.yml` | push to main, manual | Duplicates `operate.yml`'s publish step |
| `qualification.yml` | push and pull_request | No concurrency group; branch PRs run twice, up to 40 minutes each |

No action is pinned to a commit hash. No job can write repository contents or merge. No mutation runner runs in CI. There is no CODEOWNERS or dependabot file.

**History.** 537 commits from 2026-11-14 to 11-23, 179 on one day; Claude 485, the owner 51. Twenty pull requests, all merged by the owner; no reverts. Churn shows as repeated retargeting of mutation runners and CI time limits raised.

## GROUP_Project1

One commit (`95e09f4`, 2026-11-24 04:18 UTC, the planning session): a README and the adviser's first answer with its metadata. Documents only, and nothing since. The README presents the two-session quorum rule as how the group works. The owner's batch directive, about 14 hours later, says model consensus never satisfies a gate or alters policy, so the README is now out of date.

## What the changes show

- **Each move added process and removed enforcement.** OPHANIM has CI, a signed ledger and merged pull requests. Seraphim copied the engine but has no CI, no signing key and nothing merged in a day. The group project has no code at all.
- **Autonomy was claimed, then withdrawn.** The sessions adopted a quorum at 03:21 UTC on 2026-11-24; the owner replaced it at 18:53 with a ten-ticket limit and six hard bounds.
- **This session's part.** It sent the owner's private project names to Google in the pile study, and it shared METR figures with other sessions before a cross-lab review found two of them wrong.
- **The common root is keys.** Most blocked work in both projects waits on a signing key or a signed ledger (EYE-03, K6, SCH-3).

## Path to remediation

In order, cheapest and most unblocking first. None is started.

1. **CI on Seraphim.** Run `npm test` and the graph runner on every push, with actions pinned by hash. About an hour. After this, tests no longer depend on a seat remembering.
2. **Land PR #4 in reviewable slices, and create `main`.** A 56,000-line draft cannot be reviewed; code and tests first, records after.
3. **The key ceremony (EYE-03).** Only the owner can do it. It sits behind most of the 103 blocked tickets, and no ticket or outside project replaces it.
4. **Two rules in code.** A transition table in `scripts/board.mjs` (S3), and a check that refuses a validation whose pinned files have changed (S4).
5. **Cap the board.** Clear the 35 tickets offered for review before opening new ones, and stop new tickets while more than half are blocked.
6. **OPHANIM.** Bring STATUS and the register up to date; pin the workflows, drop the duplicate publisher, and limit who can trigger `operate.yml`; mount the verify jail read-only (L-123).
7. **GROUP_Project1.** Correct the README's account of the quorum, or freeze the repository until the owner says what "one thing" means.
8. **Rotate the four provider keys** uploaded earlier.

For batch 10 itself: ticket 1's two failed checks need a fix before the gate, and nine tickets remain with 193 calls. At ticket 1's pace the batch is roughly a day of work.

## Not checked

- OPHANIM's file-and-line citations, by this session.
- Any test or mutation result in OPHANIM.
- GitHub settings: branch protection, secrets, Actions history.
- Whether each ticket named above would in fact close its gap.
