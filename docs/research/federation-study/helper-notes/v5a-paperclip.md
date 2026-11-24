# v5a verification: paperclipai/paperclip (master) - C1..C4

Method: fetched fresh from raw.githubusercontent.com (default branch `master`, plus `refs/tags/vYYYY.MMDD.0` for history), read only, nothing executed. Fetched in this session (date 2026-11-24). `master` has no pinned SHA in these notes, so line numbers refer to the files as downloaded then. Base URL: https://raw.githubusercontent.com/paperclipai/paperclip/<ref>/<path>.
Not reachable / not used: github.com pages, GitHub API (so the GHSA advisory page itself was NOT read).

NOTE ON "CURRENT": master is far ahead of the 2026.416.0 era. The authorization model was rewritten (access.decide engine). Several claims that were true at v2026.416.0 are stale on master.

## Summary table

| Claim | Result | One-line correction |
|---|---|---|
| C1 agent can PATCH its OWN adapterConfig | CONFIRMED (with field-level guards) | Self-update is allowed by an explicit `allow_self` rule; since ~v2026.1012.0 agent callers are blocked from changing host-command keys (command/args/extraArgs/cwd/env non-credential/filesystemSandboxCommand), instruction-bundle keys, workspace-command paths, homeMode, external-agent binding keys, and any config on `process` adapters. Other adapterConfig keys (model, provider, thinking/effort, timeouts, etc.) remain self-editable. Low-trust agents are denied outright. |
| C1b "field-level guard after advisory fixed in 2026.416.0" | NOT_ESTABLISHED for the advisory text/fix version; CORRECTED for the code history | GHSA-265w-rf2w-cjh4 is not mentioned in any release note I could reach (the 2026.416.0 notes cite a different advisory, GHSA-68qg-g8mg-6pr7). At tag v2026.416.0 the self-update early-return `if (actorAgent.id === targetAgent.id) return;` is still present; only instruction-key and workspace-command guards were added there. The host-command key guard first appears at v2026.1012.0, not 2026.416.0. |
| C2 default grants for standard agents | CONFIRMED, with corrections | The list is `NEW_STANDARD_AGENT_DEFAULT_GRANT_KEYS` (15 keys, below). It applies to any new non-low-trust, non-built-in agent, CEO included (no role filter). `canCreateAgents` is NOT a grant key; it is a `permissions` JSON flag defaulting to true on create for non-low-trust agents. `agents:configure` and `tasks:assign` are unscoped (scope null). |
| C3 CEO agent changes other agents' canCreateAgents / canAssignTasks / trustPreset / authorizationPolicy | CONFIRMED | PATCH /agents/:id/permissions; only check for an agent actor is `actorAgent.role === "ceo"` in same company. Extra: changing `canCreateAgents` also requires the CEO itself to hold hiring authority. No check on trustPreset/authorizationPolicy values. `canAssignTasks:false` is overridden to true when the target is a CEO or has canCreateAgents. |
| C4a hire approval on by default | CORRECTED: OFF by default on master | DB column default is `false` (changed from `true` between v2026.416.0 and v2026.512.0; release note v2026.428.0: "New-hire approval is opt-in by default"). |
| C4b executor can clear/change its own issue's review policy | CONFIRMED in part / NOT_ESTABLISHED in part | No agent-specific guard on `executionPolicy` (stage policy) in PATCH /issues/:id. `reviewPolicy` can be changed freely when it is null/"anyone"; when it is "human_only" an agent cannot change it; when "not_creator" only the review requester is blocked. Whether the executor still holds write access while the issue sits in review was not fully traced. |

---

## C1. PATCH /agents/:id and who may change adapterConfig

