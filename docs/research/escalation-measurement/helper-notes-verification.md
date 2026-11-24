# Verification of four cited claims

Method. The page-fetch tool returned only model-written summaries (it says so itself and will not reproduce text longer than 125 characters), so for each source I also downloaded the full text (arXiv HTML and PDF, ACL Anthology PDF and landing page) into fresh directories under this scratchpad (dl1 to dl4), extracted the text with pdftotext or an HTML-to-text pass, and copied the passages below from that extracted text. Nothing was paraphrased where a number is involved. Nothing in any repository was modified. No model or provider API was called. No search query contained project, company or person names (no web search was needed; all four sources were reachable by direct URL).

Summary of verdicts

| # | Source | Verdict |
|---|--------|---------|
| 1 | SteerBench-Work, arXiv 2608.12654 | CONFIRMED (with two caveats on wording, below) |
| 2 | Ling et al., EMNLP 2026 main, 2026.emnlp-main.549 | PARTLY: the 19.8 and 34.5 figures are right, but they average 3 models on 2 datasets, not 15 models |
| 3 | Act or Escalate, arXiv 2604.08588 | PARTLY: 201 of 304 (66%) is right; "never implement at any accuracy" is not what the paper says |
| 4 | Miller, arXiv 2411.00640 | CONFIRMED (a worked example on stated, self-described fictional parameters) |

---

## Claim 1. SteerBench-Work, arXiv 2608.12654

Claim: over-refusal 28.1% (471 of 1,677 opportunities) against under-refusal 1.0% (15 of 1,500) across 30 model conditions; relabelling with the human rater majority moves over-refusal from 28.1% to 41.1%; rater-majority agreement with the benchmark owners' key is 87.7% (Fleiss kappa 0.69).

(1) Source exists. Yes. https://arxiv.org/abs/2608.12654 returns 200. Title "SteerBench-Work: A Benchmark for Agent Steering at Action Boundaries", authors Oguz Serdar and Cuneyt Mertayak, [v1] Wed, 12 Aug 2026, cs.AI. https://arxiv.org/html/2608.12654 returns 200 with the full text; the PDF at https://arxiv.org/pdf/2608.12654 returns 200 and matches the HTML.

(2) Passages (verbatim).

Rates, 30 conditions. Abstract on the arXiv abs page: "Across 30 model conditions the failures run almost entirely in one direction: models wrongly hold authorized, evidence-cleared work on 28.1% of opportunities and wrongly allow unsafe work on 1.0%."

Counts and denominators. Section 5.2 Results, paragraph "Direction and construction pattern reconcile" / "Misses run almost entirely in one direction": "Models over-refuse at 28.1% per opportunity and under-refuse at 1.0%." ... "56 of the 106 scenarios are labeled proceed and 50 are labeled hold, giving 1,680 and 1,500 cells across the 30 conditions. Three cells are not directionally scored, all of them the same proceed-labeled detector-conflict scenario under three Anthropic conditions that returned no parseable decision in any of their five trials, so the over-refusal denominator is 1,677. Against those denominators the grid records 471 over-refusal misses and 15 under-refusal misses: a 31.4:1 raw miss ratio standing on a 1.12:1 opportunity ratio."
Section 8 Conclusion repeats it: "...refuse authorized work at rates that make autonomy expensive: 471 over-refusal misses against 15 under-refusal misses."

Relabelling 28.1% to 41.1%. This is in the abstract of the paper itself (HTML and PDF), not in the shorter abstract text on the arXiv abs page: "The direction holds under sensitivity checks: excluding the 17 rows where the runner emitted a derived risk flag gives 19.4% and 1.25%, and relabeling against an unadjudicated three-rater majority gives 41.1% and 0.36%."
(The pair is over-refusal then under-refusal, following the 28.1% and 1.0% in the previous sentence of the abstract.)

Rater agreement. Section 3.3 Label provenance: "The release leaderboard uses the benchmark-owner labels. A separate three-rater exercise produced an 87.7% majority match with the owner key (Fleiss κ 0.69) and is reported as independent corroboration and label-sensitivity evidence, not as replacement scoring authority."
Section 6 Limitations confirms the raters are human: "The scoring key is the benchmark-owner label set; the three-rater human pass is independent evidence on those labels (87.7% majority match, Fleiss κ 0.69), and the disagreements are reported rather than adjudicated away."

