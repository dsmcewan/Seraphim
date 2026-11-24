# Scoring a small paired experiment blind, and testing "no worse"

**Date:** 2026-11-24.
**Why:** reflection cycle 6's second research proposal (`research/blind-scoring-design`). EXP-PLANNER-AB's pilot was scored blind by a model from another vendor, and the planning session's margin proposal (`docs/plans/2026-11-24-noninferiority-margin.md`) needs a test and a sample size.
**Who:** a read-only research helper on a smaller Claude tier, run by the planner under EYE-D-AB-NONINF C. The planner recomputed the helper's headline figures (`tango_check.py`, standard library only). Google's research team has not reviewed this.
**Status:** research notes for planning. It decides nothing. EYE-D-AB-NONINF stands at C, so the no-worse path is not in use.

The helper's full notes are `helper-notes-judging.md`. Its evidence marks are PAGE READ (raw), PAGE READ (fetch-summarised), SNIPPET ONLY, COMPUTED and INFERENCE. A figure marked fetch-summarised or snippet in those notes has not been re-read.

## What the planner re-checked

| Figure | Helper | Planner's recomputation |
|---|---|---|
| 40 tasks, both tiers pass 33, 3 discordant each way: lower bound of the one-sided 95% interval | -0.114 | -0.114 |
| 40 tasks, 34 against 33 passes, 3 against 2 discordant: lower bound | -0.080 | -0.080 |
| The same at one-sided 0.025 | -0.105 | -0.105 |
| Power at 20 and 40 tasks, 10% of pairs disagreeing, true difference zero, margin 0.10 | 27% and 56% (range 22 to 27% at 20 tasks, 39 to 56% at 40) | 27% and 56% |
| Power at 20 and 40 tasks, 20% disagreeing | 22% and 39% | 22% and 39% |
| Pairs for 80% power, 20% disagreeing | 130 | 130 |
| Pairs for 80% power, 10% disagreeing | 77 | 74 (the first size that reaches 80%; the power of this exact test rises and falls with size, so the helper's 77 is probably where it stays above 80%) |

Not recomputed: the sequential boundaries (the helper says they match the published Lan and DeMets table to two decimals), the judge-bias sizes, and every figure from a page marked fetch-summarised or snippet.

## What the research found

**1. A 0.10 margin on pass or fail cannot be shown at 20 to 40 tasks.** At one-sided alpha 0.05 with the true difference zero, power is 22 to 27% at 20 tasks and 39 to 56% at 40, for 10 to 20% of tasks having exactly one tier pass. About 75 to 130 pairs give 80% power, rising with how often the tiers disagree: 49 pairs at 5%, 102 at 15%, 189 at 30%, 248 at 40%. At one-sided 0.025 the same cases need 69, 131, 239 and 315. The proposal's own sizing at 100 pairs (87%, 72% and 60% power) agrees. Two ways to make fewer tasks workable: widen the margin to 0.15 or 0.20, or score a graded outcome (a paired test on a graded score needs 16 to 41 tasks if the standard deviation of per-task differences is 0.15 to 0.25, an assumption the pilot should estimate).

**2. Use Tango's score test, not the McNemar-type test.** Tango's own table shows the Wald or McNemar-type statistics reaching 18.7% type I error at 30 tasks, nominal 5%. The helper's exact enumeration shows Tango's test holds size at 0.049 to 0.058 for 20 to 100 tasks in the realistic range (the planning session found it slightly liberal in the extreme case, 0.066 at 100 tasks). The margin is a choice fixed in advance: the largest pass-rate loss one would accept for the saving, not the largest the sample can detect.

**3. Judge biases have measured sizes, but not for this setting.** Position, verbosity and self-preference are measured for GPT-4, GPT-3.5 and Claude-v1 judges (Zheng et al.): for example swap consistency of 65.0%, 46.2% and 23.8%. Self-preference was about +10% and +25% in win rate, and the authors call it inconclusive. No source measures a judge from one vendor favouring one tier of another vendor's models. The standard controls are to swap or randomise order, anonymise, pin the judge's version, and calibrate on human labels (about 100 per failure mode; below 60 the intervals are often too wide).

**4. Checking a rubric before the run has no published protocol.** The closest is "Sufficient Context" (ICLR 2025), which defines when inputs can support an answer, and found strong models often answer when they should abstain. So a rubric asking for a fact the task never gave penalises a correct "not established" and rewards an invention, which is what happened in the pilot. The helper's synthesis (its own inference): map each rubric line to a span of the inputs, class it as answerable, "not established is the correct answer", or undecidable (drop or reword), and use three hand-written controls per pilot task (supported, correct abstention, plausible invention).

**5. Sequential looks.** Per-look z at 20, 40, 60, 80 and 100 pairs, one-sided alpha 0.05: naive 1.645; Pocock 2.12 at every look; O'Brien-Fleming 3.92, 2.77, 2.26, 1.96, 1.75. Peeking five times at the naive level gives an overall error of about 0.12 to 0.13. O'Brien-Fleming costs 1 to 3 power points at 100 pairs and Pocock 11 to 13, and it almost never declares success at 20 or 40 pairs, so the early looks are for monitoring and stopping for futility.

**6. Detecting a scorer that favours one tier.** Estimate the scorer's sensitivity and specificity per tier from human labels, then bootstrap the difference in Youden's J (a preprint, fetch-summarised). A human audit that can see a subtle difference is expensive: about 100 answers per tier for 10% against 25% scorer error, 199 for 10% against 20%. With 20 to 40 tasks, hand-grading every answer removes scorer bias outright, and the scorer's value is then speed.

## A minimal protocol the helper recommends

1. Pre-register, dated and hashed: the primary comparison, the pass rule, the margin, one-sided alpha, N, the analysis, the looks and the stopping rule.
2. Check the rubric on 5 to 10 pilot tasks held out of the test, then freeze the rubric, the scorer's prompt and its model version.
3. Blind and standardise: strip tier tells, shuffle order, keep the rubric out of the answerer's context, and score each answer in its own call.
4. Take two or three scorer calls per answer, and re-score a fixed anchor set of about 20 at the start and end.
5. Hand-grade a sample blind to tier, and compare scorer and human agreement per tier. If they differ, use the human grades.
6. Cheap probes for tier bias: a length-adjusted comparison, identical injected defects, counterfactual flips, a reworded rubric, and a second scorer from a third family on 20 to 30% of answers.
7. Analyse per task, paired: report all four cell counts, both pass rates, the Tango lower bound against the margin, and the exact unconditional p-value as a small-sample check.
8. If taking looks, use O'Brien-Fleming-type spending. An inconclusive last look is "not shown", never "equivalent".
9. Adopt the cheaper tier only if the lower bound clears the margin, the bias audit is clean and the anchor re-score shows no drift. Otherwise the answer is "not established".

## What this means for the experiment

- The pilot's four tasks, and any 20 to 40 task run, can test escalation and rubric design but not "no worse". That claim needs about 100 pairs at a 0.10 margin.
- EXP-PLANNER-AB's full run can be sized for escalation alone, and EYE-D-AB-NONINF C does not need the no-worse test.
- If The Eye later moves to B, the margin proposal needs about 100 pairs, or a wider margin, or a graded score.

## Not established

- A published protocol for checking that every rubric line is answerable from the inputs.
- Any measurement of a cross-vendor judge favouring one tier of another vendor's models.
- A controlled study of an answerer that can see the rubric.
- The primary sources for the sample-size method (Nam 1997, Liu et al. 2002), ICH E9 and E10, the CONSORT non-inferiority extension, Pocock 1977 and O'Brien and Fleming 1979. The sample-size table is the helper's own enumeration, partly confirmed above.
- Peer review of the 2026 preprints. One is single-author, and one cited paper could not be fetched and was not used.
- The tasks' real discordance rate. It is the helper's formula plus a correlation range quoted for frontier-model scores (about 0.10 to 0.35), so the pilot should estimate it.