### Handler
File: server/src/routes/agents.ts (master)
- L5626-5631: `router.patch("/agents/:id", (req, _res, next) => { ... }, validate(updateAgentSchema), async (req, res) => {`
- L5633: `const existing = await getAccessibleResource(req, res, svc.getById(id), "Agent not found");`
- L5637-5639: budget change is board-only: `if (hasOwn(req.body as object, "budgetMonthlyCents") && ... ) { assertBoard(req, agentBudgetPage(existing.id)); }`
- L5641-5644: `if (hasOwn(req.body as object, "permissions")) { res.status(422).json({ error: "Use /api/agents/:id/permissions for permission changes" });`
- L5672-5679: status changes: terminated -> `assertBoardCanTerminateAgent`; paused -> `assertBoard(req)`; idle -> `assertCanResumeAgent`.
- L5687-5699: when body has adapterConfig: `assertNoAgentAdapterConfigMutation(req, adapterConfig);` then, if instruction-bundle keys are touched, `await assertCanManageInstructionsPath(req, existing);`
- L5746: `assertNoAgentProcessAdapterMutation(req, requestedAdapterType, touchesAdapterConfiguration);`
- L5802-5803: `if (req.actor.type === "agent" && rawEffectiveAdapterConfig.homeMode !== existingAdapterConfig.homeMode) throw forbidden("Only an operator can configure Runner homeMode.");`
- L5804-5811: `assertNoAgentLocalAdapterHostCommandMutation(req, requestedAdapterType, ...)`
- L5924-5932: final authorization:
  `const touchesProfileFields = touchesAgentProfileChangeConsentFields(patchData);`
  `const profileOnlyChange = touchesProfileFields && Object.keys(patchData).every(key => (AGENT_PROFILE_CHANGE_CONSENT_FIELDS ...).includes(key));`
  `if (profileOnlyChange) { await assertCanApplyAgentProfileChange(req, existing); } else { await assertCanConfigureAgentSetup(req, existing); }`
- Profile fields: server/src/services/change-consent-gate.ts L7: `AGENT_PROFILE_CHANGE_CONSENT_FIELDS = ["name", "role", "title", "capabilities"] as const;`

### Authorization chain
- agents.ts L1858-1867 `assertCanConfigureAgentSetup` -> (board creator-of-draft shortcut, else) `assertCanUpdateAgent`.
- agents.ts L1844-1856 `assertCanUpdateAgent`: `access.decide({ actor: req.actor, action: "agent_config:update", resource: { type: "agent", companyId, agentId } })`; denies with `forbidden(decision.explanation, ...)`.
- agents.ts L2587-2635 `assertCanApplyProtectedAgentChange` (used for instruction-path changes and profile-only changes) passes `scope: { requiresChangeGrant: true }`, which switches OFF the self rule below.

File: server/src/services/authorization.ts (master), agent-actor branch of `decideBase`:
- L2703-2714 (the self rule):
  ```
  if (
    input.action === "agent_config:update" &&
    input.resource.type === "agent" &&
    input.resource.agentId === actorAgentId &&
    !scopeBoolean(input.scope, "requiresChangeGrant")
  ) {
    return allow({ action: input.action, reason: "allow_self",
      explanation: "Allowed because the actor is updating its own agent configuration." });
  ```
