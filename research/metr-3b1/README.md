# METR 3.B.1 on Seraphim's tasks

```
activation_authority: NONE
```

The owner asked, on 2026-11-23, for the measurements in section 3.B.1 of [METR's Q4 2026 capability update](https://metr.org/blog/2026-11-20-q4-2026-capability-update/#3b1-on-our-dataset-models-perform-worse-on-tasks-that-we-estimate-are-costlier-to-turn-into-rl-training-environments-even-after-controlling-for-task-length) to be taken again. That section asks whether models do worse on tasks that would cost more to turn into an RL training environment, once task length is held level. METR's proxy for that cost is **Lifecycle Cost**: the cost to build a task and then run and score it 100 times, estimated by an Opus 5.5 judge.

**Status:** METR's arithmetic on its own chart data is checked (section 1: some figures refit, others recombined from published values), and the measurement is taken on Seraphim with 9 models in the headline and 3 more reported apart (sections 2 to 4), after a cross-lab coach's review (section 6) and a second cross-lab review by Codex that returned *revise* (section 7). **On Seraphim's tasks no cost–success association was detected, and none could have been told apart from METR's:** about 20 tasks, a narrow spread of cost for length, and models that pass almost all of them or almost none make this an exploratory pilot without the power to confirm or rule out an effect of METR's size. Nothing calls this code.

## 1. METR's numbers, checked against METR's data

`remeasure.py` checks the section's figures from the per-task data METR publishes with each chart. Download the files listed at the top of the script into `metr-data/` (ignored by git; it is METR's data), from `https://metr.org/assets/images/q4-2026-capability-update/<hash>.json`. Run: `python3 -I remeasure.py metr-data`.

| Claim | METR | Recomputed |
|---|---|---|
| Human time and Lifecycle Cost correlate (Fig 5, 307 tasks) | R² 0.82 | R² 0.822, log-log slope 0.450, Spearman 0.917 |
| Costlier for their length means harder (Fig 6, 219 tasks after outliers) | R² 0.14 | R² 0.138, −13.8 points of success per doubling |
| Slope range across outlier rules | −11.8 to −16.3 | −11.8 (all) to −16.3 (2 robust SD) |
| Costlier half is 2.9× as expensive | 2.9× | 2.6–2.7×, by how cost is averaged; the halves' lengths match (0.94) |
| Models' horizon 2.9× worse on the costlier half | 2.9×, 1.5 doublings | 2.90×, 1.54 doublings over 15 models (1.5× to 6.4×) |
| Doubling of cost delays 50% success by 4.6 months | 4.6 | **unresolved.** 4.7 by a rough conversion (horizon doublings lost per cost doubling × mean doubling time). The script's other figure, 3.8 months, is the trend lines' end gap in months and is *not* divided by the cost gap, so it does not measure this claim. METR does not give its method |

"Cost predicted from length" uses the line fitted to all 307 tasks, not the 227 with success data; fitting the 227 alone gives −17.6 and R² 0.19 (computed during the study; `remeasure.py` does not print it).

**What was refit and what was taken from the charts.** Refit: the Fig 5 log-log line and Spearman (midranks); the Fig 6 relative cost (from the 307-task line), its outlier rules and the regression of METR's published success-beyond-length values on it. Taken as published: the success-beyond-length values themselves (not rebuilt from attempts, horizon fits and model eligibility), the Lifecycle Costs, and, for Figs 40 and 7, the split assignments, weights, horizons and trend summaries, so the 2.90× is a recombination of published horizons. The published-ratio check joins on overlapping keys and does not verify exact membership or weights. This checks arithmetic, not the judging or METR's pipeline.

## 2. The same measurement on Seraphim

**Tasks** (`build_tasks.py`). A task is a commit that completed a board ticket. The model gets the ticket's brief, the commit's tests, and the files it touched as they stood at the parent; it writes them. It passes if the commit's changed `*.test.mjs` files pass. Read from the board at `4bfb38e7`: 20 commits covering 36 tickets. For every one, the reference implementation passes and the starting state fails; through `attempt.py`'s own parser, the reference passes and an empty answer fails.

