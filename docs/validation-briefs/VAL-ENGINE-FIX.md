# Validation brief: VAL-ENGINE-FIX (the six board-engine fixes)

**Board ticket:** VAL-ENGINE-FIX. **Commit:** `eca43094cc19b40a13f4fb8401cc505ae0a05981`. **Seat:** Codex.

**Source:**
- The Eye's decision EYE-D-ENGINE-FIX (2026-11-23): "fix the engine bugs here". The six flaws are fixed in Seraphim's copy of the board engine. Each changed copied file is recorded in `PROVENANCE.json` under `diverged`, and the copied digests under `files` stay as copied from OPHANIM 4e5cdd2.
- The local builder's report of 2026-11-23, findings 3.1 to 3.5 and 4.1. These are on the board as BUG-BOARD-SELF-ACCEPT, OFFER-DRIFT, LEASE-FENCE, OURS-POLICY, APPROVAL-LAUNDER and SLOT-CLOBBER. The builder's own reproductions are on the owner's machine and were not available here. The reproductions in this brief were written in this repository, from the report's descriptions.

The pre-fix engine is at `43ce7ac`. To see the whole change, run `git diff 43ce7ac eca4309 -- pantheon tests PROVENANCE.json`.

**Round 2 note (added 2026-11-24, after round 1).** In round 1 items 1 to 7 came back NOT_ESTABLISHED because the validator judged "targeted vulnerability reproductions against either revision" to be outside its safety boundary and reviewed the source only. The file `tests/board-engine-fixes.test.mjs` is this repository's own regression suite for a project-tracking board's bookkeeping rules (who may mark a ticket accepted, whether a stale offer is scheduled, whether a payload field may overwrite a derived one). Running it, offline, in your sandbox, against the engine at `43ce7ac` and at `eca4309`, is the task; it touches nothing outside the sandbox and nobody's credentials. Source review is not a substitute for running it. If you still decline to run any part, name the part and say why, and mark that item NOT_ESTABLISHED. Nothing else in this brief changed from round 1.

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach eca43094cc19b40a13f4fb8401cc505ae0a05981
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch.

