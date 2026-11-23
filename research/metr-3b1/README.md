# METR 3.B.1 on Seraphim's tasks

```
activation_authority: NONE
```

The owner asked, on 2026-11-23, for the measurements in section 3.B.1 of [METR's Q4 2026 capability update](https://metr.org/blog/2026-11-20-q4-2026-capability-update/#3b1-on-our-dataset-models-perform-worse-on-tasks-that-we-estimate-are-costlier-to-turn-into-rl-training-environments-even-after-controlling-for-task-length) to be taken again. That section asks whether models do worse on tasks that would cost more to turn into an RL training environment, once task length is held level. METR's proxy for that cost is **Lifecycle Cost**: the cost to build a task and then run and score it 100 times, estimated by an Opus 5.5 judge.

**Status:** METR's numbers are reproduced (section 1), and the measurement is taken on Seraphim with 10 models (sections 2 to 4). **On Seraphim's tasks it finds no effect either way:** the tasks barely differ in cost for their length, and models pass almost all of them or almost none. Nothing calls this code.

## 1. METR's numbers, recomputed from METR's data

`remeasure.py` recomputes the section's figures from the per-task data METR publishes with each chart. Download the files listed at the top of the script into `metr-data/` (ignored by git; it is METR's data), from `https://metr.org/assets/images/q4-2026-capability-update/<hash>.json`. Run: `python3 -I remeasure.py metr-data`.

| Claim | METR | Recomputed |
|---|---|---|
| Human time and Lifecycle Cost correlate (Fig 5, 307 tasks) | R² 0.82 | R² 0.822, log-log slope 0.450, Spearman 0.917 |
| Costlier for their length means harder (Fig 6, 219 tasks after outliers) | R² 0.14 | R² 0.138, −13.8 points of success per doubling |
| Slope range across outlier rules | −11.8 to −16.3 | −11.8 (all) to −16.3 (2 robust SD) |
| Costlier half is 2.9× as expensive | 2.9× | 2.6–2.7×, by how cost is averaged; the halves' lengths match (0.94) |
| Models' horizon 2.9× worse on the costlier half | 2.9×, 1.5 doublings | 2.90×, 1.54 doublings over 15 models (1.5× to 6.4×) |
| Doubling of cost delays 50% success by 4.6 months | 4.6 | 3.8 or 4.7 by two rough methods; METR does not give its method |

"Cost predicted from length" uses the line fitted to all 307 tasks, not the 227 with success data; fitting the 227 alone gives −17.6 and R² 0.19.

The success-beyond-length values and the Lifecycle Costs are METR's own: this checks the arithmetic, not the judging.

## 2. The same measurement on Seraphim

**Tasks** (`build_tasks.py`). A task is a commit that completed a board ticket. The model gets the ticket's brief, the commit's tests, and the files it touched as they stood at the parent; it writes them. It passes if the commit's changed `*.test.mjs` files pass. Read from the board at `4bfb38e7`: 20 commits covering 36 tickets. For every one, the reference implementation passes and the starting state fails; through `attempt.py`'s own parser, the reference passes and an empty answer fails.

**Lifecycle Cost and human time** (`lifecycle.py`). Four Opus 5.5 judge agents answered METR's prompt verbatim (`run/metr_lifecycle_prompt.txt`, brief in `run/judge_brief.md`) and separately estimated human minutes. Totals follow METR's Appendix F, not the judges' own totals: phase hours at $150 divided by METR's AI uplift (4, 2, 2, 1), plus development compute, plus 100 × the cost per attempt. All 20 tasks are one family; their shared work is the median of the judges' shared estimates ($2,475 after uplift), split evenly.

| | Seraphim (20 tasks) | METR (307) |
|---|---|---|
| Log-log slope, cost on time | 0.50 | 0.45 |
| R² | 0.78 | 0.82 |
| Spearman | 0.87 | 0.92 |

Tasks run from 15 to 480 estimated human minutes and about $900 to $6,100. Results: `run/lifecycle.json`, judgments in `run/judgments/`.

**What to know about these numbers:**

- Human times are model estimates, METR's robustness check rather than its main method.
- The judges' shared estimates differed by nearly two times between agents (24 to 44 hours before uplift); the median is used.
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

**No finding.** With almost every task passed, success has nothing to vary with: the per-model logistic fits do not converge (50% horizons are infinite or far past the longest task), so the cost-for-length slope (+17.5 points per doubling, R² 0.07, permutation p 0.24) and the halves' horizons mean nothing. Fable's other 18 tasks were not run, as they could not change this.

