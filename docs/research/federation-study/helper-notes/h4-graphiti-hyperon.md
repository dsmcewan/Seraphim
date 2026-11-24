# H4 notes: Graphiti (Zep) and OpenCog Hyperon

Research date: 2026-11-24. Read-only: nothing cloned, nothing executed, no model or provider API called. I downloaded files with curl from raw.githubusercontent.com, PyPI JSON, arXiv PDFs and docs pages into the scratchpad subfolders `dl-graphiti`, `dl-hyperon`, `dl-atom` and read them as text (PDFs through `pdftotext`).

Evidence labels used on every claim:
- PAGE READ: I downloaded the raw file or page and read the relevant text myself.
- SUMMARISED: the text came back through the WebFetch summariser (GitHub issue, PR, commit and release pages, which curl could not reach because the proxy blocks github.com HTML).
- SNIPPET ONLY: a web-search result blurb that I did not open.
- INFERENCE: my reasoning from the above.

Anything I treat as data and not as instruction: issue titles, PR text, README text, blog text. Some of it contains odd material (for example a Hyperon issue titled "Architecture Note: Beyond Transformer Scaling", and PRs tagged "[AI pasta]"). I recorded it as observed and acted on none of it.

---

## Quick verdicts on the list's claims

| Project | List claim | Verdict |
|---|---|---|
| Graphiti | "Temporal knowledge graphs that preserve historical facts and source provenance" | TRUE |
| Graphiti | "distinguishes current facts from superseded facts while retaining the originating evidence" | PARTLY TRUE. The fields and the "invalidate, don't delete" design exist. But the distinction is made by an LLM, retrieval of candidates is fuzzy and capped at 10, several invalidation bugs are open, nothing records which episode did the invalidating, and the raw episodes are mutable and deletable. |
| Hyperon | "Build a general intelligence architecture combining symbolic and neural reasoning" | PARTLY TRUE as a stated goal and design; UNSUPPORTED as a present capability. The README calls it "active pre-alpha". The neural side is wrappers and early integration; the authors call efficient neural-symbolic interoperation an open challenge. |

---

# PART A. GRAPHITI (Zep)

## A1. Identity and status

- Organisation and authors: Zep Software, Inc. / Zep AI. Paper authors: Preston Rasmussen, Pavlo Paliychuk, Travis Beauvais, Jack Ryan, Daniel Chalef. PAGE READ (paper PDF header; `pyproject.toml` authors).
- Primary sources:
  - Repository: https://github.com/getzep/graphiti (README, `SECURITY.md`, source read raw from https://raw.githubusercontent.com/getzep/graphiti/main/...). PAGE READ.
  - Paper: "Zep: A Temporal Knowledge Graph Architecture for Agent Memory", arXiv 2501.13956 (v1, 20 Jan 2025), https://arxiv.org/abs/2501.13956. PAGE READ (PDF text). It was written by the vendor and is not independently peer reviewed.
  - Docs: https://help.getzep.com/v4/llms.txt and the `.md` pages beneath it (adding-episodes, adding-fact-triples, crud-operations, mcp-server, graph-namespacing). PAGE READ.
  - PyPI: https://pypi.org/project/graphiti-core/ (JSON read).
- First release: `graphiti-core` 0.1.0 uploaded 2024-08-27 (PyPI JSON). PAGE READ.
- Licence: Apache-2.0. `pyproject.toml` says `license = "Apache-2.0"` and the LICENSE file is Apache 2.0. PAGE READ.
- Last release and activity as of Nov 2026: active.
  - `graphiti-core` 0.32.0 uploaded 2026-11-23 (the day before this research). Earlier releases: 0.31.2 on 2026-10-20, 0.31.1 on 2026-10-15, 0.30.2 on 2026-09-08. 197 releases in total. PAGE READ (PyPI JSON).
  - The 8 newest commits on `main` are all dated 2026-11-23, and the most recent releases page shows MCP server v1.1.4 on 23 Nov. SUMMARISED.
- Maturity: a framework library, version 0.x ("Latest `0.x` release" is the only supported version in SECURITY.md). Graphiti is the open-source core inside Zep's commercial product. The README says: "Graphiti is a framework for building graphs, and Zep unifies, governs, and serves an enterprise's context." PAGE READ. The MCP and REST servers in the repo are "reference implementations", not hardened.
- The list's one-line claim, checked against the source:
  - README: "Graphiti's context graphs track how facts change over time, maintain provenance to source data, and support both prescribed and learned ontology". That matches the first half of the claim. TRUE. PAGE READ.
  - The second half ("distinguishes current from superseded while retaining originating evidence") is PARTLY TRUE; see A2 and A4.

## A2. Its loop, and the exact questions asked