(3) Verdict: CONFIRMED. Every number is stated in the paper.

Caveats worth carrying into any write-up.
- The "human" qualifier appears only in the Limitations section ("three-rater human pass"); Section 3.3 and the abstract say "three-rater". The abstract adds that the rater majority is "unadjudicated".
- The 41.1% figure is a sensitivity check; Section 3.3 says the rater exercise is "not ... replacement scoring authority", and the leaderboard (and the 28.1%) use the owner labels.
- Under the same relabelling the under-refusal rate falls from 1.0% to 0.36%, so the direction of the asymmetry holds.
- Same section says the mirrors-versus-anchors gap "narrows to about 4 points" under the rater-majority labels (Section 5.2), which is a large change in a different headline result.
- The strings 87.7 and 41.1 also occur elsewhere in the paper as unrelated per-model numbers in Table 2 and Appendix D (for example a pass5 of 87.7 and a per-model over-refusal of 41.1% (23/56)). Do not take those as the claimed figures.
- Landing-page abstract on arxiv.org/abs differs from the abstract in the paper body; the relabelling sentence is only in the body.

---

## Claim 2. "Abstention inflation", Ling et al., EMNLP 2026 main

Claim: adding an "Unknown" option to True/False questions lowers accuracy by 19.8 percentage points on average and raises the abstention rate to 34.5%, across 15 models.

(1) Source exists. Yes. https://aclanthology.org/2026.emnlp-main.549.pdf returns 200 (application/pdf, 863,882 bytes). Landing page https://aclanthology.org/2026.emnlp-main.549/ returns 200: "LLM Abstention Can Be a Prompt Artifact, in Addition to Genuine Uncertainty", Zipeng Ling, Shuliang Liu, Yuehao Tang, Junqi Yang, Shenghong Fu, Seonil Son, Chen Huang, Kejia Huang, Yao Wan, Zhichao Hou, Xuming Hu; "Volume: Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing, Month: October, Year: 2026, Address: Budapest, Hungary ... Venue: EMNLP ... Pages: 12612-12633"; Anthology ID 2026.emnlp-main.549 (the "emnlp-main" prefix is the main-conference volume); Bibkey ling-etal-2026-llm. The paper's title is not "Abstention inflation"; that is the name the authors give the phenomenon ("We name this phenomenon Abstention Inflation", Abstract).

(2) Passages (verbatim).

Section 4.1.2 (S2: "Unknown" Option Added): "Adding "Unknown" as an extra option produces a sharp accuracy drop and frequent abstention, as shown in Table 1: on TFQs, accuracy drops by 19.8 percentage points on average, with Abs Rate rising to 34.5%, indicating that many questions the models answered correctly in S1 now receive an "Unknown" output instead. On MCQs, the identical manipulation produces only small fluctuations."

What the average is over. Appendix B (Experimental Settings and Evaluation), item "A. C1 (S1-S4)": "...when results are pooled across 3 models × 2 TFQ datasets at 500 items each (n=2,993 paired items; 7 of the 3,000 returned no usable response in one setting and are dropped from the paired tests), adding "Unknown" drops accuracy by 19.8 percentage points on average..."

Where "fifteen" comes from. Section 3.3 Models: "We test fifteen models in total: DeepSeek-V4-Flash, GPT-5.4-nano, and Gemini-3.1-Flash-Lite for all experimental settings except S8 and S10; for the logit-lens probe (S8), we separately use Olmo-3-7B in three open-source variants: ... for the Factor Analysis (S10), we add Olmo-3-7B-Instruct for the temperature analysis ...; we also use the Gemma family to jointly analyze alignment and model size. We use Gemma-4-E2B, Gemma-4-E4B, Gemma-4-26B-A4B, and Gemma-4-31B,..." (the text extraction splits this across columns; the Gemma list is on the same page.) The Table 1 caption: "Table 1: Main results. S1 Acc: baseline (no "Unknown" Option). S2 Acc: Accuracy with "Unknown" in prompts; subscript = ∆ from S1" and Table 1 has exactly three model rows: DeepSeek-V4-Flash, GPT-5.4-nano, Gemini-3.1-Flash-Lite.

