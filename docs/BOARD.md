# The Seraphim board

Seraphim tracks its work on a blackboard. The engine is the Pantheon board, copied byte for byte from OPHANIM `main` at `4e5cdd2` (OPHANIM is now archived). [PROVENANCE.json](../PROVENANCE.json) lists every copied file and its SHA-256.

On top of the engine, Seraphim adds one rule: **every ticket belongs to exactly one roadmap category.**

## What is where

| Path | What it is | In Git |
|---|---|---|
| `board/roadmap.json` | The roadmap categories (`id`, `title`, optional `description`) | yes, edited by the owner |
| `board/seed.json` | The board's one-time initialization: the board ticket, no work items | yes |
| `board/store/objects/`, `board/store/refs/` | The board itself: content-addressed entries, trees, commits and the board ref `refs/board/seraphim` | **yes** |
| `board/store/runtime/` | Local chrome: leases, the spend log, the ref log | no (ignored) |
| `scripts/board.mjs` | The command for reading and writing the board | yes |
| `pantheon/src/board/` | The unchanged engine | yes |

The board's objects and refs are committed because a cloud session's container is discarded, and Git is the only storage every seat (Claude cloud, Codex on LEXI, the owner) shares. Leases are runtime state and are not shared through Git.

## Tickets and roadmap categories

A ticket is a board `work_item`. Its payload carries a `roadmap` field naming a category `id` from `board/roadmap.json`. The engine keeps that field unchanged; `scripts/board.mjs` refuses to add a ticket, or move one, to a category that isn't declared. If a category is later removed while tickets still use it, `status` lists those tickets under **NOT IN board/roadmap.json** and `status --json` names the category in `unknown_categories`, rather than hiding them.

## The roadmap

**The board follows [roadmap v1.1](roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md)** (OPHANIM & SERAPHIM), adopted on the owner's instruction. [board/roadmap-v1.1-migration.json](../board/roadmap-v1.1-migration.json) applied it in one board commit. The ticket keys stayed the same, so each ticket's earlier, v1 version remains in its lineage (`supersedes`). The changes:

- **Schemas.** There are five now:
  - **SCH-5** (DynamicModelRoutePolicy) is new.
  - SCH-1 to SCH-4 carry the v1.1 drafts. Their v1 validations are kept under `evidence.superseded_v1`.
  - **VAL-SCH-V11** replaces VAL-SCH2-4, which is cancelled.
- **The Eye's decisions use v1.1's numbering:**
  - EYE-02 is the provider roster (`router/allowlist.json`).
  - EYE-03 is the key ceremony.
  - EYE-04 is the rulemaking sync.
  - The v1 TELOS checker ceremony is kept as **EYE-TELOS-CHECKER**, cancelled.
  - **EYE-D-SCH5** carries the route-policy choices, including the R2 conflict.
- **Waves.** Every wave ticket is re-derived from v1.1 section 5. Wave 1 now leads with the multi-lab router (W1-C1), which waits on the signed provider roster (EYE-02).

The [v1 document](roadmap/GO_AI_FULL_GOVERNANCE_ROADMAP.md) and the 46 tickets first imported from it ([board/roadmap-tickets.json](../board/roadmap-tickets.json)) are kept as history.

| Category | Roadmap v1.1 section |
|---|---|
| `frozen-schemas` | Section 4: the five schemas frozen under The Eye's signature before Wave 1 |
| `wave-1` to `wave-6` | Section 5: the six waves |
| `eye-decisions` | Section 7: BLK-EYE-01 to 04, plus the decisions the drafts and the gate leave to The Eye |
| `coordination` | Not a roadmap section: work, results and blockers held outside this repository, so the board shows everything in flight |

[board/roadmap-tickets.json](../board/roadmap-tickets.json) holds the 46 tickets imported from it:
- one ticket per build item;
- one Agy challenge ticket and one TELOS exit-gate ticket per wave;
- The Eye's four decisions, the schema freeze, and the final release decision.

Each ticket records its `seat`, `write_cone`, `standards` and, where the roadmap gives one, its `exit_check`.

