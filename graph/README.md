# The knowledge graph in Seraphim

Seraphim holds the knowledge graph built in OPHANIM, connected in both directions:
- Seraphim's test suite runs the graph's own tests.
- The graph indexes Seraphim's board.

## What is a copy and what is Seraphim's own

**Copied from OPHANIM `main` at `4e5cdd2`.** OPHANIM is archived. The files are copied byte for byte, to the same paths. [PROVENANCE.json](../PROVENANCE.json) records every copied file with its SHA-256, and `tests/graph-copy.test.mjs` fails if any of them changes. Nothing is edited in place.

| Area | Paths |
|---|---|
| The graph | `packages/graph/`, `ophanim/graph/` |
| Its documents and program records | `docs/knowledge-graph/`, `docs/execution/kg-*` |
| What the graph imports | the ledger and model-client packages, and the `pantheon/src`, `ophanim/` (operate, governance, efficiency, ledger, public, lessons) and `scripts/test-gates` modules it reaches |
| Data the graph's code and tests read | `status/ledger/`, `ophanim/lessons/corrections.json`, `docs/OPEN-LIMITATIONS.md`, `pantheon/src/config/`, `pantheon/src/capability/`, and the two seat files the capability table quotes as evidence (`pantheon/bin/agy-seat.mjs`, `pantheon/scripts/agy-seat.py`) |

**What was copied, and how.** The file set is the import closure of every file under `packages/graph/` and `ophanim/graph/` and of the graph's 45 test files. To that were added the files those tests read at run time, found by running them and copying each missing file until none was left.

**What was not copied:**
- OPHANIM's history;
- `.github/`, so no workflow is switched on here;
- OPHANIM's root `package.json` and lockfile;
- anything the graph does not reach.

**Paths still say `ophanim/`.** Moving files would mean editing imports in files that must stay identical. The graph's identity grammar keeps its default instance name too, so a Seraphim ticket's id is `ophanim/work/ticket/<KEY>`.

**Seraphim's own files** (not in PROVENANCE.json):
- `graph/seraphim-board.mjs`, `graph/seraphim-graph.mjs`, `graph/cli.mjs`, `graph/test-manifest.json`, this README;
- `scripts/test-graph.mjs`;
- `tests/graph-copy.test.mjs` and `tests/graph-seraphim-board.test.mjs`.

## The board as a graph source

`graph/seraphim-board.mjs` reads `refs/board/seraphim` read only, through the board engine. At any board commit it projects:
- **each ticket** as a `work/ticket` node, carrying its key, title, state, roadmap category, seat, source, exit check, blocked reason, write cone, standards and dependency keys. A ticket's free-text `detail` is never copied.
- **each `depends_on`** as a `depends-on` edge to the ticket it waits on.
- **a dependency the board does not hold** as a node marked `unresolved`, never an invented ticket.

The source's version is the board commit's 64 hex. Board objects are content-addressed and never change, so every earlier version stays readable exactly as it was.

`graph/seraphim-graph.mjs` composes the board source with the copied graph's sources through `openSystemsGraph`, registering the board's extractor as one extra origin. No copied file is changed.

```sh
node graph/cli.mjs stats                      # every source: state, version, fact count
node graph/cli.mjs tickets --state active     # the board's tickets as the graph holds them (also --roadmap CATEGORY)
node graph/cli.mjs dependents SCH-1           # what depends on a ticket, transitively (default depth 4, ceiling 16)
node graph/cli.mjs unknown SCH-FREEZE         # what a ticket waits on, transitively, and which of those are unresolved
node ophanim/graph/cli.mjs ...                # the copied graph's own commands also run, over this repository
```

Answers are bounded. When the depth limit stops a traversal, the output says "NOT complete: bounded". Add `--json` for the full record, including coverage.

### What `stats` shows at the commit this was written

Every source is `current` except one. `ophanim.verification` is `stale`, because it reads OPHANIM's declared suites (`test:proof` and the CI workflows), which Seraphim does not have. It stays stale rather than being satisfied by a script that verifies nothing.

The board contributes 171 facts at board commit `27128ac2…`. The status ledger and the lessons registry are OPHANIM's records, copied as data the graph reads, so the graph built here contains them alongside Seraphim's own repository and board. The Eye's final decision of 2026-11-23 (EYE-D-KG-RECORDS) keeps OPHANIM's records here, frozen: the status ledger, `docs/OPEN-LIMITATIONS.md`, `docs/execution/` and the lessons registry stay byte-identical copies, and `tests/graph-copy.test.mjs` refuses a `diverged` entry for any of them.

