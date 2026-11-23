# Research plan: the four frontier labs' models and capabilities (Carbon team)

**Board ticket:** CARBON-LABS. **Status:** prepared, not run. **Blocked on:** a Gemini API key (COORD-CARBON).

The owner asked on 2026-11-23 for three rounds of a Carbon research team, with Hydrogen subagents, researching the knowledge graph about the four frontier labs' models and capabilities.

## The team (already defined in the copied OPHANIM code)

- **Coordinator:** `gemini-4-carbon`, at high effort. **Specialists:** up to 8 `gemini-4-hydrogen` at a time. Hydrogen never delegates.
- **Transport:** the `google-antigravity` SDK on the Gemini API, with read-only sessions (`pantheon/src/antigravity/research.mjs`).
- **Rule:** a claim may cite only a source the controller saw that session examine. A report that fails is dropped whole.

## The question

For each of OpenAI, Anthropic, Google and xAI: what does the knowledge graph record about its models and their capabilities, on what evidence, and where does that differ from what the lab currently offers?

## Three rounds

| Round | Role | What it does | Sources |
|---|---|---|---|
| 1 | Scout | Inventory what the graph and registry hold per lab: models, lanes, context windows, thinking levels, tools, and the stated basis for each fact. One Hydrogen specialist per lab. | `packages/model-client/models.json`, `pantheon/src/config/` (models, lanes, capability-facts, model-identity), `pantheon/src/capability/`, the graph (`node graph/cli.mjs`) |
| 2 | Researcher | Compare each recorded fact with the lab's own documentation. Mark each as confirmed, stale, contradicted or unverifiable. | The labs' public docs. Reachable from this environment: `developers.openai.com`, `docs.x.ai`, `ai.google.dev`, `aistudio.google.com`. **Anthropic's docs host is not on the allowed list**, so those facts would be unverifiable until it is added. |
| 3 | Explorer | Resolve the contradictions and gaps the first two rounds leave. State what bears on EYE-02: which model ids each lab's roster entry could name. | Rounds 1 and 2 |

## Fourth task: read the research on research (owner direction 2026-11-23)

The owner asked that the team also search the sources below, which are the basis of `research/optimize.mjs`. The builder has since read all seven in full ([key terms and patterns](research-on-research.md)). The team's own reading is still to do, as an independent second pass. It reports:
- what each recommends for delegation, effort, verification and stopping;
- which of those the team already does;
- what should change.

This is a **comparison across 7 subjects**, so under the effort rule it gets one specialist per source.

**Blocked on more than the key.** Research sessions read repository paths only (`view_file`, `list_directory`, `search_directory`, `find_file`); they have no web tool. So the sources must first be fetched into the repository, as files with their digests. `arxiv.org` and `dev.to` were added to this environment's allowed hosts on 2026-11-23; `www.anthropic.com` is not on the list.

### Sources

- [Anthropic: How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
- [Why Do Multi-Agent LLM Systems Fail? (Cemri et al.)](https://arxiv.org/abs/2503.13657v2)
- [LiveResearchBench](https://arxiv.org/html/2510.14240v4)
- [Dr. Bench](https://arxiv.org/pdf/2510.02190)
- [DREAM: Deep Research Evaluation with Agentic Metrics](https://arxiv.org/html/2602.18940v1)
- [Not Worth Another Token: Marginal Value Estimation for Efficient Deep Research Agents](https://arxiv.org/pdf/2608.08389)
- [DEV: I tried an Opus orchestrator and killed it](https://dev.to/shimo4228/i-tried-an-opus-orchestrator-and-killed-it-the-roi-of-multi-agent-systems-1f7g)

## How the optimization rules apply to this run

- Rounds 1 and 2 are comparisons across the four labs: at most 4 specialists each, one per lab (`planEffort`).
- A repeated question over the same scope is refused before it is billed.
- Each round reports its evidence per billed request. Round 3 runs only if round 2 leaves contradictions.

## Output

One report per round in the team's seven-part form, with each finding tied to a source and version. The findings go onto the board. The Eye still names the roster's model ids; the research informs that choice and does not make it.

## What exists before any run

The registry lists these models. They are OPHANIM's records, unchecked against the labs' current offerings:

| Lab | Models |
|---|---|
| OpenAI | `gpt-6-luna`, `gpt-6-sol`, `gpt-6.1-sol`, `gpt-6-astra` |
| Anthropic | `claude-haiku-4-5-20251001`, `claude-sonnet-5`, `claude-opus-5`, `claude-opus-5-5`, `claude-fable-5-2` |
| Google | `gemini-3.6-flash`, `gemini-4-carbon`, `gemini-4-argon`, `gemini-4-hydrogen` |
| xAI | `grok-4.3`, `grok-4.5`, `grok-4.6`, `grok-4.7`, `grok-4.20-multi-agent`, `grok-build-0.1` |

## To run it

1. A Gemini API key on the "Seraphim" environment, for host `generativelanguage.googleapis.com`, header `x-goog-api-key`.
2. `pip install google-antigravity==0.1.24`. It downloads here, and it is the version the seat script verified.
3. A spend bound. The team's request budget is enforced before every billed request, so The Eye sets `max_requests`.
