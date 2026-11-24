# Plan: an xAI seat for adversarial review

**Planner:** Claude. **Status:** a plan for the board's writer and The Eye. It builds nothing and writes nothing to the board. `activation_authority: NONE`.

**Why.** EYE-D-SEATS makes xAI the fourth lab, for adversarial review, and the six W*-AGY tickets (the challenge step of each wave) are now seated to xAI. EYE-D-THIRD-LAB added xAI to the roster as the third non-authoring lab for the schema review. Today xAI has a key and no seat: nothing in the repository runs a review role on it.

## What exists

| Part | State |
|---|---|
| The key | Saved on the "Seraphim" environment for `api.x.ai`. The proxy adds it; no variable holds it. Checked 2026-11-24: the models list answers, and `grok-4.3` returned a one-word reply. |
| Models on the key | `grok-4.20-0309-reasoning`, `grok-4.20-0309-non-reasoning`, `grok-4.20-multi-agent-0309`, `grok-4.3`, `grok-4.5`, `grok-4.6`, `grok-4.7` and others (12 in all; checked again 2026-11-24). The adapter's default is `grok-4.6`. |
| A client | `pantheon/src/sdk/adapter.mjs` has an `xai` entry: base URL `https://api.x.ai/v1`, `XAI_API_KEY`, the Responses API, server-held continuity. `pantheon/src/sdk/` and `packages/model-client/` give streaming, token admission and provider fetch. It is a copied file and stays unchanged. |
| The roster | `proposals/router-allowlist/amendments/xai.lab.json` adds xAI. It waits on VAL-ROSTER-XAI and then the signed roster (EYE-02-SIGN). |
| A pattern to follow | The Google seat: `pantheon/bin/agy-seat.mjs`, a governed launcher with a request budget counted before each send, a usage file, a sandbox, a role card and a `result.json`. |

What is missing: a launcher, a role card, a result format, the independence guard, and a test that the reviewer actually finds faults.

## Design

**One new directory, `seats/xai/`, with no change to any copied or pinned file.**

1. **The launcher** (`seats/xai/xai-seat.mjs`). It runs one review turn from a brief file and writes `result.json`.
   - **A budget.** `--xai-budget N` is required; without it the launcher refuses before any request, as the Google launcher does. The usage file is appended before each request is sent and the outcome after.
   - **The key stays out of the model's reach.** The launcher holds the connection, not the reviewer. The reviewer gets text and no tools in version 1.
   - **It must use the proxy.** Node ignores the proxy unless told to, which is what made the Google seat fail with the placeholder key. The launcher sets `NODE_USE_ENV_PROXY=1` itself when it starts and refuses to run if it cannot reach the API through the proxy. A test covers this.
   - **It streams.** The network proxy cuts a connection that is silent for 300 s, and does not cap one that keeps sending (the METR session ran a streamed call for 523 s). A long review that is not streamed fails at 300 s. `grok-4.7` streams its reasoning with no gap over 4 s, so streaming alone keeps a review alive. A test uses a stub that is silent past the cut.
   - **It uses the existing client** (`adapter.mjs` and the model client). The launcher adds the budget, the usage file and the result format, and no new HTTP code.
