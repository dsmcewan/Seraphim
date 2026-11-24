## VAL-BOARD-TOOL-FIELDS validation

Tested commit `64c0e0a6768cee359151a99d27a4bf2e5841f8fa` on Node `v22.23.4`. Both pinned digests matched before testing. No tracked files were modified.

| File | SHA-256 read from disk |
|---|---|
| `scripts/board.mjs` | `5e28ce61309a72a5abb65d0b7bb58ce91093f238a116bba4163698571316137b` |
| `tests/board-roadmap.test.mjs` | `7e7a000dbff9fdd185206d1078e58b7ff1e1f06b8730e43c644245a531c8b988` |

1. **Refusals — PASS.** Each of the six top-level fields was refused with both a non-null value and `null`. Each rejected import included an otherwise valid ticket before the invalid one. The scratch store’s file paths and contents stayed identical. All six names were accepted and preserved inside a metadata object.
2. **Updates — PASS.** Import updates refused `key`, `slot`, `cid`, and `links`. Valid updates to `depends_on`, `block`, and `artifact_slots` persisted, and invalid values were rejected.
3. **Other routes — FAIL.** `add`, `update`, and a nested import merge preserved engine control of `slot`, `cid`, and `links` in the cases tested. The `init` route can set `links` through a custom seed. To reproduce on a scratch store, create a ticket and record its entry CID. Copy the seed, give it a fresh board ref, and add a valid `work_item` entry whose entry-level `links.derived_from` contains that CID. Point `SERAPHIM_BOARD_SEED` at the custom seed and run `node scripts/board.mjs init` followed by `node scripts/board.mjs status --json` with the same overrides. The new ticket reports the supplied lineage link.
4. **Replay — PASS.** Across 115 committed import files and 229 new-ticket rows, none set any of the six reserved fields at the top level.

The roadmap suite passed **12/12** using file-backed subprocess I/O and in-process test isolation. Full-suite success is **NOT_ESTABLISHED**. The standard run encountered subprocess failures, the sandbox returned `EPERM` on a direct pipe-based spawn probe, and the graph retry hit a missing TELOS checkout. Network-dependent checks are **NOT_ESTABLISHED** in this offline sandbox.

| Evidence | SHA-256 |
|---|---|
| Raw held-out run output | `1d5db1744d38d6befaa27a15021faca3593523e554d02c4fffbe07d63c4bc40e` |
| Raw roadmap test output | `029be79c272ef0897a461c2d541074515d0720ec225fcbd4403777923413441e` |
| Private held-out test, 5,260 bytes | `b0e4395425f668b5b1e0dc8909da64764221e15079e564add853c0f215875a87` |