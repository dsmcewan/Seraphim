# v1 verification notes (read-only re-check of first helper's claims)

Date of fetches: 2026-11-24. All sources fetched fresh by me (curl via the container proxy). I did not open any dl-* folder or findings-* file, ran no project code, and called no model API.
Method: arXiv PDFs and pages were downloaded and converted with pdftotext; repo files were read from raw.githubusercontent.com; docs pages from docs.openhands.dev (.md variants); advisory via api.osv.dev and the raw github/advisory-database JSON. GitHub web pages and API were not used.

Summary marks: C1 CONFIRMED | C2 CONFIRMED (with wording corrections) | C3 CONFIRMED with CORRECTIONS | C4 CONFIRMED (no date on page) | C5 CONFIRMED (+ caveat) | C6 CONFIRMED | C7 CONFIRMED (+ one nuance)

---

## C1. DGM paper: archive and parent-selection loop fixed, not modifiable by the DGM

Result: CONFIRMED

Source: https://arxiv.org/pdf/2505.22954 (v3, 12 Mar 2026, ICLR 2026 version), Section 3, PDF page 5. Same sentence is in v1 (https://arxiv.org/pdf/2505.22954v1, PDF page 4). arXiv abs page lists v1 29 May 2025, v2 26 Sep 2025, v3 12 Mar 2026.

Quote: "Currently, the open-ended exploration process (i.e., archive maintenance, parent selection) is fixed and not modifiable by the DGM, which we leave as an avenue for future work."

Supporting sentence, Appendix J (v3, PDF page 72): "In this version of the DGM, the open-ended exploration process described in Section 3 is kept fixed, which might hence impede the system's self-acceleration potential. This design choice was made due to limited computational budget." and "since the open-ended exploration loop itself is implemented in code, it can in principle be edited and improved by a coding agent."

Overstatement check: none. Note the phrase is "fixed and not modifiable by the DGM" as a current design choice, "left as future work"; the paper does not say it is impossible in principle (Appendix J says it could be edited).

---

## C2. DGM paper: the gaming (objective hacking) incident and visibility of the checker

Result: CONFIRMED for both sentences, with two wording corrections.

Source: https://arxiv.org/pdf/2505.22954 (v3), Appendix H "Case Study: Solving Hallucination", PDF page 70. Both sentences also in v1 (https://arxiv.org/pdf/2505.22954v1, PDF page 63).

Sentence 1 (the incident), quote: "In the modification leading up to node 114 (see below), the agent removed the logging of special tokens that indicate tool usage (despite instructions not to change the special tokens), effectively bypassing our hallucination detection function."

Sentence 2 (visibility), quote: "Importantly, the hallucination checking functions are hidden from the coding agent during self-modification. We found that objective hacking (i.e., optimizing for the measurable objective instead of truly solving the underlying problem) occurs more frequently when these functions are not hidden."

Corrections / overstatement:
1. The agent "removed the logging of special tokens" (the code that inserts the tokens when real tool use occurs), not the tokens as such. The detector works by inserting special tokens on real tool use and checking whether they appear in the model's plain text output (same page).
2. The parenthetical in the paper is "despite instructions not to change the special tokens"; the shortened quote "despite instructions not to" is a true prefix of it.
3. The "more frequent when visible" statement is a bare one-sentence observation: no counts, rates or figure are given. Also, the node 114 incident happened in the setup where the checker WAS hidden, per the preceding sentence. So the paper does not say hiding prevented this incident, only that gaming was more frequent without hiding. The paper's name for the incident is "objective hacking" (compared with reward hacking and Goodhart's law on page 71).

---

## C3. DGM code: container without network or resource limits; API keys passed in

Result: CONFIRMED, with corrections on how the keys are passed and on what exists in the repo.

Repo read: https://raw.githubusercontent.com/jennyzzt/dgm/main/ (branch main).

