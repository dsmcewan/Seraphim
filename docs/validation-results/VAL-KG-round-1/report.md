# VAL-KG validation report

Tested Seraphim commit `64c0e0a6768cee359151a99d27a4bf2e5841f8fa` on Node `22.23.4`. All 17 pinned digests matched before testing. I used local copies of the pinned OPHANIM and TELOS commits. No tracked files changed.

## Results

| Item | Verdict | Evidence |
|---|---|---|
| 1. Exact copy | **FAIL** under the literal byte-for-byte requirement | Of 466 recorded paths, 459 match OPHANIM exactly, including the model-config symlink and its target. The other seven differ and are precisely the seven entries in `diverged`. Every upstream digest matches the original digest recorded in `files`. |
| 2. Exclusions | **FAIL** | Six of the 43 `ophanim-root` tests pass in Seraphim even without TELOS. All 12 `needs-telos` tests passed with pinned TELOS. With upstream Git history restricted to the pinned commit alone, one `needs-full-history` test passed and the other failed on the expected missing origin commit. In the pinned upstream checkout, 38 of the 43 `ophanim-root` tests passed and five failed in this harness. The SDK-specific requirement is **NOT_ESTABLISHED**. Seraphim stopped at a missing bridge script, and upstream stopped at the sandbox’s `bwrap` restriction. |
| 3. Runner transparency | **FAIL** | The runner selected all 52 manifest files but omitted the six runnable tests identified in item 2. The parser guard accepted the pinned local TypeScript with `NODE_PATH` set or unset and rejected an external-only resolution. The two TELOS-enabled per-file runs selected the same 345 test cases. Their sole outcome difference was a `bwrap` probe that passed under both settings when rerun with the same I/O shim. |
| 4. Read-only board source | **PASS** | All five adapter tests passed. They checked ticket fields, omission of `detail`, dependency edges, unresolved nodes, replay of an earlier board commit, and an unchanged board store. |
| 5. CLI | **PASS** | `dependents W2-AGY --depth 1` and `unknown W6-EYE --depth 1` matched an independent walk of the board’s `depends_on` data. Both returned `complete: false` in JSON and printed `NOT complete`. |
| 6. Provenance rules | **PASS** | Mutation checks rejected an in-place edit, a rewritten original digest, and divergence entries with invalid metadata. An entry with a valid digest, reason, and ticket passed. |
| 7. Ledger fix | **PASS** | All nine append tests passed. The reader waited for the live writer and refused a torn tail immediately with no writer or an expired lock. An append holding its own lock refused immediately. A short write followed by progress completed the line. A short write followed by a zero-byte write left a torn tail, which subsequent reads refused without modifying the ledger. |
| 8. Depth fix | **PASS** | `reach()` marked depth cuts incomplete in both directions. `downstream()` counted all 96 tickets in a held-out chain and threw separately on node and edge limits. All three dashboard tests passed. |
| 9. Frozen records | **PASS** | All 107 records were present and zero appeared in `diverged`. A scratch mutation adding one frozen record to `diverged` was rejected by the repository guard. |

## Failure reproductions

- **Item 1.** From Seraphim, run `cmp packages/ledger/chain.mjs <(git -C /home/user/kg-coord show 4e5cdd2a8cc7ae0cd665f3c6c481e42c79f5340c:packages/ledger/chain.mjs)`. It reports a byte difference. The raw output lists all seven recorded divergences.
- **Items 2 and 3.** With the file-backed I/O preload used for this validation, run `env -u NODE_PATH -u OPHANIM_TELOS_ROOT node --experimental-test-isolation=none --test --test-name-pattern='bounded in nodes, depth and bytes' ophanim/graph/graph-context.test.mjs`. It passes. The manifest tags that test `ophanim-root`, so the runner omits it. The raw output records all six passing exclusions and the upstream history comparison.

The unmodified `npm test` workflow did not produce a clean result in this sandbox. I used a scratch preload for file-backed child-process I/O, isolated test files where needed, and disabled Git signing for synthetic fixture commits. Both direct graph-runner attempts finished with 50 of 52 files passing. The two failed files were `pantheon/tests/capability-metrics.test.mjs` and `scripts/test-gates/check.test.mjs`.

## Evidence

[Raw run output](/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/val-kg-r1/.codex-validation/raw-output.txt) SHA-256 `9298cb57c6edfd20357be61ec570ee6af5175c2a0963fba4a91161de89677c10`.

| Held-out test | Bytes | SHA-256 |
|---|---:|---|
| Provenance, ledger, and depth checks | 5681 | `b1999280a02e32ef7de2a9174391d3995858697371a697c9f5c4b86fcce55736` |
| CLI comparison | 1242 | `03ca811213659fc136024cd2eddaf4eac3141d9fc7fe9cdca3ed95899a0f7025` |

### Pinned SHA-256 values read from disk

```text
0fd2e39c2f42e39cbab5c60480d510d7d0461d32bfe1b7306d03a5d10d5acf01  PROVENANCE.json
a24c7f0780c7a072349e814111992d00c57d08a50ae1b87951eca389773598c2  graph/test-manifest.json
2128e80296f8934ea505d08909540f2ba6e9a7630d1991f6c60a630f95b0b7b5  graph/seraphim-board.mjs
945c07dad3c4ca34a52fb512c5bd9239c9c0bb26d99ac0941e34f0dc247d5328  graph/seraphim-graph.mjs
b9055b3379bff36dd73b8409dfb87c2cd572fe73dc87a8a6c238d751546fcfba  graph/cli.mjs
8a669454caf6fb593bb2e1b14b5b7bff5af4e41014db89c515b1c4aaa4300eee  scripts/test-graph.mjs
25837580bf52df5ef18995de517f5f034cc9215374d1870f7143b94377cb90c3  tests/graph-copy.test.mjs
e58d5174db45a932bbfdef8ca82fa6182b951af9c10e00773d66699e87be0ba0  tests/graph-seraphim-board.test.mjs
20aff325f290489cdbd670002e9e1c2c991356db6463a8dffdf1040710a7a619  tests/graph-parser.test.mjs
9c4001583d778b9fd3f2c3ad6bde367572066a3c570239ed6109100344a58aa5  tests/lib/provenance.mjs
7636b38899424f8b49cf5328159478a31828bbfc101fe5d51cfbe51398a0a002  package.json
3f8c2a611d799af53c4ae24e37b96b188c1c9ae1524079e7ebd64aad0f8c7ceb  package-lock.json
feaa5a796da633d9e3c89b4779a7b00a8109d36ec7dd3b0ff4e0b59d9519e4d6  packages/ledger/chain.mjs
ad87b52f58f276830da938a77f57d342b4bccbb8d3d33963c3e24e98597d489d  packages/ledger/tests/append.test.mjs
1ad9946eb306d577fc5c8c1ae914203bcc3235ac148e92f588cc14d0b2946b83  packages/ledger/tests/fixtures/partial-append.mjs
c9eda69607f0139f941a33097149cf6165aa8c3931f673659b2a5589cc683647  scripts/build-dashboard.mjs
5a0506354cd3af8406df2e646dd62ded0f1d86d8f77884c92679b53eec108104  tests/dashboard.test.mjs
```