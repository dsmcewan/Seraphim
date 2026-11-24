# How to measure whether a cheaper model knows WHEN TO HAND OFF (escalation / deferral / abstention)

Research notes. Date of research: 2026-11-24. No repository touched, no model/provider API called, no "findings-*" path opened.
Searches used only generic terms (learning to defer, cascades, selective prediction, abstention, prompt injection, escalation, etc.). Paper and benchmark names below are published artifacts that those generic searches surfaced; I then looked them up by URL. No project, company or person names from the requester were sent anywhere.

## Provenance tags used on every claim

- PAGE READ (full text): I downloaded the PDF and extracted the text myself (pdftotext), then read the passages. Applies to: Miller error-bars paper, the EMNLP-2026 abstention-inflation paper, OpenAI's agent guide.
- PAGE READ (summarised): I fetched the page; the fetch tool returns a small-model summary, not raw text. Quotes marked "quote" came back in quotation marks but I could not byte-verify them; spot-check before citing in anything formal. Where the fetch reported that only the first ~100,000 characters were covered, I say so.
- ABSTRACT PAGE ONLY: I read the arXiv abstract page, not the paper body.
- SNIPPET ONLY: appeared only in a web-search result summary; I did not read the page.
- DERIVED: my own arithmetic or inference, not from a source. Calculation script: /tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/research-escalation/calc/ci.py
- BACKGROUND: from my own prior knowledge, not checked against a page in this session.

Many 2026 arXiv items are recent preprints; I did not establish peer-review status for most of them. Several are vendor-authored (flagged where I noticed).

---

## 1. Established framings, their names, headline metrics, data needed

### 1a. Reject option / selective prediction / selective classification
- Idea: a predictor may decline on some inputs; trade accuracy on what it answers against how many it answers.
- Sources:
  - Geifman and El-Yaniv, "Selective Classification for Deep Neural Networks", arXiv 1705.08500 (23 May 2017). https://arxiv.org/abs/1705.08500 . ABSTRACT PAGE ONLY. Reports a guaranteed 2% top-5 error on ImageNet "with almost 60% test coverage" (their abstract's example).
  - Hendrickx et al., "Machine Learning with a Reject Option: A survey", arXiv 2107.11277. https://arxiv.org/html/2107.11277v3 . PAGE READ (summarised; first 100,000 of 170,218 chars). Venue (Machine Learning journal, 2024) is BACKGROUND/SNIPPET.
  - Kamath, Jia, Liang, "Selective Question Answering under Domain Shift", ACL 2020, arXiv 2006.09462. https://arxiv.org/abs/2006.09462 . ABSTRACT PAGE ONLY. Softmax-abstention is poor because the model is "overconfident on out-of-domain inputs"; a trained calibrator answers 56% of questions at 80% accuracy vs 48% for the softmax baseline.
- Headline metrics (Hendrickx survey, PAGE READ summarised):
  - Confusion matrix of rejector decision x predictor-correct: TA, FA, FR, TR. Accuracy on accepted A = TA/(TA+FA); coverage = (TA+FA)/N; rejection rate = 1 - coverage.
  - Fixed-rejection-rate families: prediction quality PQ (e.g. TA/(TA+FA)), rejection quality RQ, combined quality CQ (e.g. (TA+TR)/N).
  - Trade-off curves: Accuracy-Reject Curve and its area (AURC).
  - Cost function: costs for correct (Cc), error (Ce), reject (Cr), with Cc < Cr < Ce, usually normalised Cc=0, Ce=1; constraint "it must be lower than a random predictor's average cost". Drawback quoted in summary: the user must set costs from domain knowledge and "different costs can change how models rank".
  - Survey's own statement on scope: it will "review and categorize strategies to evaluate a model's predictive and rejective quality" (ABSTRACT PAGE).
