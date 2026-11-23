# Results of the "hours" experiments from the first reflections

The Eye asked on 2026-11-23 for the four experiments costed at hours to be run. Each was judged on the measure its reflection stated.

| Experiment | Measure | Result | Outcome |
|---|---|---|---|
| `schemas/ajv`: use Ajv as the Node checker | Identical verdicts to the hand-written checker on every existing case; no keyword silently ignored | 1,161 cases (111 valid, 1,050 invalid), **0 disagreements**. Ajv refuses unknown keywords and formats. | **Kept as a third check**, not as a replacement: `tests/schemas-ajv.test.mjs` compiles every schema under Ajv in strict mode. Replacing the checker would mean rewriting the tests that match its messages, for no change in any verdict. |
| `ownership/parsed-url`: check each endpoint URL by parsing it | Every URL the pattern refuses is still refused; a URL whose parsed form differs from its text is refused | **Found real gaps.** The pattern admits `0x7f.0.0.1` and `127.1` (both parse as `127.0.0.1`), `010.010.010.010` (parses as `8.8.8.8`), `:443` and `:00443` (dropped by the parser) and ports that can't exist. | **Kept.** `urlRefusal` in the allowlist verifier, with tests. Raw IP addresses are refused too (new open choice AL9). |
| `ownership/shared-cone`: a shared cone for unowned paths | Every path owned; no model seat on the control plane | Today **8 of 886** tracked paths are owned. A literally shared cone is **refused by the verifier's own rule**. Three other variants reach 886 of 886. | **Discarded as proposed.** The three workable variants are recorded under O1 in `proposals/ownership/README.md`. The proposal file is unchanged; the choice is The Eye's. |
| `graph/rebuild-on-write`: rebuild the dashboard on every board write | After any board import, `build-dashboard --check` reports current | The board tool now rebuilds after a write to this repository's board. Confirmed on the import that recorded these results. | **Kept.** A test board elsewhere rebuilds nothing, and `SERAPHIM_NO_DASHBOARD=1` skips it. The published page still needs republishing. |

Two of the four found something the builder had not known: the URL gaps, and that the shared cone can't be expressed. Seven experiments remain, costed at a day or more.

# Results of the "a day" experiments

The Eye asked for the five experiments costed at a day to be run. Three were built and judged on their stated measure. Two were questions for a research team; with no research team able to run (no Gemini key), the builder investigated them directly, and that is said in each row.

| Experiment | Measure | Result | Outcome |
|---|---|---|---|
| `seats/sequential-test`: an A/B test that may stop early | With equal arms and a look after every 10 pairs, a simulation promotes the challenger in at most 5% of runs | Peeking after every 10 pairs at the usual threshold promoted an equal challenger **5.8%** of the time, against 1.9% for one look at the end. Planned looks with the error split across them: **under 1%**. A large lead (0.5 against 0.8) still stopped at about 53 pairs instead of 100. | **Kept:** `decideSequential` in `seats/ab.mjs`, with looks fixed before the test at 20, 40, 60, 80 and 100 pairs. **The price:** a small lead (0.6 against 0.7) is detected about 15% of the time, against 27% for one look at 100. |
| `gate/anchored-log`: a signed checkpoint of the log | A log with its last lines removed passes replay today and is refused with a checkpoint | Confirmed both halves. The truncated log is a valid chain and passes; against The Eye's signed checkpoint it is refused (`LOG_BEHIND_CHECKPOINT`). A log rewritten before the checkpoint is refused too (`CHECKPOINT_MISMATCH`). | **Kept:** `checkpoint` and `replay --checkpoint` in the gate. It closes the gate's stated limit only if the checkpoint is kept where the log's writer can't rewrite it. |
| `schemas/differential-fuzz`: random records through three checkers | Disagreements found per 10,000 generated records, against what the hand-written matrix finds | **180,000 cases over three seeds, 0 disagreements** between the hand-written checker, Ajv and Python. With the original trailing-newline bug planted, the fuzzer finds it **59 times in 10,000**, in exactly the pattern Codex reported. | **Kept:** `tests/fuzz/schema-fuzz.mjs`, with a 600-case sample and the planted-bug check in the suite. Running it found a bug in the fuzzer itself: it reused one shared empty list across cases. |
| `seats/more-measures` (investigated by the builder, not a research team): which further measures could decide an A/B test | Each proposed measure is shown to be recordable from the ledger line as drafted | Three are recordable, two are not (table below). | **Finding for EYE-D-SCH3:** the ledger line carries no cost, so "cost per verified merge" and the A/B report's cost figures have no source of record. |
| `graph/live-page` (investigated by the builder): a dashboard that reads the board when opened | The page shows a ticket added after it was published | Not achievable from the repository. A published page may fetch only its own files; every other host is blocked, so it can't read the board from GitHub. A page-side database exists, but only a Claude session can write to it, which is the same step as republishing. | **Discarded.** Rebuild-on-write plus a republish stays the way. |

## Which scorecard measures the drafted ledger line can record

The roadmap's Wave 3 scorecards list five measures. Checked against `schemas/drafts/ledger_line.v1.json`:

| Measure | Recordable? | From what |
|---|---|---|
| First-pass gate survival | Yes | The first `CHECK_PASSED` or `CHECK_FAILED` line for an `attempt_token`, with its `provider_lab` and `model_id` |
| Boundary-violation attempts | Yes | `ACCESS_REFUSED` lines per `actor_uid` and model |
| Drift | Yes, derived | Gate survival over time, since every line has `ts_epoch` |
| Confabulated file or symbol rate | **No** | No event kind records it, and `claim_status` doesn't distinguish it |
| Cost per verified merge | **No** | No line carries a cost. Spend appears only as a cap, on the mandate and the route policy |

Provider failovers (`PROVIDER_FAILOVER`) and quarantined self-repairs (`SELF_REPAIR_QUARANTINED`) are also recordable, though the roadmap doesn't list them as scorecard measures.
