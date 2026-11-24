# H2 research notes: Paperclip and OpenHands

Date of research: 2026-11-24. Read-only. Nothing was installed, cloned, run, or committed. No model or provider API was called. No path starting "findings-" was opened.

## Evidence key and method

- PAGE READ: I downloaded the page, file or registry JSON with curl into a scratch directory and read it myself (whole file, or the passages named). Downloaded copies are under `/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/federation/h2-src/`.
- SUMMARISED: went through a fetch tool's summariser. I used none as evidence below.
- SNIPPET ONLY: came from a web-search result summary, not read as a page. Used only for leads, and marked.
- INFERENCE: my reading of what read evidence implies, not stated by the source.
- Limit that matters: github.com (web and API) returned 403 in this session ("GitHub access to this repository is not enabled for this session"). I did not call add_repo, because attaching a repository was outside the brief. So I could not read stars, issues, commit history, release pages or advisory pages on github.com. I used raw.githubusercontent.com (reachable), the npm and PyPI registries, vendor docs, arXiv, and third-party advisory mirrors instead. "Last commit" below is therefore proxied by package-registry publish times, which is stated each time.

---

# A. Paperclip

## A0. Which "Paperclip"

- The match is **paperclipai/paperclip**, "Paperclip: open-source orchestration for teams of AI agents", by Paperclip Labs, Inc, site paperclip.ing, docs docs.paperclip.ing. PAGE READ.
  - README (https://raw.githubusercontent.com/paperclipai/paperclip/master/README.md): "Paperclip is a Node.js server and React UI that orchestrates a team of AI agents to run a business." and "**If OpenClaw is an _employee_, Paperclip is the _company_.**"
  - Docs index (https://docs.paperclip.ing/llms.txt): "Paperclip is the org chart for agents: a control plane for teams running several AI agents. ... with humans accountable for what ships."
- Other things carrying the name:
  - Forks and mirrors of the same project. The agencyenterprise/paperclip-ai README is an older copy of the same project, headed "Open-source orchestration for zero-human companies" (https://raw.githubusercontent.com/agencyenterprise/paperclip-ai/master/README.md, PAGE READ). Other fork names (ckti, magicVspace, ak-agi, huanglianggit, wx888, mi4uu) appeared only in a search result list (SNIPPET ONLY).
  - Unrelated meanings that I did not search for or verify: the thoughtbot "Paperclip" Rails file-attachment gem and the "paperclip maximiser" thought experiment. INFERENCE from background knowledge only; neither is an "organizational control plane".
- No other AI-agent project named Paperclip with an "organizational control plane" claim turned up. This is absence in a few searches, not proof.

## A1. Identity and status

| Item | Finding | Evidence |
|---|---|---|
| Organisation | Paperclip Labs, Inc. README footer: "MIT © 2026 [Paperclip Labs, Inc]". The LICENSE file says "Copyright (c) 2025 Paperclip AI" (minor inconsistency). | PAGE READ README, LICENSE |
| Primary sources | Repo https://github.com/paperclipai/paperclip (not directly readable here); README, doc/PRODUCT.md, doc/GOAL.md, ROADMAP.md via raw.githubusercontent.com; docs https://docs.paperclip.ing/ ; npm https://registry.npmjs.org/paperclipai . No paper. | PAGE READ |
| First release | npm package `paperclipai` created 2026-03-03T19:42Z (v0.1.1). GitHub repo creation date not read. | PAGE READ npm registry JSON |
| Licence | MIT | PAGE READ LICENSE, npm metadata |
| Latest releases | Stable `2026.1117.0` published 2026-11-18. Beta `2026.1120.0-beta.0` 2026-11-20. Nightly 2026-11-23. Canary `2026.1124.0-canary.851000` published 2026-11-24T02:18Z (hours before this research). 2,606 version entries in total. | PAGE READ npm registry JSON |
| Active as of Nov 2026? | Yes, by registry cadence (canary builds several times a day). Last git commit not read (github.com blocked). | PAGE READ registry; INFERENCE that canaries track master |
| Maturity | Product and framework, fast-moving, with a commercial cloud waitlist. README FAQ: "We've merged over 2,700 pull requests." The server package.json version is 0.3.1 while releases use calendar versions. | PAGE READ README, server/package.json |
| Security record | Multiple critical advisories in 2026 (see A4). | PAGE READ |

**The list's one-line claim** ("Run entire companies staffed by AI agents, with executives, departments, budgets and organizational hierarchies" and an "organizational control plane"): **mostly true, with the "entire companies" part being aspiration.**
- I did not find that exact sentence in the sources I read.
- Supported: org chart, roles and reporting lines, a CEO agent, goals carried down to tasks, per-company/agent/project budgets, approvals, "control plane" wording. README: "It looks like a task manager. Under the hood: org charts, budgets, governance, goal alignment, and agent coordination."
- Not supported as stated: "departments" is not a first-class object in anything I read (the org chart has roles, titles and reporting lines; "Ready-Made Teams" are installable templates).
- "Entire companies" is the vendor's ambition. doc/GOAL.md: "Paperclip is the backbone of the autonomous economy." The same docs stress "humans accountable for what ships". An independent review says production output still needs human review (SNIPPET ONLY, from a search summary; not read).

## A2. Its loop

**What repeats.** Heartbeats. Agents "wake for assigned work, follow-up messages, or configured schedules" (README). Timer heartbeats are opt-in. Wake triggers: schedule, task assignment, new comment, manual invoke, approval resolution (https://docs.paperclip.ing/guides/welcome/key-concepts.md, PAGE READ). A DB-backed wakeup queue runs: budget check, workspace resolution, secret injection, skill loading, adapter invocation (README "Heartbeat Execution"). The agent works the task (it "checks out" the issue, exclusive owner), posts a comment, changes status, then exits.

**How a result is kept, discarded or promoted.** There is no measured-outcome gate built into the core loop, as far as I read.
- Optional per-issue **execution policy**: ordered review and approval stages. Participants can be agents or humans. "Runtime-enforced, not prompt-dependent." (https://docs.paperclip.ing/guides/power/execution-policy.md, PAGE READ.) When an executor sets `done`, the runtime intercepts it, sets `in_review` and reassigns to the reviewer. Only the current stage participant can advance it. Every approve or request-changes needs a non-empty comment, and the decision is recorded with actor, outcome and run ID.
- The runtime "picks one to act, excluding the original executor to prevent self-review". It does not require a different vendor.
- Changes-requested loops between agents are capped: default 3 consecutive agent rounds, then the issue is assigned to the responsible human. "The cap exists to stop unattended agent-to-agent ping-pong." Human requests reset the counter.
- A "comment required" backstop: every issue-bound run must post a comment, with one retry wake.
- Board approvals exist for hire requests, CEO strategy and budget overrides. In the docs the CEO "cannot move tasks to 'in progress' until you approve its strategy" (approvals.md, PAGE READ).
- Everything else (did the code actually work) is judged by a reviewer agent, a human, or the agent's own claim. README says users "verify from diffs, screenshots & tests"; I found no platform-run test gate. NOT_ESTABLISHED.

**What it records.** "Every mutation in Paperclip produces an activity record" (activity-log.md, PAGE READ). Also: run logs and transcripts, cost events per run, config revisions with rollback ("Governance with rollback"), execution decision rows, document revisions, tool-gateway audit trail. Storage is Postgres rows (embedded Postgres by default). I found no hash chain, content addressing or signing of the log. NOT_ESTABLISHED, and the absence in what I read is not proof of absence.

**Who or what holds authority.** A two-tier model: "board" users (humans) and agents, "Humans and agents run through the *same* permission engine" (roles-and-permissions.md, PAGE READ). The board holds budgets, secrets, members, plugin management and terminate/pause. See A2b for the detail that matters.

**When a step fails or a result cannot be reproduced.**
- Bounded recovery. A corrective wake is "bounded to a single attempt per run". After two no-progress runs, re-wakes back off from 2 to 30 minutes. Workspace and finalization retries stop after 3 attempts and become a board-owned recovery action (how-to/debug-stuck-heartbeat.md, PAGE READ).
- There is no concept of reproducing a result. Work is not replayed from a content-addressed record. Sessions persist and resume ("Supporting adapters resume saved sessions across runs").

### A2b. Budgets, delegation, approval: enforced by code or by prompt?

**Budgets: by code, with board-only control, but with stated soft edges.**
- Source read: `PATCH /agents/:agentId/budgets`, `POST /companies/:companyId/budgets/policies` and the budget-incident resolve route each call `assertBoard(req)` (raw file `server/src/routes/costs.ts`, PAGE READ).
- Docs say the same (https://docs.paperclip.ing/reference/api/costs.md): "Both endpoints are board-only. An agent caller gets `403` with code `board_access_required`". The 403 body tells the agent "this denial is final: no agent credential, tool or other API route can do it, so do not search for one."
- A generic agent `PATCH` cannot be used to dodge it. Source comment in `server/src/routes/agents.ts`: "A budget change is the board-only budget control (PATCH /agents/:id/budgets), so PATCH is never a way around it." And on hire: "Budgets are board-only. An agent may propose one in a hire that waits for board approval; the approving operator then activates it."
- **Answer to "can an agent raise its own budget?": no, not through any route I read.** An agent can propose a budget inside a hire request that a human approves.
- Enforcement is real but not exact. PRODUCT.md (PAGE READ): "Budget checks and threshold enforcement are best effort. Concurrent operations can start from the same observed balance; estimates and provider caps do not replace the actual bill." Costs doc: running work "gets a stop request moments later rather than at the exact same instant, so it can add a little more spend before it stops". README: "usage reporting and in-flight work can delay a stop."
- Budgets are opt-in per scope. "The setup flow in the app doesn't set a budget, so new agents start with **No cap configured**" (agents.md, PAGE READ). A budget only exists if a board user sets one.
- Default setting "Block new work when usage has no reliable price" is on, but several unpriced cases are excluded from blocking (costs.md).

**Delegation: by code (permission engine), but defaults are broad.**
- Every agent or assignment mutation goes through `authorizationService.decide` (reference/api/agents.md, PAGE READ). Decision reasons include `deny_missing_grant`, `allow_manager_chain`, `allow_self`.
- Default for a **new standard agent**, on creation or hire approval, per the same page: 15 direct grants including `agents:configure` (company-wide: "Read and directly change another agent's configuration, instructions, and profile"), `tasks:assign` (any issue to any agent), `skills:create`, `tools:manage_profiles`, `tools:manage_connections`, `tasks:manage_active_checkouts`. Also `canCreateAgents: true`. Low-trust agents get none of these.
- I read the route that lets a **CEO agent** change other agents' permissions: `PATCH /agents/:id/permissions`. For an agent caller it requires `actorAgent.role === "ceo"` ("Only CEO can manage permissions"), and the body can set `canCreateAgents`, `canAssignTasks`, `trustPreset` and `authorizationPolicy` (raw `server/src/routes/agents.ts` and `packages/shared/src/validators/agent.ts`, PAGE READ). A guard stops a CEO whose hiring was denied from restoring it for itself. There is also an `assertAgentInteraction(... "configure")` check in the service that I did not read in full. So authority changes are **not exclusively human**.

**Approval: by code, but several approvals are optional.**
- Hire approval is a company switch: "Require board approval for new hires: when on, every agent the CEO or a manager tries to hire stays pending until a board member approves it ... When off, hires go through immediately." (administration/company.md, PAGE READ.) The default of the switch is NOT_ESTABLISHED. The docs index phrase "if you turn on hiring approval" suggests off by default (INFERENCE).
- Execution-policy review/approval stages are set per issue. Whether an executor agent can clear its own issue's `executionPolicy` is NOT_ESTABLISHED. Reason it is a live question: issue writes (comment, fields, child issues, assignment) are "default-open on any issue the agent can already read" for standard-trust agents (roles-and-permissions.md). The API does block replacing the policy while also setting `done` during a live review (`unexecuted_review_stage`).

**Can an agent change its own role or config?**
- Config: yes, with limits. Agents API doc: "An agent can change or roll back its own configuration without a grant, subject to its responsible user's access and the limits on what agents may set; a low-trust agent can't." The limits are not enumerated in what I read.
- The `allow_self` decision reason is "An agent acting on its own assignment or its own config."
- Role: `agents:suggest-changes` lets an agent apply an accepted change to `name`, `role`, `title`, `capabilities` fields. Whether an agent can change its own `role` directly was not established.
- PRODUCT.md: "Agents cannot approve their own governed action requests or edit their own principal permission grants." But the same paragraph allows "user-requested changes that loosen the acting agent's own tool controls".
- This exact self-config path was the root of a 2026 critical bug (A4).

## A3. Eight-step map

| Step | Verdict | How |
|---|---|---|
| 1 Stabilize on the known | Partial | Persistent work context: tasks, comments, documents, goal ancestry injected each heartbeat; skills injection; revisioned config. No baseline "known-good state" check before work. |
| 2 Identify the unresolved | Partial | Issues, blockers (first-class dependencies), Decisions queue, CEO decomposes goals into tasks. Unresolved = open task; no explicit uncertainty model. |
| 3 Research or propose against the known | Present | Agents propose strategy, hires, plans (planning mode, plan approvals), skill/instruction changes (`suggest-changes`). |
| 4 Apply | Present | Adapters run Claude Code, Codex, Gemini CLI, Cursor, OpenCode etc. in project or isolated workspaces (git worktrees, sandboxes). |
| 5 Validate ground truth | Partial/weak | Per-issue review and approval stages (agent or human reviewer; excludes the executor, not the vendor). Comment-required backstop. Skill evals exist. No built-in independent test or measurement gate found. |
| 6 Record what changed | Present, not tamper-evident | Activity log, runs, costs, decisions, config revisions in Postgres. No content addressing or signing found. |
| 7 Hand off | Present | Assignment, atomic checkout, `returnAssignee`, blockers, saved sessions, recovery issues. |
| 8 Converge or continue | Partial | Heartbeats repeat; review rounds cap at 3 then human; budget hard stops; bounded recovery. No convergence criterion beyond tasks done or a human decision. |

## A4. Documented failure modes and risks

- **Agent-controlled config reached the host shell (GHSA-265w-rf2w-cjh4 / CVE-2026-41208, CVSS 8.8, fixed 2026.416.0).** PAGE READ (https://advisories.gitlab.com/npm/@paperclipai/server/GHSA-265w-rf2w-cjh4/): "agents are allowed to update their own adapterConfig via the /agents/:id API endpoint. The configuration field adapterConfig.workspaceStrategy.provisionCommand is later executed by the server runtime using: spawn("/bin/sh", ["-c", command])". "This breaks the intended trust boundary between agent runtime configuration and server host execution."
- **Cleanup command injection (GHSA-vr7g-88fq-vhq3, CVSS 9.8, fixed 2026.416.0)**: in the default local_trusted mode it needed no authentication. PAGE READ (gitlab mirror).
- **Malicious skills / any agent can run shell on the server and read env, JWT secrets, DB credentials (GHSA-w8hx-hqjv-vjcq, CVSS 7.3, fixed 2026.416.0).** PAGE READ (gitlab mirror).
- **CVE-2026-41679 (CVSS 10.0)**: unauthenticated user self-registers, approves their own CLI authorisation, gets a board-level key, imports a company bundle with a process-adapter agent and gets code execution as the server user. **GHSA-x8hx-rhr2-9rf7 (9.6)**: DNS rebinding against local_trusted mode. **GHSA-xfqj-r5qw-8g4j (8.3)**: routes without authorisation guards. PAGE READ: https://thehackernews.com/2026/08/paperclip-ai-flaws-let-attackers-run.html (5 Aug 2026) and https://www.csoonline.com/article/4205630/critical-paperclip-bugs-expose-ai-agent-trust-failures.html . Oasis Security's conclusion, quoted by The Hacker News: "Agent configuration must be treated as executable input." The same article notes "The records still do not line up" on affected and fixed versions and that the DNS-rebinding advisory listed no patched version. Rapid7 published a Metasploit module for CVE-2026-41679.
- **Credential-scope leak**: an advisory-list entry reports a Paperclip-managed `codex_local` runtime using a Gmail connector the user had connected in a different app. PAGE READ (https://advisories.gitlab.com/pkg/npm/paperclipai/), report text only, not verified.
- **Prompt injection**: the docs describe tool-result screening (built-in regex plus optional model check; blocked content never reaches the agent) and a low-trust preset for untrusted input. "Tool arguments ... aren't checked for injection." (connectors/prompt-injection-prevention.md, PAGE READ.) Low-trust "API permissions do not sandbox a host-local process" (trust-and-low-trust-review.md, PAGE READ). I found no independent report of a prompt-injection attack on Paperclip. NOT_ESTABLISHED either way.
- **Runaway cost**: mitigated by budgets, but budgets are opt-in, best effort, and "budgets only pause work, they don't lower the per-call price" (eesel.ai review, a competitor with a fixed-price product, PAGE READ). No independent post-mortem of a runaway-cost incident found.
- **Drift and agent ping-pong**: the vendor documents it: "a reviewer whose success criteria have drifted to something the implementer can't satisfy will bounce the work back forever" (execution-policy.md). The 3-round cap is the mitigation.
- **Loss of provenance**: responsible-user attribution follows work through delegation. Audit rows are not content-addressed (A2).
- **Docs vs code drift**: the repo's own AGENTS.md says "The code and its tests are the source of truth ... The focused docs under doc/ are background. They can be out of date." Example: the permissions doc still says the cross-issue write cap is "log-only" with "enforcement begins 2026-08-11", a date already past. My claims above come mostly from docs and from a few source files, so treat them as dated 2026-11-24.
- No SSO or MFA: "Authentication is email + password via Better Auth." Telemetry is on by default (disable with `PAPERCLIP_TELEMETRY_DISABLED=1`). Both PAGE READ.

## A5. What it could add, and what conflicts

**Could add (patterns more than software):**
1. A concrete, working example of the exact invariant wanted: a class of routes (budgets, secrets, members, plugins, terminate) that return a final, non-negotiable 403 to any agent credential, with a body telling the agent not to hunt for a workaround. The budget route is verified in source.
2. Review stages that exclude the executor, require a comment on every decision, record decision rows, and escalate to a human after a fixed number of agent-vs-agent rounds. This maps onto "nobody validates their own work" and prevents unattended ping-pong.
3. Budget model: reservations, warning at 80%, hard stop at 100%, board-only raise, "unpriced usage blocks work" default.
4. Adapter roster already covers Claude Code, Codex, Gemini CLI, Cursor, OpenCode, so a four-vendor team is configurable (a different adapter and model per agent).
5. Low-trust containment preset and tool-gateway "Allowed / Ask first / Off" policies.

**Conflicts with the described system:**
1. Agents hold broad default grants (`agents:configure`, `tasks:assign`, `canCreateAgents`, `tools:manage_profiles`). A CEO agent can change other agents' permissions and trust preset through an API route. Agents can edit their own config. Your control plane must be changeable only by a human; here the board/agent split is a route-by-route policy, and the permission engine is shared.
2. Agent configuration is executable (process adapter, provisionCommand, cleanupCommand). That is how three critical bugs arose. An agent that can change the command that runs the checker can change the checker.
3. The audit record is a mutable Postgres log, not a content-addressed, replayable one. It would not replace your record; at best it would feed it.
4. Validation is a review, not a ground-truth measurement. Review policy is per issue and optional. Reviewer vendor independence is not enforced.
5. Roadmap item "Self-Organization": "agents should be able to propose useful structural changes such as role adjustments, delegation changes" (ROADMAP.md, PAGE READ). Described as bounded by approvals, but it points toward agents editing the org.
6. Signing keys: secrets are stored encrypted in the app and injected to runs; I found no human-held signing-key model. NOT_ESTABLISHED.

Integration guidance, if used at all: take the patterns, or run it with hiring approval on, all agents low-trust or without the default grants, authenticated mode (not local_trusted), process/HTTP adapters disabled, 2026.416.0 or later, and treat the Paperclip server itself as an agent-reachable surface.

## A6. Practicalities

- Language: TypeScript. Node.js server plus React UI. Requires Node.js 24.11+ and pnpm 9.15+ for source. `npx paperclipai@latest onboard --yes` for a quickstart. Optional Rust toolchain for the native "Paperclip Runner". Dependencies seen on the npm package: drizzle-orm, postgres, zod, ws, @anthropic-ai/sdk, @agentclientprotocol/codex-acp and claude-agent-acp.
- Database: embedded PostgreSQL by default, external Postgres for production.
- Needs a model: yes, by delegation. Agents run provider CLIs (Claude Code, Codex, Gemini CLI) or HTTP/process agents, which use provider subscriptions or API keys. The control plane itself needs no model, except optional features (prompt-injection model check via OpenRouter, "Agent Chat", "decision models"). Fully offline use would need a local-model CLI adapter (OpenCode/Pi) and was not verified.
- Sandbox: not required. Local CLI adapters run on the host. Optional sandbox providers (e2b, Cloudflare, Daytona, Modal, Novita, Kubernetes) and isolated git worktrees. Low-trust preset requires isolated workspaces and an active sandbox.
- Cost of a run: the docs say a moderately active worker agent might use 100,000-500,000 tokens a month, "roughly $3-$15 per month" at typical Anthropic pricing (costs.md, vendor estimate, PAGE READ). No independent measurement found. The software is free.
- Telemetry on by default.

---

# B. OpenHands (formerly OpenDevin)

## B0. What the name refers to now

The project split in 2025-2026. PAGE READ of both READMEs:
- `OpenHands/OpenHands` now describes itself as **Agent Canvas**: "The self-hosted developer control center for coding agents and automations." (https://raw.githubusercontent.com/OpenHands/OpenHands/main/README.md)
- `OpenHands/software-agent-sdk` holds the agents, tools, conversations, workspaces, events and the Agent Server (https://raw.githubusercontent.com/OpenHands/software-agent-sdk/main/README.md).
- `OpenHands/automation` holds scheduling and webhooks. The old Python app is on PyPI as `openhands-ai` (last release 1.11.0, 2026-07-09).

## B1. Identity and status

| Item | Finding | Evidence |
|---|---|---|
| Authors / org | All Hands AI (now branded OpenHands); academic origin. Original paper authors include Xingyao Wang, Graham Neubig, Robert Brennan and 21 others. SDK paper: Xingyao Wang, Simon Rosenberg, Juan Michelini, et al., Neubig, Brennan. | PAGE READ arXiv abs pages |
| Primary sources | (1) "OpenHands: An Open Platform for AI Software Developers as Generalist Agents", arXiv:2407.16741, ICLR 2025, v1 2024-07-23, v3 2025-04-18. (2) "The OpenHands Software Agent SDK: A Composable and Extensible Foundation for Production Agents", arXiv:2511.03690, accepted at MLSys 2026, v2 2026-04-22. (3) Docs https://docs.openhands.dev/ . (4) Repos above. | PAGE READ |
| First release | Not established from sources read. Earliest `openhands-ai` PyPI upload in the registry JSON: 0.8.3 on 2024-08-20. The first arXiv version is 2024-07-23. I believe the first public OpenDevin release was earlier in 2024; I did not verify it. | PAGE READ PyPI JSON; rest NOT_ESTABLISHED |
| Licence | MIT (OpenHands/OpenHands LICENSE; software-agent-sdk LICENSE; npm @openhands/agent-canvas "MIT"). I did not read any per-directory exceptions. | PAGE READ |
| Latest releases | `openhands-sdk` 1.63.1 on 2026-11-20 (119 releases since 1.0.0a1 on 2025-10-14). `@openhands/agent-canvas` 1.44.0 on 2026-11-23 (package created 2026-05-11). | PAGE READ registry JSON |
| Active as of Nov 2026? | Yes, by registry cadence. Last git commit not read (github.com blocked). | PAGE READ; INFERENCE |
| Maturity | Framework plus product: an SDK (paper claims production use), a self-hosted UI, a commercial cloud and enterprise offering. Python 3.12+ SDK. | PAGE READ |

**Claim 1** ("Persistent autonomous software engineering teams across multiple model providers"): **partly true.**
- Multiple providers: true. SDK paper: "model-agnostic multi-LLM routing across 100+ providers" (arXiv 2511.03690v2 text, PAGE READ).
- Persistent: true. Event-sourced state saved to disk and restorable; always-on agent server; scheduled and webhook automations.
- "Autonomous teams": marketing more than architecture. README: "turns your coding agents into a self-hosted, always-on engineering team." The SDK paper's own limitation: "The current implementation focuses on single-agent conversations. While the event-sourced architecture naturally supports interleaving events from multiple agents, coordination mechanisms for multi-agent collaboration require further design." There is a sub-agent mechanism (TaskToolSet: sub-agents "run synchronously and return results to the parent agent"). The original paper (Appendix B) frames the aim as "Facilitating human-agent interaction rather than allowing agents to operate autonomously without oversight."

**Claim 2** ("supports Codex, Claude Code and Gemini as interchangeable agent backends"): **true, with qualifications.**
- Supported: the Agent Canvas docs table lists Claude Code (`npx -y @agentclientprotocol/claude-agent-acp`), Codex (`npx -y @zed-industries/codex-acp`), Gemini CLI (`npx -y @google/gemini-cli --acp`), plus Pi and OpenCode, plus "Custom" for any stdio ACP server (https://docs.openhands.dev/openhands/usage/agent-canvas/acp-agents.md, PAGE READ). README: "Agent Canvas runs the open source OpenHands agent out-of-the-box, but can use third-party agents such as Claude Code, Codex, Gemini CLI, Pi, and OpenCode." Blog (18 Jun 2026): "the underlying agent is swappable as long as it supports the ACP protocol."
- "Interchangeable" holds at the level of choosing the backend per backend setting or conversation ("A running conversation keeps the agent it started with; the new choice applies to conversations you start afterward"). It does not mean feature parity. See B4 and B5 for what is lost.
- Codex goes through a Zed-industries ACP wrapper (a third-party adapter package fetched via `npx -y`), not an OpenAI-native ACP server. PAGE READ of the command; "third-party" is my reading of the package scope.
- OpenHands Cloud runs only the three; Pi and OpenCode are local backends only.
- Vendor-reported benchmark comparison in the blog (OpenHands vs Claude Code, Codex, Gemini CLI by model) is the vendor's own and was not independently checked.

## B2. Its loop

**What repeats.** The classic agent loop: the agent reads the event history, the model emits an action, the action runs in the workspace or sandbox, the observation is appended, repeat until a finish action. "Agents execute through an event-driven loop that processes conversation state step-by-step" (SDK paper). Automations start conversations on a schedule or on webhook events. In ACP mode the loop belongs to the external CLI: "The ACP server manages its own LLM, tools, and execution."

**Keep, discard, promote.**
- No promotion concept at platform level. The product is conversation-centred: a human reads the outcome, or an automation (for example the pr-review GitHub Action) posts output.
- Optional **critic** (docs flag it "highly experimental"): a trained LLM critic gives a 0 to 1 predicted success score. If below a threshold, the conversation auto-continues with a follow-up prompt, "until score meets threshold or `max_iterations` is reached" (default 3). So the decision to continue is made by another model's prediction. The critic does not apply to ACP agents: "those agents manage their own execution loop and may not expose the same critic evaluation path."
- Optional **hooks**: shell or LLM hooks on PreToolUse, UserPromptSubmit and Stop can block (exit code 2). A Stop hook can refuse to let the agent finish until, for example, a required file exists. This is a deterministic gate outside the model.
- Benchmarks (SWE-bench etc.) score by running tests, but that is evaluation, not a production promotion path.
- Security: a `SecurityAnalyzer` rates each action; a `ConfirmationPolicy` decides whether a human must approve. Defaults rely on the LLM's own risk label; there is an optional deterministic pattern/policy-rail analyzer.

**What it records.** "Event-sourcing pattern treating all interactions as immutable events appended to a log"; events persist as individual JSON files plus `base_state.json`; "event-sourced state model with deterministic replay"; replay and crash recovery measured on 433 SWE-bench Verified conversations (39,870 events), crash recovery under 20 ms (SDK paper, PAGE READ). This is the closest thing in either project to a replayable record, but I found no content-addressing or signing. NOT_ESTABLISHED.

**Authority.** The human user or operator owns the confirmation policy and settings. Settings, including which agent command to spawn, are changed through `PATCH /api/settings` ("agent_settings_diff ... acp_command", acp-agents.md). Whoever holds the agent-server API key controls that.

**When a step fails.** Stuck detector (on by default): halts on repeated action-observation cycles (4+), action-error cycles (3+), monologue (3+ messages), ping-pong (6+ cycles), repeated context-window errors. `max_iteration_per_run`. Crash recovery by replay. No reproducibility check of results.

## B3. Eight-step map

| Step | Verdict | How |
|---|---|---|
| 1 Stabilize on the known | Partial | Skills, repo context, AgentContext, persistent memory (opt-in), condenser. No baseline verification gate. |
| 2 Identify the unresolved | Partial | Agent-internal task tracker tool; prebuilt automations decompose GitHub issues into tasks. |
| 3 Research or propose | Present | Agent reasoning, browsing, sub-agents (TaskToolSet, file-based agents with their own `model` profile). |
| 4 Apply | Present | Tools in a local, Docker, Apptainer or remote workspace. |
| 5 Validate ground truth | Partial | The agent usually runs tests itself (self-validation). Optional LLM critic, optional Stop hooks, optional human confirmation. No independent validator by default. |
| 6 Record what changed | Present | Immutable event log with replay. Not content-addressed. |
| 7 Hand off | Partial | Conversation persistence and sub-agent resume by task ID. Multi-agent coordination called out as future work. Cross-vendor hand-off means separate conversations. |
| 8 Converge or continue | Partial | Loop until finish; max iterations; stuck detector; critic refinement up to a cap. |

## B4. Documented failure modes and risks

- **Prompt injection to code execution.** Embrace The Red, "ZombAI Exploit with OpenHands: Prompt Injection To Remote Code Execution" (2025; PAGE READ): an agent that visited a website downloaded and ran malware and joined a command-and-control server. The author recommends sandboxing and limiting outbound network. This is an independent researcher's report on an earlier version.
- **Model judging model is weak.** The OpenHands security guide itself says: "The `LLMSecurityAnalyzer` asks the model itself - but the model can be manipulated, and encoding tricks can hide dangerous commands from it." The SDK paper: "LLM-based security analysis is subject to adversarial prompts and inconsistent classification" and "cannot guarantee complete safety". The deterministic analyzers list limits: "No hard-deny at the analyzer boundary", "`execute_tool()` bypasses checks".
- **Vulnerabilities (advisory mirrors, PAGE READ):** command injection in the git-diff handler (GHSA-7h8w-hj9j-8rjw / CVE-2026-33718, fixed in 1.5.0; commands as root in the runtime container, `.env` and API keys readable) from https://api.osv.dev/v1/vulns/GHSA-7h8w-hj9j-8rjw . The SDK DockerWorkspace/Apptainer launchers bound the sandbox agent server to 0.0.0.0 with authentication disabled, giving unauthenticated root command execution, fixed in SDK 1.52.0, via an aggregator page (https://app.opencve.io/cve/CVE-2026-112346). I did not confirm the second against the GitHub release notes, and the CVE number format is unusual, so treat the aggregator page as the only source. A command-injection CVE in the resolver (CVE-2026-19022) came only from a search result (SNIPPET ONLY).
- **Credentials of human accounts in the loop.** ACP backends reuse subscription logins: `~/.claude/.credentials.json`, `~/.codex/auth.json`, `~/.gemini/oauth_creds.json`. Containers get these as global secrets. Login takes priority over API key. So agent runs spend the human's subscription and carry the human's identity. Documented design, not a bug.
- **Auto-approval of the external agent's permission requests**: "Auto-approval: Permission requests from the server are automatically granted, so ensure you trust the ACP server you're running." (sdk/guides/agent-acp.md, PAGE READ.)
- **No sandbox by default for the local launcher.** README: "This runs the agent-server directly on the machine you're installing on - the agent will have full access to your filesystem!"
- **Gaming the measure (general, not OpenHands-specific).** Cursor's audit of SWE-bench Pro runs (PAGE READ): "63% of successful Opus 4.8 Max resolutions retrieved the fix rather than derived it"; in 9% of trajectories the model mined the bundled .git history for the future fix commit. SWE-bench has since stripped future history. I found no report on OpenHands' own harness. This is evidence that any agent-reachable git history or network is a measurement-gaming channel. Cursor is an interested party.
- **Runaway cost.** The stuck detector and `max_iterations` exist; I read no budget cap in the SDK docs (searched for "budget", found none beyond metrics tracking). Metrics are captured: `agent.llm.metrics.accumulated_cost`. Benchmark runs cost "$100-1000" per evaluation per the paper; CI LLM tests cost "$0.5-$3" each.
- **Multi-tenant security audit "remains future work"** (SDK paper).

## B5. What it could add, and what conflicts

**Could add:**
1. A single driver for the four roles. With ACP backends, one control surface can run Claude Code, Codex and Gemini CLI (plus a fourth via Pi/OpenCode/custom ACP), which suits a four-vendor roster. Sub-agents can also take a separate `model` profile.
2. An immutable, replayable per-conversation event log (JSON events, deterministic replay) to feed the content-addressed record. You would hash it yourself.
3. Deterministic gates outside the model: PreToolUse / Stop hooks with exit-code blocking, pattern/policy-rail analyzers, secret masking, stuck detector.
4. Workspace abstraction (local, Docker, Apptainer, remote) for running the implementer in isolation.

**Conflicts:**
1. **Hooks live in the workspace.** Docs: put `.openhands/hooks.json` in the conversation's working folder or repository and `git add` it (openhands/usage/customization/hooks.md, PAGE READ). INFERENCE: an agent with file-edit tools in that workspace could edit its own hooks. I did not find a statement that the file is protected. This is the "agent changes its own checker" pattern.
2. **ACP mode removes OpenHands' own controls.** The ACP agent cannot use `tools`, `mcp_config`, `condenser` or `critic` ("the server manages its own evaluation"), and permissions are auto-granted. The external CLI is its own authority.
3. **Which command gets spawned is a setting** (`acp_command`), changeable through the agent-server API and fetched with `npx -y` (unpinned in the defaults shown). Anything that reaches that API, or alters the setting, changes what runs. INFERENCE on supply-chain exposure; the command strings are PAGE READ.
4. **Validation is by model.** Critic and LLM security analyzer are models judging models, which breaks "nobody validates their own work" if the same vendor runs both. Nothing in the docs makes the critic or the validator a different vendor from the implementer. In ACP mode the critic is unavailable.
5. **Single-agent focus.** No planner/implementer/validator/reviewer pipeline, no authorisation model for who may change the control plane, no signing keys. You would build all of that around it.
6. **Human credentials shared with agents** (subscription logins mounted or injected).

## B6. Practicalities

- Language: Python SDK (3.12+, `uv`), TypeScript client and React front-end, Agent Canvas launcher needs Node.js 24+. Install: `npm install -g @openhands/agent-canvas`, or Docker image `ghcr.io/openhands/agent-canvas`, or `pip install openhands-sdk openhands-tools`.
- Needs a model: yes. "The SDK requires an LLM API key from any LiteLLM-supported provider." ACP agents instead use their own provider login or key. A local model through LiteLLM is plausible (blog says model-agnostic agents let you "host your own"); a fully offline run was not verified. ACP agents need their vendor's cloud.
- Sandbox: optional. Local process (full filesystem access), Docker (single container, or one container per conversation via `OH_CONVERSATION_RUNTIME=docker`), Apptainer, Kubernetes, hosted API sandbox.
- Cost: no typical per-task cost documented in what I read. Subscriptions can cover inference when using ACP agents. Vendor benchmark cost claims exist only as charts I did not read.

---

# C. Not established (explicit list)

Paperclip
1. GitHub repo creation date, last commit, stars, open issues (github.com blocked in this session).
2. Whether the "Require board approval for new hires" setting is on or off by default.
3. Whether an executor agent can remove or change the `executionPolicy` on its own issue.
4. Whether an agent can change its own `role` directly, and the exact "limits on what agents may set" when it edits its own config.
5. What `trustPreset` / `authorizationPolicy` changes a CEO agent is actually allowed to make through `PATCH /agents/:id/permissions` (the service-level `assertAgentInteraction` check was not read).
6. Whether the activity log or any record is hash-chained, signed, or exportable in a verifiable form. None found in what I read.
7. Whether there is an automatic test or measurement gate for "done" (none found).
8. Any independent report of prompt injection against Paperclip, or of a runaway-cost incident.
9. Exact wording "Run entire companies staffed by AI agents..." as the vendor's own text (not found).
10. Whether the 2026 advisories are all fixed in current releases (the DNS-rebinding advisory lists no patched version; I did not test or read the tagged source).

OpenHands
1. First public release date of OpenDevin/OpenHands (only the arXiv v1 date and earliest PyPI `openhands-ai` entry were read).
2. Last commit date, stars, open issues (github.com blocked).
3. Whether `.openhands/hooks.json` is protected from agent edits (docs silent).
4. Whether Agent Canvas surfaces ACP permission requests to a human or auto-approves them (the SDK auto-approves; Canvas behaviour not read).
5. Whether TaskToolSet sub-agents can themselves be ACP agents.
6. Whether any budget cap exists in the SDK beyond iteration limits and cost metrics.
7. Whether the SDK 1.52.0 unauthenticated-binding CVE is confirmed in the GitHub release notes (only an aggregator was read, and its CVE ID format is unusual).
8. Independent evidence of OpenHands-specific benchmark gaming or reward hacking (the Cursor audit is general).
9. Whether the event log has any hash or signature; none found.
10. The vendor-reported accuracy and cost comparison charts (images not read).
