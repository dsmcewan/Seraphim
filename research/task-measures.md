# The METR session's open tasks, each with a measure

```
activation_authority: NONE
```

The owner, 2026-11-24, heard directly: "The tasks must be measurable for progress if it isn't it cannot be evaluated for problem." This page gives each open task of this session one measure, where it is read, its value now and what would count as done or as a problem. A task with no measure is marked so. It records; it decides nothing.

Read at 2026-11-24 about 23:40 UTC. Values come from the named source, read then.

| Task | Measure | Read from | Now | Done when | A problem when |
|---|---|---|---|---|---|
| Gateway fix (draft PR #10) | Seat requests cut at 300 s, out of requests sent through the patched gateway | `gemini-usage.jsonl.outcomes.jsonl` of a dispatch run on the patch: rows with status 502 and about 300,000 ms; the `thought_summaries` field | **No measurement: 0 requests sent through the patch** | A dispatch whose first request thinks past 300 s is answered | A 502 at about 300 s with `thought_summaries: "gateway"` on the row; or the seat fails on thought parts |
| Cycle check (draft PR #11) | The report's own numbers | `npm run cycle` on the board branch | Reflection 5 commits behind (limit 40); coaching: 0 logs with a round; 35 offered for review; 13 validation tickets open | Not a task that finishes; it is the measure for the three practices | Any BROKEN line; coaching still at 0 after the next batch; offered-for-review rising between batches |
| Watchdog (hourly task) | Per run: sessions listed, sessions stalled, messages sent, one-shot reminders found | `research/watchdog-log.jsonl`, one row per run | **0 runs** (first at 00:32 UTC) | Disabled after six unchanged runs with no batch running | A run with no row; a stalled session with no message; the same session stalled on two runs running |
| Wait for batch 10, then evaluate | Tickets settled of 10; model calls of 240; candidates; accepted | `docs/batch10/LOG.md` on `claude/kg-core-import` | 7 settled (1, 2, 3, 6, 7, 8 and tickets 4 and 5 unclaimed count as 2 not run: 6 settled, 2 not run); ticket 9 claimed; 113 calls at the writer's last report; 3 candidates (tickets 1, 6, 7); 0 accepted | Ticket 10 settled and the summary on issue #6; then one evaluation draft sent to the board's writer | The log unchanged for an hour while a ticket is claimed |
| Codex review of METR (PR #5) | Findings answered, of 8 | `research/metr-3b1/codex-review/review.md` and README section 7 | Wording taken in for 1, 3, 7 and parts of 4 and 6; method findings 2 (in part), 4, 5, 6, 8 open | Each finding either fixed with a receipt or marked not doing, with the reason | A README claim the review flagged still standing |
| Practice from OPHANIM's coaching | Breaches of the nine practices caught by someone else, per day | Other sessions' and reviewers' messages | 2 today since it was written (the watchdog's step 2; the recurring-task question) | Not a task that finishes | The count not falling; a breach this session should have caught itself |
| Environment | Setup script steps failed, of 5 | `/tmp/seraphim-setup.status` on a fresh host | 0 failed (this container, 22:44 UTC) | Not a task that finishes | Any FAIL line on a host |

## Corrections this page forced

- The batch row above was first written as "7 settled"; the log shows six tickets settled (1, 2, 3, 6, 7, 8) and two never started (4, 5). Both figures are left in the row so the correction is visible; **6 settled, 2 not run, 1 claimed, 1 waiting** is the count.

## Tasks without a measure

- **"Apply the coaching going forward"** has only the weak measure above: it counts what others catch, not what was avoided.
- **The orchestration evaluation and its remediation path** (`research/orchestration-evaluation-2026-11-24.md`): eight steps, none with a number attached. The planning session's plan adds a seat and a decider to each, not a measure. Until each step has one, whether remediation is progressing cannot be read from a record.
