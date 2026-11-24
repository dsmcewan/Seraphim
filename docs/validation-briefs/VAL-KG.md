# Validation brief: VAL-KG (the knowledge graph in Seraphim)

**Board ticket:** VAL-KG. **Commit:** `64c0e0a6768cee359151a99d27a4bf2e5841f8fa`. It includes PR #2 (KG-HARDEN), merged as `54b9fd5`. **Seat:** Codex.

**Re-pinned 2026-11-24** from `b3005ea` to `64c0e0a`. `PROVENANCE.json` gained the `diverged` entries for the six board-engine fixes (`f95371b`, `eca4309`). The knowledge-graph files, the adapter and the runner are unchanged. 1 digest(s) in the table below were updated; the others are unchanged.

OPHANIM's knowledge graph is copied byte for byte from OPHANIM `4e5cdd2a8cc7ae0cd665f3c6c481e42c79f5340c`, with every file's SHA-256 recorded in `PROVENANCE.json`. Seraphim's own additions are the board-as-source adapter, a CLI, and a runner that runs the 52 copied graph test files, leaving out only the tests the manifest lists for a stated reason. Background is in `graph/README.md`.

**Re-pinned 2026-11-23** from `60ea6ad`, which predates three changes you should validate here: the ledger fix (KG-LEDGER-RACE: a reader waits for a live append instead of refusing it; both copied files recorded in `PROVENANCE.json` `diverged`); the depth fix (`graph/cli.mjs` `reach()` reported `complete: null` always; it now says whether a cut-off happened, which item 5 depends on); and the frozen records (The Eye's Final Decision EYE-D-KG-RECORDS: none of OPHANIM's 107 record files may be recorded as diverged). Builder's run at this commit: `npm test` 257/257, then the graph runner 337/337 (Node 24.22.1); the graph runner 337/337 on Node 22.23.4; the knowledge-graph test files 22/22 on both.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 64c0e0a6768cee359151a99d27a4bf2e5841f8fa
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `PROVENANCE.json` | `0fd2e39c2f42e39cbab5c60480d510d7d0461d32bfe1b7306d03a5d10d5acf01` |
| `graph/test-manifest.json` | `a24c7f0780c7a072349e814111992d00c57d08a50ae1b87951eca389773598c2` |
| `graph/seraphim-board.mjs` | `2128e80296f8934ea505d08909540f2ba6e9a7630d1991f6c60a630f95b0b7b5` |
| `graph/seraphim-graph.mjs` | `945c07dad3c4ca34a52fb512c5bd9239c9c0bb26d99ac0941e34f0dc247d5328` |
| `graph/cli.mjs` | `b9055b3379bff36dd73b8409dfb87c2cd572fe73dc87a8a6c238d751546fcfba` |
| `scripts/test-graph.mjs` | `8a669454caf6fb593bb2e1b14b5b7bff5af4e41014db89c515b1c4aaa4300eee` |
| `tests/graph-copy.test.mjs` | `25837580bf52df5ef18995de517f5f034cc9215374d1870f7143b94377cb90c3` |
| `tests/graph-seraphim-board.test.mjs` | `e58d5174db45a932bbfdef8ca82fa6182b951af9c10e00773d66699e87be0ba0` |
| `tests/graph-parser.test.mjs` | `20aff325f290489cdbd670002e9e1c2c991356db6463a8dffdf1040710a7a619` |
| `tests/lib/provenance.mjs` | `9c4001583d778b9fd3f2c3ad6bde367572066a3c570239ed6109100344a58aa5` |
| `package.json` | `7636b38899424f8b49cf5328159478a31828bbfc101fe5d51cfbe51398a0a002` |
| `package-lock.json` | `3f8c2a611d799af53c4ae24e37b96b188c1c9ae1524079e7ebd64aad0f8c7ceb` |
| `packages/ledger/chain.mjs` | `feaa5a796da633d9e3c89b4779a7b00a8109d36ec7dd3b0ff4e0b59d9519e4d6` |
| `packages/ledger/tests/append.test.mjs` | `ad87b52f58f276830da938a77f57d342b4bccbb8d3d33963c3e24e98597d489d` |
| `packages/ledger/tests/fixtures/partial-append.mjs` | `1ad9946eb306d577fc5c8c1ae914203bcc3235ac148e92f588cc14d0b2946b83` |
| `scripts/build-dashboard.mjs` | `c9eda69607f0139f941a33097149cf6165aa8c3931f673659b2a5589cc683647` |
| `tests/dashboard.test.mjs` | `5a0506354cd3af8406df2e646dd62ded0f1d86d8f77884c92679b53eec108104` |

**Builder's earlier runs, at `60ea6ad`** (Node 22.23.5, `NODE_PATH` unset, after `npm ci`); the current figures are in the re-pin note above. These are not a validation, and the TELOS row shows how to run the `needs-telos` tests.

| Run | Seraphim tests | Graph runner |
|---|---|---|
| Without TELOS | `npm test` 167/167 | 335/335 |
| With `OPHANIM_TELOS_ROOT` set to a checkout of `dsmcewan/TELOS` at `0c9b539ddbb08e1464603faf786e0d5cdfc33fb8` | 167/167 | 346/346 |

The other Claude session reported the same results on Node 24.22.1.

## What to test

1. **The copy is exact.** Compare every path in `PROVENANCE.json` `files` with OPHANIM at `4e5cdd2`, byte for byte. `pantheon/src/config/models.json` must be the same symlink.
2. **Every exclusion is justified.** Check each entry in `graph/test-manifest.json` against its stated reason:
   - each `ophanim-root` test (43) passes in OPHANIM `4e5cdd2` and fails here only because Seraphim is a different repository;
   - each `needs-telos` test (12) passes with TELOS supplied;
   - `needs-full-history` (2) and `needs-antigravity-sdk` (1) really need what they name.

   Nothing that should run may be left out.
3. **The runner hides nothing.** No test is left out except those listed for a reason that applies. Results don't depend on `NODE_PATH`. `tests/graph-parser.test.mjs` fails if `typescript` resolves from outside `node_modules`.
4. **The board source** (`graph/seraphim-board.mjs`) is read-only:
   - it projects each ticket's fields, but never `detail`;
   - each `depends_on` becomes a `depends-on` edge;
   - a dependency the board doesn't hold becomes an unresolved node, never an invented ticket;
   - an earlier board commit reads exactly as it did.
5. **The CLI.** `node graph/cli.mjs dependents KEY` and `unknown KEY` match the board's own `depends_on`, and their bounds are honest: "NOT complete" whenever the depth limit cut the traversal.
6. **Provenance rules hold.** An edit to a copy in place fails. So does rewriting its digest in `files` (the pin catches it). Only an entry in `diverged`, with a well-formed SHA-256, a reason and a ticket, passes.

7. **The ledger fix (KG-LEDGER-RACE).** Does a reader that catches a live append wait for the complete line rather than refuse it? Is a line with no active writer, with a stale lock, or met by an append under its own lock still refused at once? Is nothing repaired or discarded? Can a short write leave half a line?
8. **The depth fix.** Does `reach()` report `complete: false` whenever a depth limit cut it? Does the dashboard's `downstream()` count every ticket however deep the chain, and refuse rather than show a short count on a node or edge limit?
9. **Frozen records.** Is any of OPHANIM's 107 record files recorded in `diverged`? Does `tests/graph-copy.test.mjs` refuse one that is?

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
