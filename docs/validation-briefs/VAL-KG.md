# Validation brief: VAL-KG (the knowledge graph in Seraphim)

**Board ticket:** VAL-KG. **Commit:** `60ea6add0e35b7b3db29028d80ef11a35009a1d0`. It includes PR #2 (KG-HARDEN), merged as `54b9fd5`. **Seat:** Codex.

OPHANIM's knowledge graph is copied byte for byte from OPHANIM `4e5cdd2a8cc7ae0cd665f3c6c481e42c79f5340c`, with every file's SHA-256 recorded in `PROVENANCE.json`. Seraphim's own additions are the board-as-source adapter, a CLI, and a runner that runs the 52 copied graph test files, leaving out only the tests the manifest lists for a stated reason. Background is in `graph/README.md`.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 60ea6add0e35b7b3db29028d80ef11a35009a1d0
env -u NODE_PATH npm ci --ignore-scripts      # typescript 5.9.3, pinned; nothing from a global NODE_PATH
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `PROVENANCE.json` | `92567dbe7e76b9792202db9effdd70987073023a196493779ffdf390846dd767` |
| `graph/test-manifest.json` | `a24c7f0780c7a072349e814111992d00c57d08a50ae1b87951eca389773598c2` |
| `graph/seraphim-board.mjs` | `2128e80296f8934ea505d08909540f2ba6e9a7630d1991f6c60a630f95b0b7b5` |
| `graph/seraphim-graph.mjs` | `945c07dad3c4ca34a52fb512c5bd9239c9c0bb26d99ac0941e34f0dc247d5328` |
| `graph/cli.mjs` | `55ed39c4e1a854b5bc9a3e11e4c25371266e6b76adf8f0410c74ff6edc17e151` |
| `scripts/test-graph.mjs` | `8a669454caf6fb593bb2e1b14b5b7bff5af4e41014db89c515b1c4aaa4300eee` |
| `tests/graph-copy.test.mjs` | `eb20955a7473f86c263d6256cf82c528100908924c0b7d5882f52e44682e1502` |
| `tests/graph-seraphim-board.test.mjs` | `f4344fd0623fe923e2600afc4616d8e00562d893e5c27a2f3509505eebd93e26` |
| `tests/graph-parser.test.mjs` | `20aff325f290489cdbd670002e9e1c2c991356db6463a8dffdf1040710a7a619` |
| `tests/lib/provenance.mjs` | `9c4001583d778b9fd3f2c3ad6bde367572066a3c570239ed6109100344a58aa5` |
| `package.json` | `b1a5ce9ecddc13e962ff2aeda76802efb1475b14ad25724f43ef14cbb9653df0` |
| `package-lock.json` | `ea1137fb3090585d0f3169fb2abefdc0691200e5dcbbffb96eb825fd4256ee55` |

**Builder's own runs here** (Node 22.23.5, `NODE_PATH` unset, after `npm ci`). These are not a validation.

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

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
