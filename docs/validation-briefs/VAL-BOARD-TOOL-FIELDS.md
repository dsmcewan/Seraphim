# Validation brief: VAL-BOARD-TOOL-FIELDS (the board tool refuses reserved fields on a new ticket)

**Board ticket:** VAL-BOARD-TOOL-FIELDS. **Commit:** `64c0e0a6768cee359151a99d27a4bf2e5841f8fa`. **Seat:** Codex.

**Re-pinned 2026-11-24** from `15fc72b` to `64c0e0a`. `scripts/board.mjs` gained the offer rule from EXP-PACKET-ON-OFFER (`b79752a`): an update that offers a ticket for review needs a completion packet. The refusal of reserved fields on a new ticket, which this brief tests, is unchanged; the new rule is outside this brief's scope. 1 digest(s) in the table below were updated; the others are unchanged.

**Source:** BOARD-TOOL-FIELDS, implemented by Claude before The Eye's decision EYE-D-SEATS. Under EYE-D-CLAUDE-WORK A, it is an unaccepted candidate: Codex validates it, and The Eye accepts or rejects it. It was the only Claude-built candidate with no validation brief.

The change: `scripts/board.mjs` refuses a new ticket in an import file that sets `slot`, `cid` or `links` (the engine sets them), or `depends_on`, `block` or `artifact_slots` (the tool sets them from `depends` and `reason`). Before, a new ticket could take another ticket's slot (BUG-BOARD-SLOT-CLOBBER's path through this tool), and the tool silently overwrote the other three.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 64c0e0a6768cee359151a99d27a4bf2e5841f8fa
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch.

| File | SHA-256 |
|---|---|
| `scripts/board.mjs` | `5e28ce61309a72a5abb65d0b7bb58ce91093f238a116bba4163698571316137b` |
| `tests/board-roadmap.test.mjs` | `7e7a000dbff9fdd185206d1078e58b7ff1e1f06b8730e43c644245a531c8b988` |

**Builder's own run** (Claude, from the commit message). This is not a validation. `tests/board-roadmap.test.mjs` 12/12 on Node 24.22.1 and 22.23.4. Dropping `slot` or `depends_on` from the check turns the new test red.

## What to test

1. **Refusals.** Is a new ticket that sets any of the six fields refused, with nothing written to the board? Try each field, a field set to `null`, and a field nested in another key's value.
2. **Updates.** Does an update still refuse `key`, `slot`, `cid` and `links`, and still allow the others under the tool's own checks?
3. **Other routes.** Can a ticket's slot, cid or links still be set through the tool by any other route, such as the CLI's `add` or `update`, or an update merging a field the engine reads?
4. **Replay.** Does any import file committed to `board/` set one of the six fields on a new ticket?

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output.

## Ground rules

- Claude built this. Claude does not validate it or accept it. The Eye accepts or rejects it after your result (EYE-D-CLAUDE-WORK A).
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