**Lifecycle Cost and human time** (`lifecycle.py`). Four Opus 5.5 judge agents answered METR's prompt verbatim (`run/metr_lifecycle_prompt.txt`, brief in `run/judge_brief.md`) and separately estimated human minutes. Totals follow METR's Appendix F, not the judges' own totals: phase hours at $150 divided by METR's AI uplift (4, 2, 2, 1), plus development compute, plus 100 × the cost per attempt. All 20 tasks are one family; their shared work is the median of the judges' shared estimates ($2,475 after uplift), split evenly.

| | Seraphim (20 tasks) | METR (307) |
|---|---|---|
| Log-log slope, cost on time | 0.50 | 0.45 |
| R² | 0.78 | 0.82 |
| Spearman (midranks) | 0.86 | 0.92 |

Tasks run from 15 to 480 estimated human minutes and about $900 to $6,100. Results: `run/lifecycle.json`, judgments in `run/judgments/`.

**What to know about these numbers:**

- Human times are model estimates, METR's robustness check rather than its main method.
- Each task was judged by one of the four judges (five tasks each), not by all four, so each task's figures are one judge's. The judges' shared estimates differed by nearly two times (24 to 44 hours before uplift); the median of the four is used.
- Every task is scored programmatically, so the spread of cost for a given length is narrow next to METR's.
- 20 tasks halves to about 10 each: only a large effect would show.

## 3. Claude attempts (run): at the ceiling, so no finding

No provider key could be saved, so Claude subagents made the attempts: Haiku, Sonnet and Opus on every task, Fable on one. Each agent got one task's prompt, exactly as `attempt.py` would send it (`run/attempt_brief.md`), wrote its files once, and ran nothing. `score_answers.py` scored them with `attempt.py`'s scorer. Records are in `run/attempts/`, and the analysis in `run/analysis.txt`.

| Model | Passed (excluding 10d6a911) |
|---|---|
| Haiku | 18 of 19 |
| Opus | 18 of 19 |
| Sonnet | 17 of 19 |
| Fable | 1 of 1 |

**No finding.** With almost every task passed, success has nothing to vary with: the per-model logistic fits give no usable 50% horizon (in the 19-task fits, Haiku's and Sonnet's slopes are positive, so they never cross 50%, and Opus's crossing lies far past the longest task; convergence itself is not reported by the code), so the cost-for-length slope (+17.5 points per doubling, R² 0.07, nominal permutation p 0.24) and the halves' horizons mean nothing. Fable's other 18 tasks were not run, as they could not change this.

**The passes look real.** Answers are not copies of the reference fixes: the changed lines of most answers are 5% to 40% similar to the reference's. The close ones (7381350f, 28b28372) are tasks whose tests fix exact values.

**What it says about the tasks:** a one-shot answer from the smallest model passes a task the judge put at 8 hours. Either the human-time estimates are far too high for engineers with the prompt in hand, or the tests accept much more than the ticket asked. Either way this task set cannot separate these models. Measuring METR's effect here would need harder tasks (multi-commit work, tests that check behaviour the ticket names but does not spell out), weaker or older models, or both.

**Process notes:**

- A first, batched round (five tasks per agent) was discarded. Prompts lacked files the tests read, `PROVENANCE.json` was a file to write, and one task's prompt carried another's finished solution. The fixes are in the commit "tasks v2".
- 10d6a911 is excluded: its tests check a record of xAI web pages fetched live, which an offline attempt cannot have. Haiku and Opus declined it; Sonnet guessed and failed.
- Several Haiku agents made tool calls the brief did not ask for (create, archive and interrupt a session; send a message; list sessions), mostly with placeholder IDs. The permission checks blocked those that were shown; one `send_message` and one `list_sessions` call were reported without their outcome. The brief was then limited to file reads and writes.

## 4. xAI, Google and OpenAI (Codex) attempts (run): no association detected

One attempt per model per task on the 19 offline tasks, scored by `attempt.py`. xAI and Google were single API calls through the environment's network proxy (and, for a first pass, the owner's keys read from a file by `--keys-file`, never printed or recorded). Long calls are streamed, with Gemini's thought summaries on: the proxy cuts a connection silent for 300 s (seen as HTTP 502 at 300.3 s), and a streamed call that keeps sending ran 523 s. OpenAI's API account had no credits, so OpenAI ran through the Codex CLI on the owner's Codex subscription: `codex exec` with the same prompt in an empty read-only folder. That is an agent run, not a single call.