The dependencies follow the roadmap's rule that no wave starts until the previous wave's gate is certified. Wave 1 waits on the schema freeze. Two more links come from the roadmap's text:
- the AB 1405 compiler (W4-L1) waits on the AB1405AuditBundle schema (SCH-4);
- the SKU catalogue (W5-L1) waits on the engagement firewall decision (EYE-01).

The paths and `.ts` file names are the roadmap's, recorded as written; no code for them exists yet.

### Reorganization of 2026-11-22

Everything that lived only in documents and the coordination chat is now on the board. [board/reorg-2026-11-22.json](../board/reorg-2026-11-22.json) and its correction [board/reorg-2026-11-22-fix.json](../board/reorg-2026-11-22-fix.json) record it.

- **Evidence on the schema tickets.** SCH-1 to SCH-4 carry their draft digests and every validation, with its commit, result and receipt SHA-256, under `evidence`.
- **The Eye's open choices as tickets:** EYE-D-SCH1 to EYE-D-SCH4, EYE-D-SIGBYTES, and EYE-D-A5, which carries the retention analysis and the coach's correction. SCH-FREEZE waits on them, on Codex's matrix validation of SCH-2 to SCH-4 (VAL-SCH2-4), and on the three-lab review (REVIEW-3LAB-SCH).
- **The acceptance gate.**
  - ACCEPT-GATE carries the gate's digests, tests and limits.
  - VAL-GATE is Codex's validation of the gate.
  - EYE-D-GATE is The Eye's decision to activate it.
  - W1-GATE (Wave 1's certification) waits on that activation.
- **The `coordination` category:**
  - OPHANIM work held on LEXI: #102, #134, #141, #115 and the governor repair, with their commits and receipts.
  - The G-panel gap.
  - The bridge and MCP-push blockers on the owner's machine.
  - The blocked Carbon research team.
  - The finished announcement.

Read any ticket's full record with `node scripts/board.mjs status --json`.

## Commands

Run from the repository root with Node 22 or later.

```sh
node scripts/board.mjs init          # once; an existing board is preserved, never reset
node scripts/board.mjs categories
node scripts/board.mjs status [--roadmap CATEGORY] [--state STATE] [--json]
node scripts/board.mjs add --key KEY --title TITLE --roadmap CATEGORY \
  [--depends A,B] [--state STATE] [--reason WHY] [--detail TEXT] [--author human|controller|anthropic|openai|xai|agy_google]
node scripts/board.mjs import --file TICKETS.json   # new tickets and {key, merge} updates in one commit; all or nothing
node scripts/board.mjs update --key KEY [--state STATE] [--reason WHY] [--title T] [--roadmap CATEGORY] [--detail TEXT]
```

- A new ticket is `ready`, or `blocked` (waiting on its dependencies) when it has `--depends`.
- States are the engine's: `ready`, `leased`, `active`, `offered_review`, `changes_requested`, `done`, `blocked`, `cancelled`. A `blocked` ticket must say why.
- `update` writes a new version of the ticket, and the engine links it to the version it replaces (`supersedes`).
- Every write is a compare-and-swap against the head the command read, so a concurrent write is refused rather than lost.

**After every write, commit `board/store/objects` and `board/store/refs`.** Two seats that write from the same head will conflict in Git on `board/store/refs/board/seraphim`. Don't resolve that by hand: take the other seat's head, then re-run your command against it.

## Not included

These parts of OPHANIM were left out on purpose: the run, swarm and integrate layers, and the unmerged board-handoff layer (`scripts/blackboard/`, OPHANIM PRs #125, #133, #142 and #144). Bringing any of them over is a separate change. The ledger and model-client packages came over later, as part of the knowledge graph ([graph/README.md](../graph/README.md)).

## Checks

```sh
npm ci      # installs the pinned parser (typescript 5.9.3) the knowledge graph's code reader needs
npm test    # the copied engine suites (84 tests), the roadmap rule (tests/board-roadmap.test.mjs), the graph's guard tests and its runner
```
