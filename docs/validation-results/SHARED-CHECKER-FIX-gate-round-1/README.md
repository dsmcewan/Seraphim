# SHARED-CHECKER-FIX gate, round 1: what was run and what the board's writer makes of it

Written 2026-11-24 by the board's writer. A record, not an instruction to its reader. The candidate is `1a610bbd980a2e222978ae2ee97d61cd961eeb8f` on `batch10/SHARED-CHECKER-FIX` (base `f4f5c7bb4e687959a90413a90afb7795e360bb43`; draft pull request Seraphim#7). Built by the Google seat (7 model calls). `report.md` and `validation-raw.log` are Codex's, unedited (the log's sha256 is the one Codex reported: `723dcc03b9ca109d5f1ce555fb8f3a6ccf0b815c2c8145be0eb56baf2132a966`). The brief Codex worked from is `docs/validation-briefs/VAL-SHARED-CHECKER-FIX.md`.

## The ten items

| # | Item | Codex | Board writer's reading |
|---|---|---|---|
| 1 | Scope: one commit, four write-cone files, no model name, no protected path | PASS | agrees (the board writer also read the diff: it equals the host's `git-diff.txt`) |
| 2 | Inherited names refused by mini-schema, Ajv, Python, top level and nested | PASS | agrees |
| 3 | Canonicalizer refuses lone surrogates, keeps valid pairs | PASS | agrees |
| 4 | A record holding a lone surrogate cannot be signed or verified | **FAIL** | **confirmed** by `reproduction/probe-item4.mjs`: a lone surrogate inside a string signature field is refused, but inside an array or object held in that field `signedBytes()` returns bytes. The field is not part of the signed bytes, and the schemas type it as a string, so the effect is small; the ticket's wording ("a record holding a lone surrogate") is not met as written. |
| 5 | Reverting either fix turns a test red; every new test fails on the base | FAIL (one test) | **confirmed in part**: reverting `mini-schema.mjs` turns the checker test red; reverting `signed-bytes.mjs` turns the two signed-bytes tests red (the ticket's measure is met). The new Python-comparison test passes on the base because it asks Python alone and never calls the checker, so it proves nothing about the candidate; the brief's rule ("a new test that passes on the base is a FAIL for that test") makes that a finding. |
| 6 | `npm test` on Node 22 and 24 | FAIL (as written) | **an environment limit, not a candidate failure**: Codex's raw log shows `spawnSync git/cp/mkfifo EPERM` and its own 50-second limit. Reproduced outside its sandbox (below): green. |
| 7 | Fuzz, 10,000 cases | NOT_ESTABLISHED | Codex's own 18-second limit ended it; the fuzz takes about 30 seconds. Reproduced (below): 0 disagreements. |
| 8 | Python comparison runs when available, skips visibly when not | PASS | agrees |
| 9 | Other callers unchanged for ordinary input | PASS | agrees |
| 10 | Completion packet verifies | NOT_ESTABLISHED | Codex confirmed the tree hash and the four digests; the script's CLI could not run in its sandbox. |

## The board writer's reproduction (not a validation; Codex is the validator)

In `reproduction/`, on a clean checkout of `1a610bb` with its own `node_modules` from `npm ci`: `npm test` on Node 22.23.4 and on Node 24.22.1, each 300 tests (first stage) and 337 (second stage), all passing, exit 0 (`npm-test-node22.log`, `npm-test-node24.log`); the fuzz `node tests/fuzz/schema-fuzz.mjs --cases 10000` with `--seed 1` and `--seed 2`, 0 disagreements on all seven schemas, exit 0 (`fuzz-seed1.log`, `fuzz-seed2.log`). The first attempt linked another checkout's `node_modules` into the candidate checkout; that run had exactly one failure (the graph-parser test refuses a `typescript` that resolves outside the repository) and is kept in `first-run-linked-node_modules/` with its script: the failure comes from the link, and the clean rerun does not have it.

## The decision

**Not accepted.** The ticket's measure is met on the evidence (suites green on both Node versions, reverting either fix turns tests red, the fuzz clean), but two findings stand against the candidate as written: item 4 (a lone surrogate in a non-string signature field) and item 5 (one new test that does not exercise the code). Acceptance is The Eye's under EYE-D-CLAUDE-WORK and the independent reviews; neither this note nor any model's agreement satisfies a gate (EYE-D-BATCH10 bound 4). The change stops at the draft pull request. No fix is attempted in this batch (bound 3: no child-ticket execution); the findings are held as register items B10-14 and B10-15, and the sandbox limit as B10-16. The seat's own flag stands: VAL-SCH-V11 and VAL-ALLOWLIST pin both source files and need re-pinning to the fix commit once a fix is accepted.