- L2740-2745 (other agents): `if (input.action === "agent_config:update") { return decideWithProtectedChangeGrants("agent", actorAgentId, { direct: "agents:configure", suggest: "agents:suggest-changes" });`
- L1980-2036 `decideWithProtectedChangeGrants`: direct grant -> `allow_direct_change`; suggest grant only -> `deny_missing_consent` unless `consentedChange`; otherwise `Missing permission: agents:configure or agents:suggest-changes.`
- L1423-1430 (low-trust agents): `input.action === "agent_config:update" || ... ) { return lowTrustDeny(`${LOW_TRUST_REVIEW_PRESET} agents cannot use company-wide or privileged ${input.action} APIs by default.`
- L2227-2232 (board users): `if (input.action === "agent_config:update" || ...) return decideWithProtectedChangeGrants("user", input.actor.userId, { direct: "agents:configure", suggest: "agents:suggest-changes" });` (instance-admin / local-board allow earlier at L2083, L2102; not traced further).
- L2947-2978 `decide()` then layers `applyResponsibleUserIntersection` (the responsible human must also be allowed; enforced unless env `PAPERCLIP_RESPONSIBLE_USER_AUTHZ_MODE=shadow` / `PAPERCLIP_RESPONSIBLE_USER_AUTHZ_SHADOW` truthy, L776-780), `applyAuthorizingUserIntersection`, and an agent-interaction "configure" denial.
- Because `agents:configure` is a default grant with null scope (C2) and `scopeAllows` returns true for an empty grant scope (authorization.ts L491-498), the default standard agent also passes the direct-grant check for OTHER agents' config, subject to the same intersections and guards.

### Field-level guards that apply to agent actors (master)
agents.ts L2700-2719 and L2762-2779 (constants L2721-2729):
- `assertNoAgentAdapterConfigMutation`: `if (req.actor.type === "agent" && hasOwn(adapterConfig, "homeMode")) throw forbidden("Only an operator can configure Runner homeMode.");` ; keys `["dotAttachmentAccess","dotWorkspaceAccess","dotBindingId","externalBindingId","museBindingId","museGeneration","museConnection"]` -> `forbidden("Only an operator can configure external-agent pairing, attachment access, or workspace access.")`; plus `assertNoAgentInstructionsConfigMutation` (`Agent-authenticated callers cannot modify instructions path or bundle configuration (...)`, L2672-2685) and `assertNoAgentHostWorkspaceCommandMutation` (server/src/routes/workspace-command-authz.ts, imported at agents.ts L154-157; body not read).
- `assertNoAgentProcessAdapterMutation`: `throw forbidden("Agent keys cannot configure host-executed process adapters.");`
- `assertNoAgentLocalAdapterHostCommandMutation`: for adapter types ending `_local` or `paperclip_runner`, keys `"command","hermesCommand","args","extraArgs","cwd","env","filesystemSandboxCommand"` (`env` allowed only if every entry is a credential reference) -> `forbidden("Agent keys cannot configure host-executed local adapter settings (...)")`.
- Net: an agent can PATCH its own adapterConfig; it cannot change those key classes. Other keys are not blocked by any code I read.

### Advisory / history (what could be established)
- GHSA-265w-rf2w-cjh4: github.com advisory page not reachable -> NOT_ESTABLISHED. grep of release notes releases/v2026.416.0.md plus 23 other release files found by probing `releases/vYYYY.MDD.0.md` for months 4-11 (v2026.427.0 ... v2026.1117.0; other file-name patterns not probed) found no mention of "265w". releases/v2026.416.0.md L78 and L102 reference a different advisory: `GHSA-68qg-g8mg-6pr7` ("Scoped import, approval, activity, and heartbeat API routes to enforce proper authorization checks").
- Tag v2026.403.0, server/src/routes/agents.ts L302-303: `if (actorAgent.id === targetAgent.id) return; if (actorAgent.role === "ceo") return;` and PATCH handler L1801+ with no guard on agent-authored adapterConfig other than instructions-path.
- Tag v2026.416.0, agents.ts: still L358-359 `if (actorAgent.id === targetAgent.id) return;`; PATCH handler L1922-1950 adds `assertNoAgentInstructionsConfigMutation(req, adapterConfig);` + `assertNoAgentHostWorkspaceCommandMutation(req, collectAgentAdapterWorkspaceCommandPaths(adapterConfig));`. So 2026.416.0 (if that is the fix version) did NOT remove self-update; it added key-class guards.
- Tag v2026.427.0: still self-return (L386+). Tag v2026.525.0: replaced by `access.decide` (L677+). Tag v2026.1005.0: no "host-executed" strings; tag v2026.1012.0: first appearance of `forbidden("Agent keys cannot configure host-executed process adapters.")` (L2919) and `... host-executed local adapter settings ...` (L2976).
- Release notes confirm direction: releases/v2026.1117.0.md L25 "Agents still cannot approve their own governed requests or edit their own permission grants".

Result C1: CONFIRMED (self-edit allowed, field-guarded). Advisory-version question: NOT_ESTABLISHED; code history CORRECTS the premise that 2026.416.0 introduced a self-update block.

---

## C2. Default grants

File: server/src/lib/agent-permissions.ts (master)
- L3: `/** Direct grants for newly activated standard agents. Existing agents are not backfilled. */`
- L4-20 verbatim:
  ```
  export const NEW_STANDARD_AGENT_DEFAULT_GRANT_KEYS = [
    "agents:read",
    "agents:configure",
    "agents:suggest-changes",
    "skills:create",
    "skills:suggest-changes",
    "tools:manage_connections",
    "tools:manage_profiles",
    "tools:view_audit",
    "audit:view_agent_actions",
    "tools:use",
    "tools:manage_runtime",
    "inbox:manage",
    "tasks:assign",
    "tasks:assign_scope",
    "tasks:manage_active_checkouts",
  ] as const satisfies readonly PermissionKey[];
  ```
- L22-29 `newStandardAgentGrantScope`: `tasks:assign_scope` -> `{ subtreeRootAgentId: agentId }`; `inbox:manage` -> `{ responsibleUserOnly: true }`; everything else null (so `agents:configure` and `tasks:assign` are unscoped).
- canCreateAgents default, L74-80: `canCreateAgents: (options?.context === "create" || options?.role === "ceo") && options?.lowTrust !== true,` `canCreateSkills: true,`

Where applied: server/src/services/agent-hiring.ts
- L55: `const normalizedPermissions = normalizeAgentPermissions(requestedPermissions, { context: "create" });` (canCreateAgents true when omitted, unless low-trust)
- L87-100: `// New standard agents receive the standard direct grants at activation. // Low-trust and bundled agents keep their explicit, narrower grants.` condition `!options?.setupOnly && created.status !== "pending_approval" && !permissionsImplyLowTrust(created.permissions) && !readBuiltInAgentMarker(created.metadata)` -> inserts `NEW_STANDARD_AGENT_DEFAULT_GRANT_KEYS` into `principalPermissionGrants`.
- L160-170 `completeAgentHireApproval`: same insert at approval time for agents that were pending.
- Also server/src/routes/agents.ts L1456-1470 `applyDefaultAgentTaskAssignGrant` sets `tasks:assign` true; called at L4895 (hire) and L5116 (create).
- No role filter: CEO-role agents also get these (CEO is "non-standard" only in that role "ceo" additionally gets hiring authority by default, authorization.ts L2778 for active checkouts).
- Comment confirming the flag semantics, authorization.ts L2774-2777: `// canCreateAgents: that flag is default-on for standard-trust agents`.

