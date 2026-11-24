# Scoring and analysing a small paired three-tier experiment with a cross-vendor rubric scorer

Research notes, written 2026-11-24. No repository touched, no model or provider API called. Only generic search terms used.

## How to read the evidence marks

Every claim carries one of these marks.

- **PAGE READ (raw)**: I read the page images or the raw extracted text of the document myself (PDF to text, or page images).
- **PAGE READ (fetch-summarised)**: the page was fetched, but the text I saw is the fetch tool's own summary of it. Numbers in these are as the summary reported them. I re-checked the ones marked "re-verified raw".
- **SNIPPET ONLY**: seen only in search-result text. Not a page I read.
- **COMPUTED**: I computed it myself with scripts in `/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/work/` (`ni_paired.py`, `fastni.py`, `gs.py`, `seqsim.py`, `t3.py`, `t5.py`, `t6.py`). Tango's formulas were implemented from the paper and checked against its published special cases.
- **INFERENCE**: my own reasoning, not stated by a source.

Several 2026 arXiv preprints are cited below. I could read them, but most are not peer reviewed and one is single-author. They are flagged where used.

---

## 0. Bottom line

1. With 20 to 40 paired tasks and a 0.10 margin on a pass/fail outcome, the experiment is badly underpowered. COMPUTED, exact power of Tango's score test at one-sided alpha 0.05, true difference 0: 22 to 27% at n=20, 39 to 56% at n=40 for discordance 0.10 to 0.20. You need about 77 pairs (discordance 0.10), 130 pairs (0.20) or 189 pairs (0.30) for 80% power. Either widen the margin, use a graded score instead of pass/fail, or plan to go past 40 tasks.
2. Use Tango's score test and its score interval for the non-inferiority bound, not the Wald/McNemar-type statistic. Tango's own simulation shows the Wald-type statistic can reach 18.7% type I error at nominal 5% (n=30). PAGE READ (raw). The exact conditional McNemar test is the wrong tool for a non-zero margin (it is for margin 0 and is conservative).
3. A cross-vendor scorer removes the classic self-preference confound for a same-vendor tier comparison, but not tier-specific style effects (length, format, perplexity). The statistically cleanest published check is to estimate the judge's sensitivity and specificity separately for each answerer tier from human labels and test whether they differ. One 2026 preprint shows that reusing one calibration across models can flip the sign of a model comparison. PAGE READ (fetch-summarised).
4. A rubric line that presupposes information the answerer was not given will penalise a correct "not established" answer and reward a confident invention. A published precedent for the underlying idea is the "sufficient context" definition and autorater (ICLR 2025), which found that strong models often answer instead of abstaining when context is insufficient. PAGE READ (raw). No published checklist for rubric-line answerability exists that I could find (see section 6).
5. Repeated peeking at the same data inflates one-sided type I error from 0.05 to about 0.12 to 0.13 at five looks. COMPUTED. O'Brien-Fleming type boundaries cost 1 to 3 points of power at n=100 and almost never stop early for success (0% at 20 pairs, 3 to 5% of runs at 40 pairs, when the true difference is zero). Pocock costs 11 to 13 points of power at n=100 and stops earlier more often (3 to 7% of runs at 20 pairs). An early success needs the cheaper tier to be observed clearly ahead (for example at 40 pairs under the O'Brien-Fleming boundary, at least 3 more wins than losses even if the incumbent never wins alone), so the early looks work mainly as monitoring or futility looks.

---

## 1. LLM-as-judge and rubric-scoring biases, sizes, and controls

Context for this question: the scorer grades each answer against a rubric (pointwise), not pairwise. Most of the measured position-bias numbers below come from pairwise setups. Pointwise has its own versions (rubric order, score labels, reference-answer score, section 1.6). INFERENCE.

### 1.1 Position bias

