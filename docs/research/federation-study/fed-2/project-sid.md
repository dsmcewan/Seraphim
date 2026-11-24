### C1: The repository contains the technical report rather than the simulation implementation.
Source: https://raw.githubusercontent.com/altera-al/project-sid/main/README.md
Retrieved: 2026-11-24T22:22:07Z
Quote: "This repository contains our technical report: "Project Sid: Many-agent simulations toward AI civilization""
Mark: PAGE READ
Verdict: confirmed
Note: The repository README indicates that it hosts the technical report, pointing to the paper PDF and visual abstract without including the simulation codebase. HTTP requests for common implementation paths like src/main.py return 404.

### C2: The abstract claims "10 – 1000+ AI agents", but runs with 1000+ agents exceeded Minecraft server computational constraints.
Source: https://arxiv.org/html/2411.00114v1
Retrieved: 2026-11-24T22:22:15Z
Quote: "We have also simulated societies with over 1000 agents, but these runs exceeded the computational constraints of our Minecraft server environment,"
Mark: PAGE READ
Verdict: confirmed
Note: While the abstract claims demonstrations with 10 to 1000+ agents, Section 5.3 explains that runs exceeding 1000 agents caused agents to become sporadically unresponsive. The detailed experimental analyses were consequently restricted to a single 500-agent simulation.

### C3: The collective tax experiment used 29 agents whose votes were guided by pro-tax and anti-tax influencer agents.
Source: https://arxiv.org/html/2411.00114v1
Retrieved: 2026-11-24T22:22:19Z
Quote: "The complete system comprises of 29 agents: 25 constituents who participate in voting and taxation, 3 influencers who attempt at shaping public opinion,"
Mark: PAGE READ
Verdict: confirmed
Note: In Section 8.3 and Section 5.2, the tax simulation is confirmed to consist of 29 agents (25 voting constituents, 3 influencers, and 1 election manager) running for 20 minutes. Feedback and constitutional voting amendments were driven by influencer agent prompts rather than spontaneous emergence.

## The record
Project Sid leaves no public simulation execution records, content digests, signed traces, or audit logs that Seraphim's checks could read. The only surviving artifacts are the research paper PDF and figures published to GitHub and arXiv by the authors at Altera. Because the underlying orchestration and simulation runtime is closed-source and proprietary, third parties cannot inspect or independently verify any execution logs. Evidence is strictly limited to the published paper and repository metadata.