Result C2: CONFIRMED (agents:configure, tasks:assign in grant list; canCreateAgents via permissions flag). Corrections: not restricted to non-CEO; canCreateAgents is a flag not a grant; low-trust and built-in agents excluded; existing agents not backfilled (L3).

---

## C3. CEO changes other agents' permission flags

File: server/src/routes/agents.ts, `router.patch("/agents/:id/permissions", validate(updateAgentPermissionsSchema), ...)` L5128-5207.
- L5133-5142:
  ```
  if (req.actor.type === "agent") {
    const actorAgent = req.actor.agentId ? await svc.getById(req.actor.agentId) : null;
    if (!actorAgent || actorAgent.companyId !== existing.companyId) { res.status(403).json({ error: "Forbidden" }); return; }
    if (actorAgent.role !== "ceo") { res.status(403).json({ error: "Only CEO can manage permissions" }); return; }
  ```
- L5143-5149 extra check only for hiring: `if (typeof req.body.canCreateAgents === "boolean" && req.body.canCreateAgents !== savedCanCreateAgents) { await assertCanCreateAgentsForCompany(req, existing.companyId, { hiring: true }); }`
- L5150-5152 non-agent actors: `await assertBoardCanManageAgentsForCompany(req, existing.companyId);`
- Target may be any agent in the company (no exclusion of self or other CEOs found).
- L5164 `svc.updatePermissions(id, permissionsPatch, { actorAgentId })`; server/src/services/agents.ts L47-78 (only extra gates: target not `pending_approval`, and `assertAgentInteraction(... operation: "configure" ...)`).
- L5170-5185: canAssignTasks is not stored in the permissions JSON; it toggles the `tasks:assign` grant: `const effectiveCanAssignTasks = agent.role === "ceo" || Boolean(agent.permissions?.canCreateAgents) || req.body.canAssignTasks;` then `access.setPrincipalPermission(..., "tasks:assign", effectiveCanAssignTasks, ...)`.
- Body schema, packages/shared/src/validators/agent.ts L320-327:
  ```
  export const updateAgentPermissionsSchema = z.object({
    canCreateAgents: z.boolean(),
    canCreateSkills: z.boolean().optional(),
    canAssignTasks: z.boolean(),
    trustPreset: trustPresetSchema.optional(),
    authorizationPolicy: trustAuthorizationPolicySchema.optional(),
    interactions: z.never({ error: "Use /api/agents/:id/interaction-permissions to change interaction permissions" }).optional(),
  ```
