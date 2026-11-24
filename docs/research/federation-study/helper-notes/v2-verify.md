# v2 verification notes (claims C8 to C13)

All sources fetched fresh on 2026-11-24 (container clock) with curl through the proxy. Nothing was executed. Working copies are in `/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/federation/v2dl/` (folders c8 to c13). The first helper's dl-* folders and findings-* files were not opened.

Result key: CONFIRMED / CORRECTED / NOT_CONFIRMED / NOT_ESTABLISHED.

---

## C8. Inspect AI and METR (Vivaria to Inspect, Hawk)

**Result: CONFIRMED (both halves). Date caveat: none of the three pages shows a trustworthy date.**

### 8a. Vivaria README and vivaria.metr.org

- URL: https://raw.githubusercontent.com/METR/vivaria/main/README.md
- Quote (heading "Transitioning to Inspect"): "METR is transitioning its internal tooling from Vivaria to [Inspect](https://inspect.ai-safety-institute.org.uk/) for evaluations and agent elicitation research. While Vivaria remains available as an open-source tool, we recommend that new projects consider using Inspect instead"
- Same section also says: "While Vivaria remains functional and open source, we are ramping down new feature development."
- METR-hosted docs, https://vivaria.metr.org/ : identical section. Quote: "METR is transitioning its internal tooling from Vivaria to Inspect for evaluations and agent elicitation research."
- Date: the README is a raw file with no date, and I could not read the commit date (GitHub web and API blocked). The vivaria.metr.org page body shows no date. The HTTP response header on vivaria.metr.org carries `last-modified: Sun, 15 Feb 2026 23:51:54 GMT`; that is server metadata, not a date printed on the page, and it is a site rebuild time, not necessarily the date the paragraph was written. A different page on the same site (https://vivaria.metr.org/comparison-with-inspect/) says "This page was last updated on August 3, 2024."
- Neither the README nor vivaria.metr.org mentions Hawk. Both still link the old Inspect host `inspect.ai-safety-institute.org.uk`.

### 8b. METR's resources page

- The page is titled "Resources for Measuring Autonomous AI Capabilities", URL https://metr.org/measuring-autonomous-ai-capabilities/ (https://metr.org/resources and /resources/ both return 404). It is METR's own site, linked from the metr.org navigation.
- Quote 1 (section "Open Source Software"): "METR currently uses UK AISI's Inspect framework for evaluating autonomous capabilities, and our open-source Hawk platform for running agent evaluations at scale."
- Quote 2: "Hawk Evaluation Platform / METR's open-source platform for running AI agent evaluations at scale, built on Inspect AI"
- Quote 3: "Vivaria Evaluation Platform / Vivaria was METR's previous evaluation platform, which ran AI agents on tasks, logged their actions and provided efficient ways to study the results, at a large scale (e.g. databases and dashboards) and small scale (e.g. editing a run part-way through to see how this would change the results)."
- Hawk's own site, https://hawk.metr.org/ (linked from metr.org): "Inspect Hawk ... Run Inspect AI evaluations at scale on AWS."
- Date: the page has no publish or update date. The BibTeX block has empty `year = {}` and `month = {}`. No `Last-Modified` header, no `<lastmod>` in https://metr.org/sitemap.xml for this URL. The page does contain two internal date hints that disagree: the evaluation-reports list runs up to "September 22, 2026" (so the page was edited on or after that date), but a footer line near the end says "This page is up to date as of mid-March 2025. Consider checking Research for newer outputs." That footer is stale text on a page that has clearly been edited since.

### Overstatement check

- "now calls Vivaria 'METR's previous evaluation platform'": the wording is exact, but "now" implies a change over time that I cannot show (no page history). The two METR pages are consistent in direction but not in detail: the README/Vivaria docs say "transitioning", the resources page says "previous" and names Hawk.
- The resources page is not named "resources page" in its title or URL; the first helper's label is a fair description but a reader searching for `metr.org/resources` will get a 404.

---

## C9. Inspect AI documentation (grader default; log integrity)

**Result: 9a CONFIRMED. 9b CONFIRMED with a qualification (the docs do say "data integrity and audit trails", and one SHA-256 field exists, neither is log tamper evidence).**

### 9a. Grader falls back to the evaluated model

- URL: https://inspect.aisi.org.uk/model-graded.html (section "Overview")
- Quote: "Model selection follows this precedence: If `model` is provided, it is used ... Else if `model_role` is provided (default: "grader"), the model bound to that role (via `eval(..., model_roles={...})` or `--model-role grader=...`) is used ... Pass `ModelRole("grader", required=True)` ... to raise an error when the role is not bound instead of falling back to the model being evaluated. Else the model currently being evaluated is used."
- Also on the same page: "Bind a `model_role` (default: "grader") at eval time. Pass `ModelRole("grader", required=True)` when the scorer must not fall back to the model being evaluated."
- API reference, https://inspect.aisi.org.uk/reference/inspect_ai.scorer.html#model_graded_qa, `model_role` parameter: "Named model role to use for grading (default: "grader"). ... Ignored if `model` is provided. ... If no role-bound model is available and the role is not required, the model being evaluated (the default model) is used."
- Date: none shown on either page.
- Wording check: "falls back to the model being evaluated unless a separate grader model or model role is set" is accurate. It is a fallback only when no `model=` is passed and no model is bound to the `grader` role and the role is not marked `required=True`.

### 9b. Log documentation: hashing, signing, tamper evidence

Pages searched (all fetched fresh as HTML, converted to text, searched case-insensitively):
1. https://inspect.aisi.org.uk/eval-logs.html
2. https://inspect.aisi.org.uk/reference/inspect_ai.log.html
3. https://inspect.aisi.org.uk/log-viewer.html
4. https://inspect.aisi.org.uk/eval-sets.html
5. Whole-site text dump https://inspect.aisi.org.uk/llms-full.txt (searched for the same terms plus "audit", "append-only", "attest", "cryptograph")

Counts (eval-logs / log API reference / log-viewer / eval-sets):
- "hash": 0 / 0 / 0 / 0
- "tamper": 0 / 0 / 0 / 0
- "immutable": 0 / 0 / 0 / 0
- "sign", "signed", "signing", "signature" as whole words: 0 / 0 / 0 / 0 (substring hits were only "assignment", "assigned", "signals")
- "checksum", "cryptograph": 0 on all four
- "integrity": 1 / 0 / 0 / 0

What was found that bears on the claim:
- eval-logs.html, "Editing Logs": "Inspect provides functions for modifying logs while maintaining data integrity and audit trails." and "All post-eval edits are recorded in `log.log_updates` as an append-only edit history with provenance (author and reason), providing a full audit trail." Also "When you edit a score, a ScoreEditEvent is automatically added to the sample's event log. This provides a complete audit trail of all score modifications." This is an application-level edit history, not a hash, signature or tamper-evidence mechanism. A first-helper sentence "says nothing about integrity" would be wrong; "nothing about hashing, signing or tamper evidence" holds.
- reference/inspect_ai.log.html: field `selection_digest` ("SHA-256 (hex) of the current attempt's selection") in the shard-merge ledger entry (`EvalShardEntry`). It hashes the sample selection for shard merging, not log contents.
- `write_eval_log(... if_match_etag=...)`: "ETag for conditional write. If provided and writing to S3, will only write if the current ETag matches." Concurrency control, not integrity.
- eval-logs.html repeatedly warns "Only retry logs you trust" and "only for logs you trust" (`trust_log=True`), which implies logs are treated as unauthenticated input.
- Outside the log pages, the Agent Bridge page, https://inspect.aisi.org.uk/agent-bridge.html section "Adversarial Models": "An adversarial model is one that may try to bypass controls, tamper with evidence, or manipulate the evaluation ..." and "The transcript is the agent's own account of its tool use. Inspect records model calls ... It doesn't run or check the tools the agent runs inside the sandbox." Relevant context for the first helper's point, but it is not in the log documentation.
- Date: none shown on any of these pages.

---

## C10. DSPy and GEPA

**Result: 10a CORRECTED (sentence exists, in a different DSPy page than the GEPA API pages; exact quote supplied). 10b CONFIRMED (numbers are in the body text and appendix table, not in the abstract; preprint only).**

### 10a. "deliberately allows prompts to overfit"

- URL: https://dspy.ai/current/getting-started/gepa-optimization/ (DSPy "Getting Started" page, section "Choosing the training and validation sets")
- Quote: "If you omit `valset`, GEPA reuses `trainset` for selection. That can be useful for inference-time search, where the goal is to find the best output for the examples at hand, but it deliberately allows prompts to overfit those examples. Pass a separate validation set when you care about performance on unseen data."
- Date: the page footer shows "August 26, 2026" (unlabelled, probably a last-updated date from the docs build).
- Where it is NOT: I searched all 176 pages in the dspy.ai/current sitemap and all 132 pages in the gepa-ai.github.io/gepa sitemap for "deliberately allows" (one hit, the page above) and for "overfit" (hits in a few other pages, none with this sentence). The API page https://dspy.ai/current/api/optimizers/GEPA/overview/ does not carry it; there `valset` is documented only as "The validation set to use for optimization." and an "Inference-Time Search" section says to set "valset to your evaluation batch".
- Related text in the DSPy source, https://raw.githubusercontent.com/stanfordnlp/dspy/main/dspy/teleprompt/gepa/gepa.py (version 3.5.0 on main): the `compile` docstring says "If no valset is provided, GEPA will use the trainset for both." and a runtime warning says "No valset provided; Using trainset as valset. This is useful as an inference-time scaling strategy where you want GEPA to find the best solutions for the provided tasks in the trainset, as it makes GEPA overfit prompts to the provided trainset. In order to ensure generalization and perform well on unseen tasks, please provide separate trainset and valset."
- Wording check: the first helper's paraphrase is right, but if it cited the GEPA library docs or the DSPy API reference page for the phrase, that is wrong; the phrase is only on the Getting Started page. The GEPA library's own `optimize` docstring (https://raw.githubusercontent.com/gepa-ai/gepa/main/src/gepa/api.py) says only "If not provided, GEPA reuses the trainset."

### 10b. arXiv 2610.09239

- Abstract page: https://arxiv.org/abs/2610.09239. Title "The Winner's Curse in LLM Self-Improvement Loops: Selection Noise, Lock-in, and Acceptance Rules", authors Litao Hu and Yutong Tang, "[Submitted on 7 Oct 2026]", v1 only, cs.AI/cs.LG.
- The abstract does not contain 38.8 or 19.2. Relevant abstract sentences: "In a pre-registered study, the final selection-set score of greedy loops exceeded held-out accuracy by 13 to 20 points with 16 selection items and by 1 to 5 points with 256." and "Gains measured on the selection set also exceeded held-out gains ... in the validation scores of GEPA and MIPROv2."
- Body, Section 5.4 (HTML https://arxiv.org/html/2610.09239v1, PDF https://arxiv.org/pdf/2610.09239v1): "The validation score on which GEPA selects gave a different picture. With 16 items it put the improvement at 38.8 points on TREC for a real 19.2, at 18.8 on Banking77 for a real 1.2 ± 1.7, and at 6.2 on GSM8K for a program 0.9 points worse. With 256 items the two differed by at most 3 points (Appendix Table 10)."
- Appendix Table 10 caption: "GEPA at a common budget of 1000 metric calls (points; mean ± s.e. over seeds)." Row TREC, n_val = 16, runs = 5: inflation +14.1 ± 2.7, reported gain +38.8 ± 4.6, held-out gain +19.2 ± 2.0.
- Conditions the first helper's wording leaves out: 1000 metric calls; five seeds; task model Qwen3.5-4B, proposer Qwen3.8-27B; "reported gain" is defined as "validation score of the returned program minus that of the starting program", and Appendix B says this measure "was added as a measure after the first eight runs" (a disclosed deviation from the recorded plan); the GEPA part is not the pre-registered study (the abstract's pre-registered study is the greedy-loop one). At 2250 calls the 16-item overstatement on TREC was 26.5 points ("26.5 points against -1.9"), held-out gains 18.5, 20.4, 19.0 for 16, 64, 256 items. The authors say they measure "the optimism of the validation scores on which the optimizers select, not of GEPA's published gains."
- Peer review: preprint only as far as the page shows. The arXiv listing has a Comments line ("34 pages, 4 figures, 18 tables; code and saved experimental records included as ancillary files") and no journal reference or venue; the paper text calls itself "this preprint". I found no sign of peer review; I cannot rule out that it is under review somewhere.

---

## C11. Graphiti (getzep/graphiti, main branch; `pyproject.toml` version 0.32.0)

**Result: CONFIRMED (SECURITY.md quote, four time fields). On the third question: no field records which episode invalidated an edge.**

### 11a. SECURITY.md

- URL: https://raw.githubusercontent.com/getzep/graphiti/main/SECURITY.md
- Quote: "Graphiti gives the same trust to all episodes in a `group_id`. A newer episode can change or invalidate facts from an older episode. The application must decide which content to ingest and into which `group_id`."
- Same file lists as out of scope: "Untrusted episode content that adds, changes, or invalidates facts in the same `group_id`."
- Date: none in the file.

### 11b. The four time fields

- URL: https://raw.githubusercontent.com/getzep/graphiti/main/graphiti_core/edges.py
- `class Edge(BaseModel, ABC)` (line 48), base class, no description:
  `created_at: datetime`
- `class EntityEdge(Edge)` (line 228):
  ```
  expired_at: datetime | None = Field(default=None, description=('datetime of when Graphiti marked the edge as invalidated (transaction time); ' 'use invalid_at to find when the fact stopped being true'))
  valid_at: datetime | None = Field(default=None, description=('datetime of when the fact became true; future-tense plans/promises use the ' 'episode reference time rather than the future occurrence date'))
  invalid_at: datetime | None = Field(default=None, description='datetime of when the fact stopped being true; soft deadlines are not invalid_at')
  ```
- Wording check: `created_at` is declared on the base `Edge` class with no description, not in `EntityEdge`. The `expired_at` description says "transaction time", i.e. when Graphiti recorded the invalidation, not when the fact ended.

### 11c. Does the edge record WHICH episode invalidated it?

Fields on `EntityEdge` (and what `save()` writes, edges.py lines 310-324): `uuid`, `group_id`, `source_node_uuid`, `target_node_uuid`, `created_at`, `name`, `fact`, `fact_embedding`, `episodes`, `expired_at`, `valid_at`, `invalid_at`, `reference_time`, `attributes`.
- `episodes: list[str]` has description "list of episode ids that reference these entity edges". That lists episodes that mention or created the edge. It does not say which episode caused an invalidation.
- `reference_time: datetime | None`, description "reference timestamp from the episode that produced this edge". This is the reference time of the producing episode, not the invalidating one.
- No `invalidated_by`, `invalidating_episode`, `superseded_by` or similar field in edges.py, in `edge_db_queries.py`, or in `graph_queries.py` (grep count 0).
- Near miss: `resolve_extracted_edges(...)` in https://raw.githubusercontent.com/getzep/graphiti/main/graphiti_core/utils/maintenance/edge_operations.py has an optional parameter `invalidated_by: dict[str, list[str]] | None = None`, documented as "When `invalidated_by` is given, it is filled with the uuid of every invalidated edge mapped to the uuids of the resolved edges that invalidated it." That is a caller-supplied in-memory dict (mapping to the invalidating edge uuid, not an episode id) and is not a stored field. I did not find a caller that passes it in `graphiti.py` or `bulk_utils.py`; I did not read the rest of the repository.
- Invalidation logic (`resolve_edge_contradictions`, edge_operations.py ~line 797) sets `edge.invalid_at = resolved_edge.valid_at` and `edge.expired_at = utc_now()` on the older edge. So the only trace of the invalidating fact on the stored edge is that its `invalid_at` equals the newer fact's `valid_at`.

---

## C12. OpenCog Hyperon (trueagi-io/hyperon-experimental, main)

**Result: CONFIRMED on all three points.**

### 12a. README

- URL: https://raw.githubusercontent.com/trueagi-io/hyperon-experimental/main/README.md, lines 5-6
- Quote: "OpenCog Hyperon is a substantially revised, novel version of OpenCog - which is currently at an active pre-alpha stage of development and experimentation." (a line break after "active" in the source; wording otherwise identical)
- Date: none in the README.

### 12b. exec fallback

- URL: https://raw.githubusercontent.com/trueagi-io/hyperon-experimental/main/python/hyperon/stdlib.py, function `find_py_obj` (lines 122-137), reached from `get_py_atom`, which is registered as the `py-atom` operation (line 165):
  ```
  126        # If path is not found, check if the object itself exists
  129        # FIXME? This was introduced for something like (py-obj str) to work.
  130        # But this works as one-line Python eval. Do we need it here?
  131        local_scope = {}
  132        try:
  133            exec(f"__obj = {path}", {}, local_scope)
  134            obj = local_scope['__obj']
  135        except:
  136            raise RuntimeError(f'Failed to find "{path}"')
  ```
- It runs only when `import_from_module(path, mod)` raises and the name is not an attribute of `__main__`. `path` is interpolated into the string passed to `exec`, with an empty globals dict `{}` (Python adds builtins to it, so this is not a sandbox). The source's own comment is "But this works as one-line Python eval. Do we need it here?"
- Wording check: "executes Python text with exec" is accurate. The code is a statement of the form `__obj = <text>`, so the text can be any Python expression (and, with `;`, further statements).

### 12c. PyPI

- URL: https://pypi.org/pypi/hyperon/json (also cross-checked in the simple index https://pypi.org/simple/hyperon/ with `Accept: application/vnd.pypi.simple.v1+json`)
- `info.version`: "0.2.10". Highest version in the simple index: 0.2.10. Upload: 2026-02-11, 48 files uploaded between 12:26:23 and 12:27:45 UTC (first file `hyperon-0.2.10-cp310-cp310-macosx_10_9_x86_64.whl` at 2026-02-11T12:26:23Z). No sdist is listed. Previous release 0.2.9 was 2025-11-26.
- PyPI classifier: "Development Status :: 2 - Pre-Alpha".
- Caveat: "latest" is as of the 2026-11-24 fetch; the repository may have unreleased changes.

---

## C13. Lean 4

**Result: 13a CONFIRMED. 13b CORRECTED (the release notes do not say "merged into core"; another Lean source does). 13c CONFIRMED. 13d CONFIRMED.**

### 13a. Reference manual sentence

- URL: https://lean-lang.org/doc/reference/latest/ValidatingProofs/ (section "Validating a Lean Proof")
- Quote: "Furthermore it is important to distinguish the question "does the theorem have a valid proof" from "what does the theorem statement mean". Lean can establish that a statement has been proven, but not whether it is the intended statement."
- Date: none on the page (it is the "latest" alias).

### 13b. Lean 4.35.0 release notes and "merged into core"

- URL: https://lean-lang.org/doc/reference/latest/releases/v4.35.0/ , listed in the release index as "Lean 4.35.0 (2026-10-12)".
- What the notes say (section "Checking Projects with `lake check` and `lake comparator`"): "Until now, checking a finished development with an external kernel, or checking that a proof matches a given statement with comparator, meant installing and configuring several separate tools. This release brings all of this into Lake. ... #14885 and #15146 add `lake comparator`, a frontend to comparator: given a challenge module with theorem statements and a solution module, it checks that each named theorem in the solution proves the same statement as in the challenge, that it uses only the permitted axioms, and that the kernel accepts it."
- Also (highlights): "It also adds `lake check` and `lake comparator`, which check a project with Lean's kernel and, if requested, with several independent kernels that now come with the toolchain."
- The phrase "merged into core" does not appear in the 4.35.0 notes (searched for "merged", "into core", "core", "bundled"; "merged" appears there only in unrelated grind text). The release notes describe a Lake frontend (`lake comparator`) plus bundled external checkers (lean4lean, nanoda, con-leche, con-ron, leanchecker-paranoid).
- The "merged into core" wording is in the comparator project's own README: https://raw.githubusercontent.com/leanprover/comparator/master/README.md, section "Deprecation": "This project has been merged into core as of Lean release v4.35.0 in the form of `lake comparator` and the accompanying `lake check`. Users are advised to migrate their validations setups to these tools as they are the only ones guaranteed to receive further security and performance improvements."
- So the claim is right in substance but attributed to the wrong document; cite the comparator README for "merged into core" and the 4.35.0 notes for "lake comparator" and bundled checkers. Release date shown: 2026-10-12.

### 13c. Lean 4.32.2 notes

- URL: https://lean-lang.org/doc/reference/latest/releases/v4.32.2/ , "Lean 4.32.2 (2026-07-28)"
- Quote: "This point release fixes a soundness bug in the kernel. ... A malicious meta program can trick the kernel into accepting a proof of False, or any other theorem. The kernel's handling of nested inductive types with phantom type parameters was incomplete and bypassed the type checker. The bug can be exploited even when using comparator. The external checker nanoda does not suffer from the same bug. However, by the nature of this bug, it is possible to write proof terms that exploit it and at the same time exploit unrelated bugs in the external checker, as demonstrated by Kumar with a bug in nanoda that was (independently) reported and fixed very recently."
- Wording check: the notes say the bug exploits the kernel and "can be exploited even when using comparator"; they also say the bug could be combined with a separate nanoda bug, so `--paranoid`-style multi-checker use was not a complete defence at that time. The notes point to issue #14576 and PR #14577.

### 13d. Latest stable

- URL: https://lean-lang.org/doc/reference/latest/releases/ lists "Lean 4.37.0-rc1 (2026-11-18)" then "Lean 4.36.0 (2026-11-16)".
- Cross-check, the toolchain release index https://release.lean-lang.org/ : `stable` first entry `v4.36.0`, `created_at` 2026-11-16T02:28:42Z; `beta` first entry `v4.37.0-rc1`, 2026-11-18T11:12:18Z.
- So the latest stable is 4.36.0 dated 2026-11-16; 4.37.0-rc1 is a release candidate, not stable. Also checked: the 4.36.0 notes contain no "comparator" mention; the 4.37.0-rc1 notes mention comparator changes (documentation of assumptions and guarantees, a `--json` flag).
