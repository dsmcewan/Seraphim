# Validation brief: VAL-COACH (the coach module)

**Board ticket:** VAL-COACH. **Commit:** `b3005eadf7965b4d5269ffcbf0378092d9992f34`. **Seat:** Codex.

The coach stage (board ticket COACH): a seat from another lab reads a piece of work between implement and review and returns corrections, in at most three rounds, recorded in a hash-chained log. `activation_authority: NONE`; nothing calls it yet. The Eye decided its choices C1 to C5 on 2026-11-23 (EYE-D-COACH): a coach never validates what it coached (C1, rotate); any seat that passes the cross-lab rule may coach (C2); coaching is optional for now (C3); the log moves onto the signed ledger after the schema freeze (C4, COACH-LEDGER); a graph source comes later (C5, COACH-GRAPH).

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach b3005eadf7965b4d5269ffcbf0378092d9992f34
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `coach/coach.mjs` | `980162ad3f0d13c8387aea6e1c9c1f9742b86ca10775f5090a34dd18a214de2b` |
| `coach/README.md` | `c17461aff1377d10fc742441fb9de33bee3184dfba6f419aae3d484669731082` |
| `tests/coach.test.mjs` | `26ec00c810edccee7efd7ee47f08179bf87be66a83b7923712587864c022f2fe` |
| `proposals/ownership/cone-check.mjs` | `07df45a94d94c18ed79e5510ba5b49f75fa2349c4abaf3cd451e48430b2f4e79` |
| `schemas/drafts/signed-bytes.mjs` | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |

**Builder's own run** (Node 24.22.1 and 22.23.4, NODE_PATH unset). This is not a validation.
- `node --test tests/coach.test.mjs`: 7/7 on both.
- Fourteen deliberate breaks of the module each turned the tests red (board ticket COACH).

## What to test

1. **Who may coach.** Is a coach on the builder's own seat, lab or stated base-weight lineage ever admitted? Is an unstated lab refused rather than assumed?
2. **A coach never approves.** Can any packet carry an assessment other than `proceed`, `revise` or `escalate`, or be read as acceptance?
3. **Findings.** Does every blocking finding need its evidence and a correction? Does a packet list what the coach could not verify?
4. **The builder answers everything.** Is every blocking finding answered exactly once, `addressed` or `disputed` with a reason, carrying the new work's SHA-256? Does the next round coach that digest?
5. **Disputes are carried.** Can either side overrule the other, or a dispute be dropped before review?
6. **The loop is bounded.** At most 3 rounds; does it end only on `proceed` or `escalate`, and at the bound as `unresolved`, never `proceed`?
7. **Nothing from a refusal.** Do a refused coach, a malformed packet, an incomplete answer, and an answer from a model other than the one asked each end the loop as `refused` or `unresolved`?
8. **Rotation (C1).** Does `validatorRefusal` refuse a validator who coached the work, by seat or lab, from the recorded contributions?
9. **The log.** Does `node coach/coach.mjs verify LOG` re-derive the chain and refuse any edited line? Cutting lines off the end is a known limit (C4), not a failure.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs The Eye's decision and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