- trustPreset/authorizationPolicy values are persisted through `normalizeAgentPermissions({ ...current.permissions, ...protectedPermissions })` (services/agents.ts L68) which keeps unknown/extra keys (`...rest`, agent-permissions.ts L113-123).
- No handler-level check blocks an agent from setting `trustPreset` (e.g. away from low-trust) on another agent; I did not trace any downstream check beyond the above.

Result C3: CONFIRMED.

---

## C4a. Hire approval default

- packages/db/src/schema/companies.ts (master) L29-31:
  ```
  requireBoardApprovalForNewAgents: boolean("require_board_approval_for_new_agents")
    .notNull()
    .default(false),
  ```
- Same file at tag v2026.403.0 and v2026.416.0 (L16-18): `.default(true)`; at v2026.512.0 and later tags checked (916, 1117): `.default(false)`.
- releases/v2026.428.0.md L15: "**New-hire approval is opt-in by default** - Newly created or imported companies no longer require board approval for new agents unless operators explicitly enable that policy. Existing company settings are preserved." and L40: "If you want new companies to keep requiring board approval for new agents, set that policy explicitly during company creation or import; the stored value still wins over the column default."
- Enforcement: server/src/routes/agents.ts L4755-4756 `const requiresApproval = company.requireBoardApprovalForNewAgents; const status = requiresApproval ? "pending_approval" : "idle";` and L4949-4953 direct creation blocked only when flag true: `"Direct agent creation requires board approval. Use POST /api/companies/:companyId/agent-hires to create a pending hire approval."`
- createCompanySchema (packages/shared/src/validators/company.ts L24-29) has no such field; company-portability import default `?? false` (server/src/services/company-portability.ts L5448-5450, as downloaded); UI only toggles it (ui/src/pages/CompanySettings.tsx L396); OnboardingWizard.tsx has no reference.

Result C4a: CORRECTED - off by default on master (on by default only up to v2026.416.0).

## C4b. Executor and its own issue's review policy

Two different things in the source:
1. `reviewPolicy` (issue column, values "anyone" | "not_creator" | "human_only", packages/shared/src/constants.ts L227; nullable column, packages/db/src/schema/issues.ts L53, null treated as "anyone").
2. `executionPolicy` (stage policy: review/approval stages, monitor).
Both are accepted by PATCH /issues/:id (`updateIssueSchema` = createIssueBaseSchema partial; `reviewPolicy` at validators/issue.ts L845, `executionPolicy: ...optional().nullable()` L855).