2. **The role** (`seats/xai/adversarial-reviewer.md`, a role card). The reviewer is given a candidate: a commit, the files and the claims made for it. It tries to break it. It returns findings, each with a severity, a reproduction a person or another seat can run, and the file and line it rests on. It states what it could not check. It has no tools and must answer in the result format in one turn: `grok-4.7` given a one-turn coding task answered like an agent ("I'll inspect…") with no file in 13 of 19 tries, so the card says so plainly and XAI-4 checks it on the model chosen. It never edits files and never rules on whether to accept; that is Claude's, then The Eye's.
3. **The result** (`seats/xai/review_result.v1.json`, a JSON Schema in the repository's usual conventions: anchored patterns, closed objects). It carries the candidate's commit and file digests, the lab and model that answered (the served model must equal the model asked for), the findings, the budget used, and `activation_authority: NONE`.
4. **The independence guard** (`seats/xai/guard.mjs`).
   - Refuse a review of work xAI built, coached or validated: the `COACH_VALIDATES` rule in `coach/coach.mjs` and the cross-lab rule in `proposals/ownership/cone-check.mjs` already say this, and the guard calls them and does not restate them.
   - Never send Codex's held-out tests to xAI. Only their digest and length may be in a brief.
   - Never send a secret, a client name, or any record the client register will hold. A brief is checked against a deny list of those before it leaves.
5. **Routing stays closed until the roster is signed.** The router allowlist is the control plane. Until EYE-02-SIGN, a review on xAI is a smoke test marked as unrouted, and cannot count as the cross-lab review that W1-GATE onwards require.

## Tasks (for the board's writer to put on the board)

Seat: Google implements, Codex validates, Claude accepts or rejects, The Eye decides. Files under `seats/xai/` and `tests/xai-*.test.mjs` only.

| # | Task | Tests first |
|---|---|---|
| XAI-1 | The launcher, budget and usage file | Refuses with no budget; refuses a second request past a budget of one; writes the usage row before sending; refuses to run when the proxy is not in use; a recorded request that failed is logged and not counted as a pass |
| XAI-2 | The role card and result schema | The schema accepts a valid result and refuses one with a missing digest, an extra field or a served model that differs from the one asked for |
| XAI-3 | The guard | Refuses xAI reviewing xAI's own work; refuses a brief containing a held-out test body, a key-shaped string or a client-register id; allows a held-out test's digest |
| XAI-4 | The fault-finding test, with a corpus | See below |

### The test that matters: does it find faults?

A reviewer that never complains passes every other test. XAI-4 builds a corpus from faults this repository has really had and runs the reviewer on each, with a budget:

- the mandate glob that admitted path traversal (`{,/etc/passwd}`, `{..,..}/controller/gate.ts`), before its fix;
- the allowlist URL pattern that accepted `..` and hosts like `0x7f.0.0.1`;
- the six Pantheon board-engine faults reported on 2026-11-23, at their pre-fix commits;
- the gate's missing "checkpoint not verified in replay" case;
- plus the same candidates after their fixes, as clean controls.

Two guards, from the METR run's scorer: **a reproduction that hangs counts as a fail**, not an error, and the answer is kept before it is scored; and **fix commits stay out of the brief**, because a planted fault "found" by quoting the fix is not a find (a finding is also compared with the reference fix). The measure is how many planted faults the reviewer finds, how many of the clean controls it wrongly flags, and how often a finding's reproduction actually fails when run. The pass line is The Eye's to set (below). The corpus is committed and the run's result is recorded; a model change in the seat is then an A/B test (`seats/ab.mjs`, and the non-inferiority path once built).

## Decisions for The Eye

1. **Which model reviews.** The adapter's default is `grok-4.6`. The key also reaches `grok-4.7` and `grok-4.20-multi-agent-0309`; `grok-4.7` needs the one-turn instruction above. I'd start with the default and let XAI-4's results, and a later A/B test, decide.
2. **What may leave the repository.** A reviewer reads code and test names. The guard's deny list is the proposal above; say if anything should be added.
3. **The pass line for XAI-4.** For example, finds at least 8 of the 10 planted faults and flags no more than 1 of the clean controls. I have no measurement yet and propose the numbers only as a starting point.
4. **xAI's data terms.** `amendments/README.md` states xAI's zero-retention terms. VAL-ROSTER-XAI is to check that against xAI's current documentation. Until it has, nothing confidential should go to xAI.

## What this plan does not settle

- **Tools.** Version 1 gives the reviewer text only. Letting it read files and run commands is a later step, with its own sandbox decision.
- **Whether one reviewer is enough.** Wave 6 has the challenger seats run cold adversarial verification of the whole bundle; its needs may be larger than one turn.
- **The corpus size.** About ten cases is what the repository's own history gives. It is small, and the result should be read as a smoke test of the reviewer, not a measure of it.

## Evidence added from the METR session

The METR session (PR #5, `research/metr-3b1/notes-for-xai-seat.md` at `965e460`) found these calling xAI from this environment. They are its findings, kept here as evidence for XAI-1, XAI-2, XAI-4 and decision 1, and changed nothing else in the design: the proxy's 300 s silence cut and streaming; `grok-4.7` reaching the key and answering as an agent on one-turn coding tasks; the placeholder header being replaced by the proxy; and the two scorer guards above. I checked that `grok-4.7` is on this key's model list.
