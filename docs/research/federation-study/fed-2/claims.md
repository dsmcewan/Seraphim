| Project | Claim | Verdict | Mark | Note file |
| --- | --- | --- | --- | --- |
| Paperclip | An agent can edit its own configuration: the authorization code allows it with the reason "Allowed because the actor is updating its own agent configuration". | confirmed | PAGE READ | paperclip.md |
| Paperclip | Every new agent that is not low-trust and not built-in, a CEO included, gets 15 default grants, including agents:configure and tasks:assign, both unscoped. | confirmed | PAGE READ | paperclip.md |
| Paperclip | A CEO agent can change other agents' permissions (PATCH /agents/:id/permissions, "Only CEO can manage permissions"). | confirmed | PAGE READ | paperclip.md |
| Paperclip | Hire approval is off by default on master. It was on at v2026.403.0 and v2026.416.0, and has been opt-in since v2026.428.0. | confirmed | PAGE READ | paperclip.md |
| Inspect AI | A written log is mutable: a full write replaces the file, and a local header-only write rewrites it in place and not atomically. | confirmed | PAGE READ | inspect.md |
| Inspect AI | Edit provenance is timestamp (caller-settable), author (required, unauthenticated free text) and an optional reason. | confirmed | PAGE READ | inspect.md |
| Inspect AI | inspect score and eval-retry execute the task file a log names (exec_module on eval.task_file, and retry can also load a solver file the log names). A log cannot ship code but can name a file that exists locally, and both commands say 'Only run it on logs you trust'. | confirmed | PAGE READ | inspect.md |
| ShinkaEvolve | the evaluator is launched with a plain subprocess.Popen, with no sandbox, network restriction, or memory or CPU limit. | confirmed | PAGE READ | shinkaevolve.md |
| ShinkaEvolve | It inherits the runner's whole environment, including any exported API keys, and it loads the evolved program with importlib exec_module through the run_shinka_eval helper. | confirmed | PAGE READ | shinkaevolve.md |
| ShinkaEvolve | The evaluator writes the verdict files the runner stores, and the results directory and the database sit on the same filesystem with no isolation code. | confirmed | PAGE READ | shinkaevolve.md |
| Project Sid | The repository contains the technical report rather than the simulation implementation. | confirmed | PAGE READ | project-sid.md |
| Project Sid | The abstract claims "10 – 1000+ AI agents", but runs with 1000+ agents exceeded Minecraft server computational constraints. | confirmed | PAGE READ | project-sid.md |
| Project Sid | The collective tax experiment used 29 agents whose votes were guided by pro-tax and anti-tax influencer agents. | confirmed | PAGE READ | project-sid.md |