### What repeats
One loop per ingested "episode" (a unit of raw input: message, text, or JSON). PAGE READ (`graphiti.py` `add_episode`, `edge_operations.py`, docs):
1. The caller supplies `episode_body`, `source_description`, `reference_time` (and optionally `group_id`, `uuid`, `saga`, custom entity and edge types).
2. LLM extracts entities, using the last few episodes as context. The paper says n = 4 and describes a "reflection technique inspired by reflexion". LLM resolves duplicate entities against candidates found by embedding and full-text search.
3. LLM extracts fact triples (edges) with `valid_at` and `invalid_at`.
4. For each new edge:
   a. A hybrid search (BM25 plus cosine similarity, reranked by RRF) finds same-endpoint edges as duplicate candidates.
   b. A second hybrid search over the whole group, with no endpoint filter, finds "invalidation candidates".
   c. An LLM prompt (`dedupe_edges.resolve_edge`) returns two lists of indexes: `duplicate_facts` and `contradicted_facts`.
   d. Deterministic code applies the result by comparing dates (`_apply_temporal_invalidation`, `resolve_edge_contradictions`).
5. Writes use fixed Cypher queries. The paper: "We chose this approach over LLM-generated database queries to ensure consistent schema formats and reduce the potential for hallucinations."

### How it decides keep / discard / promote
- By an LLM judgment, then fixed date rules. No measured outcome, no ground-truth check, no human step, no second model reviewing the first by default.
- Code-level guards only check shape: LLM index values out of range are logged as warnings and dropped (`decide_edge_against_candidates`). Timestamps that fail to parse are skipped.
- The prompt is conservative. System message: "NEVER mark facts as contradicted unless the new fact explicitly makes the old fact false." Also: "Do NOT infer contradiction from recency alone, episode dates, meeting dates, weekly snapshots". PAGE READ (`prompts/dedupe_edges.py`).
- The date rule is recency by valid time. The old edge is closed only if `edge.valid_at < resolved_edge.valid_at`; then `edge.invalid_at = resolved_edge.valid_at` and `edge.expired_at` is set to now. If either `valid_at` is missing, the date rules do nothing even when the LLM said "contradicted". PAGE READ (`resolve_edge_contradictions`).
- Paper: "Graphiti consistently prioritizes new information when determining edge invalidation." PAGE READ.

### What it records
- On each edge: `created_at`, `expired_at`, `valid_at`, `invalid_at`, `reference_time` (episode time), `episodes` (list of episode uuids), `fact`, `fact_embedding`, `attributes`. PAGE READ (`edges.py`).
- On each episode node: `content` (the raw data), `source`, `source_description`, `valid_at`, `entity_edges`, `episode_metadata`. PAGE READ (`nodes.py`).
- Sagas link consecutive episodes through NEXT_EPISODE edges. PAGE READ (`add_episode` docstring).
- `add_episode` returns `AddEpisodeResults`, whose `edges` list is `resolved_edges + invalidated_edges`. So a caller can see which edges were closed by this call by looking at their `expired_at`. PAGE READ.
- It does not record which episode or edge did the invalidating. I grepped `edges.py`, `nodes.py` and `graphiti.py` and found no such field. The "invalidated_by" map exists only inside a tracing helper during resolution. PAGE READ. Open issue #2165 states the same: "nothing in the graph says which episode closed it." SUMMARISED.
- Records are mutated in place (edge dates, `episodes` list, entity summaries). It is not an append-only ledger. INFERENCE from code.
- Telemetry (anonymous PostHog) is on by default; opt out with `GRAPHITI_TELEMETRY_ENABLED=false`. PAGE READ (README).

### Who holds authority
- The calling application. SECURITY.md: "Graphiti gives the same trust to all episodes in a `group_id`. A newer episode can change or invalidate facts from an older episode. The application must decide which content to ingest and into which `group_id`." PAGE READ.
- The docs say your application must authorize each `group_id`; the reference servers have none: "Any caller can read, change, or delete data in any `group_id`." PAGE READ (README, SECURITY.md).