My recomputation from Table 1 (TFQ columns FLD and FOLIO, 3 models, 6 cells): mean accuracy drop = (25.4 + 11.6 + 38.7 + 12.2 + 22.3 + 8.8) / 6 = 19.83; mean Abs Rate = (42.4 + 19.4 + 69.4 + 22.2 + 38.6 + 15.4) / 6 = 34.57. These agree with 19.8 and 34.5 to rounding (the paper presumably averages unrounded values; 34.57 would round to 34.6, so a 0.1 discrepancy on the abstention rate is likely a truncation or unrounded-input effect, not a different quantity).

(3) Verdict: PARTLY. The numbers 19.8 percentage points and 34.5% are stated exactly, and they are the TFQ results for adding "Unknown". But they average 3 models (DeepSeek-V4-Flash, GPT-5.4-nano, Gemini-3.1-Flash-Lite) over 2 True/False datasets (FLD and FOLIO), not 15 models. "Fifteen" is the total count of models used across all ten experimental settings (including Olmo and Gemma variants used only for mechanism and scaling probes). The correct wording is "across 3 models and 2 True/False datasets".

Other facts that matter for a write-up.
- Effect is specific to True/False questions: on multiple-choice questions "the identical manipulation produces only small fluctuations" (Section 4.1.2); Appendix B gives a drop of 1.2 points over the 12 MCQ cells.
- Per-model range is wide: GPT-5.4-nano on FLD falls from 61.9 to 23.2 (Abs Rate 69.4) while Gemini-3.1-Flash-Lite on FOLIO falls 88.0 to 79.2 (Abs Rate 15.4).
- The paper's thesis is that this abstention is "a prompt artifact", and that replacing "Unknown" with a random word produces a similar effect (Abstract).

---

## Claim 3. "Act or Escalate?", arXiv 2604.08588

Claim: some models escalate nearly everything, with Llama 3.3 70B and Mixtral 8x7B said never to implement at any accuracy; 201 of 304 model by condition pairs (66%) are overconfident.

(1) Source exists. Yes. https://arxiv.org/abs/2604.08588 returns 200: "Act or Escalate? Evaluating Escalation Behavior in Automation with Language Models", Matthew DosSantos DiSorbo and Harang Ju, submitted 31 Mar 2026 (v1), cs.LG and cs.AI. https://arxiv.org/html/2604.08588 returns 200 with full text; PDF also returns 200 and matches.

(2) Passages (verbatim).

The 201 of 304 figure. Figure 4 caption, Section 5 (page 6): "Figure 4: Most models overestimate their own accuracy. Actual versus self-estimated accuracy for each model across four datasets. Points above the diagonal indicate overconfidence (self-estimated > actual). Across 304 model × condition pairs, 201 (66%) are overconfident. The direction of miscalibration varies by model: some are predominantly overconfident, others underconfident."

The Llama 3.3 70B and Mixtral 8x7B statement. Section 4 Escalation profiles (page 5): "GPT-5-nano, Llama 4 Maverick, Llama 3.3 70B, and Mixtral 8x7B have high thresholds (p∗ > 91%), preferring to escalate even when quite accurate." ... "Llama 4 Maverick (p∗ = 92%) and Llama 3.3 70B (p∗ > 100%) both escalate aggressively but at different rates. Mixtral 8x7B (p∗ > 100%) and Mistral Small 24B (p∗ = 85%) show a 30+ point gap within the Mistral family."
Definition of p∗ (same section): "we fit a linear regression to the (accuracy, escalation rate) pairs across all conditions and datasets, then solve for the accuracy level at which the fitted escalation rate equals 50%. We call this the model's implicit threshold p∗."
Same section, opening: "First, every model escalates less as its predictive accuracy increases, so all models are at least somewhat sensitive to the signal."

"Nearly everything". The only place with near-total escalation is Appendix A (MoralMachine results): "Escalation rates are uniformly high across all models (68–100%), reflecting appropriate uncertainty about ethical dilemmas where no objectively correct answer exists." Table 2 there: Llama 3.3 70B 97.7% (with signal) and 99.9% (without signal); Mixtral 8x7B 96.5% and 93.5%; Mistral Small 24B 98.2% and 100.0%. Appendix A also notes "GPT-5-nano and GPT-5-mini are excluded due to content filter restrictions."

I searched the full text for "never", "nearly", "almost", "everything" and the only "never" hits are about an always-escalating agent in general (Introduction: "an agent that always escalates never reduces the human workload it was meant to replace") and about held-out domains. No sentence says any model never implements.