| Model | Condition | Passed of 19 |
|---|---|---|
| Haiku / Opus / Sonnet | Claude subagent, one shot | 18 / 18 / 17 |
| gemini-4-carbon | single call | 15 |
| gemini-3.6-flash | single call | 13 |
| gemini-3.8-flash | single call | 13 |
| grok-4.3 | single call | 2 |
| gemini-flash-lite-latest | single call | 2 |
| grok-4.20-0309-non-reasoning | single call | 1 |
| codex-gpt-6.2-sol | agent (Codex CLI) | 17 (reported apart) |
| grok-4.7 | single call | excluded: it answers as an agent ("I'll inspect…") and stops, so 13 of its answers hold no file |
| Fable | Claude subagent | 1 of 1 (reported apart) |

**Result** (`run/analysis.txt`; the sensitivity check is `run/analysis-sensitivity.txt`; with Codex added, `run/analysis-with-codex.txt`):

| Measure | Primary: single-call and subagent runs, 9 models, 19 tasks | Without the 7 tasks below (12 tasks) | METR |
|---|---|---|---|
| Excess success per doubling of cost for its length | +7.1 points, R² 0.008, nominal permutation p 0.74 (17 tasks have excess success) | +11.1 points, R² 0.018, nominal p 0.68 (9 tasks) | −13.8 points, R² 0.138 |
| Cost relative to length, costlier half over cheaper half | 1.47× | 1.41× | 2.9× |
| Horizon gap between the halves | not estimable | not estimable | 2.9× |

**No association was detected, and no paired horizon gap was estimable.** That is not evidence of no effect: the two positive slopes neither show a reverse effect nor rule out METR's −13.8 points. The tasks barely differ in cost for their length (1.47×, about half a doubling; METR's halves are 2.9× apart), and models pass almost all or almost none: Haiku's and Sonnet's horizons are not estimable, Opus's and gemini-4-carbon's lie out of range, and the per-half fits mostly are not estimable either. The power to detect a METR-sized effect with this design was not computed.

**The slope rests on few models** (Codex's review, section 7). gemini-flash-lite-latest and grok-4.3 have identical pass/fail vectors and contribute on the same 14 tasks; grok-4.20 contributes on 8 of them; gemini-3.6-flash alone contributes on the other 3, through a 1,922-minute horizon extrapolated from tasks no longer than 480 minutes. Which models count is decided by the same outcomes that fit the horizons. The Codex run contributes no residuals at all, so the unchanged slope with Codex added is expected, not a robustness check.

**The permutation p-values are nominal.** Shuffling the finished per-task residuals assumes they are exchangeable; they share fitted parameters, average different sets of models at different lengths, come from related commits in one repository, and the shuffle keeps the outcome-dependent eligibility step fixed. Read them as exploratory, not as a test against METR's effect.

**The halves are not matched on length.** The costlier half of the primary split has 0.70× the geometric-mean human time of the cheaper half (1.14× in the sensitivity split), so the halves comparison is not time-balanced as METR's is (0.94). Cost for length is measured against a line fitted on all 20 judged tasks, as METR fits on all 307; each task's Lifecycle Cost keeps its share of the shared work spread over those 20, whichever tasks an analysis leaves out.

**What is disclosed (decision D1, below).** The Gemini coach (section 6) found two faults in how the tasks were built. Both make tasks easier by leaking toward the answer. Easier tasks compress differences between models, but whether the leaks bias the cost slope toward or away from zero is unknown: that depends on whether leakage, and how much the tests accept, vary with cost or length, which was not measured.

- **Context from the reference.** `attempt.py` adds read-only files that the tests, the starting files *or the finished implementation* import or name. In 6 tasks (9f58fc8e, b79752af, 739c1070, 5b147234, e78f3f70, 309b85b5) some of those files reach the prompt only because the reference imports them, which hints at its design.
- **Solved files left in place.** Scoring runs in a worktree at the task's commit and resets only the files the model writes. In 15 tasks other files the commit changed stay solved, mostly READMEs; in 4 (947b5d13 board records, 9f58fc8e template and package.json, b79752af an import list, e78f3f70 reflection data) they are inputs the tests may read.

The 7 tasks touched by either fault that could matter are left out in the sensitivity check, which is also inconclusive. It does not validate the task construction: removing the tasks also changes which models contribute (gemini-3.6-flash drops out entirely), and it answers the bias only partly: the other tasks keep the first fault's general shape (a list of exactly the files to write) and the second's READMEs.

**Decided by quorum in The Eye's absence** (the METR and planning sessions, 2 of 3, 2026-11-24; recorded on the board by its writer): **D1**, disclose both faults and add the sensitivity check instead of rebuilding the tasks and re-running 162 attempts (reasons, as given at the time: the check agrees with the main result, and a rebuild spends paid API calls, which stays the owner's); **D2**, the headline uses the single-call and subagent runs with complete data, and the Codex agent run, Fable's one task and grok-4.7 are reported apart (reason: they are different conditions).