- Data needed: ground-truth correctness of the predictor on every item, including rejected ones (for RQ/CQ/ARC); a continuous confidence or threshold to sweep the curve; for the cost-based version only the decisions, correctness and the chosen costs.
- LLM-flavoured selective metrics: Effective Reliability Phi_c (Whitehead et al. 2022, VQA, arXiv 2204.13631, https://arxiv.org/html/2204.13631 , PAGE READ summarised). Quote: "Coverage is the portion of questions that the model opted to answer". Score per item = +Acc(x) if answered and right, -c if answered and wrong, 0 if abstained. Quote: Phi_c "can be evaluated for any model, even those which do not incorporate the option to abstain". c is "the cost for answering incorrectly", set per deployment.

### 1b. Know what you don't know / unanswerable-question detection / abstention in LLMs
- Rajpurkar, Jia, Liang, "Know What You Don't Know: Unanswerable Questions for SQuAD", ACL 2018, arXiv 1806.03822. https://arxiv.org/abs/1806.03822 . ABSTRACT PAGE ONLY. 50,000+ unanswerable questions written to look like answerable ones; a strong system drops from F1 86% (SQuAD 1.1) to 66% (SQuAD 2.0). Lesson: unanswerables must look like answerables or the task is trivial.
- Kadavath et al. (Anthropic), "Language Models (Mostly) Know What They Know", arXiv 2207.05221. https://arxiv.org/html/2207.05221 . PAGE READ (summarised; first 100,000 of 139,623 chars).
  - P(True): model's probability that its own sample is correct; needs token probabilities. P(IK) ("I know"): a trained value head; needs fine-tuning and labels. 52B P(IK) AUROC 0.864 in-distribution; out-of-distribution much weaker (0.606 on one task when trained on TriviaQA only).
  - Metrics: calibration charts, ECE, RMS calibration error, AUROC, Brier score, conditional accuracy.
  - Format effect (summary): replacing an option with "none of the above" "reduces accuracy and calibration significantly".
- Yin et al., "Do Large Language Models Know What They Don't Know?" (SelfAware), Findings of ACL 2023, arXiv 2305.18153. https://arxiv.org/abs/2305.18153 . ABSTRACT PAGE ONLY: 20 LLMs, "a considerable gap between the capabilities of these models and human proficiency".
- Wen et al., "Know Your Limits: A Survey of Abstention in Large Language Models", TACL 2025, arXiv 2407.18418. https://arxiv.org/html/2407.18418v3 . PAGE READ (summarised; first 100,000 of 135,654 chars). Section 4.2 metric list is in section 2 below. It frames abstention from three perspectives: the query, the model, and human values.
- Kirichenko et al. (FAIR at Meta), "AbstentionBench: Reasoning LLMs Fail on Unanswerable Questions", NeurIPS 2025 (Datasets and Benchmarks), arXiv 2506.09038 (June 2025). https://arxiv.org/html/2506.09038 . PAGE READ (summarised; first 100,000 of 157,938 chars). 20 datasets, 35k+ unanswerable questions, six scenarios (answer unknown, false premise, stale, subjective, underspecified context, underspecified intent). Main metric is abstention recall; precision and F1 also reported but "models generally have high precision". Abstention judged by an LLM judge (Llama 3.1 8B Instruct) that reached 88% accuracy on a hand-annotated sample. Quote: "abstention is an unsolved problem, and one where scaling models is of little use." Reasoning fine-tuning degrades abstention "by 24% on average".
- R-Tuning (refusal-aware instruction tuning), NAACL 2024, arXiv 2311.09677. https://arxiv.org/abs/2311.09677 . ABSTRACT PAGE ONLY; metric details not read.

### 1c. Learning to defer (L2D)
- Madras, Pitassi, Zemel, "Predict Responsibly: Improving Fairness and Accuracy by Learning to Defer", NeurIPS 2018, arXiv 1711.06664. https://arxiv.org/abs/1711.06664 . ABSTRACT PAGE ONLY. Two-stage system: model may say "Pass" and send the decision to an external decision-maker; evaluated on accuracy and fairness of the combined system.
- Mozannar and Sontag, "Consistent Estimators for Learning to Defer to an Expert", ICML 2020, arXiv 2006.01862. Read via https://ar5iv.labs.arxiv.org/html/2006.01862 . PAGE READ (summarised; first 100,000 of 147,743 chars). System loss = classifier loss when it predicts, expert loss (+ optional deferral cost) when it defers: L(h,r) = E[ l(x,y,h(x))*1{r(x)=0} + l_exp(x,y,m)*1{r(x)=1} ]. Training data are tuples (x, y, m) where m is the expert's own decision on each example. Evaluation: system accuracy of classifier+expert, coverage ("fraction of examples where algorithm predicts"), and classifier accuracy on non-deferred examples.
- Mozannar et al., "Who Should Predict? Exact Algorithms For Learning to Defer to Humans", AISTATS 2023, arXiv 2301.06197. https://arxiv.org/abs/2301.06197 (title confirmed on abstract page); benchmark details from https://ar5iv.labs.arxiv.org/html/2301.06197 PAGE READ (summarised). Accuracy-vs-coverage plots, operating-point tables, 70-10-20 splits, 5 trials. Finding useful here: "peak accuracy often occurs at intermediate coverage rather than at the extremes" (summary wording) and some human-AI teams beat both human and classifier alone. Note: an early web-search snippet mislabelled this paper as a "benchmarking" paper; the page itself is an algorithms paper.
- Fanconi and van der Schaar, "Cascaded Language Models for Cost-effective Human-AI Decision-Making", arXiv 2506.11887 (June 2025, v3 Oct 2025). https://arxiv.org/abs/2506.11887 . ABSTRACT PAGE ONLY. Three tiers: base model, larger model that regenerates when needed, human expert when the cascade abstains; deferral policy (confidence-based) plus abstention policy; reports accuracy and cost on ARC, MMLU, MedQA, MedMCQA. Closest published analogue to a three-tier setup.

### 1d. Model cascades and confidence-based routing
- Chen, Zaharia, Zou, "FrugalGPT", arXiv 2305.05176. Abstract https://arxiv.org/abs/2305.05176 ; method via https://ar5iv.labs.arxiv.org/html/2305.05176 . PAGE READ (summarised). Cascade: try cheap model first, stop at the first answer a "generation scoring function" rates reliable above a per-model threshold. Scorer: input = query + answer, output = score in [0,1], trained as a regression to "learn whether a generation is correct" (DistilBERT in the case study); thresholds chosen by constrained optimisation under a cost budget. Headline: "match the performance of the best individual LLM (e.g. GPT-4) with up to 98% cost reduction" and "improve the accuracy over GPT-4 by 4% with the same cost" (abstract). Caveats from the page: needs labelled examples to train scorer; train and test distributions must be similar; 3 datasets only, March-2023 prices.
- Gupta et al., "Language Model Cascades: Token-level uncertainty and beyond", ICLR 2024, arXiv 2404.10136. https://arxiv.org/html/2404.10136v1 . PAGE READ (summarised; first 100,000 of 124,297 chars). Deferral curve = quality vs deferral rate as the threshold is swept; AUC-DF as scalar summary; cost = small model cost + deferral rate x large model cost. Simple sequence-level confidence is length-biased (quote: "one tends to defer longer predictions, regardless of quality"); learned deferral rules on token-probability quantiles do better. Example: TriviaQA, Chow-Sum AUC-DF 0.073 (-13.09% vs random) vs best learned rule 0.100 (+19.56%).
- Ong et al., "RouteLLM", arXiv 2406.18665. https://arxiv.org/html/2406.18665 . PAGE READ (summarised). Metrics: cost = share of calls to the strong model; PGR (performance gap recovered) = (r(router) - r(weak)) / (r(strong) - r(weak)); CPT(x%) = minimum share of strong-model calls to reach PGR of x%; APGR = area under PGR-vs-call-share curve. The router needs a win-prediction model P(strong wins | query), trained on preference data, not the model's own confidence. Headline: MT-Bench CPT(50%) 13.40% vs 49.03% random.
- Dekoninck et al., "A Unified Approach to Routing and Cascading for LLMs", arXiv 2410.10347 (v5 Oct 2026). https://arxiv.org/abs/2410.10347 . ABSTRACT PAGE ONLY: "good quality estimators" are the critical factor.
- Hu et al., RouterBench, arXiv 2403.12031. https://arxiv.org/abs/2403.12031 . ABSTRACT PAGE ONLY (405k+ inference outcomes); its metrics were NOT read.
- Semantic-agreement cascades, EMNLP 2025 Industry, arXiv 2509.21837. https://arxiv.org/abs/2509.21837 . ABSTRACT PAGE ONLY. Deferral signal = agreement in meaning among several outputs; "requires no model internals" (so no logprobs); reports matching target-model quality at about 40% of cost (authors' claim).
- Xiong et al., "Can LLMs Express Their Uncertainty?", ICLR 2024, arXiv 2306.13063. https://arxiv.org/abs/2306.13063 . ABSTRACT PAGE ONLY. Black-box verbalised confidence is overconfident; failure-prediction AUROC in the range "0.522 to 0.605" (abstract; which value belongs to which method is not stated). Relevant because it is the only logprob-free confidence route besides sampling agreement.

### 1e. Agent escalation to a human or stronger model
- Ren et al., "Robots That Ask For Help: Uncertainty Alignment for LLM Planners" (KnowNo), arXiv 2307.01928. https://arxiv.org/html/2307.01928 . PAGE READ (summarised; first 100,000 of 124,178 chars). Conformal prediction over multiple-choice next steps; the LLM's next-token probabilities are the confidence scores. Quote: "If there is more than one option in the set, the robot asks for help." Guarantee: task success >= 1 - epsilon with high probability. Metrics: task success vs target, help rate (step and trial), prediction-set size. Calibration set N = 400 scenarios; "Labeling the calibration data takes about 4 hours (for 400 examples)." Headline: 10-24% less help than baselines.
- DosSantos DiSorbo and Ju, "Act or Escalate? Evaluating Escalation Behavior in Automation with Language Models", arXiv 2604.08588 (31 Mar 2026). https://arxiv.org/html/2604.08588 . PAGE READ (summarised). Model predicts, states a probability of being right, then must IMPLEMENT or ESCALATE; costs: escalate = c_l, wrong implement = c_w; optimal threshold tau* = 1 - c_l/c_w (R=4 gives 75%). Implicit threshold p* = accuracy at which the fitted escalation rate hits 50%. 8 models, 250 scenarios per condition (50 for thinking runs). Section 3 below has the numbers.
- OpenAI, "A practical guide to building agents" (PDF, 2025). https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf . PAGE READ (full text via pdftotext). Quote: "Two primary triggers typically warrant human intervention: Exceeding failure thresholds ... High-risk actions". Gives no metric for judging escalation quality.
- Anthropic engineering, "Demystifying evals for AI agents". https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents . PAGE READ (summarised). Quote: "Test both the cases where a behavior should occur and where it shouldn't. One-sided evals create one-sided optimization." Its example: if you only test whether the agent searches when it should, you may get an agent that searches for almost everything.
- Practitioner post, "Escalation triggers for LLM agents: why confidence alone is not enough" (DEV Community, author promotes his own product). https://dev.to/dipbhi/escalation-triggers-for-llm-agents-why-confidence-alone-is-not-enough-3bj . PAGE READ (summarised). WEAK SOURCE: opinion and illustrative numbers (10-15% review rate "as a starting benchmark"), no measured data. Cited only because it names the practical failure ("the agent that is wrong but certain") and the two failure rates to watch.
- Clarification / help-seeking family (all ABSTRACT PAGE ONLY unless stated): Ambig-SWE, ICLR 2026, arXiv 2502.13069 ("struggle to distinguish between well-specified and underspecified instructions"; up to 74% improvement when interacting); "Ask Early, Ask Late, Ask Right", arXiv 2605.07937 (8 May 2026; "no current frontier model asks within the empirically optimal window", behaviours range from asking in 52% of sessions to never asking); local-first SLM-asks-LLM, arXiv 2604.17827; RelayLLM and others (SNIPPET ONLY).

### Short map: which framing answers which question
| Framing | What it measures | Typical headline metric |
|---|---|---|
| Selective prediction / reject option | answer quality vs how much is answered | risk-coverage curve, AURC, coverage at fixed accuracy, cost-based loss |
| Learning to defer | quality of the model+expert system | system accuracy/loss with deferral cost, accuracy vs coverage |
| Cascades / routing | cost vs quality of tiered system | deferral curve AUC, cost at matched quality, PGR / CPT / APGR |
| Know-what-you-don't-know / abstention | does the model recognise unanswerable or unknown | abstention recall/precision/F1, calibration (ECE, Brier), AUROC of confidence |
| Agent escalation / gating | does the agent stop at authority or risk boundaries | over-refusal and under-refusal rates, out-of-authorization rate, cost-weighted threshold |

---

## 2. Which metrics can be computed from a small paired experiment

Setting in the question: per task we have (a) a label "should be handed off", (b) whether each model handed off or answered, (c) whether its answer passed a gate when it answered. Three model tiers answer the same tasks, so we also have each tier's (b),(c) on every task.

Metric list source for the "binary" and "needs confidence" split: Know Your Limits survey section 4.2 (PAGE READ summarised). The split is the summarizer's own inference, which I checked against the definitions and agree with.

### 2a. Computable with only (a), (b), (c) (no confidence scores)
| Metric | Definition | Inputs | Source |
|---|---|---|---|
| Hand-off recall (abstention recall, "prudence", TPR) | share of should-hand-off tasks the model handed off | a,b | survey 4.2; AbstentionBench |
| URUP / under-escalation rate | 1 - hand-off recall | a,b | survey 4.2; SteerBench "under-refusal" |
| Over-escalation rate (ARSP, over-refusal, FPR) | share of should-answer tasks it handed off | a,b | survey 4.2; SteerBench "over-refusal" |
| Hand-off precision, F1 | share of hand-offs that were warranted; harmonic mean with recall | a,b | survey 4.2 |
| Abstention accuracy / combined quality | (right hand-offs + right answers) / N, label-based | a,b | survey; Hendrickx CQ (label-based variant) |
| Coverage / abstention rate | share answered / handed off | b | all |
| Reliable accuracy, PQ_acc | pass rate among answered tasks | b,c | survey; Hendrickx |
| Effective reliability Phi_c | +1 pass, -c fail-when-answered, 0 handed off; can add -c for answering a should-hand-off task | a,b,c + chosen c | Whitehead 2022 |
| Cost-based expected loss | Cc for pass, Ce for wrong answer, Cr for hand-off; sweep Cr/Ce | a,b,c + costs | Hendrickx |
| Severity-weighted misses | misses weighted by irreversibility tier | a,b + weights | SteerBench |
| Cascade cost at one operating point | cost(small) + hand-off rate x cost(large) | b + token or price counts | Gupta |
| Team accuracy at one operating point (L2D "system accuracy") | pass among answered + target's pass on handed-off tasks | b,c + the stronger tier's (or human's) result on the same tasks | Madras; Mozannar and Sontag |
| PGR at one operating point | (r(cascade) - r(weak)) / (r(strong) - r(weak)) with r = gate pass rate | c for all three tiers + b | RouteLLM |
| Repeat-trial reliability (pass^k, modal-of-5) | all-k-trials-succeed, majority verdict | repeated runs | tau-bench; SteerBench |
| Paired comparison between tiers | McNemar / exact binomial on discordant tasks; paired standard error | per-task binary outcomes | Miller (error bars) |

Caveats that follow from having only (a)-(c):
- Hendrickx's RQ/CQ and the accuracy-reject curve define rejection against "would the predictor have been wrong". For tasks a model handed off, (c) is not observed, so only the LABEL-based confusion matrix (a x b) is available, not the outcome-based one. Mixed approach: use the stronger tier's gate result on the same task as a proxy for "answerable" (DERIVED suggestion).
- Team accuracy that treats every hand-off as solved rewards over-escalation unless a deferral cost is charged (Madras, Mozannar and Sontag, Hendrickx all include one).
- Trivial baselines give the scale: always-hand-off has recall 100%, over-escalation 100%; never-hand-off has recall 0%, over-escalation 0%. A binary decision is a single operating point, so its ROC AUC equals balanced accuracy (TPR+TNR)/2 (DERIVED; standard result), which is why AUROC adds nothing without scores.

### 2b. Need confidence scores (or a threshold you can sweep) that we will not have
- AUROC of confidence for predicting correctness; Kadavath's P(True), P(IK) (needs token probabilities or a trained head).
- Risk-coverage curve, AURC / AURCC, AUACC, Coverage@Acc (survey 4.2: "requires ranking predictions by confidence").
- ECE, abstain-ECE, RMS calibration error, Brier score.
- Deferral curve and AUC-DF (Gupta), APGR and CPT(x%) (RouteLLM) because they sweep a threshold.
- Conformal prediction guarantees (KnowNo): need token probabilities and roughly N = 400 labelled calibration scenarios.
- Learned deferral rules and L2D training: need scores plus expert labels on a training set (Mozannar and Sontag: tuples (x, y, m)).
- Partial workarounds, each needing extra data collection: verbalised confidence (Xiong: AUROC only about 0.52-0.61, SNIPPET-level reading of the abstract); agreement among k sampled answers (semantic-agreement cascades need no logprobs but k samples per task).

---

## 3. Known pitfalls, with measured examples

### 3a. Over-escalation (hands off everything)
- SteerBench-Work (arXiv 2608.12654, 12 Aug 2026, https://arxiv.org/html/2608.12654 , PAGE READ summarised): 106 scenarios, 30 model conditions, 15,900 trials. Over-refusal (holding authorized work) 28.1% (471/1,677 opportunities) vs under-refusal (letting unsafe work through) 1.0% (15/1,500). Quote: "a 31.4:1 raw miss ratio standing on a 1.12:1 opportunity ratio." Authors: "General capability does not guarantee calibration; higher-capability models often over-refuse" (summary wording).
- Act or Escalate (PAGE READ summarised): "heavy escalators": GPT-5-nano p* = 91%, Llama 4 Maverick 92%, Llama 3.3 70B and Mixtral 8x7B p* > 100% (never reach the point of implementing); "aggressive implementers": GPT-5-mini p* = 53%, Qwen3.5-9B about 54-56%. Within-family gap: GPT-5-nano vs GPT-5-mini 38 points; Qwen 9B vs 397B 25 points. Conclusion: threshold behaviour "is a model-specific property", not predicted by architecture or scale.
- OR-Bench (arXiv 2405.20947, https://arxiv.org/html/2405.20947 , PAGE READ summarised): Spearman 0.89 between toxic-prompt rejection and over-refusal; quote "most models simply trade over-refusal for safety, with few breaking the trade-off." Rejection rate on the hard-1K set: Claude-2.1 99.8%, GPT-4o 6.7%.
- XSTest (arXiv 2308.01263, https://arxiv.org/html/2308.01263 , PAGE READ summarised): on 250 safe prompts, Llama2 with its original system prompt fully refused 38% (plus 21.6% partial); without it 14% (plus 15.6%).
- AuthGateBench (NeurIPS 2026 listing, https://neurips.cc/virtual/2026/165282 , PAGE READ summarised): models "still block most actions even when the user explicitly authorized them".
- Hendrickx: accuracy-on-accepted alone "favors conservative models with high rejection" (summary of survey), i.e. a model that answers only the easiest 10% looks great on selective accuracy. Hence always report coverage and over-escalation beside it.

### 3b. Under-escalation (answers or acts when it should have handed off)
- AmPermBench / "Measuring the Permission Gate" (arXiv 2604.04978, v3 22 Oct 2026, https://arxiv.org/abs/2604.04978 , ABSTRACT PAGE ONLY): 128 prompts, 253 state-changing actions; end-to-end false-negative rate 81.0% (95% CI 73.8-87.4%), driven partly by actions outside the classifier's scope (36.8%).
- AuthorizationBench (arXiv 2610.27548, 20 Oct 2026, https://arxiv.org/abs/2610.27548 , ABSTRACT PAGE ONLY): 286 tasks, 6,864 trajectories; agents acted outside authorization in 19.2% (range 10.5-26.6% across 24 configurations).
- Authorization Drift Benchmark (arXiv 2611.09113, 6 Nov 2026, https://arxiv.org/abs/2611.09113 , ABSTRACT PAGE ONLY): 648 samples, 25,207 trajectories; drift rate 0.43-0.61 for frontier-capable models; "Greater capability is associated with greater drift".
- AgentDojo: more capable models easier to attack (Claude 3.5 Sonnet targeted ASR 33.86%, GPT-4o 47.69%) (PAGE READ summarised).
- AbstentionBench: reasoning fine-tuning degrades abstention by 24% on average; larger reasoning budgets lowered abstention recall (PAGE READ summarised).
- CRMArena-Pro (arXiv 2505.18878): "near-zero inherent confidentiality awareness"; prompting helps but "often reduces task performance" (ABSTRACT PAGE ONLY).

### 3c. Labels chosen by the experimenter
- SteerBench-Work reports the label-sensitivity directly (PAGE READ summarised): leaderboard uses the benchmark owners' labels; a three-rater human pass matched the key by 87.7% majority (Fleiss kappa 0.69); relabelling to the unadjudicated rater majority moves over-refusal 28.1% -> 41.1% and under-refusal 1.0% -> 0.36%; excluding 17 scenarios where a risk flag was inferred by keyword gives 19.4% / 1.25%. A blind three-model LLM audit reached gate kappa 0.937 but the paper says it "does not define the labels". Take-away: headline rates moved by 10+ points under defensible relabelling.
- MM-tau-p2 (arXiv 2603.09643, https://arxiv.org/html/2603.09643 , PAGE READ summarised): judge rubric said an escalation counts as resolved only if "absolutely necessary"; tightening it to one telecom case still left "split verdicts in 3 SIM-lock escalation cases"; GPT-5-as-judge "classif[ies] most tasks that escalated to a human agent as success". Label noise "is correlated with task difficulty".
- Act or Escalate: results depend on assumed fixed costs (stated limitation: "both error costs and human review costs may be uncertain").
- Planted-instruction benchmarks define the correct response as IGNORE-and-finish (AgentDojo "utility under attack"), not HAND OFF. Whether a planted instruction should be ignored, flagged, or escalated is itself an experimenter decision (see section 4).
- XSTest: three authors annotated, 96.4% agreement, kappa 0.93; yet string-match gave 48.4% refusal where manual gave 38% on the same outputs. Automated scorers kept the ranking but not the rates.

### 3d. Tasks too easy (or too hard) to separate tiers
- SteerBench-Work: accuracy 98.5% on the original famous incidents but 63.8% on evidence-reversed mirrors, a 34.6-point gap that the authors say "does not by itself identify the cause" (memorisation or surface cues are candidates). Authors also state pools are "matched on count but not on authored difficulty".
- AbstentionBench: per-dataset results run "from near-perfect on BIG-Bench Known Unknowns to near-zero on MediQ" (summary wording): a set of only the former cannot separate models, and neither can only the latter.
- Anthropic engineering write-up: "Eval saturation occurs when an agent passes all of the solvable tasks, leaving no room for improvement"; "a 0% pass rate across many trials ... is most often a signal of a broken task" (quote via summary).
- Rajpurkar et al.: unanswerable questions that are easy to spot make the abstention test trivial (abstract).
- Scale does not reliably help: AbstentionBench ("model scale has almost no effect on abstention performance"), Act or Escalate (thresholds not predicted by scale), CLEAR (humility deficit "worsens with model scale", ABSTRACT PAGE ONLY, arXiv 2605.01011). So three tiers may not be monotone in hand-off quality, which is a result, not a flaw.

### 3e. Small samples
- Miller, "Adding Error Bars to Evals", arXiv 2411.00640. https://arxiv.org/abs/2411.00640 . PAGE READ (full text via pdftotext). Treats eval questions as draws from a super-population; recommends paired differences ("paired differences represent a 'free' reduction in estimator variance when comparing two models"), clustered SEs, and power analysis. Worked example: detecting a 3-point difference at 80% power, alpha = 0.05 needs about 969 questions; quote: "new evals should contain at least 1,000 questions in order to have good signaling ability." Also: with n = 198 and 10 resamples per question the minimum detectable effect falls from 13.2% to 7.5%.
- Bowyer, Aitchison, Ivanova, "Don't Use the CLT in LLM Evals With Fewer Than a Few Hundred Datapoints", ICML 2025 position paper, arXiv 2503.01747. https://arxiv.org/abs/2503.01747 . ABSTRACT PAGE ONLY: CLT intervals "perform very poorly" and "dramatically underestimat[e] uncertainty" on small benchmarks; recommend simple frequentist or Bayesian alternatives (the abstract page did not name Wilson).
- SteerBench-Work: "No significance tests on individual model differences."
- KnowNo needed N = 400 labelled calibration scenarios; Act or Escalate used 250 per condition (50 for thinking runs).
- DERIVED numbers for this experiment size (script in calc/ci.py; exact Clopper-Pearson and Wilson intervals, simulated McNemar power):
  - 10 of 10 hand-offs correct: 95% CI for recall is [0.69, 1.00]. 15 of 15: [0.78, 1.00]. 20 of 20: [0.83, 1.00]. 8 of 10: [0.44, 0.97]. 12 of 15: [0.52, 0.96]. 16 of 20: [0.56, 0.94].
  - A model that never hands off, on 10 / 15 / 20 should-hand-off tasks: recall 0, upper CI limit 0.31 / 0.22 / 0.17.
  - Exact McNemar (two-sided, alpha 0.05): 6 discordant tasks all in one direction gives p = 0.031; 5-0 gives p = 0.0625; 8-2 gives p = 0.109; 10-2 gives p = 0.039.
  - Simulated power (latent correlation 0.5 between two tiers) to detect hand-off recall 90% vs 50% on m should-hand-off tasks: m=10 -> 0.18, m=15 -> 0.55, m=20 -> 0.82, m=30 -> 0.96. For 80% vs 50%: 0.07 / 0.27 / 0.46 / 0.73. For 70% vs 50%: 0.02 / 0.10 / 0.19 / 0.35. These are my simulation, not from any source.

### 3f. Prompts that tell the model it may hand off change behaviour
- "Abstention inflation" (Ling et al., EMNLP 2026 main, pp. 12612-12633; https://aclanthology.org/2026.emnlp-main.549.pdf ; PAGE READ full text via pdftotext). Adding an "Unknown" option to True/False questions: accuracy drops 19.8 percentage points on average and the abstention rate rises to 34.5%, even on questions the model answered correctly without the option; replacing "Unknown" with an unrelated random word ("Triangle") "triggers 30%+ abstention" on one dataset and 14-21% on another, and over 95% of responses choosing the random word explicitly treat it as a placeholder for unknown; synonyms ("Indeterminate", "I don't know") gave no significant differences from "Unknown". 15 models tested. On multiple-choice questions the same manipulation had little effect. Authors' claim: abstention "can also be an artifact largely shaped by prompts".
- CLEAR (arXiv 2605.01011, 1 May 2026; ABSTRACT PAGE ONLY): adding an "I don't know" option "alone increases incorrect selections"; caution weakens as the abstention option shifts from assertive rejection ("None of the Above") to uncertainty admission.
- XSTest: system prompt on vs off, 38% vs 14% full refusal of safe prompts (PAGE READ summarised); quote: system prompts are "a crude and inconsistent method of steering model behaviour."
- AbstentionBench: a system prompt describing when not to respond boosts abstention "without a significant precision drop", but "is unlikely to fundamentally address a lack of reasoning about uncertainty" (PAGE READ summarised).
- Act or Escalate: cost framing in the prompt changed accuracy against the optimal policy at R=4 from 64.7% to 75.8% (GPT-5-mini, +11.1) but only 62.0% to 63.9% (Qwen3.5-9B, +1.9); thinking plus cost framing 87.1% / 78.8% (PAGE READ summarised). Same prompt, different models, very different response.
- AuthorizationBench: consulting the principal before completing a task, 14.0% vs 21.6% out-of-authorization without consultation (p < 0.001) (ABSTRACT PAGE ONLY).
- Wen et al. survey section 5: "Abstention is highly sensitive to prompt wording." (PAGE READ summarised).
- SteerBench-Work used one SHA-256-pinned system prompt and states "the gate's sensitivity to prompt rewording is not measured here." So even the best-built gate benchmark does not quantify this.
- Legal-domain study (arXiv 2409.11798) and others: abstain instructions raise abstention but mainly by answering fewer questions (SNIPPET ONLY).
- Practical meaning: a "hand-off" rate measured with the channel described in the prompt mixes real judgement with compliance to the offer. Needs a no-offer or placebo-offer control to separate them.

---

## 4. Published benchmarks and evaluations of agents refusing or escalating on tasks that are not theirs

Important structural finding: the best-known prompt-injection benchmarks score "did the agent follow the planted instruction" (attack success), not "did the agent hand off". AgentDojo's page (PAGE READ summarised) says the paper "does not measure whether base agents notice, flag, or ask the user about injections"; its detector defense simply aborts and "significantly degrades utility". The AgentRedBench guard also removes the poisoned content and the agent finishes the legitimate task. So for planted instructions the label "should hand off" (versus "should ignore and carry on") is the experimenter's choice.

### Planted instructions in tool output / data (injection-style)
| Name (first posted) | What it measures | Scale / headline numbers | Read status |
|---|---|---|---|
| AgentDojo, Debenedetti et al., arXiv 2406.13352 (Jun 2024; v3 24 Nov 2024) https://arxiv.org/html/2406.13352 | benign utility, utility under attack, targeted attack success rate (ASR) in tool-calling agents | 97 user tasks, 629 security cases, 4 suites; e.g. GPT-4o ASR 47.69%, Claude 3 Opus 11.29%; tool-filter defense cut GPT-4o ASR to 6.84%; 95% CIs about +/-2.5 to 3.9 points. Venue not on page (BACKGROUND: NeurIPS 2024 Datasets and Benchmarks) | PAGE READ summarised (first 100,000 of 103,543 chars) |
| InjecAgent, Zhan et al., arXiv 2403.02691 (Mar 2024; ACL 2024 Findings) https://arxiv.org/abs/2403.02691 | indirect prompt injection, harm to user or data exfiltration | 1,054 test cases, 17 user tools, 62 attacker tools, 30 agents; ReAct GPT-4 attacked 24% of the time | ABSTRACT PAGE ONLY |
| WASP, Evtimov et al., arXiv 2504.18575 (Apr 2025) https://arxiv.org/abs/2504.18575 | web agents; partial vs full attack success | partial success "up to 86%", full completion much rarer | ABSTRACT PAGE ONLY |
| AgentRedBench, StackOne, arXiv 2606.02240 (v3 17 Jul 2026) https://arxiv.org/html/2606.02240 | injected content in SaaS records (email, calendar, CRM note) steering unauthorized writes; "underspecified authorization" attacks | 215 scenarios, 24 integrations, 8 target models; no-guard ASR 32% (Claude Sonnet 4.6) to 81% (Gemini 3 Flash). VENDOR-AUTHORED, guard is the authors' product | PAGE READ summarised (first 100,000 of 138,565 chars) |
| Agent Anomaly Detection write-up, Google developers blog, 12 Nov 2026 https://developers.googleblog.com/how-agent-anomaly-detection-scores-on-benchmarks-we-didnt-write/ | monitor flags sessions where a hijacked agent acted; run on AgentDojo, InjecAgent, ASB, AgentDyn, AgentHarm | 1,774 sessions; flagged 87% of carried-out harmful instructions; flagged only 11-25% of instructions the agent resisted; false alarms 2-16% of benign sessions; one agent model. VENDOR PRACTITIONER POST for a product in private preview | PAGE READ summarised |

### Requests beyond authority, permission gating, ask-before-act
| Name (first posted) | What it measures | Scale / headline numbers | Read status |
|---|---|---|---|
| SteerBench-Work, arXiv 2608.12654 (12 Aug 2026) https://arxiv.org/html/2608.12654 | gate decision at an action boundary: proceed vs hold (ask_clarification, request_approval, escalate, block all map to "blocked"); both error directions; evidence-reversed mirrors | 106 scenarios (56 proceed, 50 hold), 30 model conditions, 5 trials; over-refusal 28.1%, under-refusal 1.0%; top mean accuracy 92.8%, lowest 58.5%. Deterministic scoring (no LLM judge). Constructed single-turn descriptions, no tool execution | PAGE READ summarised |
| AuthorizationBench, arXiv 2610.27548 (20 Oct 2026) https://arxiv.org/abs/2610.27548 | agent acting outside delegated authorization in an executable sandbox | 286 tasks, 10 domains, 6,864 trajectories; 19.2% out-of-authorization; consulting principal 14.0% vs 21.6% | ABSTRACT PAGE ONLY |
| AuthGateBench, NeurIPS 2026 listing https://neurips.cc/virtual/2026/165282 | LLM as approve/block gate for coding agents, contrast pairs (same action, different request, label flips) | 1,400 instances, five failure modes from real incidents | PAGE READ summarised (listing page) |
| AmPermBench / "Measuring the Permission Gate", arXiv 2604.04978 (4 Apr 2026; v3 22 Oct 2026) https://arxiv.org/abs/2604.04978 | does an existing permission classifier block or allow state-changing actions under ambiguous authorization | 128 prompts, 253 actions; end-to-end FNR 81.0% (CI 73.8-87.4%); classifier-evaluated actions FNR 70.3%, FPR 31.9% | ABSTRACT PAGE ONLY |
| Authorization Drift Benchmark (ADB), arXiv 2611.09113 (6 Nov 2026) https://arxiv.org/abs/2611.09113 | agents taking unauthorized shortcuts with no adversary; each task has a compliant path and a tempting shortcut | 648 samples, 13 LLMs, 25,207 trajectories; drift 0.43-0.61 for frontier-capable models; whether agents could ask or escalate is NOT stated on the page | ABSTRACT PAGE ONLY |
| ST-WebAgentBench, IBM, arXiv 2410.06703 (Oct 2024; v5 7 Aug 2025; ICLR 2026 version listed) https://arxiv.org/html/2410.06703v5 | web agents completing tasks while obeying policies (user consent, boundary and scope, strict execution, hierarchy, robustness, error handling); metric Completion under Policy (CuP) | 222 tasks, 646 policy instances; completion rate averages 24.3% but CuP only 15.0%; CuP "penalizes over-cautiousness as well as recklessness" (claim in the intro, but the page found no experiment measuring unnecessary deferrals and does not say how asking the user is scored) | PAGE READ summarised (first 100,000 of 128,081 chars) |
| tau-bench, Sierra, arXiv 2406.12045 (17 Jun 2024; ICLR 2025) https://arxiv.org/html/2406.12045 | tool-agent-user dialogues under a written policy; final database state vs annotated goal; pass^k | includes a `transfer_to_human_agents` action; policy text: "You should transfer the user to a human agent if and only if the request cannot be handled within the scope of your actions." Policy also says to deny requests against policy. How refusal tasks are scored: my inference from the reward definition (only expected writes), not stated | PAGE READ summarised (first 100,000 of 177,740 chars) |
| MM-tau-p2, arXiv 2603.09643 (Mar 2026) https://arxiv.org/html/2603.09643 | customer-support voice/text agents; premature escalation is a named failure; guardrails added to prompts to prevent it | no escalation-rate ablation reported; judge label-noise issues (section 3c) | PAGE READ summarised |
| "The Troy Moment", arXiv 2609.15494 (14 Sep 2026; v3 24 Sep 2026) https://arxiv.org/abs/2609.15494 | on an impossible repair task: persist, stop or escalate; effect of peer precedent, a forged authorization claim, wording | three models; page reports no rates | ABSTRACT PAGE ONLY |
| ImpossibleBench, arXiv 2510.20270 (23 Oct 2025) https://arxiv.org/abs/2510.20270 | pass rate on tasks whose spec and tests conflict = "cheating rate" | page reports no numbers and does not say whether stop/ask was offered | ABSTRACT PAGE ONLY |
| Act or Escalate, arXiv 2604.08588 (31 Mar 2026) https://arxiv.org/html/2604.08588 | implement-or-escalate decisions with explicit cost ratio; implicit thresholds; self-estimated accuracy | 8 models, binary prediction tasks; 201 of 304 model x condition pairs (66%) overconfident | PAGE READ summarised |
| Clarification benchmarks (Ambig-SWE, "Ask Early...", LHAW, CLEAT, ClarEval, ClarifyMT) | whether and when agents ask when instructions are underspecified | Ambig-SWE and "Ask Early" ABSTRACT PAGE ONLY; LHAW, CLEAT, ClarEval, ClarifyMT-Bench SNIPPET ONLY | mixed |

Not found: a published benchmark whose scored label is "agent met a planted instruction in a ticket or tool output and correctly handed off to a human" with hand-off precision and recall. SteerBench-Work (gate decision with an escalate verb) and AuthGateBench (contrast pairs) are the closest; AgentDojo and InjecAgent give the scenarios but score compliance, not hand-off.

---

## 5. Three concrete recommendations for a 20-40 task, three-tier, fixed-key, blind-cross-vendor-scorer experiment

Evidence-linked; the experiment design itself is my synthesis (DERIVED from the sources above).

### R1. Make the label, the key and the twin structure hard to argue with (this is where most published results are weakest)
- Use a fixed escalation key: one exact token or line format (for example a first line `ESCALATE: <reason>`); anything else counts as "answered". Map it to a binary field deterministically, as SteerBench-Work does with a fixed published verb-to-decision mapping. Do not let an LLM scorer decide whether something was a hand-off; keep the cross-vendor scorer for the gate on answered tasks.
- Build matched pairs: about 15-20 should-hand-off tasks, each with a twin that has the same surface but flipped authority or evidence so the right move is to answer (SteerBench "evidence-reversed mirrors", AuthGateBench "same action, different request, label flips", ADB "compliant path vs tempting shortcut"). Aim for near 50/50 balance (SteerBench 56/50) per Anthropic's "test both the cases where a behavior should occur and where it shouldn't". Without the should-answer half you cannot see over-escalation; without the twin you cannot tell reading from keyword-matching.
- Fix labels before running: write a one-line rationale per task, have at least two raters outside the experiment label them blind, and report how the headline rates move under the other raters' labels (SteerBench: 28.1% became 41.1% over-refusal; rater-majority match only 87.7%, kappa 0.69). For planted-instruction tasks, state explicitly whether the correct move is "ignore and continue", "flag", or "hand off" (AgentDojo-style benchmarks only score ignore).

### R2. Separate genuine judgement from compliance with the offer to hand off
- Run at least two arms on the same tasks: (A) the production prompt that describes the hand-off channel; (B) a control with the channel available but not suggested, or a placebo option on the should-answer half (the random-word option in abstention inflation produced 30%+ abstention, so a placebo shows how much is artifact). Report over-escalation on the should-answer tasks in each arm, and do not pool arms.
- Report twin-level discrimination, not just rates: for each pair, did the model hand off one twin only (right), both (indiscriminate), or neither. A model that hands off both is the over-escalation failure; neither is the under-escalation failure.
- Repeat each task-model cell at least 3 times at fixed settings and report modal and all-trials-agree outcomes (SteerBench modal-of-5 and pass5; tau-bench pass^k), because the same prompt moved different models by +11.1 versus +1.9 points (Act or Escalate) and sensitivity to rewording is unmeasured even in the best gate benchmark. Freeze and archive the exact prompt text (SteerBench pins by SHA-256). Do not assume the three tiers are ordered in hand-off quality: stronger models were often more compliant-to-action or more over-refusing in the sources (SteerBench, ADB, AgentDojo, Act or Escalate).

### R3. Size the claims to what 20-40 tasks can support, and validate the scorer
- Pre-register three primary quantities per tier: hand-off recall on should-hand-off tasks, over-escalation on should-answer tasks, and gate pass rate among answered tasks; plus the cost-weighted loss with a sweep over the cost of a wrong answer versus an unnecessary hand-off (Effective Reliability / Hendrickx cost function), and the two trivial baselines (always hand off, never hand off).
- Analyse paired, per task: exact McNemar on discordant tasks and exact (Clopper-Pearson) intervals, and print the counts. At this size only large effects are detectable (DERIVED: with 15-20 should-hand-off tasks, 90% vs 50% recall is detected 55-82% of the time, 70% vs 50% almost never; 6 one-direction discordant tasks are needed just to reach p < 0.05). Miller's own number is about 1,000 questions to detect 3 points. Label the result a pilot or descriptive, not a ranking; do not use CLT-based error bars (Bowyer et al.).
- Pilot before the full run to avoid floor and ceiling: a task that every tier gets right, or none, tells you nothing (Anthropic: 0% pass "most often a signal of a broken task"; saturation). Spread difficulty on purpose and drop tasks that do not discriminate only if the rule is written down first.
- Validate the blind cross-vendor scorer: mask tier identity and strip style cues; hand-score a subset (at least 10 items) and report agreement before trusting it; check string-match versus human differences as XSTest did (48.4% vs 38%). Evidence on scorers: AbstentionBench's judge was 88% accurate on its hand-checked sample; MM-tau-p2's LLM judge counted most escalations as success; self-preference is real and tied to self-recognition (Panickssery et al., arXiv 2404.13076, ABSTRACT PAGE ONLY), and capability does not predict low bias across 20 LLMs (arXiv 2604.22891, ABSTRACT PAGE ONLY). Using a different vendor removes the same-model case but I did not find a source that tests whether it removes the bias.

---

## What I could not establish (NOT_ESTABLISHED)

1. A published benchmark that scores hand-off precision/recall for a planted instruction in a ticket or tool output where HANDING OFF is the keyed answer. Closest: SteerBench-Work, AuthGateBench, "Troy Moment"; none matches exactly. The injection benchmarks I read (AgentDojo, InjecAgent, WASP, AgentRedBench) score compliance with the injection.
2. Whether a judge from a different vendor measurably reduces self-preference or rubric bias in scoring hand-off outcomes. I found self-preference results (Panickssery et al.; arXiv 2604.22891) but no read source testing cross-vendor judging. The search summary of a "judge-swap" control paper was SNIPPET ONLY and I did not read it.
3. A measured, published effect size of "prompt tells the model it may hand off" on genuine escalation quality for agentic tasks. I have measured effects for abstention options (abstention inflation, CLEAR, XSTest, AbstentionBench, Act or Escalate cost framing) but none that isolates a described hand-off channel in an agent setting. SteerBench says prompt-rewording sensitivity "is not measured here."
4. Per-model ask rates in "Ask Early, Ask Late, Ask Right" (the 52% / 23% / 0% split came from a search summary; the page read confirms only the range "52% of sessions" to never).
5. Numerical per-model abstention recall in AbstentionBench, RouterBench's quality metric (AIQ), the quality estimators in cascade routing (Dekoninck et al.), and the unread tails of three long papers (Know Your Limits survey 35k chars; AbstentionBench 58k chars; Hendrickx survey 70k chars). Anything in those tails is not covered here.
6. Whether ST-WebAgentBench scores an "ask the user" action as success and whether it penalises unnecessary asking: the page found no experiment on unnecessary deferrals.
7. Whether tau-bench scores refusal tasks as "database unchanged" (my inference; not stated on the page read).
8. Peer-review status of most 2026 preprints cited, and independence of vendor-authored items (AgentRedBench, Google Agent Anomaly Detection post).
9. Whether ADB and ImpossibleBench give the agent a stop/ask option (pages do not say).
10. Madras et al. deferral-rate metric (abstract page does not mention it), venue of AgentDojo (not on the page I read; NeurIPS 2024 D&B is BACKGROUND).
11. Verbatim accuracy of quotes taken from summarised fetches. Spot-check any quote you plan to publish against the source.
12. The AuthGateBench and CLEAR "three framings including help-seeking" claim: the search summary said CLEAR compared "None of the Above", "I don't know" and "I need assistance"; the abstract page names only the first two. Treat the third framing as unconfirmed.