| Source | What was measured | Size | Mark |
|---|---|---|---|
| Zheng et al., arXiv 2306.05685 (https://arxiv.org/pdf/2306.05685v4), Table 2 | Consistency when the two answers are swapped, default prompt | GPT-4 65.0%, GPT-3.5 46.2%, Claude-v1 23.8%. "Biased toward first": GPT-4 30.0%, GPT-3.5 50.0%, Claude-v1 75.0% | PAGE READ (raw), re-verified |
| Same, "rename" prompt (A/B relabelled) | Same | Claude-v1 consistency rises 23.8% to 56.2%; GPT-4 65.0% to 66.2% | PAGE READ (raw) |
| Same, few-shot judge | Consistency | GPT-4 65.0% to 77.5%; Claude-v1 23.8% to 63.7%; GPT-3.5 46.2% to 55.0% (the GPT-4 figure verified raw: "increase the consistency of GPT-4 from 65.0% to 77.5%") | PAGE READ (raw) for GPT-4; the others fetch-summarised |
| Wang et al., arXiv 2305.17926 (https://arxiv.org/html/2305.17926) | Same pair, order swapped | GPT-4 judge: one model beat the other 51.3% as first answer vs 23.8% as second; conflict rate 46.3% (37/80). ChatGPT judge: 2.5% vs 82.5%, conflict 82.5% (66/80). GPT-4 favours first position, ChatGPT favours second | PAGE READ (fetch-summarised) |
| Same | Fixes: evidence-then-score with k=3 samples, plus balanced position calibration (average of both orders) | Accuracy vs human: GPT-4 52.7% to 62.5%; ChatGPT 44.4% to 58.7% | PAGE READ (fetch-summarised) |
| Shi et al., arXiv 2406.07791 (https://arxiv.org/html/2406.07791) | 15 judges, 22 tasks, over 100,000 evaluations | Capable judges have repetition stability above 0.85, best above 0.95. Position bias "varies significantly across different judges and tasks", is "strongly affected by the quality gap", and is only weakly related to answer length. Direction can flip by task (GPT-4 recency-preferred on one benchmark, primacy-preferred on another) | PAGE READ (fetch-summarised) |
| Ye et al., arXiv 2410.02736 (https://arxiv.org/html/2410.02736) | Robustness rate (higher is better), pairwise | 0.566 (ChatGPT) to 0.832 (Claude-3.5). With three or four candidates "most models scoring below 0.5" | PAGE READ (fetch-summarised) |

Standard controls, with sources:
- Swap the order and count a win only if both orders agree, else call it a tie. This is the conservative approach in Zheng et al. PAGE READ (raw). "Another more aggressive approach is to assign positions randomly, which can be effective at a large scale."
- Average the scores from both orders (Wang et al. balanced position calibration). PAGE READ (fetch-summarised).
- Randomise answer order (Ye et al.). PAGE READ (fetch-summarised).
- Per-item deterministic shuffle of options (Autorubric, arXiv 2603.00077, https://arxiv.org/html/2603.00077). PAGE READ (fetch-summarised).
- Bias is largest when answers are close in quality (Wang; Shi). For a non-inferiority question, where the answers being compared are by design similar, that is exactly the regime where position effects bite. INFERENCE.

### 1.2 Verbosity (length) bias

| Source | Size | Mark |
|---|---|---|
| Zheng et al., Table 3, "repetitive list" attack on 23 answers (padded with rephrased items, no new information) | Judge failure rate: Claude-v1 91.3%, GPT-3.5 91.3%, GPT-4 8.7% | PAGE READ (raw), re-verified |
| Dubois et al., arXiv 2404.04475 (https://arxiv.org/html/2404.04475) | Baseline model's win rate "fluctuates from 22.9% to 64.3%" when the prompt asks for verbose vs concise outputs; length-controlled regression narrows this to 41.9% to 51.6% and raises Spearman correlation with Chatbot Arena from 0.94 to 0.98 | PAGE READ (fetch-summarised) |
| Ye et al. | Verbosity robustness rate 0.884 (Qwen2) to 0.977 (GPT-4o) | PAGE READ (fetch-summarised) |

Controls: regress score (or score difference) on length difference and report the length-adjusted gap (Dubois); normalise length and format before scoring; put a length statement in the rubric. INFERENCE for the last two.

### 1.3 Self-preference (judge favours its own vendor's style)

| Source | Size | Mark |
|---|---|---|
| Zheng et al. | GPT-4 favours itself with about a 10% higher win rate, Claude-v1 about 25%; but "they also favor other models and GPT-3.5 does not favor itself"; "our study cannot determine whether the models exhibit a self-enhancement bias". They also note a controlled study is hard "because we cannot easily rephrase a response to fit the style of another model without changing the quality" | PAGE READ (raw) |
| Panickssery et al., arXiv 2404.13076 (https://arxiv.org/abs/2404.13076) | Abstract: self-recognition ability and self-preference strength have a "linear correlation" after fine-tuning; no numbers on that page | PAGE READ (fetch-summarised), qualitative only |
| Wataoka et al., arXiv 2410.21819 (https://arxiv.org/html/2410.21819v1) | Equal-opportunity style bias score, GPT-4: recall 0.945 on human-favoured vs 0.425 on human-disfavoured, gap 0.520. Eight judges tested, 33,000 dialogues. Judges give higher scores to lower-perplexity text "regardless of whether the outputs were self-generated", so the cause may be familiarity of text rather than authorship | PAGE READ (fetch-summarised) |
| Ye et al. | Self-enhancement error rate: GPT-4-Turbo 1.16%, Claude-3.5 7.48%, ChatGPT 8.91%, Qwen2 16.1%. Recommendation: use separate models for generating and judging | PAGE READ (fetch-summarised) |

What this means for a cross-vendor scorer (INFERENCE): the answerers are all one vendor, the scorer is another, so classic self-preference toward the answerers is absent. What remains is (a) any preference the scorer has for a style or perplexity profile that differs between answerer tiers (the Wataoka finding points here), and (b) the scorer's own vendor style acting as a hidden standard. Effect (b) is equal across tiers and cancels in paired differences only if the tiers' outputs are equally distant from that style, which is not guaranteed. No source measures cross-vendor, cross-tier preference. See section 6.

### 1.4 Leniency and severity drift

- Severity differs enormously between judges, and version upgrades shift it. Preprint (single author, not peer reviewed, arXiv 2608.29517, https://arxiv.org/pdf/2608.29517): in essay scoring, "judge severity spans 219 points on ENEM's 0 to 1000 scale"; two judges correlating equally well with humans "disagreed by up to 219 points (of 1000)"; a same-family version upgrade "shifted scores by up to 13% of the scale"; all five version contrasts shifted severity beyond a permutation null; one model version was withdrawn mid-study. Remedies: "30 to 100 anchor essays recover most of the recoverable error"; "a paired 20-essay monitor caught 4 of our 5 shifts"; "Averaging repeated calls makes a judge's score stable but not more accurate". PAGE READ (raw). Caveats: essays on a 0 to 1000 scale, not rubric pass/fail; hosted-model evidence from one serving platform.
- Chen, Zaharia and Zou, arXiv 2307.09009 (https://arxiv.org/abs/2307.09009): between March and June 2023 versions, GPT-4 accuracy on prime vs composite identification fell from 84% to 51%. PAGE READ (fetch-summarised). Supports pinning the judge version.
- Scoring-prompt perturbations, arXiv 2506.22316 (https://arxiv.org/html/2506.22316v4): scores shift when the order of score descriptions is changed, when letter or Roman labels replace numerals, or when the reference answer is given a score below full marks. Qwen3-8B flip rate 46.22% under descending rubric order; GPT-4o flip rate about 45.5% when the reference answer was labelled with a lower score. A full-mark reference answer gave the best accuracy. Larger judges were more stable. Fully random rubric order "harms coherence". PAGE READ (fetch-summarised).
- No source I read gives a measured "leniency drift within a run" (a judge becoming more lenient as it scores more items in one session). NOT_ESTABLISHED.

Controls: pin the exact judge model identifier; record it per call; re-score a fixed anchor set at the start and end of the run (and on any version change) with identity canaries; calibrate against your own human-anchored sample on your own rubric wording. Sources: 2608.29517 (above).

### 1.5 Rubric leakage

Three different things go by this name. Evidence for each:

1. Rubric text itself carries signal about the verdict. Bagaria et al., arXiv 2609.02942 (https://arxiv.org/pdf/2609.02942), preprint: classifiers given only rubric text, no answer, predict judge labels with accuracy 0.826 to 0.900 on a health benchmark. The majority-class baselines were 76.0% to 89.4%, so the signal is real but smaller than the headline accuracy suggests; balanced accuracy 0.80 to 0.88. In controlled counterfactuals with a small open judge (Qwen2.5-7B-Instruct), when the answer was reversed the verdict flipped as expected in only 37.7% of 493 pairs; when the rubric criterion was reversed the desired flip rate was 16.8% and 32.2% on two answer sets. PAGE READ (raw). Caveat: a 7B judge; do not assume the same rates for a frontier scorer. It does motivate a counterfactual check in the pilot (section 2).
2. Knowing the evaluation elements inflates scores. "Insider Knowledge: How Much Can RAG Systems Gain from Evaluation Secrets?", arXiv 2601.13227 (https://arxiv.org/html/2601.13227v1): knowing the gold nuggets gave "+42% to +65%" on nugget recall; evaluation prompts gave "small, yet consistent" gains; the paper calls gold-nugget knowledge "the most severe threat to validity". It does not test rubrics as such. PAGE READ (fetch-summarised).
3. The answerer sees the rubric (or the answer key). I found no controlled study that measures this. The search that targeted it returned only the two items above. NOT_ESTABLISHED. Standard practice (INFERENCE): keep rubric text, reference answers and judge prompts out of the answerer's context, and check by diffing the answerer prompt for any rubric tokens.

### 1.6 Calibration against human labels (what the sources say)

- Validate the judge on a human-labelled set, binary pass/fail with a written critique; about 30 examples to find failure modes; about 100 labelled examples per failure mode to validate; "Below 60 examples, the confidence intervals are often too wide to support a useful conclusion"; split into train/dev/test and freeze the prompt before the test run; report true positive and true negative rate separately because raw agreement is misleading when classes are imbalanced (a judge that always says Pass scores 95% when errors are 5%). Husain, https://hamel.dev/blog/posts/llm-judge/. PAGE READ (fetch-summarised).
- Use a chance-corrected statistic. Yan's write-up reports κ=0.84 (GPT-4) and 0.79 (Llama-3-70B) against a human-human κ of 0.97 in one study, and notes a model with 80% raw agreement but κ=0.62. https://eugeneyan.com/writing/llm-evaluators/. PAGE READ (fetch-summarised). (Yan's page gives "70%" for Claude-v1 first-position bias; the paper's Table 2 says 75.0%. I use the paper.)
- A judge's raw "% correct" is biased unless sensitivity and specificity are corrected for; the correction is the Rogan-Gladen estimator with a human-labelled calibration set, with confidence intervals covering both test-set and calibration-set uncertainty. Lee et al., arXiv 2511.21140 (ICML 2026 proceedings), https://arxiv.org/pdf/2511.21140. PAGE READ (raw, abstract and introduction).
- The same paper's framing: a judge pays off because it lets you evaluate an arbitrarily large test set cheaply; a human-only estimate is limited by how many items the annotators can label. PAGE READ (raw). INFERENCE for this experiment: with a fixed 20 to 40 tasks, human labels on all of them would remove judge bias entirely, so the judge's value here is mainly scale (more tasks, repeats) and speed.
- Human-in-the-loop: flag the examples most likely to be biased and send about 20% to humans. GPT-4 judge 73.8% accuracy (kappa 0.56, cost $23.1) and ChatGPT judge 71.3% (kappa 0.52, cost $18.3) with that scheme, vs 71.7% (kappa 0.54) for the average human annotator at $30 (Wang et al.). ($18.3 against $30 is about 39% lower, my arithmetic.) PAGE READ (fetch-summarised).
- Calibration does not automatically transfer across the models being compared. Bias and Uncertainty in LLM-as-a-Judge Estimation, arXiv 2605.06939 (https://arxiv.org/html/2605.06939): reuse "is only justified if judge calibration is effectively invariant across the models being evaluated"; with a shared calibration the estimate can point the wrong way (true difference +0.048 estimated as -0.330 in one case; +0.003 estimated as -0.089 in another); define J = sensitivity + specificity - 1 (Youden) and check ΔJ between models, with a bootstrap interval; "calibrate per model where possible". PAGE READ (fetch-summarised). Preprint. This is the most direct published check for "is the scorer biased toward one answerer tier".

---

## 2. Checking a rubric before the run (answerability, item analysis, rater checks)

### 2.1 What exists in the literature

- **Answerability as a defined concept.** Joren et al., "Sufficient Context", ICLR 2025, arXiv 2411.06037 (https://arxiv.org/pdf/2411.06037). Definition: "An instance q' = (Q, C) has sufficient context if and only if there exists an answer A' such that A' is a plausible answer to the question Q given the information in C." Context is insufficient if it is "incomplete, inconclusive, or contradictory". An LLM autorater labels sufficiency without needing the ground-truth answer; the best (Gemini 1.5 Pro, 1-shot) reached 93.0% accuracy against gold labels built on only 115 instances. Findings relevant here: larger models "excel at answering queries when the context is sufficient, but often output incorrect answers instead of abstaining when the context is not"; smaller models "hallucinate or abstain often, even with sufficient context"; models were scored as correct, abstain or hallucinate (three-way). PAGE READ (raw). This is about question answering over retrieved context, not rubric lines, so applying it to rubric lines is INFERENCE.
- **Scoring options for lines the judge cannot assess.** Autorubric (arXiv 2603.00077) supports a CANNOT_ASSESS verdict handled by SKIP, ZERO, PARTIAL or FAIL strategies, per-criterion calls, negative (penalty) criteria, and states "The framework assumes rubrics are well-designed" and that validating criteria remains "an open problem"; authors must check unidimensionality, behavioural anchors and construct alignment themselves. It recommends sending low-agreement cases to human review. PAGE READ (fetch-summarised, first 100,000 characters of about 195,000).
- **Criteria drift.** Shankar et al., "Who Validates the Validators?", arXiv 2404.12272 (https://arxiv.org/abs/2404.12272): users define criteria in order to grade outputs, but grading outputs changes how they define the criteria; criteria cannot be fully fixed before seeing outputs; validate the evaluator against human grades on a sample and treat it as iterative. PAGE READ (fetch-summarised). Implication (INFERENCE): do the rubric iterations on pilot tasks, then freeze, and exclude the pilot tasks from the test set.
- **Item analysis from classical test theory.** Difficulty is "basically the average score for the item"; for 0/1 items the point-biserial item-total correlation is the usual discrimination measure; "relatively poor statistical results can be overruled on logical grounds" (Moodle documentation, https://docs.moodle.org/402/en/Item_analysis_theoretical_background, PAGE READ fetch-summarised). Example cut-offs (difficulty above .85 too easy, below .25 too hard, point-biserial above .15 acceptable and above .25 good) are from a snippet of arXiv 2305.19526 citing Varma 2006: SNIPPET ONLY; treat as conventions. Samples are small in a pilot and CTT statistics are sample-dependent (same snippet).
- **Inter-rater checks between two scorers.** Cohen's kappa for binary and nominal criteria, weighted kappa for ordinal (Autorubric, PAGE READ fetch-summarised). Autorubric reports judge-vs-judge pooled κ=0.53 (78.5% raw) in one benchmark. Yan's page gives the interpretation scale (0.21 to 0.40 fair, 0.41 to 0.60 moderate). Husain recommends TPR/TNR and warns that raw agreement hides class imbalance. Both PAGE READ (fetch-summarised).
- **Pilot sizes.** Husain: about 30 examples to discover failure modes; under 60 labelled examples the intervals are too wide. The essay-scoring audit: 30 to 100 anchors; a 20-item paired monitor. PAGE READ (see above).

### 2.2 No published "rubric answerability check" protocol found

I found no source that defines a checklist for "every rubric line is answerable from the answerer's inputs". The closest are the sufficient-context definition (for questions), Autorubric's handling of unassessable criteria (on the judge's side), and criteria drift. The protocol below is therefore my synthesis, labelled INFERENCE.

### 2.3 Proposed pre-run rubric check (INFERENCE, built from the pieces above)

1. **Evidence map.** For every rubric line, write down which span of the answerer's input would let a careful reader satisfy it. Use the sufficient-context idea: does an answer exist that is supported by the inputs? Tag each line one of: (A) satisfiable from the inputs; (B) the inputs do not establish it, so the correct answer is to say it is not established; (C) cannot be decided from the inputs either way, so remove or reword it.
2. **Make B lines explicit.** State in the rubric what earns credit on a B line (a clear "not established because X is missing") and what is penalised (asserting X). Without this, a rubric that says "the plan states the deadline" fails a correct abstention. Autorubric's four abstention strategies are the vocabulary for the choice.
3. **Known-answer controls on 5 to 10 pilot tasks.** Write three answers per pilot task by hand: (i) fully supported, (ii) correctly says "not established" where the inputs are silent, (iii) plausible but invented. The rubric and the scorer must rank them (i) = (ii) > (iii), or at least never score (iii) above (ii). This tests the rubric and the scorer together. It also guards against rubric-text leakage (section 1.5, item 1), because the scorer sees controlled flips.
4. **Two raters on the pilot.** Score the pilot answers with the real scorer and with a second rater (a human, or a model from a third vendor). Per rubric line, report Cohen's kappa and the pass rate. Rework lines with low kappa or near-unanimous pass or fail (no information, no discrimination).
5. **Item analysis on the pilot.** Per line: difficulty (pass rate across tiers), and whether the line separates good from bad answers (point-biserial against the total of the other lines, or against the human holistic grade). Lines that every tier always passes or always fails contribute no discordant pairs and no information for the non-inferiority test.
6. **Freeze.** Rubric, scorer prompt, scorer model id and decoding settings are frozen and hashed before the real run. Pilot tasks are not reused.
7. **Cost note.** If the pilot needs 30 to 60 human-labelled answers, that is a large share of a 20 to 40 task experiment; see the point about human-labelling all tasks in section 1.6.

---

## 3. Non-inferiority for paired binary outcomes

### 3.1 Notation and set-up

Define for each task whether the cheaper tier T passes and whether the incumbent C passes. Counts: a = both pass, b = T passes and C fails, c = T fails and C passes, d = both fail, n = a+b+c+d. Difference D = P(T pass) - P(C pass), estimated by (b - c)/n. Non-inferiority margin M > 0. Hypotheses: H0: D <= -M (T is worse by M or more) against H1: D > -M. This is Tango's orientation. PAGE READ (raw): Tango 1998, "H0: π_N = π_S - Δ, H1: π_N > π_S - Δ", where Δ is "a prespecified acceptable difference" and equivalence is defined as "not more than 100Δ per cent inferior". The unit of analysis is the task, not the rubric line (rubric lines within one task are not independent; Anthropic's write-up found clustered standard errors "over three times as large as naive standard errors" on popular evals. PAGE READ fetch-summarised, https://www.anthropic.com/engineering/statistical-approach-to-model-evals).

### 3.2 The tests

**Tango's score test (the standard choice).** Tango, Statistics in Medicine 17:891-908 (1998), https://www.site.uottawa.ca/~nat/Courses/csi5388/Tango.paired.pdf. PAGE READ (raw, pages 1 to 9 as images).
- Statistic (his eq. 24 to 26): Z = (b - c + nΔ) / sqrt( n (2 q21 - Δ(Δ+1)) ), with q21 the larger root of A x² + B x + C = 0, A = 2n, B = -b - c - (2n - b + c)Δ, C = c Δ (Δ+1). It is approximately standard normal under H0. Reject (declare non-inferior) when Z exceeds the upper alpha point.
- It handles zero cells. Special cases from the paper: if b = c = 0, Z = sqrt(nΔ/(1-Δ)) and "we can declare clinically equivalent if n > (1-Δ)/Δ · Z²_α. For example, when Δ = 0.1 and α = 0.05, we have n_min = 9 × 1.645² = 24.35". With Δ = 0 and b + c > 0 it "coincides with the well-known McNemar test" (b-c)/sqrt(b+c).
- Confidence interval: the limits solve Z(b, c; n, -λ) = ±Z_α; "Testing clinical equivalence at one-sided significance level α is equivalent to judging whether the lower limit of the 1-2α level confidence interval is greater than -Δ." So the one-sided 95% lower bound (alpha 0.05) is the lower limit of Tango's 90% two-sided interval.
- Small-sample behaviour, his Table II (10,000 simulations, Δ = 0.1, nominal 5%, n = 30, 50, 80): the score test's empirical size ranged 3.6% to 5.3%, while the Wald-type statistic (Morikawa-Yanagawa, Z_MY = (b - c + nΔ)/sqrt(b + c - (b-c)²/n)) and the Lu-Bean unconditional statistic Z_LB both reached 18.7% at n = 30 (discordance 0.20, pi_S = 0.5), about 11 to 12% at n = 50 and 8.6 to 8.7% at n = 80 in the worst settings. He adds that the simulation "is biased in favour of Z_LB and Z_MY" because unusable samples were dropped.
- COMPUTED: exact size of the Tango test (enumerating all (b, c) outcomes, on a grid of 51 discordance values), margin 0.10, discordance 0.10 to 0.60: at nominal one-sided 0.05 the maximum size was 0.049 (n=20), 0.051 (n=30), 0.053 (n=40), 0.053 (n=60), 0.052 (n=80), 0.058 (n=100); at nominal 0.025 the maximum was 0.023 to 0.026. Good control down to n=20 in the realistic discordance range.

**McNemar-based tests.** At margin 0 only. The exact conditional McNemar test is the sign test on the discordant pairs; for non-inferiority with a margin on the risk-difference scale the discordance rate is a nuisance parameter, so the conditional approach does not apply directly (INFERENCE from the formulas; sources below describe the nuisance-parameter problem). Fagerland, Lydersen and Laake (BMC Med Res Methodol 2013, https://pmc.ncbi.nlm.nih.gov/articles/PMC3716987/), PAGE READ (fetch-summarised): the exact conditional McNemar test "did not perform well for any of the considered scenarios" (too conservative, low power), mid-p is the main recommendation (never exceeded 5% in 9,595 scenarios), asymptotic McNemar is most powerful but sometimes slightly exceeds the level; "We do not recommend use of the McNemar exact conditional test nor the asymptotic test with CC in any situation."

**Exact unconditional tests.** Maximise the p-value over the nuisance discordance parameter. Li, Liu and Goldberg (Biometrics 2011, https://pmc.ncbi.nlm.nih.gov/articles/PMC3132212), PAGE READ (fetch-summarised): non-inferiority hypothesis H0: π01 - π10 >= δ; reparameterise as φ = π01 + π10 and η = π01/φ; "Under H0*, φ has a lower bound of δ"; the score statistic is the one of Nam (1997) and Tango (1998). Lloyd and Moldovan (2008) give a more powerful exact test of non-inferiority (SNIPPET ONLY, via a search result for the Adelaide record). Sidik (2002) notes McNemar's test fits a conventional null but not the non-inferiority null (SNIPPET ONLY).
COMPUTED: for the worked examples in 3.6, I implemented "Tango Z as the ordering statistic, maximise over discordance φ on a grid" and the exact-unconditional p-value was 0.0405 against the asymptotic 0.0289 for the passing example. Use it as a check at small n.

**Recommendations from the paired-binary literature.** Fagerland, Lydersen and Laake, Stat Med 33:2850-2875 (2014): the asymptotic score interval for the difference of proportions is recommended (SNIPPET ONLY, abstract-level summary from a search result). The ratesci R package documentation recommends the skewness-corrected score method for paired risk difference and notes it is a modification of Tango's (https://ftp.fau.de/cran/web/packages/ratesci/vignettes/paired_contrasts.html, PAGE READ fetch-summarised, first 100,000 of about 150,000 characters). ratesci's `pairbinci` takes a one-sided null value `theta0` for a non-inferiority margin (https://search.r-project.org/CRAN/refmans/ratesci/html/pairbinci.html, PAGE READ fetch-summarised).

### 3.3 Margin choice and pre-registration

- FDA, Non-Inferiority Clinical Trials to Establish Effectiveness (November 2016), https://www.fda.gov/downloads/Drugs/Guidances/UCM202140.pdf. PAGE READ (raw text). Key quotes: "the amount by which the test drug (T) is inferior to the active control (C), C-T, is less than some prespecified NI margin (M)"; the margin is built from the historical effect of the control (M1, "not measured in the NI trial") and a clinically chosen fraction (M2: "based on clinical judgment and is usually calculated by taking a percentage or fraction of M1"); "The fixed margin approach considers the NI margin as a single number, fixed in advance of the NI study"; margin "used to determine the sample size needed to provide sufficient power"; flexibility to choose a wider margin when the outcome is not irreversible or the new product has another advantage.
- Lakens, "Equivalence tests: a practical primer" (PMC5502906, https://pmc.ncbi.nlm.nih.gov/articles/PMC5502906/). PAGE READ (fetch-summarised): bounds should come from theory, cost-benefit, or, absent those, "the smallest effect size they have sufficient power to detect", and "the maximum sample size you are willing to collect implicitly determines your SESOI"; "In randomized controlled trials, it is expected that equivalence bounds are prespecified."
- Mapping to this experiment (INFERENCE): M1 has no analogue because there is no placebo; use the M2 idea. Choose M as the largest pass-rate loss you would accept in exchange for the cost saving, written in task terms ("at most 4 more failed tasks out of 40"). One defensible anchor is a fraction of the gap between the incumbent and a floor tier or baseline. Write M, alpha, the outcome definition, the stopping rule and the analysis method in a dated file before any answer is generated or scored, and commit its hash. Do not widen M after seeing data. Note the Lakens point: if the margin is set by what you can afford to sample, say so.
- The CONSORT non-inferiority extension (Piaggio 2012) was found only as search-result text and is not read. NOT_ESTABLISHED.

### 3.4 One-sided bound and alpha

- Regulatory convention is a one-sided 0.025 test, shown as the upper bound of a two-sided 95% CI for C-T: "Use of this interval corresponds to a one-sided test size (alpha level) of 0.025". PAGE READ (raw), FDA guidance.
- The "one-sided 95% bound" you asked about is one-sided alpha 0.05, which is the lower limit of the two-sided 90% interval (Tango, above). z = 1.645. It is less strict than the regulatory convention. State which you pre-registered. COMPUTED consequence in the worked example: the same data pass at 0.05 and fail at 0.025.

### 3.5 Sample size for margin 0.10, 80% power (COMPUTED)

Method: exact enumeration of the multinomial outcomes of the Tango test (not a normal approximation), smallest n whose power is at least 0.80 and stays so for the next four values of n (the power has a sawtooth shape). D = true difference (cheap minus incumbent). ψ = discordance rate P(b) + P(c).

One-sided alpha 0.05, margin 0.10:

| ψ | n, D = 0 | n, D = -0.02 | n, D = +0.02 |
|---|---|---|---|
| 0.05 | 49 | 77 | 33 |
| 0.10 | 77 | 116 | 55 |
| 0.15 | 102 | 157 | 74 |
| 0.20 | 130 | 201 | 90 |
| 0.30 | 189 | 292 | 131 |
| 0.40 | 248 | 387 | 173 |

One-sided alpha 0.025, margin 0.10, D = 0: ψ = 0.05, 0.10, 0.15, 0.20, 0.30, 0.40 give n = 69, 100, 131, 165, 239, 315. With D = -0.02: 104, 152, 203, 257, 372, 490.

Power at the sample sizes you actually have (D = 0, margin 0.10, alpha 0.05):

| ψ | n=20 | n=30 | n=40 | n=60 | n=80 | n=100 |
|---|---|---|---|---|---|---|
| 0.05 | 0.25 | 0.53 | 0.65 | 0.87 | 0.95 | 0.98 |
| 0.10 | 0.27 | 0.39 | 0.56 | 0.72 | 0.82 | 0.90 |
| 0.20 | 0.22 | 0.29 | 0.39 | 0.50 | 0.61 | 0.71 |
| 0.30 | 0.18 | 0.25 | 0.31 | 0.41 | 0.49 | 0.56 |

Wider margins help a lot (alpha 0.05, D = 0, n = 40): margin 0.15 gives power 0.81 (ψ=0.10), 0.65 (ψ=0.20), 0.53 (ψ=0.30); margin 0.20 gives 0.96, 0.85, 0.74.

A closed form that matches the exact answers within a few percent (COMPUTED check, ψ = 0.2, 0.3, 0.4: 133, 190, 249 vs exact 130, 189, 248): n = (z_α sqrt(V0) + z_β sqrt(V1))² / (D + M)², where V1 = ψ - D² and V0 = 2 q21 - M(M+1) with q21 from Tango's quadratic evaluated at the expected cell proportions. This is my reconstruction in the style of Nam (1997) and Liu et al. (2002); I read only abstracts and secondary descriptions of those papers (SNIPPET ONLY), so I do not claim it reproduces their tables. A cruder Wald-type formula, n = (z_α + z_β)² (ψ - D²)/(D + M)², underestimates at low discordance (31 vs 49 exact at ψ = 0.05).

Plausible discordance (INFERENCE): for equal pass rates p in both tiers and a correlation φ between the two tiers' task outcomes, ψ = 2 p (1-p)(1-φ). Anthropic's write-up says frontier models' question scores correlate about 0.3 to 0.7 (PAGE READ fetch-summarised). At p = 0.8 that gives ψ of about 0.10 to 0.22; at p = 0.5, 0.15 to 0.35. Measure ψ in the pilot instead of assuming it. The Wald-type or McNemar tests applied to a planning-task pass/fail outcome are not safe at these n (Tango's Table II).

Other published numbers, for orientation: Tango gives the zero-discordance minimum n = 24.35 for Δ = 0.1, alpha = 0.05. Huang and Self (2012, PMC3481840) give about 85 subjects at α = β = 0.05, two-sided equivalence margin 0.2, π10 = 0.25; a four-look group-sequential design needs about 88 at the final look (PAGE READ, fetch-summarised; two-sided equivalence, so not directly comparable).

### 3.6 Worked examples (COMPUTED; n = 40 tasks, margin 0.10, one-sided alpha 0.05)

| Case | (a, b, c, d) | Pass rates T vs C | D | Tango Z | Tango 95% one-sided lower bound | Wald-type lower bound | Non-inferior at 0.10? |
|---|---|---|---|---|---|---|---|
| 1 | (31, 3, 2, 4) | 34/40 vs 33/40 | +0.025 | 1.897 (asymptotic p = 0.0289) | -0.080 | -0.067 | Yes. Exact unconditional p = 0.0405 also below 0.05 |
| 2 | (30, 3, 3, 4) | 33/40 vs 33/40 | 0.000 | 1.475 (p = 0.0701) | -0.114 | -0.101 | No, despite identical pass rates. Exact unconditional p = 0.0805 |
| 3 | (28, 3, 5, 4) | 31/40 vs 33/40 | -0.050 | 0.692 (p = 0.244) | -0.177 | -0.166 | No |
| 4 | (33, 2, 3, 2) | 35/40 vs 36/40 | -0.025 | 1.204 (p = 0.114) | -0.134 | -0.117 | No |

(Pass rates: T passes a + b tasks, C passes a + c tasks.)

How to read case 2: even with exactly equal pass rates, 4 pairs of disagreement in 40 leaves the plausible loss at 11 points, so a 0.10 margin cannot be shown. At alpha = 0.025 case 1 also fails (lower bound -0.105). This is the arithmetic that makes small experiments inconclusive rather than negative.

Zero-discordance floor: with b = c = 0, non-inferiority at margin 0.10 needs n >= 25 (alpha 0.05) or n >= 35 (alpha 0.025); Tango's formula, my arithmetic for 0.025 (9 × 1.96² = 34.6).

### 3.7 Graded (continuous) outcomes

If the scorer yields a per-task score (for example the fraction of rubric lines met), the paired analysis is on the per-task difference, which Miller recommends: "We therefore recommend using the paired version of the standard error estimate wherever practicable", SE = sqrt( (1/(n-1)) Σ (s_diff,i - mean)² / n ); variance reduction depends on the correlation between models' per-question scores (a correlation of 0.5 gives about a one-third reduction in his example). arXiv 2411.00640, https://arxiv.org/html/2411.00640v1. PAGE READ (fetch-summarised). Caveats from that page: the sample-size formula is built on the Central Limit Theorem and "a large number of questions"; his worked example needs about 969 questions to detect 0.03 and he says new evals "should contain at least 1,000 questions". So with 20 to 40 tasks use a paired t interval or a paired bootstrap/permutation interval and check the shape of the differences.
COMPUTED, paired t test, margin 0.10 on the score scale, one-sided 0.05, true difference 0: SD of paired differences 0.10 gives n = 8; 0.15 gives 16; 0.20 gives 27; 0.25 gives 41; 0.30 gives 58 (one-sided 0.025: 10, 20, 34, 52, 73). Example: n = 30, mean difference -0.02, SD 0.15, SE 0.0274, one-sided 95% lower bound -0.0665, which passes a margin of 0.10. The SD of the paired differences is unknown until the pilot, and rubric scores are bounded and may be skewed. A graded score is much more efficient than pass/fail, but the margin then lives in rubric-score units and must be justified in those units.

---

## 4. Sequential looks at 20, 40, 60, 80, 100 pairs

### 4.1 Why correction is needed

Repeated significance testing on accumulating data inflates the type I error (Armitage, McPherson and Rowe 1969, cited in Lan and DeMets). Pocock (1977) proposed "an adjusted critical value, so that when standard significance tests are planned to be performed repeatedly for a fixed number of times, an overall significance level α will be achieved"; O'Brien and Fleming (1979) used a constant adjusted to achieve a fixed level with statistics whose variances grow with sample size; Lan and DeMets (1983) proposed spending a function α*(t) of information so that the number and timing of looks need not be fixed in advance. Lan and DeMets, Biometrika 70:659-663, https://eclass-b.uoa.gr/modules/document/file.php/MATH301/PracticalSession3/Lan_DeMets_1983.pdf. PAGE READ (raw, five page images). I did not read Pocock 1977, O'Brien-Fleming 1979 or Jennison and Turnbull; I rely on Lan and DeMets's description of them.

### 4.2 Spending functions (PAGE READ raw, Lan and DeMets section 3)

- α1*(t) = 2 - 2Φ(z_{α/2}/√t): O'Brien-Fleming type. "Since α1*(1/2) < 0.006 for α = 0.05, if α1*(t) is employed a clinical trial is unlikely to stop very early." They also note it "tends to introduce a boundary that can be very conservative at the beginning" and suggest capping boundaries at about 3.5.
- α2*(t) = α log{1 + (e-1)t}: Pocock type. "Since α2*(0.5) ≈ 0.62α, we spend 62% of the error probability by t = 1/2", with a "reduction in power".
- α3*(t) = αt: uniform spending.

### 4.3 Per-look thresholds for five equally spaced looks (20, 40, 60, 80, 100 pairs)

Boundaries are z values on a one-sided test. Lan and DeMets's Table 1 (PAGE READ raw) lists, for alpha = 0.025: O'Brien-Fleming 4.56, 3.23, 2.63, 2.28, 2.04; Pocock 2.41 at every look; α1* 4.90, 3.35, 2.68, 2.29, 2.03; α2* 2.44, 2.43, 2.41, 2.40, 2.39; α3* 2.58, 2.49, 2.41, 2.34, 2.28; and for alpha = 0.05: O'Brien-Fleming 3.92, 2.77, 2.26, 1.96, 1.75; Pocock 2.12; α1* 4.23, 2.89, 2.30, 1.96, 1.74; α2* 2.18, 2.14, 2.11, 2.09, 2.07; α3* 2.33, 2.22, 2.12, 2.03, 1.96.

My independent recomputation (COMPUTED, numerical integration; agrees with the table to two decimals):

| Rule | z at looks 20, 40, 60, 80, 100 | Nominal one-sided p per look |
|---|---|---|
| One-sided alpha 0.05, no correction | 1.645 each | 0.050 each |
| One-sided alpha 0.05, Pocock | 2.120 each | 0.0170 each |
| One-sided alpha 0.05, O'Brien-Fleming | 3.918, 2.770, 2.262, 1.959, 1.752 | 4.5e-5, 0.0028, 0.0118, 0.0251, 0.0399 |
| One-sided alpha 0.05, Lan-DeMets OBF-type spending | 4.230, 2.886, 2.298, 1.962, 1.740 | 1e-5, 0.0019, 0.0108, 0.0249, 0.0409 |
| One-sided alpha 0.05, Lan-DeMets Pocock-type spending | 2.178, 2.142, 2.112, 2.088, 2.070 | 0.0147, 0.0161, 0.0173, 0.0184, 0.0192 |
| One-sided alpha 0.025, no correction | 1.960 each | 0.025 each |
| One-sided alpha 0.025, Pocock | 2.415 each | 0.0079 each |
| One-sided alpha 0.025, O'Brien-Fleming | 4.562, 3.226, 2.634, 2.281, 2.040 | 2.5e-6, 6.3e-4, 0.0042, 0.0113, 0.0207 |
| One-sided alpha 0.025, Lan-DeMets OBF-type spending | 4.878, 3.360, 2.682, 2.292, 2.034 | 1e-6, 3.9e-4, 0.0037, 0.0110, 0.0210 |

Cumulative alpha spent by look, Lan-DeMets, alpha 0.05: OBF-type 0.00001, 0.0019, 0.0114, 0.0284, 0.05; Pocock-type 0.0148, 0.0262, 0.0354, 0.0432, 0.05. COMPUTED.

Naive peeking: using 1.645 at all five looks gives an overall one-sided type I error of 0.130 (alpha 0.025 with z = 1.96: 0.071). COMPUTED.

### 4.4 What it does to a paired binary non-inferiority test (COMPUTED, Monte Carlo 200,000 runs per cell, Tango Z at each look, margin 0.10)

Type I error, the true difference at the margin (D = -0.10), one-sided alpha 0.05, discordance 0.15, 0.30, 0.50:
- single look at n = 100: 0.048, 0.049, 0.050.
- naive repeated 1.645: 0.119, 0.129, 0.128.
- Pocock: 0.030, 0.045, 0.049 (conservative at low discordance because of discreteness).
- O'Brien-Fleming: 0.045, 0.048, 0.050.
At alpha 0.025 the naive rule gives 0.051 to 0.071, Pocock 0.011 to 0.025, O'Brien-Fleming 0.021 to 0.025.

Power at true D = 0, one-sided alpha 0.05, discordance 0.10 / 0.20 / 0.30 (probability of declaring non-inferiority at some look up to 100 pairs, and mean n used):
- single look at n = 100: 0.90, 0.71, 0.56.
- Pocock: 0.79 (mean n 71), 0.57 (78), 0.46 (82).
- O'Brien-Fleming: 0.89 (77), 0.68 (84), 0.54 (88).
- naive repeated looks (invalid): 0.93, 0.78, 0.67.

Reading (COMPUTED plus INFERENCE): O'Brien-Fleming costs 1 to 3 power points at n = 100 and rarely stops early for success; Pocock stops earlier more often but costs 11 to 13 points; naive peeking buys apparent power with invalid error control. Where the successes land, true D = 0, alpha 0.05, discordance 0.10 / 0.20 / 0.30:
- O'Brien-Fleming, share of runs declaring non-inferiority at 20, 40, 60, 80, 100 pairs: (0, 4.9, 32.7, 32.7, 18.3)%, (0, 3.8, 22.2, 24.2, 18.1)%, (0, 3.3, 15.6, 19.0, 16.3)%.
- Pocock: (3.1, 21.7, 24.9, 17.7, 11.7)%, (6.2, 16.5, 13.2, 12.1, 9.5)%, (6.5, 11.3, 9.7, 10.0, 8.2)%.

What an early success needs (COMPUTED, margin 0.10, with the incumbent winning no task alone, c = 0): at 20 pairs the Pocock bound (z = 2.12) is crossed from b = 3; at 40 pairs from b = 1; the O'Brien-Fleming bound at 40 pairs (z = 2.77) from b = 3, or b - c of at least 5 with c = 1 and at least 6 with c = 2; the O'Brien-Fleming bound at 20 pairs (z = 3.918) from b = 12. With perfect agreement (b = c = 0) the largest Z at n pairs is sqrt(nM/(1-M)), so success there needs n >= 9 z²: Pocock alpha 0.05 (z = 2.12) n >= 40.4, alpha 0.025 (z = 2.415) n >= 52.5; O'Brien-Fleming alpha 0.05, looks 1 to 5: n >= 138, 69, 46, 34.5, 27.6; alpha 0.025: 187, 94, 62, 47, 38. So a success at the early looks means the cheaper tier was observed clearly ahead of the incumbent, which is rare when the true difference is zero. INFERENCE: treat the 20- and 40-pair looks mainly as monitoring and futility looks (for example, stop and report "not shown" if the lower bound is already far below -M), and write that rule down before the run.

Small-sample caution: these boundaries assume an approximately normal statistic. My simulation shows the Tango statistic's type I error is controlled at the realistic discordance range even at n = 20 to 40 (section 3.2), so the normal-theory boundaries behaved acceptably here. I did not research exact group-sequential methods for binary pairs; Huang and Self (2012) describe a group-sequential design for paired equivalence, two-sided (PAGE READ fetch-summarised, abstract level). Bayesian and anytime-valid alternatives were not researched. NOT_ESTABLISHED.
Stopping early also tends to overstate the estimated effect size; I did not read a source for that and did not quantify it. NOT_ESTABLISHED.

---

## 5. Recommended minimal protocol (one vendor's tiers as answerers, another vendor's model as the only scorer)

Steps 1, 2, 3, 6 and 8 are the cheap ones; step 5 is the one that detects scorer bias toward a tier.

1. **Fix the question and the margin first.** Write down: the three tiers, which comparison is primary (cheap tier vs incumbent), the outcome (pass/fail rule built from rubric lines, or a graded score), the margin M in task terms, one-sided alpha (0.05 or the stricter 0.025), the analysis method, the number of tasks and any looks. Date it and store a hash before generating anything. (FDA: margin "prespecified", "fixed in advance"; Lakens.) Pre-register the middle tier as secondary, with Bonferroni or Holm if you want a decision on it. INFERENCE for the multiplicity advice.
2. **Check the rubric before the run** (section 2.3): evidence map per line, A/B/C classes, explicit credit for correct "not established", known-answer controls on 5 to 10 pilot tasks, two raters on the pilot, item analysis, freeze. Pilot tasks are excluded from the test.
3. **Blind and standardise the answers.** Strip tier labels, model self-references and signature formatting; normalise markdown and length where the task allows; assign anonymous IDs; shuffle the order in which answers reach the scorer. Keep the rubric, reference answers and scorer prompt out of the answerer's context. Score each answer in its own call, ideally one rubric line (or one criterion) per call (Autorubric reports this reduces criterion conflation; the essay-scoring audit found one-call sub-scores share a common impression, per-dimension calls halved it). Pin the scorer model identifier and decoding settings and log them with every score.
4. **Score with replication for stability, not validity.** Two or three scorer calls per answer at fixed settings, majority or mean; if the scorer compares answers, run both orders. Record a short evidence quote per verdict. Re-score a fixed anchor set (about 20 items) at the start and end of the run (essay-scoring audit: a paired 20-item monitor caught 4 of 5 shifts).
5. **Human audit, stratified by tier, blind to tier.** If the number of tasks is 20 to 40, have a human grade all answers for the primary pair (two tiers by n tasks), or at least a random half plus every answer where scorer replicates disagree. Compute per tier: scorer-vs-human agreement as κ, true positive rate and true negative rate, and mean leniency (scorer minus human). Then test whether the tiers differ: bootstrap the difference in Youden's J (ΔJ = J_tier1 - J_tier2) as in 2605.06939; a ΔJ interval that excludes zero is "a strong warning sign" there, and shared calibration across tiers should not be used. Power note (COMPUTED, two independent groups, two-sided 0.05, 80%): to detect a scorer-error rate of 10% vs 25% between tiers you need about 100 audited answers per tier; 10% vs 30% needs 62; 5% vs 25% needs 49; 10% vs 20% needs 199. A 30 to 60 per tier audit therefore catches only gross tier-specific bias; it cannot clear a subtle one. If a differential bias is found, use human grades as the primary outcome, or per-tier corrected estimates (Rogan-Gladen with per-tier sensitivity and specificity, Lee et al.).
6. **Cheap probes for tier-specific scorer bias** (INFERENCE, each is a published idea applied to this setting):
   - Length-adjusted analysis: regress the per-task score difference between tiers on the length difference (Dubois). If the tier gap shrinks to the margin's noise, length drives the score.
   - Known-defect twins: take answers from each tier, inject the same defect (a wrong dependency, an invented fact) and check whether detection rates differ by tier style. Zheng et al. warn that rewriting to another model's style without changing quality is hard, so inject a defect rather than restyle.
   - Counterfactual sensitivity: on the pilot, reverse an answer or a rubric criterion and check the verdict flips (Bagaria et al. found small judges often did not flip).
   - Wording robustness: re-score a subset with a reworded rubric preamble and relabelled score names; the tier conclusion should not change (Zheng "rename"; the 2506.22316 label and order effects).
   - A second scorer from a third family on a random 20 to 30% subset, with κ by tier. Disagreement concentrated on one tier is a flag. If the second scorer is from the answerers' vendor, treat its tier preferences with the self-preference caveat of section 1.3.
7. **Analyse paired, per task.** Primary: the number of tasks in each of the four cells, the Tango score lower bound at the pre-registered alpha compared with -M, and the exact unconditional p-value as a small-n check. Do not use the Wald/McNemar-type statistic or the exact conditional McNemar test for the non-inferiority claim. Report n, b, c, discordance, both pass rates, the interval, and a leave-one-task-out check. If the outcome is graded, use the paired t or paired bootstrap interval on per-task differences. Cluster on task if you also analyse at rubric-line level. Do not change M, alpha, the pass rule or the rubric after seeing the data.
8. **Sequential rule if you take looks.** Use an O'Brien-Fleming-type spending function at planned looks. Remember that at M = 0.10 the early looks almost never declare success (section 4.4); use them as monitoring and futility looks, with the futility rule written down in advance. If the result is inconclusive at the last planned look, report the interval and say "not shown", not "equivalent".
9. **Decision.** Adopt the cheaper tier only if (i) the lower bound exceeds -M at the pre-registered alpha, (ii) the human-audit bias test (step 5) shows no tier-differential scorer behaviour, and (iii) the anchor re-scoring shows no scorer drift. Otherwise the answer is "not established", and the sample-size table in section 3.5 tells you how many tasks it would take.

Cost to keep in view (INFERENCE): the main numbers to decide on early are M and the pass rule. If a 0.10 margin on pass/fail is firm, plan on 80 to 250 tasks depending on discordance (section 3.5); if only 20 to 40 tasks are available, either widen M to 0.15 to 0.20, use a graded outcome with a defensible margin in score units, or accept that the experiment can only rule out large losses.

---

## 6. What I could not establish

- **A published answerability check for rubric lines.** No source found that defines how to confirm every rubric line is answerable from the answerer's inputs. The closest items are the sufficient-context definition and autorater (about question answering over context, read raw), Autorubric's CANNOT_ASSESS strategies (judge-side), and criteria drift. Section 2.3 is my synthesis.
- **Cross-vendor, cross-tier scorer bias sizes.** No source measures a judge from one vendor favouring one tier of another vendor's models. The measured self-preference numbers are for judges grading their own family. Whether style or perplexity differences between tiers of one vendor produce a measurable effect on a third-party judge is unmeasured in what I read.
- **Whether showing the rubric (or key) to the answerer inflates scores.** No controlled study found. The nearest is evaluation-secret leakage in nugget-based RAG evaluation (+42% to +65% nugget recall from knowing gold nuggets), a different setting.
- **Judge leniency drift within a single run** and for pass/fail rubric lines. The only drift sizes found are for essay scoring on 0 to 1000 or 0 to 10 scales (single-author preprint) and for GPT-4 versions on a task in 2023 (Chen et al.).
- **Position bias for pointwise rubric scoring with frontier judges.** The position-bias sizes are pairwise; the pointwise rubric-order and label effects were measured on small and mid-size open models (Qwen3-8B and 32B, DeepSeek-V3) and GPT-4o, not on the scorer you will use.
- **The 2026 preprints.** 2608.29517, 2609.02942, 2605.06939 are recent, not peer reviewed as far as I can tell (2511.21140 is in ICML 2026 proceedings). A "Reliability without Validity" preprint (arXiv 2606.19544) returned 404 on fetch and appears here only as a search snippet; I did not use its numbers.
- **Primary statistical sources not read:** Nam (1997) and Liu et al. (2002) for paired non-inferiority sample size (abstract-level descriptions only); Lu and Bean (1995); Fagerland et al. (2014) full text (abstract-level only); Lloyd and Moldovan (2008) and Sidik (2002) (snippets only); ICH E9 and E10 (cited by the FDA guidance, not read); the CONSORT non-inferiority extension; Pocock (1977), O'Brien and Fleming (1979), Jennison and Turnbull. The sample-size table is my own exact enumeration, not copied from those papers.
- **Plausible discordance for planning tasks.** No source gives it for these tasks. The 0.10 to 0.35 range comes from my formula plus a correlation range quoted for frontier model scores on evals.
- **Early-stopping bias in the estimated effect, Bayesian and anytime-valid designs, and exact group-sequential methods for binary pairs.** Not researched or only touched at abstract level.
- **How many audited answers per tier are enough for a subtle scorer bias.** Section 5, step 5 gives the two-group arithmetic only; there is no published guidance for this specific design. A paired design on shared tasks would need fewer; I did not compute it because it depends on the unknown correlation.

---

## Source list with read status

Read raw (page images or extracted text):
- Tango 1998, https://www.site.uottawa.ca/~nat/Courses/csi5388/Tango.paired.pdf
- Lan and DeMets 1983, https://eclass-b.uoa.gr/modules/document/file.php/MATH301/PracticalSession3/Lan_DeMets_1983.pdf
- FDA 2016 non-inferiority guidance, https://www.fda.gov/downloads/Drugs/Guidances/UCM202140.pdf
- Zheng et al. 2023, https://arxiv.org/pdf/2306.05685v4 (tables and passages verified)
- Joren et al. 2025 (sufficient context), https://arxiv.org/pdf/2411.06037
- Lee et al. (2511.21140), https://arxiv.org/pdf/2511.21140 (abstract and introduction, section 6 opening)
- Sunkavalli (2608.29517), https://arxiv.org/pdf/2608.29517 (abstract, notes for practice, introduction)
- Bagaria et al. (2609.02942), https://arxiv.org/pdf/2609.02942 (abstract, sections 4 to 5, tables)

Read via fetch summary:
- Wang et al. 2305.17926; Shi et al. 2406.07791; Ye et al. 2410.02736; Wataoka et al. 2410.21819; Panickssery et al. 2404.13076 (abstract); Dubois et al. 2404.04475; arXiv 2506.22316; arXiv 2601.13227; arXiv 2605.06939; Autorubric 2603.00077; Shankar et al. 2404.12272 (abstract page); Chen et al. 2307.09009 (abstract); Miller 2411.00640; Anthropic statistical evals post; Husain LLM-judge post; Yan LLM-evaluators post; Fagerland et al. 2013 (PMC3716987); Li, Liu, Goldberg 2011 (PMC3132212); Huang and Self 2012 (PMC3481840); Lakens (PMC5502906); ratesci vignette and pairbinci page; Moodle item-analysis page.

Snippet only (not read as pages): Lloyd and Moldovan 2008; Sidik 2002; Fagerland et al. 2014; Liu et al. 2002; arXiv 2305.19526 cut-offs; the CONSORT non-inferiority extension; arXiv 2606.19544.

Scripts and raw outputs used for every COMPUTED item are in `/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/work/`.