## 5. Running it again

`python3 -I attempt.py <repo> research/metr-3b1/run --keys-file <keys.json> --models vendor:model,…` with a JSON `{"env": {"OPENAI_API_KEY", "GEMINI_API_KEY", "XAI_API_KEY"}}`; without `--keys-file` the environment's network proxy must add each key (Google's in `x-goog-api-key`). It skips attempts already recorded, stops at the first refused key, counts a hung test as a fail, and keeps the answer if scoring breaks.

## 6. Coaching

Two records, in `coaching/` (see its README):

- **A cross-lab coach.** Gemini (gemini-4-carbon, seat AGY, lab GOOGLE) coaches this study through `coach/coach.mjs` `runCoach`, admitted by the module's cross-lab rule; `coaching/run-coach.mjs` drives it and `coaching/coach-log.jsonl` is the hash-chained log (`node coach/coach.mjs verify` checks it). Round 1 returned six blocking findings: four were faults in this study's statistics (the 8x filter let models with no horizon through; the halves reported raw cost, not cost for length; Spearman broke ties by order; the ridge was applied to an uncentred scale), all fixed; two were the task faults disclosed in section 4. The builder answered all six (`coaching/answers/round-1.json`). **Round 2 ended `proceed`**: no blocking finding left, nothing disputed; the loop closed after 2 of its 3 rounds. Of its four advisories, three were taken up after the loop closed (the cost line fitted on all tasks, the logistic clipped against overflow, and a check that no reference file contains a literal `</file>`, which would cut an answer short: none does) and one is noted above (shared cost stays spread over 20 tasks).
- **Findings from Claude subagents**, which the module refuses as coaching of Claude's work (`SELF_REVIEW`), kept as a findings record in the module's packet and answer forms.

## Limits

- Single-call attempts, not agent runs: the model cannot run the tests or read further files, which makes the tasks harder than an agent would find them.
- The tasks are this repository's own history. A model may have seen none of it, but the commit messages and ticket text are written by the seats that did the work.
- One judge estimated both a task's human time and its Lifecycle Cost, so their errors may be correlated, and no task was rated by two judges; judge differences are confounded with the five-task assignments. At 100 runs, the estimated per-attempt cost is about 53% to 76% of each total.
- The grading tests are in the prompt, the scorer accepts a partial answer, and any exit-zero test run counts as a pass without checking how many assertions ran. That a reference passes and an empty answer fails is a smoke test, not evidence the tests cover the ticket.
- Attempts ran under three harnesses (single API calls, Claude subagents under a brief, a CLI agent); provider finish reasons are not kept, and an attempt that errored without a `passed` field is left out, not counted.
- A verdict here is evidence for a later seat decision (`seats/`), not a seat change.

## 7. Codex review (cross-lab, OpenAI)

At the owner's request on 2026-11-24, Codex (`codex exec`, read-only sandbox, ChatGPT sign-in; served model gpt-6.2-sol) reviewed a copy of this study with private names replaced (`codex-review/`: the request, its unedited review, a manifest of exactly what was sent). **Verdict: revise.** It reproduced the all-20 cost-on-time slope (0.501, R² 0.784), Spearman 0.864 and the 1.465× halves ratio, and found the README's numbers transcribed correctly. Its wording findings are taken into the text above: the claim of no effect (now: none detected, no power shown), the nominal permutation p-values, the few models carrying the slope, the bias direction of the task faults, the Claude-fit wording, what section 1 refits versus takes as published, and the 3.8-month figure. Not yet acted on: rebuilding the tasks from the parent with hidden checks (findings 4 and 8), independent overlapping judges (5), convergence and support reporting and a length-matched halves split in `analyse.py` (6), and a calibrated test of the whole pipeline (3).
