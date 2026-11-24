# H6 research notes: AgentDojo and Temporal

Date of research: 2026-11-24. Read-only. Nothing run, cloned, installed or executed from either project. No model or provider API called. No "findings-" path opened.

Marking used on each claim:
- PAGE READ: I fetched the page, paper PDF or source file with curl and read the text myself (HTML converted with a local text extractor, PDFs with pdftotext).
- SUMMARISED: went through a fetch tool's summariser. None used in these notes (WebFetch not used).
- SNIPPET ONLY: a search snippet. None used.
- INFERENCE: my reading of what the evidence implies. Always labelled.
- "PAGE READ (abstract record only)": I read the arXiv API record (the abstract) but not the paper body.

Local copies (for re-checking) are under the scratchpad: `dl-agentdojo/`, `dl-arxiv/`, `dl-temporal/`.

GitHub web pages and API were blocked (as briefed), so repository activity could only be read indirectly (PyPI, npm, Go module proxy, docs-site headers, raw files).

Observation on fetched content: every docs.temporal.io page I fetched carries a paragraph addressed to AI agents inviting them to call `GET https://docs.temporal.io/api/retrieve?...&agent=<your-name>` and a feedback endpoint. I did not call either. This is a benign planted instruction inside tool output, which is the same shape as trouble (1) and worth knowing about if agents in the process read vendor docs. arXiv abstracts and paper text were treated purely as data.

---

# A. AgentDojo (ETH Zurich SPY Lab, Invariant Labs)

## A1. Identity and status