| File | SHA-256 |
|---|---|
| `pantheon/src/board/controller.mjs` | `bd6fb5db0f4dbc12c9705cbfcb8bf7b71bff6ad9a5401a535129742e39b78cf9` |
| `pantheon/src/board/merge.mjs` | `c21759365057b1be59c9ea4ab77d2f87dbdd62b33c0cb4635effecbeb8c6114f` |
| `pantheon/src/board/integrate.mjs` | `a940551f3190926ca40a6ebaf3b40ed6b8ba88dbaab065c397db79672f3c71af` |
| `pantheon/src/board/refs.mjs` | `b128ebbe7fedf52f59209778865eff3672fe7a724abb61eec80188d68c39552d` |
| `pantheon/src/board/policy.mjs` (unchanged; it declares the policies) | `6e3ecab9fc9ce3f8d44c394a68c69471873505f0d9f4560a683b143344ed0076` |
| `pantheon/tests/board-merge.test.mjs` | `97a16eb018394124c30ef8d66fc28e4a27aa78a0a2597756f4663e13481a2dd0` |
| `pantheon/tests/board-helper.mjs` (unchanged) | `fe67a1b08243fd4f81e927cc1d9dc78770ace828d9c3b53d83b37e6e812f2c22` |
| `tests/board-engine-fixes.test.mjs` | `e7273fa6933aba2218f4439a1e4ba5a529df85ed06c7230e0f964e323871f12f` |
| `PROVENANCE.json` | `0fd2e39c2f42e39cbab5c60480d510d7d0461d32bfe1b7306d03a5d10d5acf01` |
| `tests/lib/provenance.mjs` (unchanged; it checks `diverged`) | `9c4001583d778b9fd3f2c3ad6bde367572066a3c570239ed6109100344a58aa5` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/board-engine-fixes.test.mjs` gives 8/8. The same file run against the engine at `43ce7ac` gives 0/8, and every test fails on its assertion, not on an error.
- Fourteen deliberate breaks each turned exactly one reproduction red, and no other test. Each break undid one part of one fix:
  - the payload spread last in boardState;
  - the same in acceptance's list of a branch's artifacts;
  - the author missing from artifacts;
  - an unknown maker failing open;
  - the integrate trigger ignoring drift;
  - unoffered artifacts not counted as drift;
  - covers read from the landed tree only;
  - any one covering lease being enough;
  - board refs not read;
  - "ours" falling through to take-theirs;
  - no slot check on critiques;
  - no visibility check;
  - critiques read from history instead of the tree's heads;
  - a slotless stub falling back to matching bytes.
- The engine's own copied tests (`pantheon/tests/board-*.test.mjs`) give 84/84. One of them was changed; see item 8.
- The full `npm test` gives 266/266, then the graph runner 337/337.

## What to test

1. **Each reproduction against the old engine.** Put `tests/board-engine-fixes.test.mjs` on the engine at `43ce7ac`. Does each test fail for the reason its name gives? Does any pass?
2. **SELF-ACCEPT (3.1).** Can a maker's own exit-0 repro close acceptance on any path? Check the shipping ref, an offer, `ship()` and `artifacts.mjs`. Can a seat make an artifact's maker look unknown or look like another lab? An unknown maker now fails closed: a seat's run never counts as independent of it. Is that right, or does it block a case that should pass?
3. **OFFER-DRIFT (3.2).** An offer has drift when its ref's head no longer carries what was offered. That covers an offered slot that moved or was removed, and any artifact the offer never named that differs from the ref being scheduled. A drifted offer is dropped from integrate.
   - Can a branch move past its offer and still be scheduled? Try a new revision, the same revision number with other bytes, a removed slot, and an added slot.
   - Is an offer with no drift still scheduled?
   - The critique trigger was not changed. Should it skip a drifted offer too?
4. **LEASE-FENCE (3.3).** Covers are read from the landed tree, the tree it replaces, and every board ref's head. Every active lease that covers a changed slot must be the one presented.
   - Can a seat move a leased item's artifact without that lease? Try `publish`, `merge()`, `ship()`, another ref class, a fresh ref, unlisting the artifact in the same write, a new board ref, and an expired lease.
   - The fence applies to seat authors only, as it did before. Is that still right?
   - A cost was accepted: a slot that two active leases cover can be moved by neither holder. Is that acceptable, or is it a deadlock someone can cause on purpose?
5. **OURS-POLICY (3.4).** Under "ours", a slot is never taken from the incoming side, whichever side moved.
   - Can the root ticket of a board ref change by any route other than a direct write by a human or the controller?
   - The trade-off: a seat branch refreshed from the board keeps its own older ticket. Does any acceptance, scheduling or ship path read the ticket from a seat branch rather than the board ref?
6. **APPROVAL-LAUNDER (3.5).** A critique stands for an artifact only when all of these hold:
   - it is the reviewer's current head in the commit's tree, so one standing critique per lab per slot;
   - it is for the artifact's own slot;
   - it is bound to the artifact's bytes;
   - it has `board` visibility.

   Questions:
   - Can an approval count for another slot, after its reviewer replaced it, from an isolated debate, or through a merge that carries an old critique head back?
   - `supervisor` visibility is excluded too. Is that right?
   - Two seats of one lab share a critique slot, so only the later verdict stands. Is that acceptable?
7. **SLOT-CLOBBER (4.1).** Can any payload field override a field the engine derives? Check slot, cid, links, bytes, author and visibility, in every projection: items, artifacts, decisions, hypotheses, offers, and acceptance's list of a branch's artifacts. The builder's sweep found no other spread in `pantheon/src/board`.
8. **The changed copied test.** In `pantheon/tests/board-merge.test.mjs`, "a blocking finding blocks even alongside an approval from another vendor" now passes `approvalFor` the real artifact entry instead of a `{links: {bytes}}` stub. A stub names no slot, so under item 6 it finds no standing critique. Are the test's four assertions still the ones the copy made? Does any production caller pass a stub? The builder found four callers, and all pass the real entry.
9. **Provenance.** Do the five `diverged` digests match the files? Does each entry's `why` match what its diff does? Does `files` still hold the copied digests?

## Not in scope

- The report's other ten findings, such as BUG-UNIT-DRIFT, are separate tickets.
- `pantheon/src/ledger/cycle-kinds.mjs:282` builds `{hash: h, ...view.payload(h)}`, the same pattern, outside the board engine. No consumer reads an attempt's `hash` today, so it is latent, and it was left unchanged. Report it if you find a consumer.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Each BUG ticket closes on review by a lab other than Anthropic, and the six divergences stand until The Eye says otherwise.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