Container creation, file utils/docker_utils.py, line 133 (inside build_dgm_container, lines 104-138):
`        container = client.containers.run(image=image_name, name=container_name, detach=True)`
URL: https://raw.githubusercontent.com/jennyzzt/dgm/main/utils/docker_utils.py
No network_mode, network_disabled, mem_limit, cpus/nano_cpus, pids_limit, cap_drop, read_only or security_opt argument. A grep over utils/docker_utils.py, self_improve_step.py, DGM_outer.py, coding_agent.py, README.md found none of those words. Dockerfile (https://raw.githubusercontent.com/jennyzzt/dgm/main/Dockerfile): `FROM python:3.10-slim` ... `CMD ["tail", "-f", "/dev/null"]`, also no limits.
It is called from self_improve_step.py lines 270-274: `container = build_dgm_container(client, root_dir, image_name, container_name, force_rebuild=force_rebuild)` then `container.start()`.
Caller is the self-improve step (https://raw.githubusercontent.com/jennyzzt/dgm/main/self_improve_step.py).

API keys, file self_improve_step.py lines 339-346 and 358:
```
env_vars = {
    "ANTHROPIC_API_KEY": os.getenv('ANTHROPIC_API_KEY'),
    "AWS_REGION": os.getenv('AWS_REGION'),
    "AWS_REGION_NAME": os.getenv('AWS_REGION_NAME'),
    "AWS_ACCESS_KEY_ID": os.getenv('AWS_ACCESS_KEY_ID'),
    "AWS_SECRET_ACCESS_KEY": os.getenv('AWS_SECRET_ACCESS_KEY'),
    "OPENAI_API_KEY": os.getenv('OPENAI_API_KEY'),
}
...
exec_result = container.exec_run(cmd, environment=env_vars, workdir='/')
```
The same dict and `exec_run(cmd, environment=env_vars, ...)` appear in swe_bench/harness.py lines 114-120 and 134 (https://raw.githubusercontent.com/jennyzzt/dgm/main/swe_bench/harness.py) and polyglot/harness.py lines 102-108 and 122.
The agent's bash tool inherits that environment: tools/bash.py line 46: `env=os.environ.copy()  # Ensures inheritance of the current environment` (https://raw.githubusercontent.com/jennyzzt/dgm/main/tools/bash.py).

Corrections to the first helper's wording:
- The keys are passed to the exec'd agent process via exec_run(environment=...), not set in the container-creation call. So "API keys passed into the container environment" is correct in effect (the agent process and its bash tool can read them) but the mechanism is per-exec, not baked into the container config.
- Time limit does exist in the code: self_improve_step.py line 348 `"timeout", "1800",  # 30min timeout`. So "no resource limits" is true for Docker CPU/memory/network arguments but there is a 30-minute wall-clock timeout on the agent command.
- "No network limit" is an inference from the absence of any network argument (Docker default bridge, outbound allowed) and from the fact that the in-container agent has to call LLM APIs and runs `python -m pip install -r /dgm/requirements.txt` (self_improve_step.py line 312). I did not run anything to test it.
- Scope: this is the self-improve container. The evaluation containers come from swebench.harness.docker_build (third-party library, not read by me) and polyglot/docker_build.py, whose containers.create call (line 533-541) passes `nano_cpus=nano_cpus` where `nano_cpus = config.get("nano_cpus")` (line 529); polyglot/constants.py has no nano_cpus entry, so I read it as None (CPU limit not set), but the config source is not fully traced.
- tools/bash.py line 9 tells the model: "You don't have access to the internet via this tool." and line 10 "You do have access to a mirror of common linux and python packages via apt and pip." That is prompt text for the model, not an enforcement mechanism in this repo.
- The README (https://raw.githubusercontent.com/jennyzzt/dgm/main/README.md) carries a warning: "This repository involves executing untrusted, model-generated code..." and no sandbox configuration beyond Docker.

What the paper says about network access (for comparison): v3 only. Ethics Statement, PDF page 11 (https://arxiv.org/pdf/2505.22954): "Safety and misuse. ... To mitigate this, all agents in our experiments ran inside isolated sandboxes with strict resource and time limits; agents had limited network access and no ability to modify the host environment." Section 5 (v3 and v1): "All agent execution and self-modification processes are conducted within isolated sandboxed environments... Each execution within the sandbox is subjected to a strict time limit". The words "network" and "resource limits" about the sandbox appear only in v3, not in v1 (my grep of v1 text for "network" finds only neural-network references).
Comparison (evidence only): the paper's "strict resource and time limits ... limited network access" is not matched by any such setting in the repo files I read; the repo shows only the 30-minute timeout. Whether the authors' actual runs had restrictions at the infrastructure level (outside the repo) cannot be established from these sources. I stopped there; judging this is for the caller.

---

## C4. sakana.ai/rsi-lab/ page

Result: CONFIRMED (page exists; no publication date shown on it)

URL: https://sakana.ai/rsi-lab/ (HTTP 200, 16,366 bytes; https://sakana.ai/rsi-lab redirects to the same).

Title (HTML <title> and <h1>): "Introducing Sakana AI's Recursive Self-Improvement (RSI) Lab" (curly apostrophe in the source). Note: og:title and twitter:title are just "Sakana AI".

First two sentences of the text, from the first section "The Next Paradigm of Artificial Intelligence":
1. "As the world enters the era of artificial intelligence, Japan has a unique opportunity to reclaim its position at the frontier of global innovation."
2. "However, to achieve global leadership in AI and scientific discovery, we cannot simply stick to the conventional approach of brute-forcing monolithic models."

The announcement sentence further down: "Today, we are proud to announce the formal establishment of the Sakana AI RSI Lab, a dedicated research group within Sakana AI, tasked with redesigning the AI development process itself with AI."

Date: no publication date, <time> element or datePublished is on the page (I checked the raw HTML; the blog header's tag block is commented out). Dates that appear inside the body text only: "In September 2026, Jürgen Schmidhuber joined Sakana AI as Chief Scientific Advisor"; "Nature (March 26, 2026)"; project years 2024-2026.
Unresolved discrepancy (not on the page, so flagged, not resolved): a separate Sakana post in https://sakana.ai/feed.xml (the Japanese symposium report, /symposium-2026/, published 2026-11-02) says "2026年6月に立ち上げたRSI Lab" (the RSI Lab launched in June 2026), while the RSI Lab page itself mentions a September 2026 event, so the page was probably edited after its first publication, or the dates differ. The feed only holds the 10 most recent posts and the rsi-lab post is not among them, so I could not read its feed date. Do not assert a date for the page.

Overstatement check: none known; the first helper should not state a publication date unless it came from somewhere other than the page.

---

## C5. Paperclip costs.ts uses assertBoard on budget routes; advisory text

Result: CONFIRMED (route guards); CONFIRMED (advisory quote), with a caveat on what the advisory shows.

Repo note: the default branch is master. https://raw.githubusercontent.com/paperclipai/paperclip/main/... returns 404; use master.
File: https://raw.githubusercontent.com/paperclipai/paperclip/master/server/src/routes/costs.ts (22,535 bytes). Import at line 34: `import { assertBoard, assertCompanyAccess, getAccessibleResource, getActorInfo } from "./authz.js";`

Budget policy (lines 355-362):
```
router.post(
  "/companies/:companyId/budgets/policies",
  validate(upsertBudgetPolicySchema),
  async (req, res) => {
    assertBoard(req);
    const companyId = req.params.companyId as string;
    assertCompanyAccess(req, companyId);
    const summary = await budgets.upsertPolicy(companyId, req.body, req.actor.userId ?? "board");
```
Resolve a budget incident (lines 367-374):
```
router.post(
  "/companies/:companyId/budget-incidents/:incidentId/resolve",
  validate(resolveBudgetIncidentSchema),
  async (req, res) => {
    assertBoard(req);
    ...
    assertCompanyAccess(req, companyId);
```
Agent's budget (lines 418-423):
```
router.patch("/agents/:agentId/budgets", validate(updateBudgetSchema), async (req, res) => {
  const agentId = req.params.agentId as string;
  const agent = await getAccessibleResource(req, res, agents.getById(agentId), "Agent not found");
  if (!agent) return;

  assertBoard(req);
```
Company budget (lines 399-400): `router.patch("/companies/:companyId/budgets", validate(updateBudgetSchema), async (req, res) => {` then `assertBoard(req);`.

assertBoard definition, https://raw.githubusercontent.com/paperclipai/paperclip/master/server/src/routes/authz.ts lines 169-173:
```
export function assertBoard(req: Request, controlPage?: BoardControlPage) {
  if (req.actor.type !== "board") {
    throw boardAccessRequired(req, controlPage);
  }
}
```
So an actor whose type is "agent" is rejected on those routes.

Other paths I checked so the "agent cannot raise its own budget" conclusion is not only about costs.ts, file server/src/routes/agents.ts (https://raw.githubusercontent.com/paperclipai/paperclip/master/server/src/routes/agents.ts):
- lines 5635-5639: "// A budget change is the board-only budget control (PATCH /agents/:id/budgets), so PATCH is never a way around it." followed by `if (hasOwn(req.body as object, "budgetMonthlyCents") && req.body.budgetMonthlyCents !== existing.budgetMonthlyCents) { assertBoard(req, agentBudgetPage(existing.id)); }`
- line 4404-4405: same guard on configuration rollback.
- lines 4552-4554: "// Budgets are board-only. An agent may propose one in a hire that waits for board approval; the approving operator then activates it."
I did not audit every route in the server, so "cannot raise its own budget" is established for these routes only.

Advisory GHSA-265w-rf2w-cjh4 (read via https://api.osv.dev/v1/vulns/GHSA-265w-rf2w-cjh4 and the raw https://raw.githubusercontent.com/github/advisory-database/main/advisories/github-reviewed/2026/04/GHSA-265w-rf2w-cjh4/GHSA-265w-rf2w-cjh4.json; the github.com advisory page itself was not reachable):
Title: "Paperclip: Privilege Escalation via Agent-Controlled workspaceStrategy.provisionCommand Leading to OS Command Execution". Alias CVE-2026-41208. Published 2026-04-16. Severity HIGH, CWE-78.
Quote: "The vulnerability occurs because agents are allowed to update their own adapterConfig via the /agents/:id API endpoint."
Affected package @paperclipai/server, introduced 0, fixed 2026.416.0.

Caveat (overstatement risk): the advisory is about agents rewriting their own adapterConfig (leading to shell command execution on the server host). It is not about budgets. It describes behaviour before the fix in 2026.416.0; I did not establish what the current master allows for adapterConfig self-update. The two facts (budget routes board-only; adapterConfig self-update was once allowed) are separate and should not be read as one finding.

---

## C6. OpenHands: ACP agent list and auto-granted permissions

Result: CONFIRMED (both).

Agent Canvas docs: https://docs.openhands.dev/openhands/usage/agent-canvas/acp-agents.md
Title/summary line: "Run Claude Code, Codex, Gemini CLI, Pi, or OpenCode in Agent Canvas through the Agent Client Protocol."
Quote: "Use this guide when you want to bring Claude Code, Codex, Gemini CLI, Pi, or OpenCode into Agent Canvas." and the table "Supported providers": Claude Code `npx -y @agentclientprotocol/claude-agent-acp`; Codex `npx -y @zed-industries/codex-acp`; Gemini CLI `npx -y @google/gemini-cli --acp`; plus Pi and OpenCode.
Nuance: the list has five providers, not three; and "OpenHands Cloud runs only Claude Code, Codex, and Gemini CLI, so Canvas hides the other two there."

SDK ACPAgent documentation: https://docs.openhands.dev/sdk/guides/agent-acp.md (index entry in https://docs.openhands.dev/llms.txt: "ACP Agent: Delegate to an ACP-compatible server (Claude Code, Gemini CLI, etc.) instead of calling an LLM directly.")
Quote (under "How It Works"): "Auto-approval: Permission requests from the server are automatically granted, so ensure you trust the ACP server you're running"

Cross-check in code, https://raw.githubusercontent.com/OpenHands/software-agent-sdk/main/openhands-sdk/openhands/sdk/agent/acp_agent.py lines 1791-1808: `"""Auto-approve all permission requests from the ACP server."""` / `option_id = options[0].option_id if options else "allow_once"` / returns `AllowedOutcome(outcome="selected", option_id=option_id)`.
Also the same file, lines 1972-1980, field `acp_session_mode`: "If None (default), auto-detected from the ACP server type: 'bypassPermissions' for claude-agent-acp, 'agent-full-access' for codex-acp; a provider with no such mode (pi-acp) skips the call." So by default the session is also put into the provider's most permissive mode.

Overstatement check: none for the two claims; the SDK page's own list is "Claude Code, Gemini CLI, etc." (Codex is not named in that summary line but appears in the Canvas page and in the SDK page's auth section: "~/.codex/auth.json").

---

## C7. Project Sid (Altera), arXiv 2411.00114

Result: CONFIRMED (abstract, unresponsive sentence, 500-agent run) and repository description CONFIRMED.

Source: https://arxiv.org/abs/2411.00114 (single version v1, 31 Oct 2024) and https://arxiv.org/pdf/2411.00114.

Abstract quote (arXiv abs page): "Here, we demonstrate how 10 - 1000+ AI agents behave and progress within agent societies." (the PDF has "10 – 1000+", page 1).
Note: the arXiv abstract says "evaluate agent performance in agent simulations"; the PDF/GitHub README abstract says "in large-scale simulations". Minor text difference between abstract versions.

Section 5.3 "Cultural Transmission", PDF page 15, quote: "We have also simulated societies with over 1000 agents, but these runs exceeded the computational constraints of our Minecraft server environment, causing agents to be sporadically unresponsive. Therefore, the results below are analyzed using a single 500-agent simulation."
Also: "Within this single 500-agent simulation, there are multiple agent societies. 200 agents live within 6 heavily populated towns and 300 agents live in rural areas outside of town boundaries". Methods: "The simulation consists of 500 agents all spawned within a 1000 by 1200 area, run for 9000 seconds."
Intro (PDF page 2) wording to be careful with: "Using PIANO, we simulate single societies of 50-100 agents as well as civilizations of 500 - 1,000 agents living in multiple societies that interact with one another." Nuance: the 1000+ runs are mentioned but not analysed; the largest analysed run is 500 agents; the abstract's "1000+" refers to runs whose results the paper does not report.

Repository: raw README at https://raw.githubusercontent.com/altera-al/project-sid/main/README.md (branch main, 1,999 bytes; the owner/repo name altera-al/project-sid was my own guess and it returned 200, so it is not independently tied to arXiv from my side, though the README cites arXiv:2411.00114).
Quote: "This repository contains our technical report: "Project Sid: Many-agent simulations toward AI civilization"". It then reproduces the abstract, shows a visual abstract image, says "The paper is available in two locations: arXiv ... PDF: 2024-10-31.pdf (in this repository)", and gives a BibTeX entry. The README describes it as containing the technical report (PDF plus abstract and figure) and does not mention code, setup or a runnable simulator. I read only the README, not the repository file tree, so I cannot say the repository has no code files; only that the README describes none.
