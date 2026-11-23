# Seat powers and write-cones (proposal)

```
activation_authority: NONE
```

This is roadmap section 2 encoded as data, plus a verifier that enforces it. The roadmap gives `OWNERSHIP.json` to The Eye's write-cone, so this is a proposal by the Claude seat. Only The Eye installs it, at the repository root, and only The Eye changes it after that. Nothing runs it yet. Codex validates it.

## Roadmap v1.1

The file now encodes [roadmap v1.1](../../docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md) section 2. Compared with v1:

- **Router cone.** CODEX gains `src/router/`, and CLAUDE is forbidden it.
- **Allowlist.** The Eye gains `router/allowlist.json`, which joins the control plane.
- **Router lock.** A model seat's change to `src/router/`, `controller/`, `telos/` or `router/allowlist.json` is classified `CONTROL_PLANE_PROPOSAL` with `activation_authority: NONE`, even inside CODEX's own cone. It goes into the quarantined self-repair path (`self_repair.triggers`).
- **Cross-lab quorum** (`PROVIDER_MONOCULTURE_FORBIDDEN`). Seats are swappable, so this file fixes no seat's lab. `checkReview` takes each side's `provider_lab` and, if stated, its base weight lineage. It refuses a review:
  - from the same lab, or the same lineage: `PROVIDER_MONOCULTURE`;
  - where either lab is missing or unknown: `LAB_UNKNOWN`. A missing lab is refused rather than assumed.
- **CLI.** `review` takes `--author-lab`, `--reviewer-lab`, `--author-lineage` and `--reviewer-lineage`.

## Files

- **`OWNERSHIP.proposed.json`** gives each seat its role, its `write` and `forbid` entries, whether it may only add files (`append_only`), whether it is a model seat, and whether it may approve. It also lists the control plane, the self-repair directory and the open questions.
- **`cone-check.mjs`** is the verifier:
  - `checkCone(ownership, seat, changes)` checks a set of changes;
  - `checkReview(ownership, author, reviewer, {approve})` checks a review;
  - `changesBetween(repo, base, head)` reads the changes from Git, splitting renames into a deletion and an addition so both are checked;
  - the CLI runs `cone` and `review`.

## The rules it enforces

| Rule | Refusal code |
|---|---|
| A path the seat is forbidden is refused, even if a write entry also covers it. | `FORBIDDEN` |
| Only The Eye writes `controller/`, `telos/`, `OWNERSHIP.json` and `schemas/frozen/`. | `CONTROL_PLANE` |
| A path in none of the seat's write entries is refused (default deny). | `NOT_IN_CONE` |
| A path that leaves the repository is refused: an absolute path, a `.` or `..` segment, or unusual characters. This is the repository half of "sibling worktrees". | `OUTSIDE_REPOSITORY` |
| AGY only adds files. Given an attempt token, it adds them only under `<cone>/<attempt_token>/`. | `APPEND_ONLY`, `WRONG_ATTEMPT` |
| A model seat never reviews its own seat's output. | `SELF_REVIEW` |
| Only The Eye approves; AGY and the controller cannot. | `CANNOT_APPROVE` |
| The controller runs pinned checks; it is not a reviewer. | `NOT_A_REVIEWER` |

**Self-repair.** CODEX and CLAUDE may draft under `proposals/self-repair/`. The verifier lets such a change through as `CONTROL_PLANE_PROPOSAL` with `activation_authority: NONE`; the real control plane stays closed.

**Loading the ownership file.** A file that could widen a cone is refused when it is loaded. That includes:
- a default other than deny;
- a missing or extra seat;
- a model seat writing into the control plane;
- two model seats sharing a write-cone;
- a model seat allowed to approve;
- an entry outside the repository.

**Reporting.** Every violation in a change set is reported, not only the first.

## What it finds on this repository today

I ran the verifier over the whole history of Seraphim (empty tree to `HEAD`), as the CLAUDE seat, since Claude wrote all of it. **176 of 182 paths are refused** as `NOT_IN_CONE`. Only `schemas/drafts/` (6 files) is in Claude's cone.

| Refused | Where |
|---|---|
| 131 | `board/store/` |
| 23 | `pantheon/` |
| 6 | `tests/` |
| 6 | `board/` (outside the store) |
| 2 | `docs/` |
| 2 | `proposals/` |
| 1 each | `scripts/`, `packages/`, `.gitignore`, `PROVENANCE.json`, `README.md`, `package.json` |

None of these paths belongs to any seat in the roadmap. That is open question **O1**, and it has to be settled before this file is installed. Otherwise every seat, including the board tool itself, is refused for ordinary shared work.

### Experiment on O1 (2026-11-23)

The builder team's reflection proposed a shared cone for the unowned paths. A throwaway measurement tried five variants against every tracked path, without changing the proposal:

| Variant | Result |
|---|---|
| Today | **8 of 886** tracked paths belong to a seat. (The 176 of 182 above was measured earlier, before the knowledge graph landed.) |
| A. Both builder seats share the unowned paths | **Refused when loaded**: two model seats may not share a write-cone. A literally shared cone can't be expressed under this file's own rule. |
| B. A new "shared" seat | **Refused when loaded**: the seats are exactly the roadmap's five. |
| C. The Eye owns the rest | 886 of 886 owned; no model seat can write the control plane. Every test and script change then needs The Eye. |
| D. One builder seat owns the rest | 886 of 886; no model seat on the control plane. One lab then writes every test, including tests of its own work. |
| E. Split by specialty between the two builder seats | 886 of 886; no model seat on the control plane. Each path has one owner, as the rule requires. |

So the shared cone as proposed is discarded. C, D and E all work mechanically; which one is The Eye's choice (O1).

## Open questions for The Eye

These are also in `OWNERSHIP.proposed.json` under `open`.

| # | Question |
|---|---|
| O1 | Who may write paths that are in no cone: `tests/`, `scripts/`, `board/`, `pantheon/`, `packages/`, `proposals/` outside `self-repair/`, `docs/` outside `docs/sop/`, and top-level files? Default deny refuses them all. |
| O2 | "Sibling worktrees" is not a repository path. The verifier refuses paths that leave the repository; isolating worktrees from each other is an operating-system (bwrap) matter. |
| O3 | AGY's "append-only per `attempt_token`" is read here as: only added files, never modified or deleted, under `<cone>/<attempt_token>/` when a token is given. |
| O4 | `model-calling` code has no path in Seraphim yet, so it is not in the control plane. Until it is named, a model-calling change is not recognised as a self-repair candidate. |
| O5 | `state.sqlite` gate tables: the verifier sees the file, not the tables inside it. |
| O6 | `main` merges and policy activation are actions, not paths. They are The Eye's, and this verifier does not check them. |
| O7 | The acceptance-gate proposal sits in `proposals/acceptance-gate/`, not `proposals/self-repair/`. It is control-plane work, so under this file it should move there. |

## Tests

`tests/ownership.test.mjs` has 10 tests:
- the file matches the roadmap table entry for entry;
- each seat's own cone is accepted, and the other cones, forbidden paths and control plane are refused;
- a prefix covers whole directory names only, so `src/kernel-extra/` is not `src/kernel/`;
- paths that leave the repository are refused;
- AGY's append-only rule;
- self-repair;
- review rules;
- an ownership file that widens a cone is refused at load;
- a real Git range with a rename, a mode change and a deletion;
- the CLI exit codes.

Eight deliberate breaks of the verifier each turned the tests red:
- forbidden entries ignored;
- default allow;
- the append-only rule ignored;
- self-review allowed;
- the directory boundary lost;
- the control plane opened;
- the overlap check removed;
- path traversal allowed.
