### Changes by File

- [`tests/nav-board.test.mjs`](file:///home/user/Seraphim/tests/nav-board.test.mjs): Created the test suite covering the five tests specified in Task 1:
  - `readBoard reads every ticket's whole payload` on a scratch board (`t.get("B-1").detail === "words"`, `.depends_on` equals `["A-1"]`, `commit` starts `commit:`, and verifies `isOpen`).
  - `downstream and upstream are transitive past the graph's 16-step ceiling` on a 20-ticket chain (`downstream(m, "T1").size === 19`, `upstream(m, "T20").size === 19`).
  - `a missing board throws NO_BOARD` with an empty directory as root.
  - `seatOf maps every name in 6.5 and keeps an unknown name as its own group` (`Google (implementer)`, `Agy`, `local builder (LEXI)`, `Zebra`).
  - `every seat name used on the live board is mapped or listed in the test's known-unmapped list`.
- [`navigator/seats.json`](file:///home/user/Seraphim/navigator/seats.json): Created JSON mapping seat IDs (`eye`, `claude`, `codex`, `google`, `xai`, `other`) to their board names as listed in Spec 6.5, including historical names `Agy` and `local builder (LEXI)`.
- [`navigator/seats.mjs`](file:///home/user/Seraphim/navigator/seats.mjs): Implemented `seatOf(boardName)` returning `{ id, group }` and the `SEATS` table array `{ id, lab, does, doesNot }[]` conforming to Spec 6.5.
- [`navigator/board.mjs`](file:///home/user/Seraphim/navigator/board.mjs): Implemented `readBoard({ root, ref })` using `openStore`, `openRefs`, and `treeSlots` (throwing `NO_BOARD` on missing board/ref), `downstream(tickets, key)` and `upstream(tickets, key)` using transitive BFS traversals, and `isOpen(t)`.

---

### Commands Executed and Exit Codes

1. `node --test tests/nav-board.test.mjs`
   - Exit code: `1` (failed as expected before implementation: `ERR_MODULE_NOT_FOUND` for `navigator/board.mjs`).
2. `node --test tests/nav-board.test.mjs`
   - Exit code: `0` (all 5 tests passed).
3. `env -u NODE_PATH SERAPHIM_NO_DASHBOARD=1 node --test tests/nav-board.test.mjs tests/graph-seraphim-board.test.mjs`
   - Exit code: `0` (all 10 tests passed).
4. `git checkout -b batch11/NAV-1 && git add -- navigator/board.mjs navigator/seats.json navigator/seats.mjs tests/nav-board.test.mjs && git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the navigator board reader and seat map'`
   - Exit code: `0` (committed commit `d95062da92bb4bf01c26089d40d1781f650b724b` on branch `batch11/NAV-1`).
5. `node --test tests/nav-board.test.mjs`
   - Exit code: `0` (all 5 tests passed post-commit on branch `batch11/NAV-1`).
6. `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets NAV-1 --files navigator/board.mjs,navigator/seats.json,navigator/seats.mjs,tests/nav-board.test.mjs --lab GOOGLE`
   - Exit code: `0`.

---

### Requirements Status

- **Write cone adherence**: MET. Only files within `navigator/board.mjs`, `navigator/seats.json`, `navigator/seats.mjs`, and `tests/nav-board.test.mjs` were modified/created.
- **Tests written first and seen to fail before fix**: MET. `tests/nav-board.test.mjs` was created and exited 1 with `ERR_MODULE_NOT_FOUND` before the implementation was created.
- **`readBoard` keeps whole payload, returns commit cid, throws `NO_BOARD`**: MET. Verified by scratch board test and empty directory test.
- **`downstream` and `upstream` transitive beyond 16 steps**: MET. Verified with a 20-ticket chain test where `downstream(m, "T1").size === 19` and `upstream(m, "T20").size === 19`.
- **`seatOf` and `SEATS` table conform to Spec 6.5**: MET. Verified mapped names, aliases (`Agy`, `local builder (LEXI)`), unmapped names (`Zebra`), and live board seat names against the known-unmapped list.
- **Regression test passing**: MET. Both `tests/nav-board.test.mjs` and `tests/graph-seraphim-board.test.mjs` passed cleanly.
- **Branch and clean commit**: MET. Committed on `batch11/NAV-1`.
- **Completion packet generation**: MET. Packet generated successfully.

---

### Completion Packet JSON

```json
{
  "commit_sha": "d95062da92bb4bf01c26089d40d1781f650b724b",
  "tree_sha256": "20ac2a4f4affa3ba2144a3fd9eb8dc52003ab066f66836b4ed9291b70b362e44",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "navigator/board.mjs": "sha256:23110dadfdb346d9e051e3aa194201746e1009285c8ff21b460ae48bf4ccba88",
    "navigator/seats.json": "sha256:1b91133de718de37b22f6e9577449d067275c220918c14944b9292b13da03f68",
    "navigator/seats.mjs": "sha256:b4954c937660cc0fcc12653ae35cc47a48deaecf83b7303bfd276fe69e382b6a",
    "tests/nav-board.test.mjs": "sha256:35779ddcbc746a6f8e46e98c6bd80447456a12be1f67951a72fbcb03f3345ee4"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "NAV-1"
  ]
}
```

---

### Unverified Items

- Full test suite (`npm test`) was not executed per ground rules ("Do not run npm test... The host runs the full suites").
- Validation and acceptance were left to independent seats.