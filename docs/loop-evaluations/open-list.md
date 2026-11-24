# Gaps left open on purpose

**Status:** first draft for the board's LOOP-OPEN-LIST, from the two loop evaluations of 2026-11-24 (`seraphim-2026-11-24.md`, `ophanim-2026-11-24.md`) and The Eye's triage (EYE-D-LOOP-PRINCIPLE). EYE-D-LOOP-BORED is decided: (a) C, (b) fenced, 3 to 0 of the sessions. The control plane is therefore not on this list. The board's writer checked it on 2026-11-24 and asked for the S10 move below. Claude corrects it against the evaluations. The gaps stay convention until the event in the last column happens, and then they go through the friction test (`friction-test.md`).

## Seraphim: stay convention

| Gap | What is left to convention | Revisit when |
|---|---|---|
| **S3** Transitions are not checked | Any writer can import a ticket straight to `done` or `ready` | A ticket is found in a state it could not have reached (SP1) |
| **S4** Validation is not bound to anything | A brief's pins are not tested; the writer records the validator's result | A validation is cited that cannot be reproduced from its brief, or a drifted pin is missed (SP3) |
| **S5** (rest) Loop state outside the repository | The check-in's prompt and Codex's event logs live outside the repository | A replaced container loses a handoff that cost real work (SP4) |
| **S7** The improvement modules are unwired | Reflection, the coach and the A/B rule run when someone calls them | A reflection is missed that would have caught a failure, or an A/B decision is made by hand (SP7) |
| **S8** No CI | Tests run when a seat runs them | A push lands with a failing suite (SP6) |
| **S9** The packet trusts its own labels | `provider_lab` is a self-stated string | A packet names a lab or commit that is wrong and is accepted (SP8) |

## Moved to a ticket

These caused trouble, so they left this list (the friction test: a named failure):

- **S10** The replay test names one base by hash. A host session's run of the suite at a commit that passes here failed `tests/board-replay.test.mjs:29` (296 tests, 295 pass, 1 fail). It is now BUG-REPLAY-BASE on the board, blocked on the Google implementer route.

## Seraphim: not on this list, because they sit at the control plane

These are not left open for the loop's sake. They wait on decisions or on the key, and a gap that causes trouble is closed:

- **S1** Seats are text, and the write-cone check is not wired.
- **S2** The Eye's decisions are unsigned (the clash flag is the part that has caused trouble and is done). Signing waits on EYE-03.
- **S6** The engine's strongest ship gates and the acceptance gate are idle until EYE-03 and artifact slots.
- **A named attachment is not a clean attachment.** The group's rule on what may leave the repository let a whole survey, with the owner's private project names, go to xAI twice and to Google once. Changing that rule is reserved to The Eye; the board holds it as EYE-Q-PRIVATE-NAMES, waiting on The Eye.

## OPHANIM: for its own owners

OP2 to OP6 of the OPHANIM evaluation are for OPHANIM's owners when relevant, not for Seraphim. OP1, recording the live Google turn against L-701, was taken up as OPHANIM-L701-NOTE.

| Gap | Left to convention | Revisit when |
|---|---|---|
| **O3** Two throughput fixes are opt-in | Frontier handoff and refill scheduling stay off by default | Throughput becomes the failure |
| **O4** No mutation runners for P1 to P9 and Q1 to Q7 | The loop's own fixes are not mutation-tested | A fix is found to have regressed |
| **O7** Graph loop, self-repair and foundry are off the default path | They add steps on paper only | One is switched on, or a record cites one as if it ran |
| **O8** Records lag the code | STATUS rows and the first evaluation's header are stale | A decision is made from a stale record |

The OPHANIM control-plane items (O2 reviewers bound to the ledger, O5 unhooked tools, O6 the verify jail mount, O1 fixture authority) are not on this list for the same reason.

## Keeping it

When a gap here causes trouble, move it out of this list and into a ticket that names the trouble. When a gap stays quiet for a long time, leave it: that is the principle, not neglect.