Handler: server/src/routes/issues.ts `router.patch("/issues/:id", ...)` L14606+.
- Who may mutate: default-open for standard-trust agents. authorization.ts L2672-2680 `issue:mutate` ... `reason: "allow_self", explanation: "Allowed because the actor owns the assigned issue."`; L1873-1932 `decideVisibleIssueWrite` -> `explanation: "Allowed by the shared default-open visible-issue write rule."`
- reviewPolicy guard, issues.ts L14842-14863:
  ```
  const reviewPolicyChangeRequested = req.body.reviewPolicy !== undefined && req.body.reviewPolicy !== existing.reviewPolicy;
  ...
  if ((reviewVerdictRequested || reviewPolicyChangeRequested) && existing.reviewPolicy != null && existing.reviewPolicy !== "anyone") {
    await assertIssueReviewVerdictActorAllowed(db, { issue: existing, actor: { type: actor.actorType, id: actor.actorId }, reviewPolicy: existing.reviewPolicy });
  ```
  re-checked under row lock at L15650-15678 (`assertLockedReviewPolicyAllowsMutation`).
- server/src/services/issue-review-policy.ts L100-147: "anyone" -> allowed; "human_only" -> `if (input.actor.type === "user") return; throw forbidden("Only a signed-in person can approve or reject this review; an agent cannot submit the verdict.", ...)`; "not_creator" -> blocked only if actor is the review requester (`"Whoever sent this task for review cannot also approve or reject it; someone else must submit the verdict."`; requester = actor of the latest transition into `in_review`, else the issue creator, L23-70).
  => An executor agent CAN change/clear `reviewPolicy` when it is null/"anyone"; CANNOT when "human_only"; with "not_creator" it is blocked only if it is the requester (the usual case when it sent its own work to review, but not when someone else did, or the issue never entered review and was created by another principal).
- executionPolicy: no agent-specific guard found in the PATCH handler. Only `assertCanManageIssueMonitor(...)` for monitor changes (L15144-15150), an optimistic `expectedExecutionPolicy` snapshot (L14621-14626), and recovery-action authority checks (L14918-14946). Clearing the policy is handled in server/src/services/issue-execution-policy.ts L675-684: `if (!input.policy) { if (existingState) { patch.executionState = null; if (input.issue.status === "in_review" && existingState.returnAssignee) { patch.status = "in_progress"; Object.assign(patch, patchForPrincipal(existingState.returnAssignee)); } } return { patch }; }` i.e. a null policy clears the stage state and returns the task to the executor. A brand-new policy replacing stage ids while a review cycle is live cannot be combined with `done` (L696-713).
- NOT_ESTABLISHED: while the issue is `in_review` the assignee is the reviewer (patch assigns the participant), so whether the original executor still passes `issue:mutate` then depends on `decideVisibleIssueWrite` (default-open, so likely yes for standard-trust agents) and low-trust rules; I did not trace the `assertAgentIssueMutationAllowed` helper or any ui/default that sets `reviewPolicy` at creation. issues.ts is ~20k lines; only the paths above were read.
- Default: `reviewPolicy` column has no default (null) -> "anyone".

Result C4b: CONFIRMED that no code-level block stops an executor from clearing/changing `executionPolicy`, and from changing `reviewPolicy` unless it is "human_only" (or "not_creator" and the actor is the requester). In-review edge case NOT_ESTABLISHED.

---

## Files read (all under https://raw.githubusercontent.com/paperclipai/paperclip/)
master: server/src/routes/agents.ts, server/src/services/authorization.ts, server/src/services/access.ts (only listed), server/src/lib/agent-permissions.ts, server/src/services/agent-hiring.ts, server/src/services/agents.ts, server/src/services/change-consent-gate.ts, server/src/routes/issues.ts, server/src/services/issue-review-policy.ts, server/src/services/issue-execution-policy.ts, packages/shared/src/validators/{agent,company,issue}.ts, packages/shared/src/constants.ts, packages/db/src/schema/{companies,issues}.ts, server/src/services/company-portability.ts, ui/src/pages/CompanySettings.tsx, releases/v2026.416.0.md ... v2026.1117.0.md.
tags: refs/tags/v2026.{403,416,427,428,512,513,517,525,529,609,618,626,707,720,722,817,824,831,916}.0 and v2026.{1001,1005,1012,1023,1106,1117}.0 (server/src/routes/agents.ts), v2026.{403,416,512,916,1117}.0 (packages/db/src/schema/companies.ts).
