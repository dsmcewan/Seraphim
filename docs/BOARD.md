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

## Commands

Run from the repository root with Node 22 or later.

```sh
node scripts/board.mjs init          # once; an existing board is preserved, never reset
node scripts/board.mjs categories
node scripts/board.mjs status [--roadmap CATEGORY] [--state STATE] [--json]
node scripts/board.mjs add --key KEY --title TITLE --roadmap CATEGORY \
  [--depends A,B] [--state STATE] [--reason WHY] [--detail TEXT] [--author human|controller|anthropic|openai|xai|agy_google]
node scripts/board.mjs update --key KEY [--state STATE] [--reason WHY] [--title T] [--roadmap CATEGORY] [--detail TEXT]
```

- A new ticket is `ready`, or `blocked` (waiting on its dependencies) when it has `--depends`.
- States are the engine's: `ready`, `leased`, `active`, `offered_review`, `changes_requested`, `done`, `blocked`, `cancelled`. A `blocked` ticket must say why.
- `update` writes a new version of the ticket, and the engine links it to the version it replaces (`supersedes`).
- Every write is a compare-and-swap against the head the command read, so a concurrent write is refused rather than lost.

**After every write, commit `board/store/objects` and `board/store/refs`.** Two seats that write from the same head will conflict in Git on `board/store/refs/board/seraphim`. Don't resolve that by hand: take the other seat's head, then re-run your command against it.

## Not included

These parts of OPHANIM were left out on purpose: the ledger, the model client, the run, swarm and integrate layers, and the unmerged board-handoff layer (`scripts/blackboard/`, OPHANIM PRs #125, #133, #142 and #144). Bringing any of them over is a separate change.

## Checks

```sh
npm test    # the copied engine suites (84 tests) and the roadmap rule (tests/board-roadmap.test.mjs)
```
