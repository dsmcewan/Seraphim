# Trouble-first screen: the local fix for each known gap, before any outside project

```
activation_authority: NONE
```

**RESEARCH, NOT A PLAN.** Nothing here opens a plan, a design or a trial ticket (the adviser's stop rule while EYE-D-FED-READING is open). It is the cycle-7 alternative `trouble-first-screen` (the board's writer's reflection), run by the METR session at the board writer's suggestion. It needs no send: everything below is read from this repository.

**Why.** The adviser said the federation screen began from the survey's rank, not from our own record. This screen starts from the record: each gap the two loop evaluations name (Seraphim S1 to S10, OPHANIM O1 to O9, `docs/loop-evaluations/` at `51a516b`), the lighter local fix, whether it has been tried, and only then whether any outside project is worth reading for it.

**Read from:** the loop evaluations and the board's tickets at `bf08fe7` on `claude/kg-core-import` (230 tickets). A ticket's state is as the board shows it; whether a "ready" or "blocked" ticket would in fact fix its gap is not tested here. OPHANIM is archived and pushed only through requests to The Eye, so every O fix is a request, not a build.

## The screen

| Gap | Lighter local fix | Tried? | Enough without an outside project? |
|---|---|---|---|
| **S1** Seats are text; every board commit authored `human`; the write-cone check is not wired | The board tool records the writing seat from the session that runs it, and refuses a write outside that seat's cone with the existing `cone-check.mjs` | **Partly.** The cone rules are a proposal (POWERS-CONES, active; CONES-FIX-1, blocked on validation); nothing records the writer yet | **Yes, for recording.** Proving the writer needs signatures, which is S2's fix |
| **S2** The Eye's decisions are unsigned and their words unchecked; a C/B clash was caught by a person | (a) The board tool refuses a decision that clashes with one already recorded; (b) The Eye signs decision bytes with the gate's pinned Ed25519 key | **(a) Ticketed, not built:** DECISION-CLASH-FLAG (ready). **(b) Built, waiting:** the gate verifies Eye signatures (ACCEPT-GATE, active); EYE-SIGN-BYTES (ready) prints the bytes; the key itself waits on EYE-03 | **Yes.** The mechanism exists; what is missing is the key ceremony, which no outside project replaces |
| **S3** Transitions are not checked; any writer can import a ticket to `done` | A transition table in `scripts/board.mjs` (allowed from-to pairs, with preconditions such as a packet for `offered_review`), refusing anything else, as OPHANIM's P2 did | **No.** No ticket found for it | **Yes.** OPHANIM already has the shape (P2); a copy of the idea, not a new project |
| **S4** Validation is bound to nothing; four briefs pin eight files that have since changed | A check that re-hashes every file a brief pins and refuses to record a validation whose pins no longer match | **No, by code.** The drift was found by hand (`ccc8004`); no ticket binds briefs | **Yes.** It is a hash comparison over files the repository holds |
| **S5** The loop's state lives outside the repository | Commit each handoff, check-in prompt and cited report into the repository when it is written | **Partly.** Handoffs began to be committed (`5055a26`); the handoff-chain workflow (HANDOFF-PIPELINE) is blocked; this study's own advice runs and sends are committed with their hashes | **Yes.** It is a practice plus a check that nothing cited is missing from the tree |
| **S6** The engine's strongest gates are idle: tickets carry no artifact slots, and the gate cannot accept before EYE-03 | Give build tickets artifact slots so the copied engine's ship gates run; accept nothing without the key | **No for slots** (no ticket found); the gate waits on **EYE-03 (blocked)** | **Yes.** The gates exist in the copied engine; they need inputs and a key, not a design |
| **S7** The improvement path is tested code nothing calls (reflection, coach, A/B, allowlist verifier, cone check) | Call each from the working path at one point: the offer for review requires a reflection and, where a cross-lab coach ran, its verified log | **Partly, by hand.** This session ran the coach (Gemini on AGY, a verified log) and a reflection, but nothing requires them | **Yes.** Wiring, not research |
| **S8** No CI | A GitHub Actions workflow that runs `npm test` and the graph runner on every push | **No.** No ticket found (HANDOFF-PIPELINE is a different workflow) | **Yes.** OPHANIM runs its gates in Actions; the same, here |
| **S9** The completion packet trusts its own labels (`provider_lab` self-stated; `commit_sha` not tied to the ticket's change) | Tie `commit_sha` to the ticket's branch and changed paths, and take `provider_lab` from a signed seat record once S2's key exists | **Partly.** The packet exists and is required on offer (EXP-PACKET-ON-OFFER, offered for review); neither tie is built | **Partly.** The commit tie is local; proving the lab is the same root as S2 and O2 |
| **S10** The replay test names one base by hash and fails on a shallow clone | Derive the base from the board's first commit, or fetch it before the test | **Ticketed:** BUG-REPLAY-BASE (blocked) | **Yes** |
| **O1** What is proven is bounded by fixture authority; the reviewer approvals are signed by the process that needs them | Run the verify-jail acceptance with an independent, cross-lab reviewer; keep the evaluations' banner until then | **Partly.** The jail runs real commands; its review is same-lab (L-748); the cross-lab run waits on keys | **Yes,** once keys exist; a request to The Eye |
| **O2** Real reviewers are not bound to the ledger (K6) | Sign each review onto the ledger with the reviewer's own key | **On hold** (K6); in Seraphim the coach's log waits for the signed ledger (COACH-LEDGER, blocked on SCH-3) | **Yes,** the same root as S2: keys first |
| **O3** The two throughput fixes are opt-in; the efficiency verifier admits one slot policy | Re-pin the efficiency verifier to admit the frontier and refill policies, or record why not | **No.** No ticket found | **Yes.** A request to The Eye |
| **O4** No mutation protection for the loop's own fixes; seven of eight base runners not run on the final tree | Run the existing mutation runners on the final tree, and add one for P1 to P9 and Q1 to Q7 | **No** (L-719 records it) | **Yes** |
| **O5** Three runtime tools run with no pre-tool hook | Add the controller's pre-tool hook to `manage_task`, `manage_subagents` and `send_message` | **No** (L-715). This session saw the same class of gap from the other side: attempt agents made unrequested session calls, which the permission check, not a hook of ours, blocked | **Yes.** A request to The Eye |
| **O6** The verify jail mounts the worktree read-write | Mount it read-only | **No** (L-123) | **Yes.** A one-line change; a request to The Eye |
| **O7** The loop's additions (graph loop, self-repair, foundry) are off the default path | Keep them labelled as not run until a run is recorded | **Yes, as a label** (the evaluation says so) | **Yes** |
| **O8** The records lag the code (stale headers, missing STATUS rows, ~100 open limitations, none closed) | Bring STATUS and the limitations register up to date, and close what is fixed | **No.** No ticket found | **Yes** |
| **O9** The live Google path is unrecorded in OPHANIM | Record Seraphim's GOOGLE-SEAT-LIVE run against L-701 | **Ticketed:** OPHANIM-L701-NOTE (ready) | **Yes** |

## What this shows

- **All 19 have a lighter local fix.** None of them needs an outside project to be closed.
- **Four share one root: keys.** S2, S9 (in part), O1 and O2 wait on The Eye's signing key (EYE-03) and the signed ledger (K6, SCH-3). No project in the survey replaces a key ceremony.
- **Untried and small:** S3 (a transition table), S4 (re-hash a brief's pins), S8 (CI), O3, O4, O6 and O8. Each is hours, and each is local. S8 and S4 look the cheapest with the widest effect: tests that run without a seat remembering to, and validations that cannot silently go stale.
- **Where an outside project might still be worth a read,** after the local fix is in: the provenance and signing systems the adviser named (in-toto, sigstore) for how S9's "which lab produced this" is attested once keys exist; and OpenHands's pre-tool hook, already noted on the screen, as a shape for O5. Each would be read for one gap, on a page two seats read, as the test in the proposal requires.
- **The survey's top-ranked projects do not appear.** Darwin Gödel Machine and the other self-improvement projects bear on none of these gaps; the adviser's warning that a self-rewriting agent would be used to argue for wiring S7 early is consistent with this: S7's fix is wiring the tested modules, not adopting another loop.

## Not checked

- Whether each "ready" or "blocked" ticket's design would in fact close its gap.
- The O rows rest on the OPHANIM evaluation's own evidence (STATUS, the L-numbers); OPHANIM's repository was not read.
- No second seat has read this screen. The proposal's test asks that every project later read be tied to one gap by a page two seats read; no project was read here.