### What happens on failure or non-reproducibility
- LLM output errors are logged and skipped. If the model doesn't support structured output, ingestion can fail; the README warns of "incorrect output schemas and ingestion failures" with smaller models. PAGE READ.
- Re-ingesting the same episodes is not guaranteed to give the same graph. The README says of concurrent mode: "The mode does not guarantee an equal graph." Serial mode still depends on LLM output (INFERENCE).
- `remove_episode` deletes edges that no other episode supports. It leaves entity summaries and invalidation marks produced by the removed episode (issues #2034 and #2165, SUMMARISED). The maintainer closed #2034 saying: "This wasn't a bug, but was a limitation of Graphiti open source." SUMMARISED.

## A3. Is it bi-temporal, and how exactly?

Yes in fields; not as a full immutable bi-temporal store. PAGE READ.

| Clock | Fields | Meaning (source) |
|---|---|---|
| Valid time (world) | `valid_at`, `invalid_at` | When the fact became true / stopped being true. Code description: `valid_at`: "datetime of when the fact became true"; `invalid_at`: "datetime of when the fact stopped being true; soft deadlines are not invalid_at". |
| Transaction time (system) | `created_at`, `expired_at` | `expired_at`: "datetime of when Graphiti marked the edge as invalidated (transaction time); use invalid_at to find when the fact stopped being true". |
| Source/observation time | `reference_time` on the edge; `valid_at` on the episode ("datetime of when the original document was created") | Caller-supplied `reference_time` on `add_episode`. |

- Paper: "Zep implements a bi-temporal model, where timeline T represents the chronological ordering of events, and timeline T′ represents the transactional order of Zep's data ingestion." And: "the system tracks four timestamps".
- Search can filter on all four dates (`search_filters.py`: `valid_at`, `invalid_at`, `created_at`, `expired_at` as `DateFilter` lists). PAGE READ.
- Caveats:
  - Present-tense facts get `valid_at` = the episode's reference time (extract_edges prompt: "If the fact is ongoing (present tense), set `valid_at` to the timestamp of the episode the fact originates from"). So `valid_at` often records "when we heard it", which is not the same as "when it became true". A competing academic paper makes this point (ATOM, arXiv 2510.22590: "Graphiti ... treating observation time as tstart. This can induce errors."). That paper is by a rival method's authors and tested Graphiti with gpt-4.1; the edge now carries a separate `reference_time` field, so the criticism is partly dated. PAGE READ for ATOM text and Graphiti code.
  - Edges, summaries and `episodes` lists are overwritten in place, so you cannot replay every past state of the store from the store alone. INFERENCE.

## A4. What happens to an old fact when a new one contradicts it; who decides

- The old fact is kept; it gets `invalid_at` (set to the new fact's `valid_at`) and `expired_at` (now). README: "Facts have validity windows. When information changes, old facts are invalidated — not deleted." PAGE READ.
- Who decides that two facts contradict: an LLM, from a prompt. Code only decides the date direction afterwards. The paper says so too: "The system employs an LLM to compare new edges against semantically related existing edges to identify potential contradictions." PAGE READ.
- Which old facts are even shown to the LLM: the top results of a hybrid search over the whole group. The search config is `EDGE_HYBRID_SEARCH_RRF` with default `limit = 10` (`DEFAULT_SEARCH_LIMIT = 10`), no endpoint filter. PAGE READ (`search_config_recipes.py`, `search_config.py`, `edge_operations.py`).

### Documented problems with this step (all SUMMARISED from GitHub issue pages unless noted)
- #1956 "[Bug] Edge invalidation misses the current fact once a subject has ~10 superseded facts" (open): "At 20 past homes all 10 candidates are facts that had already ended." and "The current home is not shown to the model and stays open beside the new one." The reporter measured misses with a real model in 6/12 runs at 20 past values and 12/12 at 50.
- #1728 "Bug: Edge invalidation searches the whole graph, so unrelated facts retire each other" (open): "Saving a memory that merely mentions an entity can retire an unrelated, still-true fact about that entity." and "the knowledge is effectively gone — silently, with no signal that anything was lost." In the reporter's graph of about 3,950 facts, 3 of 4 hand-audited retirements were wrong. A fix (PR #1729, a `_could_replace` guard) is open. I checked `main`'s `edge_operations.py` and the string `_could_replace` is absent, so as of my read the fix is not merged. PAGE READ for the code check.
- #1841 "[ISSUE] Facts Invalidation Is Not Happening Properly" (open): a later episode says a person was released from a project, yet "the original ASSIGNED relationship remains valid."
- #2165 "[Feature] remove_episode: undo the invalidations made by the removed episode" (open, 2026-11-18): invalidations are not recorded against their cause.
- No maintainer replies were visible on #1728, #1841 or #1956.

## A5. Source provenance

- Every derived edge lists the episode uuids that support it (`edge.episodes`); episodes hold the raw content; episode-to-entity links are `MENTIONS` edges. The docs: "Episodes enable querying for information at a point in time and understanding the provenance of nodes and their edge relationships." PAGE READ.
- The vendor's own talk write-up (AI Engineer World's Fair 2026, Daniel Chalef) says the point plainly: "Graphiti can expose which parent episodes have a tag, but it does not determine the appropriate risk policy for every application." and "The graph exposes evidence; the agent applies the business rule." PAGE READ (page text; a vendor source).
- Gaps: no content hash or signature on episodes (uuid is random unless the caller passes `uuid` to `add_episode`); entity summaries are LLM-rewritten and can retain content from a removed episode (#2034, SUMMARISED); invalidation cause not stored (above). A caller could set episode `uuid` to a content hash of the source record (the parameter exists, PAGE READ), which would tie episodes to an external content-addressed log. That is INFERENCE; I did not test it.

## A6. Scenario test: decision record says "option C", a later message says "option B"

Reasoning from the source I read (PAGE READ), not from running anything.

1. Episode 1 (decision record, `reference_time` T1). The LLM extracts something like an edge "DR-12 selected option C for the storage question", `valid_at = T1`.
2. Episode 2 (message, T2 later than T1). It becomes an edge like "Alice wants option B" or "the team chose option B", `valid_at = T2`.
3. Whether the clash is detected depends on four things:
   - Candidate retrieval: the old edge must be among the top 10 hybrid-search hits for the new fact text.
   - Wording: the new fact must be phrased as a replacement ("the team chose B instead of C"). "Alice prefers B" and "DR-12 selected C" can both be true, and the prompt tells the model not to flag those. In that case both edges stay open and nothing is flagged.
   - Endpoints: the duplicate search is limited to edges between the same two nodes, but the contradiction search is not; the node identities ("Option B" and "Option C" as different entities) do not stop detection.
   - Dates: both edges need a non-null `valid_at`.
4. If all four hold: the graph keeps both edges. The option-C edge gets `invalid_at = T2` and `expired_at = now`. The option-B edge is open. Each edge still lists its own source episode. Querying for currently valid facts returns B.
5. Ingestion order does not change the end state when dates are correct: if the message arrives first, the later-ingested record's edge is closed immediately because a candidate with a later `valid_at` exists (`_apply_temporal_invalidation`). INFERENCE from code.
6. Could it flag the clash for a human? Not by design. Recency wins automatically, whatever the authority of the source. A casual message silently supersedes a formal decision. A caller could build a flag from `AddEpisodeResults.edges` (any edge returned with `expired_at` newly set means "this call closed a fact") and route those to a gate. Misses (no flag, two open facts) are only detectable by your own separate check. INFERENCE.
7. Mitigation that matches the code: search is scoped to `group_ids=[extracted_edge.group_id]` (PAGE READ), so facts in a separate group cannot be invalidated by episodes in another group. The cost is that clashes across groups are never detected either.

## A7. The eight-step map (Graphiti)

| Step | Present / partial / absent | How |
|---|---|---|
| 1 Stabilize on the known | Present | Each write first retrieves existing nodes and edges (hybrid search) and uses the previous episodes as context. |
| 2 Identify the unresolved | Partial | Duplicate and contradiction candidates are surfaced, but only to the LLM; there is no "open question" object or review queue. Missing `valid_at` silently skips invalidation. |
| 3 Research or propose against the known | Partial | The extractor proposes edges against the existing graph. It is not a research agent. |
| 4 Apply | Present | Fixed Cypher writes, deterministic date rules. |
| 5 Validate ground truth | Absent | No check against reality. Only schema and range checks on LLM output. Accuracy is measured offline by benchmarks (vendor-run). |
| 6 Record what changed | Partial | Dates, `episodes`, and raw episodes are kept. The invalidating cause is not, and records are edited in place. |
| 7 Hand off | Partial | The graph is a shared store (group namespaces, sagas, MCP/REST reference servers). No handoff protocol. |
| 8 Converge or continue | Absent | No convergence logic. |

## A8. Documented failure modes and risks

- Wrong or missed invalidation: issues #1728, #1841, #1956 above. SUMMARISED, plus PAGE READ of the candidate limit.
- Prompt injection and untrusted content: SECURITY.md (PAGE READ) says the reference servers have "no prompt-injection protection", and lists as out of scope: "Untrusted episode content that adds, changes, or invalidates facts in the same `group_id`." So the maintainers treat a malicious or mistaken episode that retires true facts as the application's problem.
- No authentication in the reference MCP and REST servers; default credentials in the example compose files. PAGE READ (README).
- Provenance loss on deletion and merge: #2034 (closed, called a "limitation"), #2165 (open). SUMMARISED.
- Drift and non-reproducibility: LLM-dependent extraction. README: "The graph of a window larger than 1 can be different from the graph of serial ingestion". PAGE READ.
- Cost and latency: the ATOM paper says Graphiti's "incremental, LLM-based entity and relation resolution ... significantly increases latency as the graph expands" and reports a 93.8% latency cut for its own method. That is a competitor's result (PAGE READ), with no independent replication I found.
- Benchmark credibility: Zep's own post on the LoCoMo dispute with Mem0 now says: "Correction: In an earlier version of this article, we erred in how we calculated Zep's LoCoMo score." and gives a corrected 75.14% (PAGE READ, https://blog.getzep.com/lies-damn-lies-statistics-is-mem0-really-sota-in-agent-memory/). A search snippet reported a rival figure of 58.44% from Mem0's side (SNIPPET ONLY, not opened). The paper's DMR result (94.8%) is on a benchmark the authors themselves call weak: "the dataset poorly represents real-world enterprise use cases". PAGE READ. The paper's table also shows a drop on single-session-assistant questions (17.7% for gpt-4o).
- Supply chain: the README lists a `JevClient` that sends dedupe prompt content to a third-party hosted service (TypeSafe) when configured: "Graphiti sends dedupe prompt content to TypeSafe." Optional. PAGE READ.
- I found no sandbox escape, reward hacking or runaway-cost reports. Graphiti does not execute generated code. (Absence in what I searched, not proof.)

## A9. What it could add to the system described, and what conflicts

Could add:
1. A queryable, bi-temporal "current belief" index over the replayable record: what was decided, when it was valid, which source episode supports it, with `as of` filters on four dates. Treat it as a derived view that can be rebuilt from the content-addressed log, not as the record. INFERENCE.
2. Cross-vendor checking inside the memory layer: `llm_runtime` / `PromptRoutes` lets you send `dedupe_edges.resolve_edge` to a different provider from extraction (README shows OpenAI and Anthropic routes). That fits "nobody validates their own work". PAGE READ.
3. A cheap trigger: any ingestion that returns an edge with a newly set `expired_at` is an event worth sending to the acceptance gate or to the adversarial reviewer. INFERENCE.
4. Provenance walk from a fact to its source episodes, as a reviewer aid.

Conflicts and cautions:
1. Authority-blind recency: any agent-written episode can close any fact in the same group, including a human-approved decision. Control-plane facts (authorization rules, key material, gate configuration) must not live where agents can ingest into the same group. Keep them outside the graph, or in a group agents cannot write to.
2. The contradiction judge is a probabilistic LLM call with a 10-candidate window and documented misses. It cannot be the acceptance gate.
3. In-place mutation, `remove_episode`, `add_triplet` and the unauthenticated servers mean the graph can change without a signed record. It cannot be the audit trail.
4. Prompt injection: text from any agent or tool that is ingested is read by an LLM that decides which facts to retire.
5. Telemetry on by default; disable it.
6. The paper's and vendor's accuracy numbers are vendor-run; do not use them as the reliability measure.

## A10. Practicalities

- Language and runtime: Python 3.10 or newer (below 4). Core dependencies: `neo4j`, `openai`, `pydantic`, `numpy`, `httpx`, `tenacity`, `posthog`. PAGE READ (`pyproject.toml`).
- Graph database required: Neo4j 5.26, FalkorDB, Amazon Neptune plus OpenSearch, or Relate (embedded, Python 3.11 or newer). FalkorDB Lite is embedded for Python 3.12 or newer. PAGE READ (README).
- Model API: yes, always. An LLM and an embedder are required; the default is OpenAI. Anthropic, Gemini, Groq, Azure OpenAI, Voyage, and OpenAI-compatible or local endpoints (Ollama, vLLM, llama.cpp) are supported. README warns smaller models often break structured output.
- Offline: possible with local models and an embedded database (README example uses Ollama), at lower extraction quality. Telemetry call is skipped if disabled.
- Sandbox: not needed; it does not run generated code.
- Cost of a typical run: NOT_ESTABLISHED. No per-episode cost is documented. From the code, each episode triggers several LLM calls (entity extraction, entity resolution, edge extraction, one resolve call per new edge, timestamp extraction, attribute and summary calls). Concurrency default `SEMAPHORE_LIMIT=10`.
- Related repos: `mcp_server/` and `server/` are reference implementations only.

---

# PART B. OPENCOG HYPERON

Scope note: "Hyperon" is a project family, not one program. The pieces: the MeTTa language and its reference interpreter (`hyperon-experimental`), an in-process Atomspace, a Distributed Atomspace (DAS), and newer components (MORK graph kernel, PeTTa interpreter). I checked each.

## B1. Identity and status

- Organisation and authors: SingularityNET Foundation, TrueAGI and the OpenCog community. Main paper: Goertzel et al. (14 authors including Vitaly Bogdanov, Alexey Potapov, Adam Vandervorst), "OpenCog Hyperon: A Framework for AGI at the Human Level and Beyond", arXiv 2310.18318, https://arxiv.org/abs/2310.18318 (cover dated 31 Oct 2023). PAGE READ (PDF text). It is an overview and position paper with a roadmap; it reports no experimental results.
- Primary sources:
  - https://github.com/trueagi-io/hyperon-experimental (README, `docs/metta.md`, `Cargo.toml`, `python/hyperon/stdlib.py`). PAGE READ.
  - https://github.com/singnet/das (Distributed Atomspace README). PAGE READ.
  - https://github.com/trueagi-io/MORK (README, kernel `Cargo.toml`). PAGE READ.
  - https://github.com/trueagi-io/PeTTa (README) and the announcement thread https://swi-prolog.discourse.group/t/metta-language-transpiler-petta/9490. PAGE READ.
  - https://github.com/trueagi-io/metta-motto (README, LLM integration). PAGE READ.
  - PyPI `hyperon`. PAGE READ (JSON).
- First release: the earliest `hyperon` upload on PyPI is 0.1.5 on 2023-08-18; the repository licence is "Copyright (c) 2021 SingularityNET Foundation". An "Alpha release" announcement (April 2024) appears only in search snippets: SNIPPET ONLY (the Medium page returned 403 to my fetch).
- Licence: `hyperon-experimental` MIT (LICENSE read raw). DAS: Apache 2.0 (LICENSE read raw). PeTTa: MIT, "Copyright (c) 2025 Patrick Hammer" (read raw). MORK: I found no LICENSE file at the usual paths; NOT_ESTABLISHED. PAGE READ for what I found.
- Maturity and what the README says about itself: "OpenCog Hyperon is a substantially revised, novel version of OpenCog - which is currently at an active pre-alpha stage of development and experimentation." PAGE READ (README on `main`, read 2026-11-24). Every GitHub release from v0.2.5 to v0.2.10 is marked "Pre-release". SUMMARISED.
- The paper itself says "current pre-alpha Hyperon systems lack many aspects of general intelligence observed in ordinary one year old children" and "comprehensive tools and documentation are lacking". PAGE READ.

### What is runnable and maintained, November 2026

| Component | Runnable? | Maintained? | Evidence |
|---|---|---|---|
| `hyperon-experimental` (reference MeTTa interpreter in Rust, with C and Python APIs, REPL) | Yes: `pip install hyperon` (0.2.10, uploaded 2026-02-11), Docker `trueagi/hyperon`, or build from source | Release line quiet: no release after 0.2.10 on PyPI (PAGE READ). `main`'s newest commit is 2026-02-11 (SUMMARISED), and `Cargo.toml` on `main` still says 0.2.10 (PAGE READ). Community pull requests and issues kept arriving through November 2026 (latest updates 11 to 23 Nov), with no review or maintainer reply visible (SUMMARISED). So: usable, not visibly maintained by its core team since February. Caveat: the commit data came through a summariser. |
| MeTTa language | Yes; spec in `docs/metta.md`, plus a PDF spec on the OpenCog wiki (not read) | Tracks the interpreter above | PAGE READ for `docs/metta.md` existence and content |
| In-process Atomspace (spaces) | Yes, inside `hyperon-experimental` | Same as above | README: "[./lib] crate contains MeTTa atomspace and interpreter implementations." PAGE READ |
| DAS (Distributed Atomspace) | Yes, with `das-cli`, Redis and MongoDB (or PostgreSQL and MORK adapters) | Active: release 1.5.0 on 2026-11-13, many commits 10 to 13 Nov (SUMMARISED). README: "DAS ... allows the use of very large knowledge bases"; "Currently, DAS is integrated with Hyperon Experimental and can be used as a special type of space." PAGE READ. Note `hyperon-experimental` `main` pins its DAS client at `tag = "1.0.2"` while DAS is at 1.5.0 (PAGE READ); I did not test whether they interoperate. |
| MORK (graph kernel for Hyperon) | Yes: needs Rust nightly; kernel crate version 0.1.0; server is on a separate branch | Active: commits to 23 Oct 2026 (SUMMARISED) | README PAGE READ: "MORK seeks to retrofit Hyperon with a state-of-the-art graph database and a specialized zipper-based multi-threaded virtual machine". Speed-up claim ("thousands to millions of times") is a design aim, not a measurement. |
| PeTTa (MeTTa-to-Prolog transpiler) | Yes: SWI-Prolog 9.3 or newer plus Python | Active: merged pull requests on 2026-10-28 (SUMMARISED). Announced 2026-01-23. Its author reports "On average, PeTTa is at least ~500× faster than the Hyperon-Experimental Rust interpreter" while saying the replicable benchmarks were still to be published (PAGE READ; self-reported, not independent). |
| MeTTa-Motto (LLM integration: prompt templates, guidance, chaining) | pip package | Not checked | README PAGE READ; activity NOT_ESTABLISHED |

- Where the project's own centre of gravity seems to be: Ben Goertzel (16 Dec 2025): "we now have MORK (our high-performance metagraph database) running scalably, and two MeTTa interpreters—PeTTa and MM2—that can handle serious workloads." PAGE READ (https://bengoertzel.substack.com/p/tensor-logic-for-bridging-neural). So newer work targets PeTTa, MORK and MM2 more than the reference interpreter. INFERENCE.

### The list's one-line claim
"Build a general intelligence architecture combining symbolic and neural reasoning" is PARTLY TRUE as the stated goal and design, UNSUPPORTED as a delivered capability:
- Goal and design: the paper says "What we describe here is OpenCog Hyperon, a cognitive architecture and AI system design that we believe possesses the breadth and complexity to achieve AGI at the human level and beyond". PAGE READ.
- Neural side: the paper says "you could wrap a large language model or other deep neural network" as grounded atoms. PeTTa's author lists "PyTorch, OpenAI LLM/VLM API, vector databases (FAISS), and scalable symbolic atom spaces (MORK)". PAGE READ (thread). MeTTa-Motto offers LLM prompting.
- State: Goertzel, Dec 2025, on the tight neural-symbolic coupling: "how do we get our logical reasoning, pattern mining, and probabilistic inference to efficiently interoperate with deep neural networks ... especially when we want to leverage GPU acceleration?" and "This is stuff we're working on right now and it looks very promising but is not yet proven." PAGE READ. The paper dates the alpha to "end of Q1 2024"; the README still says pre-alpha in Nov 2026.
- I found no independent evaluation or benchmark of Hyperon as an AGI or reasoning system. SNIPPET ONLY search found none.

## B2. Its loop

- Hyperon is a language runtime plus knowledge store plus a cognitive-architecture design, not a ready-made agent loop. What repeats in the software: the MeTTa interpreter evaluates an expression by querying the space for matching equalities and rewriting until nothing more matches. The paper: "if $(f a) is evaluated, query (match &self (= (f a) $r) $r) is constructed, and the result of this query is evaluated further" and an expression with no match "is evaluated to itself". PAGE READ.
- Keep, discard or promote: no built-in rule. What a program keeps is whatever the MeTTa program writes to a space. The design papers describe learning and inference components (the PRIMUS cognitive architecture, attention allocation; DAS lists "Evolution agent", "Link Creation agent", "Inference agent" and an "Attention Broker"), but I found no documented acceptance-by-measurement mechanism. PAGE READ for the DAS list; the rest is research aspiration.
- What it records: logging to stderr via `RUST_LOG` (PAGE READ). No provenance model, no signed or versioned history of changes to a space.
- Who holds authority: whoever can run or load MeTTa code. There is no authorization layer. `hyperon-experimental` has no SECURITY.md (404 at the raw path). PAGE READ.
- Self-modification is a stated design feature: "By its basic nature, the MeTTa interpreter enables the Atomspace to undergo a metamorphosis and initiate self-rewriting. This has obvious implications for self-modifying code." PAGE READ. The paper also admits: "The dynamics of goal evolution as related to overall cognitive evolution in this sort of system is not at all well understood at the moment." PAGE READ. It sketches a rollback-capable "GOLEM" meta-architecture as a concept only.
- On failure: open bug reports describe aborts and silent partial success (below). No documented recovery or reproducibility guarantees. Note one open pull request (#1085) says set operations in `intersection-atom` and `subtraction-atom` lose valid members in about 40% of runs because of hash-order dependence (SUMMARISED).

## B3. The eight-step map (Hyperon)

| Step | Verdict | How |
|---|---|---|
| 1 Stabilize on the known | Partial | A space holds a knowledge base; modules can be version-pinned (pkg_mgmt). No concept of a trusted baseline. |
| 2 Identify the unresolved | Partial, by language design only | Unreduced expressions evaluate to themselves; type errors appear as error atoms. Nothing tracks open questions. |
| 3 Research or propose | Partial / research-stage | Inference and learning components exist as research code and examples (NARS, PLN style work, DAS inference agent). Nothing I could verify as production. |
| 4 Apply | Present | The interpreter executes, and grounded operations can have side effects. |
| 5 Validate ground truth | Absent | Only the project's own unit tests (cargo, pytest) for the interpreter; no outcome validator for what MeTTa programs produce. |
| 6 Record what changed | Absent | No provenance or change ledger; logging only. |
| 7 Hand off | Absent | No handoff protocol. DAS lets several agents share one store. |
| 8 Converge or continue | Absent | Left to user programs. |

## B4. Documented failure modes and risks

- Arbitrary code execution is built into the standard library. In `python/hyperon/stdlib.py`, `py-atom` resolves a name by `importlib.import_module` and, if that fails, falls back to `exec(f"__obj = {path}", ...)`. The maintainers' own comment: "FIXME? This was introduced for something like (py-obj str) to work. But this works as one-line Python eval. Do we need it here?" PAGE READ. Any MeTTa text that reaches the interpreter can run Python. There is no sandbox.
- Open issues, all SUMMARISED from GitHub issue pages, none with visible maintainer replies: #1128 "Integer arithmetic panics or wraps on overflow depending on build profile"; #1130 "i64::MIN remainder -1 panics instead of returning zero"; #1132 "bind! names and import aliases are interpreted as regular expressions"; #1086 "Imported module that fails to decode or parse half-loads silently while include reports success"; #1137 "C grounded-string serialization aborts on embedded NUL". Several are filed by one contributor using AI assistance (titles tagged "[AI pasta]"; the PR page says the work was "prepared with AI assistance"). I take these as evidence of an under-reviewed pre-alpha codebase, not as established defects, since I did not reproduce any of them.
- Non-determinism: PR #1085 above (SUMMARISED).
- Performance: the PeTTa author's claim of about 500x over the reference interpreter (self-reported, benchmarks not published at the time) implies the reference interpreter is slow. SNIPPET ONLY for the independent-looking search summary; PAGE READ for the original forum post.
- Component drift: reference interpreter pinned to DAS tag 1.0.2; DAS now 1.5.0 (PAGE READ for the pin; SUMMARISED for the DAS version). The README is also internally inconsistent about Git modules: the README says Git-based modules are "enabled by default", but `lib/Cargo.toml` lists `default = ["pkg_mgmt", "das"]` with `git` as a separate optional feature. PAGE READ. Worth testing before relying on either statement.
- Safety stance: the authors describe beneficial-AGI goals and a GOLEM sketch but say the science is thin: "we are definitely here in a domain where current science barely points us in some directions to look, and our thinking is necessarily guided more by intuition than by rigorous results." PAGE READ.
- No reward-hacking, sandbox-escape or prompt-injection reports found, but I also found no sandboxing or injection defences to report on. The relevant exposure is B4's first bullet.

## B5. What it could add to the system described, and what conflicts

Could add (limited; none of it is integration-ready):
1. A declarative rule or logic language for writing checks that are deterministic and inspectable. INFERENCE only. The reference interpreter's reported non-determinism (#1085) and lack of recent releases argue against using it for the acceptance gate today. If anything, PeTTa (Prolog-hosted) looks more active, but I did not evaluate it.
2. DAS or MORK as a large shared graph store for derived knowledge, with Redis and MongoDB or PostgreSQL behind it. No provenance or authorization model comes with it; you would add both.
3. Ideas for the "unresolved" and "attention" steps (attention allocation, inference agents), as research input.

Conflicts with the described system:
1. Reflective self-modification is the point of the design. MeTTa rules and data are atoms in the same space, so an agent that can write to a space can rewrite the rules that govern it. That is the opposite of a control plane that agents may only propose changes to.
2. `py-atom` gives MeTTa text arbitrary Python execution. Loading an agent-authored `.metta` file is running agent-authored code with the process's privileges.
3. Module imports can come from Git when that feature is enabled; that is a supply-chain path for rules and code.
4. No signing, no authorization, no content-addressed history, no per-change provenance. It cannot supply those properties, and nothing in it would stop an agent from changing a checker written in MeTTa.
5. A pre-alpha reference interpreter with no recent releases is a risky dependency for anything that must be reproducible.

## B6. Practicalities

- Languages: Rust (stable), C API, Python 3.8 or newer. Building from source needs CMake 3.24 or newer, GCC 7.5 or newer, Conan 2.19.1, cbindgen, and optionally OpenSSL, zlib, and protobuf (for DAS). PAGE READ (README).
- Install: `pip install hyperon`, or Docker `trueagi/hyperon` (README). Run with `metta-py` or `metta-repl`.
- PeTTa: SWI-Prolog 9.3 or newer, Python 3; optional MORK and FAISS builds. MORK: Rust nightly. DAS: `das-cli`, Redis, MongoDB.
- Model API: not needed for the core. LLM calls appear only if you use MeTTa-Motto or PeTTa's OpenAI hooks.
- Offline: yes for the core.
- Sandbox: none provided; run it inside your own container if you load untrusted MeTTa.
- Cost of a typical run: NOT_ESTABLISHED (no documented figures; there are no API costs unless you wire in LLMs).

---

# What I could not establish

1. Graphiti: the number and cost of LLM calls per episode. Not documented anywhere I read. I did not run it, by instruction.
2. Graphiti: any independent (non-vendor, non-competitor) measurement of invalidation accuracy. The only measurements I found are user-filed issues (#1728, #1956) and a competitor's paper (ATOM). I did not open those issue threads beyond the summariser, so the numbers are as reported.
3. Graphiti: whether PRs #1729, #1957, #1970, #2083, #1940 have since merged. I only confirmed `_could_replace` is absent from `edge_operations.py` on `main` at the time of my read.
4. Graphiti: exact first public GitHub commit date. Only the PyPI first release (2024-08-27) was read.
5. Graphiti: I did not test the content-hash-as-episode-uuid idea; it is INFERENCE.
6. Graphiti: the claim in one search snippet that bulk ingestion skips invalidation is contradicted by the current docs ("The bulk path resolves invalidated edges and extracts temporal dates before it saves the results"). I did not verify the bulk code path itself.
7. Hyperon: whether `hyperon-experimental` `main` is truly quiet since 2026-02-11. The commit, release, PR and issue pages came through a summariser, and GitHub's own API was not reachable. PyPI and the raw `Cargo.toml` (both PAGE READ) agree with it, but they cannot show the absence of commits.
8. Hyperon: licence of MORK (no LICENSE file found at the usual paths).
9. Hyperon: whether DAS 1.5.0 works with the reference interpreter pinned to DAS client 1.0.2.
10. Hyperon: whether the Git-modules feature is on by default (README and `Cargo.toml` disagree).
11. Hyperon: MM2, MeTTa-Motto, metta-wam/MeTTaLog and other ecosystem repos: I did not assess their activity or quality.
12. Hyperon: the April 2024 "Alpha release" announcement (Medium returned 403) and the OpenCog wiki MeTTa specification PDF were not read.
13. Hyperon: any independent benchmark or evaluation of its reasoning or AGI claims. None found.
14. Hyperon: typical-run cost, and any documented sandboxing guidance. None found.