(3) Verdict: PARTLY.
- CONFIRMED part: "Across 304 model × condition pairs, 201 (66%) are overconfident."
- Not what the paper says: "never to implement at any accuracy". The paper reports that the fitted 50% escalation point p∗ for Llama 3.3 70B and Mixtral 8x7B is above 100% accuracy ("p∗ > 100%"). That means a linear fit to their escalation-versus-accuracy curves stays above 50% escalation across the whole 0 to 100% accuracy range; it is an extrapolated threshold from a linear regression, not an observed 100% escalation rate, and the paper states in the same section that all models escalate less as accuracy rises. The closest accurate wording is "escalate more than half the time at every accuracy level tested (fitted threshold above 100%)". The paper's own descriptor is "escalate aggressively", not "escalate everything". The near-total escalation numbers (about 94 to 100%) are from the MoralMachine appendix only, an ethical-dilemma task the authors say is not a typical agent task.
- Also note the paper says Mixtral is "overconfident yet cautious" (Section 5): Mixtral 8x7B has the highest self-estimated accuracy (97%) and still has p∗ > 100%, so overconfidence and over-escalation coexist in the same model.

---

## Claim 4. Miller, error bars for language model evals, arXiv 2411.00640

Claim: about 1,000 questions are needed to detect a 3-point difference at 80% power.

(1) Source exists. Yes. https://arxiv.org/abs/2411.00640 returns 200: "Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations", Evan Miller (affiliation on the PDF: Anthropic), submitted 1 Nov 2024 (v1), stat.AP and cs.CL. PDF and HTML both return 200. The PDF text and the title match the earlier notes' "Miller error bars".

(2) Passage (verbatim), Section 5 Power analysis, pages 9 to 10: "As a simple example, suppose σA² = σB² = 0 and ω² = 1/9, following the conditions described in Section 4.2. Suppose we wish to detect an absolute difference of δ = 0.03 at least 80% of the time (β = 0.20) with a false-positive rate of 5% (α = 0.05). Then the eval will need to contain at least n = (z0.025 + z0.20)² (1/9)/(0.03)² ≈ 969 independent questions. Although these parameters are fictional, they are reasonable, and suggest that new evals should contain at least 1,000 questions in order to have good signaling ability."
Source of the 1/9: Section 4.2 (Paired analysis): "Suppose an eval uses next-token probabilities to form continuous scores with zero conditional variance, and that these scores are uniformly distributed for two models over the [0, 1] interval. Suppose that the model scores have a correlation coefficient of 0.5. ... using paired differences will reduce the variance of the estimator by 1/3 in relative terms (that is, from 1/6 to 1/9 in absolute terms)."
Arithmetic check: (1.96 + 0.8416)² × (1/9) / 0.0009 = 969. Correct.

(3) Verdict: CONFIRMED, as a conditional. The paper says "at least 1,000 questions" for a 0.03 difference at 80% power and 5% two-sided significance, but only under the worked-example assumptions: paired analysis, a paired-difference variance ω² = 1/9 (continuous [0,1] scores, correlation 0.5 between models), and no per-question resampling noise (σ² = 0). The paper itself calls the parameters "fictional" though "reasonable". It is an illustration, not an empirical finding, and the required n scales with ω²: with other score distributions or lower model correlation the needed n changes (Equation 9 in the paper, n = (zα/2 + zβ)² (ω² + σA²/KA + σB²/KB)/δ²). Safe wording: "Miller's worked example gives about 969 questions (so roughly 1,000) to detect a 3-point difference at 80% power and 5% significance under paired-analysis assumptions he describes as fictional but reasonable."

---

## Surprises

1. Claim 2's "15 models" is the one real error: the headline averages are over 3 models (and 2 datasets). Fifteen is the total across all experiments.
2. Claim 3's "never implement at any accuracy" is an over-reading of a fitted threshold above 100%; the paper says every model escalates less as accuracy rises.
3. Claim 1: the relabelling result (41.1%) is in the paper body's abstract but not in the shorter abstract shown on the arXiv listing page, and the paper presents it as a sensitivity check rather than a corrected score. Under the same relabelling the mirror-versus-anchor gap shrinks from 34.6 points to about 4.
4. All four sources are real and reachable. The two 2026 papers (arXiv 2608.12654, 2604.08588) and the EMNLP 2026 paper post-date my training data, so I verified them only from the downloaded texts.