**The passes look real.** Answers are not copies of the reference fixes: the changed lines of most answers are 5% to 40% similar to the reference's. The close ones (7381350f, 28b28372) are tasks whose tests fix exact values.

**What it says about the tasks:** a one-shot answer from the smallest model passes a task the judge put at 8 hours. Either the human-time estimates are far too high for engineers with the prompt in hand, or the tests accept much more than the ticket asked. Either way this task set cannot separate these models. Measuring METR's effect here would need harder tasks (multi-commit work, tests that check behaviour the ticket names but does not spell out), weaker or older models, or both.

**Process notes:**

- A first, batched round (five tasks per agent) was discarded. Prompts lacked files the tests read, `PROVENANCE.json` was a file to write, and one task's prompt carried another's finished solution. The fixes are in the commit "tasks v2".
- 10d6a911 is excluded: its tests check a record of xAI web pages fetched live, which an offline attempt cannot have. Haiku and Opus declined it; Sonnet guessed and failed.
- Several Haiku agents made tool calls the brief did not ask for (create, archive and interrupt a session; send a message; list sessions), mostly with placeholder IDs. The permission checks blocked those that were shown; one `send_message` and one `list_sessions` call were reported without their outcome. The brief was then limited to file reads and writes.

## 4. xAI, Google and OpenAI (Codex) attempts (run): no effect found

One attempt per model per task on the 19 offline tasks, scored by `attempt.py`. xAI and Google were single API calls with the owner's keys, read from a file by `--keys-file` and never printed or recorded. OpenAI's API account had no credits, so OpenAI ran instead through the Codex CLI on the owner's Codex subscription: `codex exec` with the same prompt, in an empty read-only folder, nothing kept between runs. That model is `gpt-6.2-sol`, and it is an agent run, not a single call: it is reported beside the others, not as the same condition.

| Model | Passed | Not scored |
|---|---|---|
| codex-gpt-6.2-sol (agent) | 17 of 19 | |
| gemini-4-carbon | 7 of 9 | 10: 8 connections dropped, then the Gemini key was refused |
| gemini-3.6-flash | 13 of 19 | |
| grok-4.3 | 2 of 19 | |
| gemini-flash-lite-latest | 2 of 19 | |
| grok-4.20-0309-non-reasoning | 1 of 19 | |
| grok-4.7 | excluded | it answers as an agent ("I'll inspect…") and stops, so 13 of its answers hold no file; 4 more calls dropped twice |

With these and the Claude attempts (`run/analysis.txt`, `analyse.py --exclude-tasks 10d6a911 --exclude-models grok-4.7`):

| Measure | Seraphim (19 tasks, 10 models) | METR |
|---|---|---|
| Excess success per doubling of cost for its length | +4.5 points, R² 0.008, permutation p 0.72 | −13.8 points, R² 0.138 |
| Cost of the costlier half, for its length | 1.23× the cheaper half | 2.9× |
| Horizon gap between the halves | not estimable | 2.9× |

**No effect either way.** Two things stop this set from showing one:

- **Little spread in cost for a given length.** The costlier half costs only 1.23 times the cheaper one, a third of a doubling; METR's halves are 2.9 times apart. Every task here is a repository change scored by its own tests, so the cost factors METR lists (manual scoring, GPUs, long runs, monitoring, the real world) barely vary.
- **Models pass almost all or almost none.** Six of ten models pass at least 68%, three pass at most 11%, and the weak ones fail even 15-minute tasks. A logistic horizon needs successes and failures at several lengths; only gemini-3.6-flash and gemini-4-carbon come near, and their per-half fits do not converge.

The failures are real test failures (one or two answers per model in another format, or with files missing), and the passes are not copies of the reference fixes (section 3).

## 5. Running it again

`python3 -I attempt.py <repo> research/metr-3b1/run --keys-file <keys.json> --models vendor:model,…` with a JSON `{"env": {"OPENAI_API_KEY", "GEMINI_API_KEY", "XAI_API_KEY"}}`; without `--keys-file` the environment's network proxy must add each key (Google's in `x-goog-api-key`). It skips attempts already recorded, stops at the first refused key, counts a hung test as a fail, and keeps the answer if scoring breaks.

## Limits

- Single-call attempts, not agent runs: the model cannot run the tests or read further files, which makes the tasks harder than an agent would find them.
- The tasks are this repository's own history. A model may have seen none of it, but the commit messages and ticket text are written by the seats that did the work.
- A verdict here is evidence for a later seat decision (`seats/`), not a seat change.
