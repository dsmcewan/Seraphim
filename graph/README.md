# The knowledge graph in Seraphim

Seraphim holds the knowledge graph that was built in OPHANIM, wired both ways: Seraphim's tests exercise it,
and it indexes Seraphim's board.

## What is a copy and what is Seraphim's own

**Copied from OPHANIM `main` at `4e5cdd2` (archived), byte for byte, to the same paths.** Every copied file and its SHA-256
is in [PROVENANCE.json](../PROVENANCE.json), and `tests/graph-copy.test.mjs` fails if one changes. Nothing is edited in place.

| Area | Paths |
|---|---|
| The graph | `packages/graph/`, `ophanim/graph/` |
| Its documents and program records | `docs/knowledge-graph/`, `docs/execution/kg-*` |
| Its operating code and tests | `ophanim/operate/graph-*`, `pantheon/src/capability/graph.mjs`, `scripts/kg-demonstrations.mjs`, `pantheon/scripts/graph-check.mjs` |
| What the graph imports | the ledger and model-client packages, and the pantheon, ophanim, governance, efficiency and test-gate modules it reaches |
| Data the graph's code and tests read | `status/ledger/`, `ophanim/lessons/corrections.json`, `docs/OPEN-LIMITATIONS.md`, `pantheon/src/config/`, model and runtime tables |

The paths still say `ophanim/`: moving files would mean editing imports in files that are meant to stay identical. The graph's
identity grammar also keeps its default instance name, so a Seraphim ticket's id is `ophanim/work/ticket/<KEY>`.

**Seraphim's own** (not in PROVENANCE.json): `graph/seraphim-board.mjs`, `graph/seraphim-graph.mjs`, `graph/cli.mjs`,
`graph/test-manifest.json`, `scripts/test-graph.mjs`, and the tests `tests/graph-copy.test.mjs`, `tests/graph-seraphim-board.test.mjs`.

## Seraphim to the graph: the board is a source

`graph/seraphim-board.mjs` reads the board at `refs/board/seraphim` read only, through the board engine, and projects each ticket as a
`work/ticket` node (key, title, state, roadmap category, seat, source, exit check, blocked reason, write cone, standards, dependency keys) and each
`depends_on` as a `depends-on` edge. A dependency the board does not hold is an unresolved ticket, never invented. It never copies a ticket's
free-text `detail`. `graph/seraphim-graph.mjs` composes it with the copied graph's sources through `openSystemsGraph`, so no copied file is changed.

```sh
node graph/cli.mjs stats                      # every source's state, version and fact count, the board's included
node graph/cli.mjs tickets --state active     # tickets as the graph holds them (also --roadmap CATEGORY)
node graph/cli.mjs dependents SCH-1           # what depends on a ticket, transitively (the graph bounds answers; default depth 4, ceiling 16)
node graph/cli.mjs unknown SCH-FREEZE
node ophanim/graph/cli.mjs impact-range A B   # the copied graph's own commands work too, over this repository
```

## The graph to Seraphim: the tests

`npm test` runs the board tests, Seraphim's tests, and `scripts/test-graph.mjs`, which runs the 44 copied graph test files. A few individual
tests cannot run here; `graph/test-manifest.json` lists each with its reason, and `tests/graph-copy.test.mjs` fails if an entry goes stale:

| Reason | Tests | When left out |
|---|---|---|
| `ophanim-root` | 32 | always: they assert facts about OPHANIM's own root (its `package-lock.json`, workflows, root `package.json` scripts, and components and component tests that were not copied) |
| `needs-telos` | 12 | only when `OPHANIM_TELOS_ROOT` is not an existing absolute path (a checkout at the commit pinned in `ophanim/governance.mjs`) |
| `needs-bwrap` | 1 | only when `bwrap --ro-bind / / true` fails |

In OPHANIM at `4e5cdd2`, with the pinned TELOS checkout, 307 of these 308 tests passed (the one failure is the `bwrap` one, in a container without it).
Here, with TELOS supplied, the runner reports 278 passing and 0 failing (three runs in a row, about 72 seconds each), and 267 and 0 without it. The runner runs files one at a time: `demonstration 8` in `ophanim/operate/graph-d2-concurrency.test.mjs` races two real processes on one ledger and failed once ("ledger ends mid-line") when another heavy file ran beside it, though it passes alone in OPHANIM and here. That is a timing flake in the copied test, which is not edited. No file under `.github/` was copied, so no workflow is switched on.

## What to know

- `ophanim.verification` reports `stale` here: it reads OPHANIM's declared suites (`test:proof` and the CI workflows), which Seraphim does not have.
  It stays stale rather than being satisfied with a script that verifies nothing.
- The status ledger and lessons registry are OPHANIM's records, copied as data the graph reads. The graph built here therefore includes them next to Seraphim's own repository and board.
- Each run builds the graph with synthetic keys made for that process. Key custody for a real graph is the owner's decision (`docs/knowledge-graph/architecture.md` section 16).
- OPHANIM's history was not carried over. PROVENANCE.json names the source commit; the history is in the archived repository.
