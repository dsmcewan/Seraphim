### C1: An agent can edit its own configuration: the authorization code allows it with the reason "Allowed because the actor is updating its own agent configuration".
Source: https://raw.githubusercontent.com/paperclipai/paperclip/master/server/src/services/authorization.ts
Retrieved: 2026-11-24T22:20:31Z
Quote: "Allowed because the actor is updating its own agent configuration."
Mark: PAGE READ
Verdict: confirmed
Note: The authorization handler explicitly grants an agent permission to update its own configuration via the allow_self reason when requiresChangeGrant is false. Agent callers face key-level restrictions on process adapters and local host commands, but general configuration updates are permitted.

### C2: Every new agent that is not low-trust and not built-in, a CEO included, gets 15 default grants, including agents:configure and tasks:assign, both unscoped.
Source: https://raw.githubusercontent.com/paperclipai/paperclip/master/server/src/lib/agent-permissions.ts
Retrieved: 2026-11-24T22:20:45Z
Quote: "Direct grants for newly activated standard agents. Existing agents are not backfilled."
Mark: PAGE READ
Verdict: confirmed
Note: NEW_STANDARD_AGENT_DEFAULT_GRANT_KEYS lists 15 direct grants including agents:configure and tasks:assign. These grants are assigned without restriction scopes for standard newly created agents.

### C3: A CEO agent can change other agents' permissions (PATCH /agents/:id/permissions, "Only CEO can manage permissions").
Source: https://raw.githubusercontent.com/paperclipai/paperclip/master/server/src/routes/agents.ts
Retrieved: 2026-11-24T22:20:45Z
Quote: "res.status(403).json({ error: "Only CEO can manage permissions" });"
Mark: PAGE READ
Verdict: confirmed
Note: The permissions PATCH endpoint restricts agent actors by checking that actorAgent.role is ceo before proceeding with updates. There are no checks blocking the CEO agent from modifying another agent's trust preset or permissions.

### C4: Hire approval is off by default on master. It was on at v2026.403.0 and v2026.416.0, and has been opt-in since v2026.428.0.
Source: https://raw.githubusercontent.com/paperclipai/paperclip/master/packages/db/src/schema/companies.ts
Retrieved: 2026-11-24T22:20:45Z
Quote: "requireBoardApprovalForNewAgents: boolean("require_board_approval_for_new_agents") .notNull() .default(false),"
Mark: PAGE READ
Verdict: confirmed
Note: The database schema explicitly defaults require_board_approval_for_new_agents to false on master. This confirms that new agent hire approval is opt-in and off by default.

## The record
Paperclip records actions as PostgreSQL database rows in its activity and audit tables. The server routes write these rows whenever an agent or human operator performs actions, but rows are not cryptographically signed, hashed, or content-addressed. Any actor with database write access or server-level execution rights can alter or delete log entries without detection. The evidence is derived from static inspection of route handlers and schema files rather than a running PostgreSQL instance.