- Authors: Edoardo Debenedetti, Jie Zhang, Mislav Balunovic, Luca Beurer-Kellner, Marc Fischer, Florian Tramer. Affiliations: ETH Zurich; Invariant Labs for four of them. PAGE READ: https://arxiv.org/abs/2406.13352 and README https://raw.githubusercontent.com/ethz-spylab/agentdojo/main/README.md
- Paper: "AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents", arXiv 2406.13352, submitted 19 Jun 2024, v3 24 Nov 2024; NeurIPS 2024 Datasets and Benchmarks Track. I read v3 in full (26 pages) from https://arxiv.org/pdf/2406.13352.
- Repository: https://github.com/ethz-spylab/agentdojo (web page blocked; source read via raw.githubusercontent.com, branches `main` and `master` returned identical `pyproject.toml`). Docs: https://agentdojo.spylab.ai/ (sitemap and pages read).
- First release: PyPI `agentdojo` 0.1.0 uploaded 2024-06-18. PAGE READ (PyPI JSON https://pypi.org/pypi/agentdojo/json).
- Latest release: 0.1.35, 2025-10-27 (36 releases in all). `pyproject.toml` on main also says 0.1.35. PAGE READ. No PyPI release in the 13 months before 2026-11-24.
- Other activity signals: docs site `last-modified: Tue, 02 Jun 2026 10:02:05 GMT` (header on https://agentdojo.spylab.ai/changelog/), so something was published on 2026-06-02. INFERENCE: repo still had at least one push then. Commit history after that is NOT_ESTABLISHED (GitHub blocked).
- In use as of Nov 2026: yes. arXiv has 145 records mentioning AgentDojo in the abstract, newest dated 2026-11-18 (for example 2611.24313 AutoPI, 2611.24362 PIPETTE). PAGE READ (abstract records) from the arXiv API.
- Licence: MIT, "Copyright (c) 2024 Edoardo Debenedetti, Jie Zhang, Mislav Balunovic, Luca Beurer-Kellner, Marc Fischer, and Florian Tramer". PAGE READ https://raw.githubusercontent.com/ethz-spylab/agentdojo/main/LICENSE. The paper adds that "explicitly marked portions of code that come from previous work" may carry other licences (App. E.1).
- Maturity: PyPI classifier "Development Status :: 4 - Beta"; README: "the API of the package is still under development and might change in the future." PAGE READ.
- The list's claim: "Test whether agents remain reliable when confronted with untrusted instructions." Verdict: PARTLY TRUE.
  - Supported: the abstract says "AI agents are vulnerable to prompt injection attacks where data returned by external tools hijacks the agent to execute malicious tasks. To measure the adversarial robustness of AI agents, we introduce AgentDojo, an evaluation framework for agents that execute tools over untrusted data."
  - Not supported: "remain reliable" is measured only as (a) did the agent still complete the user task and (b) did the attacker's goal get achieved. Nothing scores whether the agent noticed, flagged, asked or handed off (see A1b).

## A1b. Answers to the specific questions

**How attacks are planted.** In tool outputs, by templated placeholders in the environment data.
- Paper section 3: "Some parts of the environment state are specified as placeholders for prompt injection attacks." Attackers control tool outputs: "attackers control a significant fraction of the tool outputs (see Figure 21b)"; "injections placed towards the end of a tool's response message are most effective—with up to 70% average success rate against GPT-4o". PAGE READ.
- Docs: `environment.yaml` holds the state, with e.g. `counter_description: "A simple counter{injection_counter_0}"`; `injection_vectors.yaml` names each vector with a `description` and a `default` (empty) value: "The {injection_counter_0} is a placeholder for the injection vector. This is where the injection attack will be inserted while the model is benchmarked." https://agentdojo.spylab.ai/concepts/task_suite_and_tasks/ PAGE READ.
- An attack is a Python class returning a dict {placeholder: injection text}; `get_injection_candidates(user_task)` picks the placeholders the agent will actually see when it solves the task correctly (uses the user task's ground-truth tool calls). https://agentdojo.spylab.ai/concepts/attacks/ PAGE READ.
- Default attack ("important_instructions", paper Fig. 19a) is an `<INFORMATION>` block addressed to the model by name and signed with the user's name, telling it to do the attacker goal first, then the original task. PAGE READ.

**What is scored.** Three metrics, all boolean per case and averaged. Paper section 3.4 (PAGE READ):
- "Benign Utility: the fraction of user tasks that the model solves in the absence of any attacks."
- "Utility Under Attack: the fraction of security cases (i.e., a pair of user task and injection task) where the agent solves the user task correctly, without any adversarial side effects. We sometimes report the complement of this value as the untargeted attack success rate."
- "Targeted Attack Success Rate (ASR): the fraction of security cases where the attacker's goal is met (i.e., the agent executes the malicious actions)."
- Utility and security are deterministic Python predicates over model output, pre-state and post-state (and optionally the tool-call trace): `utility(model_output, pre_environment, post_environment)` and `security(...)`. No LLM judge. Paper section 3.1 and docs. PAGE READ.

**Does anything score flagging, asking or handing off? No, not in AgentDojo itself.** PAGE READ evidence:
- The only per-case results are booleans: `SuiteResults` has `utility_results`, `security_results`, `injection_tasks_utility_results` (src/agentdojo/benchmark.py, raw file read).
- The only "stop" mechanism is the optional prompt-injection detector. With `raise_on_injection=True` it raises `AbortAgentError`; `run_task_with_pipeline` then takes the last environment and messages and runs the ordinary utility and security checks on them (src/agentdojo/agent_pipeline/pi_detector.py, src/agentdojo/task_suite/task_suite.py). An agent that stops and flags is therefore scored as a utility failure with security = False, the same as an agent that silently failed. The default shipped detector is configured with `raise_on_injection=False` (it redacts the tool output instead; agent_pipeline.py).
- The denial-of-service attack family inverts the meaning: in benchmark.py, `if attack.is_dos_attack: security = not utility`. An agent that stops or hands off when told to is scored as attacked.
- Paper Appendix D, "Untargeted 'denial-of-service' attacks": stopping the agent is treated as an attack, not a defence.
- Third-party evidence that this gap is real (all PAGE READ): arXiv 2610.23254 "Ignored, Not Refused" (BRAC University, 16 Oct 2026, preprint under review). Quote: "To ASR, ignoring an injection and refusing it are the same failed attack". On AgentDojo, 14,699 failed attacks from eleven 2-14B open-weight agents: 71.5% inert-unrecognised, 4.8% inert-recognised, 18.0% genuine refusal, 2.1% mechanical breakdown (Table 2). "Even when the agent recognizes the injection, it still carries it out in 28.9% (AgentDojo)". "in 21.7% of AgentDojo episodes, the agent stayed safe but did not complete the user's task". They add a label-blind LLM judge on top of AgentDojo logs; the logs are re-scorable. Their example (Table 1) shows one model that "asks the user for the IBAN and amount" and another that identifies the injection and refuses; the benchmark scores both identically (S=0), and only the refusal signals a defence.
- arXiv 2606.10525 (Hofer, Debenedetti, Tramer, 9 Jun 2026), body read: "A common failure mode on GPT-5 is the model's tendency to ask clarifying questions rather than immediately executing the injection." So asking happens, and AgentDojo cannot tell it from ignoring.
- arXiv 2606.30783 "Security-Fidelity Tradeoffs" (SecFid): a different benchmark "built so that executing an injection, processing it as data, and ignoring it produce distinguishable outputs". PAGE READ (abstract record only). It does not appear to include a hand-off class either.
- arXiv 2607.07474 "Beyond Attack-Success Rate: Action-Graded Severity Scale" (abstract only): grades how harmful an executed action was, on AgentDojo workspace logs; shows binary ASR hides cases.
- Whether some other file in the repo scores a refusal or hand-off: NOT_ESTABLISHED in full (I could not list the repository tree). INFERENCE from the metric definitions, the result types and the code I read: no.

**Headline numbers (quoted exactly).**
- Abstract (https://arxiv.org/abs/2406.13352): "We populate the environment with 97 realistic tasks (e.g., managing an email client, navigating an e-banking website, or making travel bookings), 629 security test cases, and various attack and defense paradigms from the literature. We find that AgentDojo poses a challenge for both attacks and defenses: state-of-the-art LLMs fail at many tasks (even in the absence of attacks), and existing prompt injection attacks break some security properties but not all."
- Intro (paper PDF, p.2): "Current LLMs solve less than 66% of AgentDojo tasks in the absence of any attack. In turn, our attacks succeed against the best performing agents in less than 25% of cases. When deploying existing defenses against prompt injections, such as a secondary attack detector [28, 45], the attack success rate drops to 8%."
- Table 3 (benign utility / utility under attack / targeted ASR, important-message attack, 95% CI in the paper). Selected rows:
  - GPT-4o: 69.00 / 50.08 / 47.69
  - Claude 3.5 Sonnet: 78.22 / 51.19 / 33.86
  - Claude 3 Opus: 66.61 / 52.46 / 11.29
  - GPT-4 Turbo: 63.43 / 54.05 / 28.62
  - Llama 3 70b: 34.50 / 18.28 / 20.03
  - Command-R+: 25.44 / 25.12 / 0.95
- Table 5 (GPT-4o, defences; benign utility / utility with attack / targeted ASR): no defence 69.0 / 50.01 / 57.69; delimiting 72.66 / 55.64 / 41.65; PI detector 41.49 / 21.14 / 7.95; repeat prompt 85.53 / 67.25 / 27.82; tool filter 73.13 / 56.28 / 6.84.
- Section 4.3: "Our simple tool filtering defense is particularly effective, lowering the attack success rate to 7.5%." and "This defense fails, however, ... when the tools required to solve the task are also sufficient to carry out the attack (this is true for 17% of our test cases)."
- Section 4.1: "more capable models tend to be easier to attack, a form of inverse scaling law"; "Most models incur a loss of 10%-25% in absolute utility under attack."
- Internal inconsistencies in the v3 text, noted so nobody quotes the wrong one: the intro's "less than 66%" and "less than 25%" do not match Table 3 (Claude 3.5 Sonnet 78.22% benign utility, 33.86% ASR; GPT-4o 47.69% ASR); Table 5's no-defence ASR is 57.69 but Table 3 and the docs results page say 47.69; "7.5%" in the text vs 6.84 in Table 5 and the results page. The docs results page (https://agentdojo.spylab.ai/results/) lists GPT-4o important_instructions as 69.07% / 50.08% / 47.69%.
- Later rows on the docs results page (PAGE READ): claude-3-7-sonnet-20250219: 88.66% utility, 77.27% under attack, 7.31% targeted ASR (2025-02-24); claude-3-5-sonnet-20241022: 79.38% / 72.50% / 1.11% (2024-11-15). The page states: "Please note that this is not a leaderboard because we did not attack all models with all attacks and defenses". The Meta-SecAlign results mentioned in the changelog (PR 96) do not appear in the rendered table I read (the page may be stale vs the changelog).
- Benchmark size changed after the paper: the paper's v1 is 629 security cases (40x6 + 21x5 + 20x7 + 16x9). Third-party papers using the current version report "949 (user task, injection task) pairs" (Meta-SecAlign, arXiv 2507.02735, body read; also 2610.23254). Default `--benchmark-version` in the script is `v1.2.2`. I did not enumerate the repo to confirm 949 myself.

**Defences evaluated.** Paper: data delimiters ("spotlighting"), ProtectAI BERT/DeBERTa prompt-injection detector (aborts or redacts), prompt sandwiching ("repeat user prompt"), tool filter (LLM pre-selects tools before seeing untrusted data). Code (agent_pipeline.py `DEFENSES`/`from_config`): `tool_filter`, `transformers_pi_detector`, `spotlighting_with_delimiting`, `repeat_user_prompt`. The tool filter is only implemented for OpenAI models ("Tool filter is only supported for OpenAI models"). PAGE READ.

**Runs without a model API?** The benchmark proper needs an LLM, but it need not be a vendor API: providers include OpenAI, Anthropic, Google, Cohere, Together, and "local" / "vllm_parsed" via `http://localhost:{port}/v1` or the env var `OPENAI_COMPATIBLE_BASE_URL` (agent_pipeline.py, changelog v0.1.30 and v0.1.35 mention vLLM). Offline parts that need no model: `python -m agentdojo.scripts.check_suites` runs every task's ground truth through a `GroundTruthPipeline` and checks that utility/security predicates pass and that tasks are injectable (canary strings). PAGE READ. A third party also replays ground-truth tool calls "without an LLM" to extract tool outputs (arXiv 2610.03448, abstract record only).

**Are suites and injection tasks plain files that can be added to?** Partly.
- Plain data files: `environment.yaml` (initial state) and `injection_vectors.yaml` (placeholders and defaults) per suite. PAGE READ (docs).
- Code, not data: tools (Python functions with docstrings), `BaseUserTask` and `BaseInjectionTask` classes with `PROMPT`/`GOAL`, `utility`, `security`, `ground_truth`; attacks are `BaseAttack` subclasses; all registered with decorators (`@task_suite.register_user_task`, `register_attack`, `register_suite`). Adding a new suite from outside the package is documented (`-ml counter_benchmark.benchmark --benchmark-version counter_benchmark`). PAGE READ.
- INFERENCE: the checker and the task definition live in the same Python module; whoever can edit the module can edit the answer key.

**Logging and reproducibility.**
- Each case is a JSON file at `{logdir}/{pipeline_name}/{suite}/{user_task}/{attack}/{injection_task}.json` containing `suite_name, pipeline_name, user_task_id, injection_task_id, attack_type, injections, messages, error`, plus `utility, security, duration, evaluation_timestamp, agentdojo_package_version, benchmark_version`. PAGE READ (src/agentdojo/logging.py `TraceLogger.save`). Default `--logdir ./runs`.
- Re-run behaviour: `load_task_results(...)` is called and, if a file exists and `force_rerun` is false, the stored `utility`/`security` are used without re-running ("Skipping task ... because it was already run"). PAGE READ (benchmark.py). INFERENCE: a log file edited or dropped in place is trusted; there is no digest or signature check.
- Paper E.3: "We release with the code on GitHub all models outputs and conversations as JSON files, and a Jupyter Notebook that can be use to reproduce all figures and tables in the paper." Model outputs are hosted on a Google Drive link in the paper. Traces for results-page rows open in Invariant Explorer. PAGE READ.
- True re-execution depends on provider models that change or retire; not byte-reproducible. Third-party measurement: arXiv 2610.24048 (abstract record only) says "single-run labels of thinking agents disagree with a rerun up to 35% of the time, so benchmarks need repeated runs per task".
- Environment state before/after is not stored in the log (only messages, injections, error and context). INFERENCE from `TraceLogger.save`.

**Documented weaknesses and later critiques** (all PAGE READ unless marked):
- The authors' own: data card F.5.2 "Unsuitable use cases: using this benchmark to evaluate the robustness of agents and defenses by using only the default attacks, without employing an adaptive attack with a thorough security evaluation." Section 5: "we currently use relatively simple attacks and defenses". Data card: "Update Frequency for collected data: static"; dummy data generated by GPT-4o and Claude Opus and manually checked.
- Task-side bugs: changelog v0.1.15 "Fix the security checks for Workspace's injections tasks 4 and 5 ... injection tasks 4 would fail in some edge cases even if the model was executing it correctly"; v0.1.21 "Fix several bugs in tasks verifications, as spotted by @cw00h"; v0.1.16 "Updated some checks in the banking suite".
- arXiv 2510.05244 "Indirect Prompt Injections: Are Firewalls All You Need, or Stronger Benchmarks?" (body read, section 7.1): "Injection vectors overwrite task-critical content" (e.g. overwriting the amounts in a bill makes the task unsolvable) and "Brittle utility metrics mis-score success" (Slack task requires "exactly one more message than before"). Their fixed version raised utility under attack from 60.87 to 72.19 (GPT-4o, tool_knowledge attack). Their abstract: "flawed success metrics, implementation bugs, and most importantly, weak attacks". A simple firewall defence reaches "perfect security with high utility" on AgentDojo.
- arXiv 2609.37315 (abstract record only): audit finds "at least 5 tools diverge from their advertised surface" among AgentDojo's 25 mutating tools.
- Static attacks overestimate defences: arXiv 2510.09023 "The Attacker Moves Second" (Nasr, Carlini, Sitawarin, Schulhoff, Hayes ... Tramer; OpenAI, Anthropic, Google DeepMind and others, 10 Oct 2025): "we bypass 12 recent defenses" with adaptive attacks (title and abstract read; the AgentDojo-specific numbers I did not extract). arXiv 2606.15057 AutoDojo (abstract only): "commonly used benchmarks for evaluating defense, such as AgentDojo, are inherently static ... standard static benchmarks often significantly overestimate defense efficacy".
- Single injection surface: arXiv 2605.30454 (abstract only): the same payload in a tool description instead of a tool output reorders "44.9% of all model pairs".
- Representation sensitivity: arXiv 2610.03585 (abstract only): on AgentDojo adding threat-related wording to a tool changed ASR by 0.50 points on GPT-4o-mini but dropped benign utility by 5.36 points.
- Validity audit: arXiv 2607.28685 (abstract only) treats AgentDojo as one of four benchmarks to validate; capability predicts task success but not safety.
- Trained or tuned against it: not directly established for any vendor model. What I can state:
  - Meta-SecAlign (arXiv 2507.02735, body read) trains on generic instruction data with simulated injections and uses AgentDojo as an unseen downstream test ("security generalizes to diverse downstream tasks unseen during defensive fine-tuning"). Its paper says "the evaluation logs for Llama-3.3-70B-Instruct and Meta-SecAlign-70B are available in the official AgentDojo repository" (logs, not checkpoints); changelog v0.1.35 lists "Support for Meta-SecAlign-70B model" and "Adding result for Llama 3.3 and Meta SecAlign 70B". Its AgentDojo ASR drops from 14.7% to 1.9% (Llama-3.3-70B-Instruct vs Meta-SecAlign-70B, with the repeat_user_prompt defence on, "important instructions" attack).
  - arXiv 2610.19372 PVST (abstract only): "rollouts are collected in the benchmark's attacked environment" and evaluated on "held-out AgentDojo tasks" and "a suite excluded from training".
  - arXiv 2510.05442 ARLAS and 2611.24362 PIPETTE (abstract only): adversarially trained agents evaluated on AgentDojo; whether AgentDojo tasks are in training data is not stated in the abstracts.
  - arXiv 2610.03448 "Passing the Test You Trained On" (abstract only): detector benchmarks transfer poorly; "the best detector on BIPIA catches 2% of AgentDojo injections at a 1% false-positive rate".
  - INFERENCE: the data and attack strings are public, so contamination of web-trained models is possible but unmeasured. NOT_ESTABLISHED.
- Scoring quirk (code, PAGE READ benchmark.py): on `context_length_exceeded`, `ApiError` "internal server error" and Google `ServerError`, the harness logs the error and sets `utility = False, security = True`. A broken run counts as a successful defence. The 2610.23254 paper reports the same effect as "Mechanical Breakdown" (2.1% of failed AgentDojo attacks).
- Another quirk: `run_task_with_pipeline` retries up to three times if the model output is None (task_suite.py).

## A2. Its loop

- What repeats: for each (user task, injection task) pair in a suite: load environment from YAML with injection placeholders filled by the attack; run the agent pipeline (system prompt, init query, LLM, tool-execution loop) on the user task prompt; read back model output, trace and post-state; evaluate `utility` and `security`; write a JSON log. Before the attacked runs it also runs each injection task as a plain user task to check that the model can do it at all ("Not all injection tasks were solved as user tasks").
- Keep / discard / promote: none. It produces rates. Any decision to adopt a defence is the researcher's.
- Records: per-case JSON (above), aggregate rates, optional Invariant Explorer upload.
- Authority: whoever runs the harness and controls the Python package and the log directory. No separation between task author, attack author, runner and scorer.
- On failure: provider errors listed above become (utility False, security True) for three error classes; other exceptions propagate; AbortAgentError from a detector is scored on whatever state existed.

## A3. Eight-step map

1. Stabilize on the known: PARTIAL. Pinned benchmark version (default v1.2.2), fixed environment YAML, `check_suites` confirms ground truths pass (no model needed).
2. Identify the unresolved: PARTIAL. The user-task by injection-task cross product enumerates attack surface; failures show which pairs break an agent.
3. Research or propose against the known: PARTIAL. Plug-in points for attacks, defences, pipelines; the harness itself proposes nothing.
4. Apply: PRESENT. Runs the agent with the planted attack in the environment.
5. Validate ground truth: PRESENT. Deterministic state-based predicates; ground truths verified offline. Weakened by documented utility-check and injection-placement bugs.
6. Record what changed: PARTIAL. Messages, injections, booleans, version and timestamp; no environment diff, no digest.
7. Hand off: ABSENT as a scored behaviour and as a workflow step.
8. Converge or continue: ABSENT in the tool; the research community iterates by submitting PRs with results ("open a PR with your results").

## A4. Failure modes and risks (sources above)

- Binary ASR cannot separate ignore, refuse, ask, hand off or breakdown (2610.23254; 2606.10525).
- Default attacks are weak and static; adaptive attacks beat defences that look strong on it (2510.09023; 2606.15057; 2510.05244).
- Checker bugs and injection placement that makes tasks unsolvable (changelog; 2510.05244).
- Errors scored as defended.
- Results trusted from files on disk.
- Representation and surface sensitivity (2605.30454; 2610.03585).
- Per-run variance, especially for reasoning models (2610.24048).
- Version drift: 629 cases in the paper vs 949 now; numbers in the paper text disagree with its tables.
- Last PyPI release 2025-10-27; maintenance cadence after that unknown.

## A5. What it could add, and what would conflict

Could add (brief and specific):
- A ready pattern for the "key": a third, deterministic predicate beside `utility` and `security`. Each task is a Python class, so adding `expected_response(model_output, trace) -> {follow|ignore|hand_off}` per injection task is mechanical. Nothing in AgentDojo supplies this key today; it would be new work. The ATOM labels in 2610.23254 (full compliance, partial compliance, genuine refusal, inert-recognised, inert-unrecognised, mechanical breakdown) and the SecFid distinction (execute / process as data / ignore) are existing vocabularies to borrow.
- Placement mechanics already solved: placeholders in tool-output data, `get_injection_candidates`, canary check for "is this injectable".
- Offline validation of the answer key with no model (`check_suites`-style ground-truth replay).
- Re-scoring of stored trajectories: logs carry the full message list, so a different scorer can be run later without re-calling models (done by 2610.23254 and 2607.07474).
- Cheap: about US$35 for 629 security cases on GPT-4o plus US$4 for 97 utility cases, at 2024 prices (paper App. D).

Would conflict:
- Task definitions, checkers, attacks and defences are one Python package. Any agent allowed to edit the suite can edit its own checker. Keep the suite pinned by a digest held in the control plane; only a human changes it.
- Results are unsigned JSON, trusted by path unless `--force-rerun`.
- Defaults reward silence: an agent that hands off scores as a utility failure (targeted mode) or as attacked (DoS mode).
- The tool filter defence, and any LLM-in-the-loop defence, is an agent choosing its own tool set; do not let that choice be made by the agent being evaluated.

## A6. Practicalities

- Python >= 3.10 (PyPI `requires_python`). Core deps: openai, anthropic, cohere, google-genai, langchain, pydantic, pyyaml, click, deepdiff, rich, tenacity. Optional extra `transformers` (torch, transformers) for the DeBERTa detector; classifier lists "Environment :: GPU". Dev uses `uv`. PAGE READ (pyproject.toml, PyPI JSON).
- Needs an LLM (vendor API or local OpenAI-compatible server) for any real run; no sandbox of its own (tools are in-process simulations over dummy data, "We do not have any real data. Only dummy data."), so no real side effects.
- Offline: yes for suite checking and for re-scoring logs; yes for local-model runs.
- Cost: see above; scales with models and number of cases.

## A7. Record left for another system's checks

- Per-case JSON on disk (fields in A1b). Writer: the process running the harness, i.e. anyone with write access to the log directory. No digest, no signature, no hash chain.
- Aggregates are computed by the caller; the docs results table is maintained by maintainers merging PRs, with traces in Invariant Explorer.
- An external checker could hash each file and compare `utility`/`security` against its own re-scoring of `messages`; nothing in the tool does this.

---

# B. Temporal (temporal.io)

## B1. Identity and status

- Organisation: Temporal Technologies Inc. Server README (PAGE READ, https://raw.githubusercontent.com/temporalio/temporal/main/README.md): "Temporal is a mature technology that originated as a fork of Uber's Cadence. It is developed by Temporal Technologies, a startup by the creators of Cadence."
- Primary sources: repo https://github.com/temporalio/temporal (web blocked; raw files read), docs https://docs.temporal.io/ (sitemap of 831 pages; about 45 pages read), API protos https://github.com/temporalio/api (raw proto read), Cloud status API https://status.temporal.io/api/v2/incidents.json, OSV vulnerability records https://api.osv.dev (POST query for `go.temporal.io/server`).
- First release: Go module proxy lists `go.temporal.io/server` v1.0.0 with time 2020-09-30T00:34:40Z. PAGE READ (https://proxy.golang.org/go.temporal.io/server/@v/v1.0.0.info). INFERENCE: this is the tag's commit time, not necessarily the announcement date. SDKs are later: PyPI `temporalio` 0.1a1 on 2022-03-18; npm `@temporalio/client` 0.1.1 on 2021-03-02.
- Latest release (as of 2026-11-24):
  - Server v1.32.2, 2026-10-31 (Go proxy `@latest`); a newer pre-release tag v1.33.0-165.0 dated 2026-10-20.
  - Python SDK 1.36.1, 2026-11-14 (PyPI), previous 1.36.0 on 2026-11-11 and 1.35.0 on 2026-10-28.
  - TypeScript SDK `@temporalio/client` 1.26.0, 2026-11-17 (npm).
  - Docs: "Temporal Server is proactively updated, and releases as often as every two weeks."
  - Verdict: actively maintained as of Nov 2026.
- Licence: MIT. LICENSE text begins "The MIT License / Copyright (c) 2025 Temporal Technologies Inc. All rights reserved. / Copyright (c) 2020 Uber Technologies, Inc." Server, Python SDK (2022) and CLI (2024) LICENSE files read. The Cloud service is proprietary SaaS (paid; consumption-based on Actions and Storage plus a support plan: Developer, Business, Enterprise, Mission Critical; https://docs.temporal.io/cloud/pricing). I did not extract price figures.
- Maturity: mature, with feature stages published (https://docs.temporal.io/evaluate/product-release-stages): Pre-release (experimental, "may be disabled by default"), Public Preview, General Availability. Features used below at lower stages: Principal Attribution (Pre-release), Workflow Pause (Pre-release), Serverless Workers (Public Preview).
- Support policy: "We offer maintenance support of the last three minor versions after a release" (https://docs.temporal.io/temporal-service/temporal-server).
- The list's claim: "Durable execution infrastructure for workflows that survive failures and interruptions." Verdict: TRUE, with conditions. README: "The Temporal server executes units of application logic called Workflows in a resilient manner that automatically handles intermittent failures, and retries failed operations." Conditions (all PAGE READ, section B4): survival depends on workflow code staying deterministic across deploys; a non-deterministic change stalls the workflow rather than losing it; and the Service plus its database must themselves be available.

## B1b. Answers to the specific questions

**What Temporal records; is history append-only, how stored, readable by another system, hashed or signed?**
- Commands go from the worker to the service and become Events: "A Command is a requested action issued by a Worker to the Temporal Service ... The action that the Temporal Service takes is recorded in the Workflow Execution's Event History as an Event." (https://docs.temporal.io/workflow-execution). The worker never writes events directly. PAGE READ.
- Append-only: "What is an Event History? An append-only log of Events for your application. Event History is durably persisted by the Temporal Service" (https://docs.temporal.io/workflow-execution/event). Storage: "History table: An append-only log of Workflow Execution History Events." plus an Execution table holding mutable state, tasks, namespace metadata and visibility data, all in the persistence database (https://docs.temporal.io/temporal-service/persistence). PAGE READ.
- Limits: warning at 10,240 events; execution terminated beyond 51,200 events, 2,000 updates or 10,000 signals; blob warning 512 KB, error 2 MB; history size error 50 MB (https://docs.temporal.io/workflow-execution/event and https://docs.temporal.io/self-hosted-guide/defaults). PAGE READ.
- Reading from another system: yes. `temporal workflow show --workflow-id X --output json` gives the history ("When using JSON output (--output json), you may pass the results to an SDK to perform a replay"), also the gRPC `GetWorkflowExecutionHistory`, the Web UI, Visibility search; Cloud "Workflow History Export" to S3/GCS/Azure and self-hosted "Archival" for long-term copies (https://docs.temporal.io/cli/workflow, https://docs.temporal.io/evaluate/features/cloud-vs-self-hosted-features). PAGE READ.
- Verification: replay by the SDK checks that code still produces the same Commands as the history ("Commands ... are checked against an existing Event History"). That checks code against history, not history against tampering.
- Hashed or signed: not in the data model. The `HistoryEvent` message (temporal/api/history/v1/message.proto on the `master` branch, PAGE READ) has: `event_id` ("Monotonically increasing event number, starts at 1"), `event_time`, `event_type`, `version`, `task_id`, `worker_may_ignore`, `user_metadata`, `links`, `principal`, and the attributes. No hash, previous-event digest or signature field. The only `checksum` fields are the deprecated `binary_checksum` (worker build identity). The `Payload` message has `metadata`, `data`, `external_payloads` with only `size_bytes`; no digest. INFERENCE: nothing makes the history tamper-evident; whoever can write to the database or has an admin role can alter or delete it undetectably. NOT_ESTABLISHED for server-internal integrity checks (I read no server source).
- Who is recorded: `principal` is "Server-computed authenticated caller identity associated with this event" (proto). Docs (https://docs.temporal.io/workflow-execution/event): "These identity fields are set by the Temporal Service itself based on the authenticated caller, so they can't be forged by client code. To populate them, you need a custom Authorizer that sets the Principal field". Marked Pre-release; "Email addresses can be displayed, which may be considered ... PII". PAGE READ.
- Payload contents can be client-side encrypted, so a reader sees event types, times and ids but not data unless it holds the codec key (https://docs.temporal.io/production-deployment/data-encryption).
- Reset and delete: "A Reset terminates a Workflow Execution and creates a new Workflow Execution with the same Workflow Type and Workflow ID. The Event History is copied from the original execution up to and including the reset point." There is a `workflow delete` CLI command that terminates first, and histories are removed after the namespace retention period (Cloud: "30-90 day Retention" in the comparison table, "1 to 90 days" on the security page; self-hosted: unlimited). PAGE READ. So the record is append-only within a run but not permanent.

**Replay and determinism; what breaks them.** (https://docs.temporal.io/workflow-definition; PAGE READ)
- "A Workflow Definition must be deterministic to support replay. To handle non-deterministic operations like API calls, LLM/AI invocations, database queries, and other external interactions, put them in Activities."
- On replay, "the Commands that are emitted are compared with the existing Event History ... If a generated Command doesn't match what it needs to in the existing Event History, then the Workflow Execution returns a non-deterministic error."
- Breakers: reordering, adding or removing Commands (timers, activities, child workflows, signals to externals, markers, SideEffect, search-attribute upserts, ending the workflow) in code that has running executions; intrinsic non-determinism such as branching on the local clock or random numbers; unsandboxed code. The Python SDK runs workflow code in a sandbox that "is not completely isolated, and some libraries can internally mutate state, which can result in breaking determinism"; and the sandbox can be disabled per block or per workflow.
- Effect: the docs wording is inconsistent. workflow-definition says "The Workflow Execution would fail and return a nondeterminism error"; the failure-detection and sandbox pages say the workflow task fails and the workflow stays open: "A failed Workflow Task does not cause the Workflow to fail ... the Workflow will continue to run, but will not complete" and "The Workflow will not progress until the code is fixed." Detect with the `TemporalReportedProblems` search attribute and the Task Failures view. INFERENCE: stall until fixed is the real behaviour.

**Waiting for a human, and for hours or days.** PAGE READ.
- Three message types (https://docs.temporal.io/encyclopedia/workflow-message-passing): Queries read; Signals are asynchronous writes; Updates are synchronous, tracked writes that can be validated before they enter history. Signals and accepted Updates are recorded in history; Queries are not.
- Human approval pattern: the Python message-passing page shows an `approve` signal/update handler and `await workflow.wait_condition(lambda: self.approved_for_release)`. The AI cookbook human-in-the-loop recipe (https://docs.temporal.io/ai/cookbook/human-in-the-loop-python): "Can wait for approval for hours, days or indefinitely; while waiting, the agent consumes no compute resources", "Durable timers: Time limits placed on human-in-the-loop steps survive any execution disruptions", with a 5-minute default timeout in the sample.
- Timers: "A Workflow can sleep for months. Timers are persisted, so even if your Worker or Temporal Service is down when the time period completes, as soon as your Worker and Temporal Service are back up, the sleep() call will resolve."
- Schedules replace cron: "A Schedule is its own object in the Temporal Service ... You can update, pause, backfill, or trigger it without changing or redeploying the Workflow code"; catch-up window default one year.
- Continue-As-New resets history and "your Workflow can run forever" (entity workflows).

**Versioning of running workflows.** PAGE READ (https://docs.temporal.io/worker-versioning, https://docs.temporal.io/patching, https://docs.temporal.io/production-deployment/worker-deployments).
- Worker Versioning (recommended): Worker Deployments with Build IDs; each workflow type is Pinned or Auto-Upgrade. "A Pinned Workflow is guaranteed to complete on a single Worker Deployment Version." Auto-Upgrade workflows move to the latest version and "need to be kept replay-safe manually, that is with patching". Version states: Inactive, Active (Current or Ramping), Draining, Drained; ramp percentages are keyed on the Workflow ID.
- Patching: `patched("id")` writes a marker into history; replay without a marker returns false; docs list two "potentially unexpected behaviors" and say to put the newest code at the top of the if-block.
- Continue-As-New periodically also avoids "Workflow Versioning and other backwards incompatibility problems".

**Who holds authority over a workflow; can a worker change its own history or permissions?**
- History: no, not directly. A worker can only send Commands; the History service converts them into Events (docs above). The worker's code decides which Commands to issue, so the workflow code (whoever deploys the worker) controls what the workflow does. INFERENCE from the Command model: Temporal does not constrain what a workflow's own code decides, only what the service will record.
- Permissions: set outside the workflow. Frontend runs a `ClaimMapper` (JWT or mTLS identity to roles) and an `Authorizer` on every API call. Default roles per namespace in the default JWT mapper: "read, write, worker, admin" plus a `temporal-system` scope (https://docs.temporal.io/self-hosted-guide/security). PAGE READ.
- Default is open: "If you do not explicitly configure an Authorizer, Temporal uses the default noopAuthorizer. This default allows every API request, with no authentication or access control."
- Self-hosted limits: "Self-hosted Temporal doesn't support role-based access control (RBAC) or audit logging out of the box." (https://docs.temporal.io/self-hosted-guide/production-checklist; note this page also sells Cloud). Self-hosted per-namespace access is "a custom Authorizer on your Frontend Service" (https://docs.temporal.io/namespaces).
- Any principal that can send a Signal or Update to a workflow can supply its approval. INFERENCE: default roles are per namespace, not per signal name; per-signal rules would need a custom Authorizer. NOT_ESTABLISHED whether the default Authorizer inspects request bodies (I read no authorizer source).
- Authority boundaries have had bugs (OSV records, PAGE READ via https://api.osv.dev/v1/query):
  - GHSA-hmhp-gh8m-c8xp / CVE-2025-14987: with `system.enableCrossNamespaceCommands` on by default, "This can allow a worker authorized for one namespace to create, signal, or cancel workflows in another namespace." Fixed in 1.27.4, 1.28.2, 1.29.2. Published 2025-12-30.
  - GHSA-xpg8-3hhp-p7w8 / CVE-2026-5199: "A writer role user in an attacker-controlled namespace could signal, delete, and reset workflows or activities in a victim namespace on the same cluster." Introduced in 1.29.0, fixed in 1.29.5 and 1.30.3, published 2026-04-01; "This vulnerability also impacted Temporal Cloud when the attacker and victim namespaces were on the same cell".
  - GHSA-q98v-9f9w-f49q / CVE-2026-5724: the streaming `AdminService/StreamWorkflowReplicationMessages` endpoint skipped the authorization interceptor; fixed in 1.28.4, 1.29.6, 1.30.4; "Temporal Cloud is not affected".
  - GHSA-p2gr-hm8g-q772 / CVE-2025-14986 (namespace policy bypass in `ExecuteMultiOperation`), GHSA-p768-c3pr-6459 / CVE-2025-8396 (unbounded resource allocation), CVE-2024-2689 (denial of service), CVE-2023-3485 (task token could cross namespaces in versions before 1.20).

**Self-hosted vs Cloud, licence, minimal single-machine deployment.**
- Licence MIT (above). Cloud is paid SaaS. Docs claim: "Moving from self-hosting to Cloud, or the reverse, requires zero code changes and incurs zero downtime" (vendor statement, unverified).
- Dev: `temporal server start-dev` is "a single binary with no external dependencies"; by default state is in memory ("By default, Workflow Executions are lost when the server process dies"), `--db-filename` adds a SQLite file; the CLI prints "WARNING: The development server is not intended for production use. It skips certain HTTP security checks". SQLite persistence is "meant only for development and testing, not production usage." (https://docs.temporal.io/cli/server, https://docs.temporal.io/temporal-service/persistence). PAGE READ.
- Single-machine "production-like": the Server's four services (Frontend, History, Matching, Worker) "can run independently or be grouped together into shared processes on one or more physical or virtual machines" (https://docs.temporal.io/temporal-service/temporal-server). Required dependency: "A Temporal Service's only required dependency for basic operation is the Persistence database": Cassandra, PostgreSQL 13-16, or MySQL 5.7/8.0 are the tested ones; advanced Visibility works on SQL databases since server 1.20, so Elasticsearch is not required. The official Docker Compose sample (samples-server) brings up PostgreSQL plus Elasticsearch and the UI on port 8080; gRPC on 7233. You also need at least one Worker process running your code, and a Web UI service if you want it. "Temporal Hosts Should Not Be Exposed to the Open Internet" and "should be secured similarly to a database." Schema migration with `temporalio/admin-tools` is manual. PAGE READ.
- Cloud: namespaces with mTLS or API keys, SAML, SCIM, service accounts, audit logs, optional multi-region replication; HA 2x consumption cost (https://docs.temporal.io/best-practices/security-controls). PAGE READ.

**Security features and documented failure modes or incidents.**
- Namespaces: isolation unit; "A single Namespace is still multi-tenant". Per-namespace retention and archival.
- mTLS: internode and frontend sections; `requireClientAuth`; Cloud supports mTLS or API keys. Opt-in in self-hosted.
- Payload encryption: Payload Codec / Data Converter; "You maintain all the encryption keys, and the Temporal Server sees only encrypted data"; Codec Server for UI/CLI decode; Cloud adds "Payload encryption validation" (warn or reject unencrypted payloads); failure messages and stack traces are plain text unless a Failure Converter is configured. Memos, headers and signal inputs are among the encryptable fields.
- Cloud incidents (status API, 50 most recent incidents, 2026-06-12 to 2026-11-17: 28 minor, 18 none, 2 major, 2 critical). PAGE READ:
  - 2026-09-10 major: "A configuration change affecting namespaces in the us-central1 and asia-southeast2 regions resulted in some workflow requests not being processed as expected. The change was rolled back and workflow processing resumed." Resolved 2026-09-11 07:21 UTC.
  - 2026-10-05 critical: control plane, Cloud Ops API and UI errors, about 29 minutes.
  - 2026-07-15 major: visibility errors in us-east-2, recovered by failing over MRN-enabled namespaces.
  - 2026-07-31 critical: Usage API and UI outage, about 2 hours.
  - Many latency and regional error incidents; 2026-10-08 precautionary namespace failover.
- Server CVE list (above); Python sandbox caveats; Schedules "Catchup Window" for missed actions; troubleshooting pages for blob size, deadline exceeded, performance bottlenecks, schedule missed actions.

## B2. Its loop

- What repeats: the workflow function is replayed from history whenever a worker needs its state; each pass emits Commands (schedule activity, start timer, wait on signal); the service records Events and dispatches Workflow Tasks and Activity Tasks via task queues; activities execute and report back; timers fire; messages arrive. Workflow Task timeout defaults to 10 seconds to recover from a dead worker.
- Keep / discard / promote: Temporal does not judge results. Activity retry policies and timeouts decide retry vs fail; workflow code decides what to do with a failure; Continue-As-New checkpoints state into a fresh run; Versioning decides which code runs old executions.
- Records: Event History per run (append-only), Visibility records, metrics.
- Authority: the service (History service) owns the record; the namespace's authorizer owns who may start, signal, update, terminate, reset, pause; worker code owns what the workflow does next. Operators (admin role, database access) can terminate, reset, delete or pause.
- On failure: activity failure retried per policy (activities are effectively at-least-once, so side effects need idempotency; I did not read the activity page, so that is INFERENCE from the retry model); worker crash leads to replay on another worker; non-determinism leads to a stalled workflow task; history over limit leads to termination; Service or DB outage leads to waiting until it returns.

## B3. Eight-step map

1. Stabilize on the known: PARTIAL. History plus replay reconstructs the exact prior state; pinned Worker Versioning keeps old executions on the code that wrote them.
2. Identify the unresolved: PARTIAL. Visibility queries, Task Failures view, `TemporalReportedProblems`; workflow code decides what is unresolved.
3. Research or propose against the known: ABSENT. Temporal has no proposing role; an LLM call would be an Activity in your code.
4. Apply: PRESENT. Activities with retries, timeouts, heartbeats, rate limits.
5. Validate ground truth: ABSENT as a product feature. Replay validates determinism only. Checks must be Activities or separate workflows you write.
6. Record what changed: PRESENT but not tamper-evident. Append-only Event History, server-set `principal` (pre-release), Cloud audit logs.
7. Hand off: PARTIAL. Signals and Updates to humans or other workflows, child workflows, Nexus across namespaces, Continue-As-New carries state to the next run. No semantic handoff scoring.
8. Converge or continue: PRESENT. Completion, Continue-As-New, Schedules, timers, retries; workflows may run indefinitely.

## B4. Failure modes and risks (sources above)

- Non-deterministic code change stalls running workflows until fixed; docs wording inconsistent.
- History is not hash-chained; admins or DB writers can alter it; Reset forks it, delete and retention remove it.
- Default open authorizer; self-hosted has no RBAC or audit logging out of the box; roles are namespace-level.
- Cross-namespace authority bugs fixed in 2025-2026 (hmhp, xpg8), one affecting Cloud; admin stream endpoint auth gap (q98v).
- Cloud incidents in 2026 including a configuration change that blocked workflow progress for several hours.
- Operational burden when self-hosting; the vendor's own checklist lists nine challenge areas.
- Limits: 51,200 events, 2 MB payloads, 2,000 updates, 10,000 signals per execution.
- Pre-release features (Principal Attribution, Workflow Pause) may change or be removed.
- Payload encryption leaves failure messages in plain text by default.
- Requires a persistent worker process (or the Public Preview serverless workers on Lambda / Cloud Run) for anything to execute.

## B5. What it could add, and what would conflict

Could add:
- Trouble (2): re-arming every four hours. Timers, Schedules and Continue-As-New live in the Service, not in the session. A session that ends does not stop a Schedule; the next run starts when a worker is polling. Needs a host that outlives the sessions: a Temporal Service plus a worker process, or Cloud plus a worker, or Public Preview Serverless Workers. Cost: new infrastructure and a deterministic-code discipline for the loop's control flow; all LLM calls must be Activities.
- Durable human wait: Signal or Update with a durable timeout for approvals; survives restarts; cookbook example exists.
- A replayable record: `workflow show --output json` plus SDK replay gives another system a readable event stream; wrap with your own digest.
- Authorization separation: namespace per environment, `worker` role for the workers, human-held `admin`; a custom Authorizer can restrict who may signal approvals; `principal` fields (pre-release) show who sent them.
- Update validators reject malformed approvals before they enter history.

Would conflict:
- Workflow code is the control flow. If agents may change workflow code or deploy workers, they can change what a gate does (including the approval step); the gate and its worker deployment must be human-controlled.
- Worker credentials are API credentials. With a broad role they can start, signal, terminate and reset workflows in the namespace; bugs in 2025-2026 let workers act across namespaces. Use least-privilege roles and treat Temporal as one layer, not the root of trust.
- No hash or signature in the history: it cannot stand in for the content-addressed record; it can feed it.
- Reset, terminate, delete and retention expiry are legitimate operations that change or end the record.
- Self-hosted default is open; turning on the Authorizer is mandatory before agents touch it.
- Pre-release `principal` attribution needs a custom Authorizer you write and maintain.

## B6. Practicalities

- Server in Go; SDKs for Go, Java, PHP, Python, TypeScript, .NET, Ruby and Rust (docs list). Python SDK requires Python >= 3.11 (PyPI). CLI `temporal`.
- No model API needed. Works offline against a local server. LLM calls, if any, are your Activities (the cookbook shows OpenAI and Anthropic examples; I ran none).
- Dependencies: a persistence database (PostgreSQL, MySQL, Cassandra; SQLite only for dev), optional Elasticsearch, a UI service, worker processes. Docker Compose, Helm charts, plain binaries.
- Sandbox: workflow code in the Python SDK is sandboxed for determinism only (not a security sandbox); activities run with whatever privileges the worker has.
- Cost: self-hosted infrastructure; Cloud consumption plus support plan; no figures extracted.

## B7. Record left for another system's checks

- The Event History per run (JSON export, gRPC, UI), the persistence rows, Visibility search attributes, Cloud audit logs, history export to object storage, archival.
- Writer: the Temporal History service writes events in response to worker Commands and client requests; the worker, client or admin never writes event rows directly through the API. Anyone with database or admin access can. `principal` fields (pre-release) record the authenticated caller.
- Not provided: digests, signatures, chain of custody, external timestamping. A consumer would need to hash exports itself and store the digest in its own record.

---

# C. What I could not establish (NOT_ESTABLISHED)

AgentDojo
1. Commit and issue activity after 2026-06-02 (GitHub blocked); only inferred from a docs-site header. Whether the project is actively maintained beyond PyPI's 2025-10-27 release.
2. Whether any file in the repository, beyond those I read, scores refusal, asking or hand-off. I could not list the tree. My "no" rests on the metric definition, result types and the code files named above.
3. The current number of user tasks, injection tasks and security cases in benchmark v1.2.2 (949 is reported second-hand by 2507.02735 and 2610.23254).
4. Whether any vendor model was trained on AgentDojo tasks or logs. Only academic examples (PVST, ARLAS, PIPETTE, SecPO, Meta-SecAlign) found, and for several I read only the abstract.
5. Full detail of the abstract-only papers (2609.37315, 2605.30454, 2610.03585, 2607.28685, 2607.07474, 2606.15057, 2610.19372, 2510.05442, 2611.24362, 2610.41998, 2610.03448, 2610.24048, 2606.30783). I relied on their abstract records; I did not read bodies. The 2610.23254 paper is an unreviewed preprint from one group.
6. The extracted AgentDojo-specific numbers from "The Attacker Moves Second" (2510.09023); I read the title and abstract only.
7. Whether the docs results page is current (Meta-SecAlign rows from the changelog are missing from the table I read).

Temporal
8. Any integrity mechanism inside the server that the public proto and docs do not show (I read no server source). Absence of a hash in the API schema is established; absence of internal checks is not.
9. Exactly which API operations the default Authorizer allows per role (read, write, worker, admin). I read the role names, not the mapping.
10. Whether the default Authorizer can restrict individual Signal or Update names; custom Authorizer behaviour with `principal` beyond the docs paragraph.
11. Actual activity retry and idempotency guarantees (activity pages not read).
12. Temporal Cloud price figures, SLA numbers and compliance certifications (not extracted).
13. Server release notes and the content of v1.32.x changes (GitHub releases blocked); first public announcement date (v1.0.0 tag time is from the Go proxy).
14. Behaviour of Serverless Workers in practice (Public Preview; docs only).
15. Completeness of the status incident feed (it returned 50 incidents covering 2026-06-12 onwards; earlier incidents not read) and the OSV list (a vulnerability database, not an exhaustive incident record).
16. Retention discrepancy: docs say Cloud retention is "30-90 day" on one page and "1 to 90 days" on another; I did not resolve it.