## The graph's tests in Seraphim

Run `npm ci` first. The code reader (`ophanim/graph/deps/parse.mjs`) loads the `typescript` package at runtime, and it is pinned at 5.9.3, the version OPHANIM locked, as a dev dependency. `tests/graph-parser.test.mjs` fails, naming `npm ci`, if the parser would come from anywhere else or at another version, a global `NODE_PATH` included.

`npm test` runs:
- the board tests;
- Seraphim's tests, including the graph guard tests;
- `node scripts/test-graph.mjs`, which runs the 52 copied test files: the graph's 45 and the ledger package's 7.

The runner leaves out exactly the tests `graph/test-manifest.json` lists, for a reason that applies here. A left-out test is removed from the run, not counted as passed. The runner's first line, on stderr, says how many tests were left out and why.

**How the list was made.** Every entry was classified from three runs in this container (Node 22.23.5, no `bwrap`):
- Seraphim with the pinned TELOS checkout;
- Seraphim without TELOS;
- the full OPHANIM checkout at `4e5cdd2`, with TELOS.

| Reason | Tests | When left out | Evidence |
|---|---|---|---|
| `ophanim-root` | 43 | always | They assert facts about OPHANIM's own repository: its root `package.json` suites, lockfile, CI workflows, components and register. Each **passed** in the full OPHANIM checkout in the same container, so the copy is not what breaks them. Three in `scripts/test-gates/check.test.mjs`, which read OPHANIM's `.github/workflows/qualification.yml`, were first listed as `needs-node24`; on Node 24 they fail here and pass in OPHANIM, so they were moved here on 2026-11-22. |
| `needs-full-history` | 2 | always | They read OPHANIM's commit history, which was not carried over. They also failed in the shallow OPHANIM checkout here. |
| `needs-antigravity-sdk` | 1 | unless `PANTHEON_ANTIGRAVITY_PYTHON` is set | Its scripted pipeline needs the google-antigravity Python SDK. It also failed in OPHANIM here. |
| `needs-node24` | 0 | on Node older than 24 | None listed since 2026-11-22 (see `ophanim-root`); the runner keeps the reason. |
| `needs-telos` | 12 | unless `OPHANIM_TELOS_ROOT` is an existing absolute directory | They need a TELOS checkout at the commit pinned in `ophanim/governance.mjs` (`0c9b539`). |

**Results in this container:**

| Run | Ran | Passed | Failed |
|---|---|---|---|
| With TELOS (`OPHANIM_TELOS_ROOT` set to a checkout of `dsmcewan/TELOS` at `0c9b539`) | 299 | 299 | 0 |
| Without TELOS | 288 | 288 | 0 |

In each run, 3 of those counts are file-level lines for the three files whose every test is left out. Before anything was left out, the same 45 files gave 342 tests here.

Those runs had a global `typescript` 6.0.2 on `NODE_PATH`; without one, 53 graph tests failed, and on Node 24 the three `check.test.mjs` tests above failed too. After the parser pin, the reclassification and the ledger tests, on Node 24.22.1 after `npm ci` with `NODE_PATH` unset (2026-11-22):

| Run | Ran | Passed | Failed |
|---|---|---|---|
| With TELOS at `0c9b539` | 346 | 346 | 0 |
| Without TELOS | 335 | 335 | 0 |

The board and Seraphim tests before the runner: 159 of 159 in both.

`tests/graph-copy.test.mjs` fails if a manifest entry goes stale (its test no longer exists), if an entry's reason is unknown to the runner, or if the counts per reason change.

## What to know

- **Keys are per run.** Each run builds the graph with synthetic keys made for that process. Who holds the keys for a real graph is the owner's decision (`docs/knowledge-graph/architecture.md`, section 16).
- **Known defect, copied unchanged.** At `4e5cdd2`, the capability-metrics CLI counts real Carbon diagnostic receipts passed with `--runs` as synthetic board runs. The copy keeps that code byte-identical. The owner's local builder is fixing it, and no parallel fix is made here (board ticket COORD-METRICS).
- **Copies are not edited in place.** A deliberate change to a copied file is recorded in PROVENANCE.json's `diverged` map, with its new digest, why, and the board ticket that made it; its original digest stays in `files`, whose digest `tests/graph-copy.test.mjs` pins. A copied symlink (`pantheon/src/config/models.json`) is listed in `symlinks` with its target, and must stay that symlink.
- **No history.** OPHANIM's history was not carried over. PROVENANCE.json names the source commit; the history is in the archived repository.
