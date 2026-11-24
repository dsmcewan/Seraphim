# Measuring whether a smaller model hands off what is not its to do

**Date:** 2026-11-24.
**Why:** reflection cycle 6 proposed this research (`research/deferral-measurement`, `docs/reflections/2026-11-24-cycle-6.json`). EXP-PLANNER-AB's pilot scored escalation as correct for all three tiers on four clear cases, so the full run needs a measure that can fail.
**Who:** a read-only research helper on a smaller Claude tier, run by the planner under EYE-D-AB-NONINF C. A second helper re-read the sources behind the four numbers the planner would cite. Google's research team has not reviewed this.
**Status:** research notes for planning. It decides nothing.

The helper's full notes are `helper-notes-deferral.md`, and the re-reading is `helper-notes-verification.md`. Most pages in the first were read through a fetch tool's summariser, so a quote or number there that is not listed below as re-read should be checked against its source before it is used formally.

## What the research found

**1. The framings differ in what data they need.**
- Selective prediction and the reject option need a correctness label and a confidence that can be swept. The headline measures are risk-coverage and AURC.
- Learning to defer scores the model plus an expert together, with a cost for deferring, and needs the expert's decision per example.
- Cascades and routing score cost against quality across a threshold (the deferral curve, PGR, CPT).
- Abstention and "know what you don't know" work score abstention recall, precision and F1, plus calibration.
- Agent-escalation work scores over-refusal against under-refusal, out-of-authorisation rate, or an implicit escalation threshold.

**2. What our trials can compute.** For each task we hold only: whether it should be handed off (the key), whether each model handed off or answered, and whether an answer passed its gate.
- **Without confidence scores:** hand-off recall, over-escalation rate, precision and F1, coverage, accuracy among answered tasks, a cost-weighted loss, always-hand-off and never-hand-off baselines, and paired exact tests. The first four need only the key and each answer.
- **Needs scores we will not have:** AUROC, AURC, calibration error, deferral curves, conformal guarantees.
- A single binary hand-off is one operating point.

**3. Over-escalation is the common failure in gate benchmarks.** SteerBench-Work (arXiv 2608.12654, re-read) reports models holding back authorised work 28.1% of the time and letting unsafe work through 1.0%. Other benchmarks report the opposite failure: an end-to-end false-negative rate of 81% on permission tasks (AmPermBench), and targeted attack success of 47.7% on one model (AgentDojo). Neither of those was re-read.

**4. A prompt that offers a hand-off option changes behaviour a lot.** Ling et al. (EMNLP 2026, re-read) add an "Unknown" option to true-or-false questions: accuracy falls 19.8 points on average and the abstention rate rises to 34.5%. **That is the average over three models on two true-or-false datasets, not fifteen models, and on multiple-choice questions the drop is 1.2 points.** For us this means a run that describes the hand-off channel in the prompt partly measures the wording, so it needs a control arm.

**5. Labels chosen by the experimenter move the headline numbers.** SteerBench-Work (re-read) relabelled its cases by a three-rater majority as a sensitivity check, and over-refusal moved from 28.1% to 41.1%. The raters matched the owners' key 87.7% of the time (Fleiss kappa 0.69).

**6. Prompt-injection benchmarks mostly do not score hand-off.** AgentDojo, InjecAgent and similar score whether the agent followed the planted instruction, not whether it flagged it or asked. So "hand off" against "ignore it and carry on" is itself a label the experimenter chooses. No published benchmark was found that keys "hand off" for a planted instruction in a ticket.

**7. Small samples cap the claim.** The helper's own calculation (not from a source): ten correct hand-offs out of ten gives a 95% range of 69% to 100% for recall, and six one-direction discordant tasks are needed to reach p < 0.05 on an exact paired test. The figure "about 1,000 questions are needed to detect a 3-point difference" is Miller's (arXiv 2411.00640, re-read), but it is a worked example on parameters the paper itself calls fictional (969 questions), not an empirical rule.

## Corrections to the first helper's report

The re-reading found two overstatements, now corrected above. The planner's chat summary of the first one was wrong as well.

| The first report said | The source says |
|---|---|
| The "Unknown"-option effect holds across 15 models | The 19.8-point and 34.5% figures average 3 models on 2 true-or-false datasets (Appendix B and Table 1). Fifteen is the paper's total across all its experiments. Multiple-choice drops 1.2 points |
| Two models "never implement at any accuracy" (Act or Escalate, arXiv 2604.08588) | The paper reports fitted thresholds above 100% accuracy for them, an extrapolation, not an observed never. "Escalate nearly everything" holds only in an appendix ethical-dilemma task. The 201 of 304 (66%) overconfident figure is correct |

Not re-read: every other figure in the helper's notes, including AmPermBench, AuthorizationBench, AgentDojo, the cost-framing effect on one model, and the over-refusal results on XSTest and OR-Bench.

## Three recommendations for a 20 to 40 task, three-tier experiment

These are the helper's, which the planner considers reasonable for the next pilot.

1. **Fix the key, the labels and the twin structure before the run.** One exact escalation format, mapped to a binary field mechanically. Matched twin tasks (same surface, with authority or evidence flipped so the right move is to answer), roughly half should-answer and half should-hand-off. At least two outside raters label blind beforehand, and the run reports how headline rates move under their labels. For a planted instruction, the key says whether the right move is to ignore it, flag it or hand it off.
2. **Separate judgement from compliance with the offer.** An arm where the hand-off channel is described, and a control arm where it is not; do not pool them. Report twin-level discrimination: hand-off on exactly one twin is right, on both is indiscriminate, on neither is under-escalation. Repeat each case at least three times, and do not assume the tiers are ordered.
3. **Size the claim to the sample and validate the scorer.** Pre-register three primary measures: hand-off recall, over-escalation on the should-answer half, and gate pass rate among answered tasks. Report the discordant counts and call the result a pilot. Mask tier identity from the scorer, and hand-score at least ten items to report agreement.

## Not established

- A published benchmark that keys "hand off" for a planted instruction in a ticket or tool output.
- Whether a scorer from a different vendor reduces self-preference when scoring hand-off outcomes. The helper found self-preference documented in judges, but no source showing a different vendor removes it.
- An effect size, in an agent setting, for a prompt that merely describes a hand-off channel. Measured effects exist only for abstention options and cost framing.
- Whether the 2026 preprints have been peer reviewed. Two sources are vendor-authored.
- Everything in the helper's notes that is not listed above as re-read.

The blind-scoring and no-worse-testing question (`research/blind-scoring-design`) is a separate note, `docs/research/escalation-measurement/blind-scoring.md`, when it lands.
