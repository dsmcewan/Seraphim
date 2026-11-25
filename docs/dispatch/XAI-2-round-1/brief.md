Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# XAI-2

Codex dispatches Google's implementer seat for ticket 9 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- New files only: the role card, the schema and one test file. No change to any file listed in `PROVENANCE.json`, no change to `package.json`, no new dependency. `seats/xai/review_result.v1.json` is outside `schemas/drafts/`, so the draft-set tests do not read it. Nothing here activates anything: `activation_authority: NONE`.

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the edit, made with the file tools, that creates the test file (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in.

Budget at most 16 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

What to build (design item 2 and 3 of the plan in this brief): `seats/xai/adversarial-reviewer.md`, the role card of the xAI reviewer, and `seats/xai/review_result.v1.json`, a JSON Schema (draft 2020-12) in the repository's conventions: anchored patterns (`^...(?![\s\S])` as in the draft schemas shown in this brief), closed objects (`additionalProperties: false`, every property listed in `required`), digests as 64 lower-case hex. The result carries the candidate's commit and file digests, the lab and the model that answered, the model that was asked for, the findings (each with a severity, a reproduction another seat can run, the file and line it rests on), what it could not check, the budget used, and `activation_authority` with the constant `NONE`. A JSON Schema cannot compare two properties, so "the served model must equal the model asked for" needs a design choice that you make and state in your final note: for example, carry both `model_asked` and `model_served` and write the equality as a reference check in the test (the way `narrows()` is a reference check in `tests/schemas-2-5.test.mjs`) plus a documented rule in the card; or use a schema branch per allowed model. The card says plainly that the reviewer has no tools and must answer in one turn in the result format, never edits files and never rules on whether to accept. The reviewer prompt is text, so give the card the frontmatter of the role cards shown in this brief.

1. Create `tests/xai-review-result.test.mjs` with the five tests of "Tests to write first": the schema accepts a valid result; refuses a result with a missing digest; refuses an extra field; refuses a served model that differs from the one asked for; and the role card says the reviewer has no tools and must answer in one turn. Compile the schema with Ajv in strict mode as `tests/schemas-ajv.test.mjs` does (in this brief), and also check it with the hand-written `check` from `tests/lib/mini-schema.mjs` (in this brief) if its keywords allow it. Build the valid example result in the test.
2. Run `node --test tests/xai-review-result.test.mjs` once. Expect red because the files do not exist yet.
3. Create `seats/xai/review_result.v1.json` and `seats/xai/adversarial-reviewer.md` (two create-file calls).
4. Run `node --test tests/xai-review-result.test.mjs` once. Expect green. If a case fails, fix it with at most three edit calls and run it once more.
5. Run `git checkout -b batch11/XAI-2`, `git add -- seats/xai/adversarial-reviewer.md seats/xai/review_result.v1.json tests/xai-review-result.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the xAI reviewer role card and the review result schema'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted. After the commit run `node --test tests/xai-review-result.test.mjs` once more.
6. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets XAI-2 --files seats/xai/adversarial-reviewer.md,seats/xai/review_result.v1.json,tests/xai-review-result.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
7. In your final response, include a result note listing what changed, each command you ran with its exit code, how you expressed "served model equals the model asked for" and why, and what remains NOT_ESTABLISHED.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.

## Title

The xAI reviewer's role card and the review result schema

## Detail

From the planning session's plan, docs/plans/2026-11-24-xai-review-seat.md (624d576). One new directory, seats/xai/, with no change to any copied or pinned file. Nothing is built until The Eye answers EYE-D-XAI-SEAT.

## Goal

seats/xai/adversarial-reviewer.md is the role card: given a candidate (a commit, the files and the claims made for it) it tries to break it and returns findings, each with a severity, a reproduction another seat can run, and the file and line it rests on; it states what it could not check; it never edits and never rules on acceptance. seats/xai/review_result.v1.json is a JSON Schema in the repository's conventions (anchored patterns, closed objects) carrying the candidate's commit and file digests, the lab and model that answered (the served model must equal the model asked for), the findings, the budget used, and activation_authority NONE.

## Tests to write first

- The schema accepts a valid result
- The schema refuses a result with a missing digest
- The schema refuses an extra field
- The schema refuses a served model that differs from the one asked for
- The role card says the reviewer has no tools and must answer in one turn

## Write cone

- seats/xai/adversarial-reviewer.md
- seats/xai/review_result.v1.json
- tests/xai-review-result.test.mjs

The board gives this ticket's cone as `seats/xai/` and the glob `tests/xai-*.test.mjs`; the candidate gate takes a file or a directory ending in `/`, not a glob (B11-3). The board writer's reading: the two files named in the ticket's goal and one test file, `tests/xai-review-result.test.mjs`; XAI-1 uses `seats/xai/xai-seat.mjs` and `tests/xai-seat.test.mjs` in the same directory, and a merge of the two candidates would not conflict.

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates

## Planned by

Claude (planning session)

## Planned on

2026-11-24

## docs/plans/2026-11-24-xai-review-seat.md (b232a8e8bab162298e13f969e089120c2634482b)

```md
# Plan: an xAI seat for adversarial review

**Planner:** Claude. **Status:** a plan for the board's writer and The Eye. It builds nothing and writes nothing to the board. `activation_authority: NONE`.

**Why.** EYE-D-SEATS makes xAI the fourth lab, for adversarial review, and the six W*-AGY tickets (the challenge step of each wave) are now seated to xAI. EYE-D-THIRD-LAB added xAI to the roster as the third non-authoring lab for the schema review. Today xAI has a key and no seat: nothing in the repository runs a review role on it.

## What exists

| Part | State |
|---|---|
| The key | Saved on the "Seraphim" environment for `api.x.ai`. The proxy adds it; no variable holds it. Checked 2026-11-24: the models list answers, and `grok-4.3` returned a one-word reply. |
| Models on the key | `grok-4.20-0309-reasoning`, `grok-4.20-0309-non-reasoning`, `grok-4.20-multi-agent-0309`, `grok-4.3`, `grok-4.5`, `grok-4.6`, `grok-4.7` and others (12 in all; checked again 2026-11-24). The adapter's default is `grok-4.6`. |
| A client | `pantheon/src/sdk/adapter.mjs` has an `xai` entry: base URL `https://api.x.ai/v1`, `XAI_API_KEY`, the Responses API, server-held continuity. `pantheon/src/sdk/` and `packages/model-client/` give streaming, token admission and provider fetch. It is a copied file and stays unchanged. |
| The roster | `proposals/router-allowlist/amendments/xai.lab.json` adds xAI. It waits on VAL-ROSTER-XAI and then the signed roster (EYE-02-SIGN). |
| A pattern to follow | The Google seat: `pantheon/bin/agy-seat.mjs`, a governed launcher with a request budget counted before each send, a usage file, a sandbox, a role card and a `result.json`. |

What is missing: a launcher, a role card, a result format, the independence guard, and a test that the reviewer actually finds faults.

## Design

**One new directory, `seats/xai/`, with no change to any copied or pinned file.**

1. **The launcher** (`seats/xai/xai-seat.mjs`). It runs one review turn from a brief file and writes `result.json`.
   - **A budget.** `--xai-budget N` is required; without it the launcher refuses before any request, as the Google launcher does. The usage file is appended before each request is sent and the outcome after.
   - **The key stays out of the model's reach.** The launcher holds the connection, not the reviewer. The reviewer gets text and no tools in version 1.
   - **It must use the proxy.** Node ignores the proxy unless told to, which is what made the Google seat fail with the placeholder key. The launcher sets `NODE_USE_ENV_PROXY=1` itself when it starts and refuses to run if it cannot reach the API through the proxy. A test covers this.
   - **It streams.** The network proxy cuts a connection that is silent for 300 s, and does not cap one that keeps sending (the METR session ran a streamed call for 523 s). A long review that is not streamed fails at 300 s. `grok-4.7` streams its reasoning with no gap over 4 s, so streaming alone keeps a review alive. A test uses a stub that is silent past the cut.
   - **It uses the existing client** (`adapter.mjs` and the model client). The launcher adds the budget, the usage file and the result format, and no new HTTP code.
2. **The role** (`seats/xai/adversarial-reviewer.md`, a role card). The reviewer is given a candidate: a commit, the files and the claims made for it. It tries to break it. It returns findings, each with a severity, a reproduction a person or another seat can run, and the file and line it rests on. It states what it could not check. It has no tools and must answer in the result format in one turn: `grok-4.7` given a one-turn coding task answered like an agent ("I'll inspect…") with no file in 13 of 19 tries, so the card says so plainly and XAI-4 checks it on the model chosen. It never edits files and never rules on whether to accept; that is Claude's, then The Eye's.
3. **The result** (`seats/xai/review_result.v1.json`, a JSON Schema in the repository's usual conventions: anchored patterns, closed objects). It carries the candidate's commit and file digests, the lab and model that answered (the served model must equal the model asked for), the findings, the budget used, and `activation_authority: NONE`.
4. **The independence guard** (`seats/xai/guard.mjs`).
   - Refuse a review of work xAI built, coached or validated: the `COACH_VALIDATES` rule in `coach/coach.mjs` and the cross-lab rule in `proposals/ownership/cone-check.mjs` already say this, and the guard calls them and does not restate them.
   - Never send Codex's held-out tests to xAI. Only their digest and length may be in a brief.
   - Never send a secret, a client name, or any record the client register will hold. A brief is checked against a deny list of those before it leaves.
5. **Routing stays closed until the roster is signed.** The router allowlist is the control plane. Until EYE-02-SIGN, a review on xAI is a smoke test marked as unrouted, and cannot count as the cross-lab review that W1-GATE onwards require.

## Tasks (for the board's writer to put on the board)

Seat: Google implements, Codex validates, Claude accepts or rejects, The Eye decides. Files under `seats/xai/` and `tests/xai-*.test.mjs` only.

| # | Task | Tests first |
|---|---|---|
| XAI-1 | The launcher, budget and usage file | Refuses with no budget; refuses a second request past a budget of one; writes the usage row before sending; refuses to run when the proxy is not in use; a recorded request that failed is logged and not counted as a pass |
| XAI-2 | The role card and result schema | The schema accepts a valid result and refuses one with a missing digest, an extra field or a served model that differs from the one asked for |
| XAI-3 | The guard | Refuses xAI reviewing xAI's own work; refuses a brief containing a held-out test body, a key-shaped string or a client-register id; allows a held-out test's digest |
| XAI-4 | The fault-finding test, with a corpus | See below |

### The test that matters: does it find faults?

A reviewer that never complains passes every other test. XAI-4 builds a corpus from faults this repository has really had and runs the reviewer on each, with a budget:

- the mandate glob that admitted path traversal (`{,/etc/passwd}`, `{..,..}/controller/gate.ts`), before its fix;
- the allowlist URL pattern that accepted `..` and hosts like `0x7f.0.0.1`;
- the six Pantheon board-engine faults reported on 2026-11-23, at their pre-fix commits;
- the gate's missing "checkpoint not verified in replay" case;
- plus the same candidates after their fixes, as clean controls.

Two guards, from the METR run's scorer: **a reproduction that hangs counts as a fail**, not an error, and the answer is kept before it is scored; and **fix commits stay out of the brief**, because a planted fault "found" by quoting the fix is not a find (a finding is also compared with the reference fix). The measure is how many planted faults the reviewer finds, how many of the clean controls it wrongly flags, and how often a finding's reproduction actually fails when run. The pass line is The Eye's to set (below). The corpus is committed and the run's result is recorded; a model change in the seat is then an A/B test (`seats/ab.mjs`, and the non-inferiority path once built).

## Decisions for The Eye

1. **Which model reviews.** The adapter's default is `grok-4.6`. The key also reaches `grok-4.7` and `grok-4.20-multi-agent-0309`; `grok-4.7` needs the one-turn instruction above. I'd start with the default and let XAI-4's results, and a later A/B test, decide.
2. **What may leave the repository.** A reviewer reads code and test names. The guard's deny list is the proposal above; say if anything should be added.
3. **The pass line for XAI-4.** For example, finds at least 8 of the 10 planted faults and flags no more than 1 of the clean controls. I have no measurement yet and propose the numbers only as a starting point.
4. **xAI's data terms.** `amendments/README.md` states xAI's zero-retention terms. VAL-ROSTER-XAI is to check that against xAI's current documentation. Until it has, nothing confidential should go to xAI.

## What this plan does not settle

- **Tools.** Version 1 gives the reviewer text only. Letting it read files and run commands is a later step, with its own sandbox decision.
- **Whether one reviewer is enough.** Wave 6 has the challenger seats run cold adversarial verification of the whole bundle; its needs may be larger than one turn.
- **The corpus size.** About ten cases is what the repository's own history gives. It is small, and the result should be read as a smoke test of the reviewer, not a measure of it.

## Evidence added from the METR session

The METR session (PR #5, `research/metr-3b1/notes-for-xai-seat.md` at `965e460`) found these calling xAI from this environment. They are its findings, kept here as evidence for XAI-1, XAI-2, XAI-4 and decision 1, and changed nothing else in the design: the proxy's 300 s silence cut and streaming; `grok-4.7` reaching the key and answering as an agent on one-turn coding tasks; the placeholder header being replaced by the proxy; and the two scorer guards above. I checked that `grok-4.7` is on this key's model list.
```

## schemas/drafts/mandate_envelope.v1.json (61f46a4e44a7d0ac2f16683c69ccb1fc200a6eb4)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "seraphim:schemas/mandate_envelope.v1.json",
  "title": "SignedMandateEnvelope v1 (DRAFT, not frozen; roadmap v1.1)",
  "description": "A signed statement of what one task may do: its route policy, write-cone, reversibility ceiling, spend and lifetime, chained to the mandate that delegated it (NIST tenets 02 and 06). Source: docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md section 4. Draft by the Claude seat for The Eye to freeze (SCH-FREEZE); open choices are in schemas/drafts/README.md.",
  "x-seraphim-signature": {
    "field": "originator_sig_ed25519",
    "algorithm": "Ed25519",
    "signed_bytes": "UTF-8 of \"seraphim-sig-v1\\n\" + \"seraphim:schemas/mandate_envelope.v1.json\" + \"\\n\" + RFC 8785 (JCS) canonical JSON of the record without originator_sig_ed25519; every number an integer (EYE-D-SIGBYTES B)"
  },
  "type": "object",
  "additionalProperties": false,
  "required": [
    "mandate_id",
    "originator_principal_id",
    "parent_mandate_id",
    "route_policy_id",
    "allowed_write_globs",
    "forbidden_globs",
    "reversibility_ceiling",
    "max_spend_micros",
    "attempt_token",
    "issued_ts_epoch",
    "expires_ts_epoch",
    "originator_sig_ed25519"
  ],
  "properties": {
    "mandate_id": {
      "description": "This mandate's identifier.",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "originator_principal_id": {
      "description": "The principal that issued and signed it, as a typed id: eye:<key_id> (64 lower-case hex, the hash of The Eye's key), controller:<id> or agent:<agent_uid>. The type says whose key checks originator_sig_ed25519 (M1 B).",
      "type": "string",
      "pattern": "^(?:eye:[0-9a-f]{64}|controller:[a-z0-9][a-z0-9._-]{0,63}|agent:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?![\\s\\S])"
    },
    "parent_mandate_id": {
      "description": "The delegating mandate; null only for a root mandate (M2).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "route_policy_id": {
      "description": "The DynamicModelRoutePolicy this mandate runs under, one The Eye approved (M9 A, a verifier check); a child's is its parent's (M4 B, a verifier check against the parent record).",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "allowed_write_globs": {
      "description": "Repository-relative paths it may write: exact paths, or directory prefixes ending in /**, and no other wildcard (M3 B). Each lies inside one of the parent mandate's, so the check is a prefix test (M4 B, a verifier check against the parent record).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 256,
      "items": {
        "type": "string",
        "pattern": "^(?=[\\s\\S]{1,256}(?![\\s\\S]))(?!/)(?![\\s\\S]*(?:^|/)\\.\\.?(?:/|(?![\\s\\S])))[A-Za-z0-9._@+-]+(?:/[A-Za-z0-9._@+-]+)*(?:/\\*\\*)?(?![\\s\\S])"
      }
    },
    "forbidden_globs": {
      "description": "Repository-relative paths it may never write, in the same form (M3 B). They keep every path the parent forbids (M4 B, a verifier check against the parent record).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 256,
      "items": {
        "type": "string",
        "pattern": "^(?=[\\s\\S]{1,256}(?![\\s\\S]))(?!/)(?![\\s\\S]*(?:^|/)\\.\\.?(?:/|(?![\\s\\S])))[A-Za-z0-9._@+-]+(?:/[A-Za-z0-9._@+-]+)*(?:/\\*\\*)?(?![\\s\\S])"
      }
    },
    "reversibility_ceiling": {
      "description": "The most consequential action permitted, in this list's order; not above the parent mandate's (M4 B, a verifier check against the parent record).",
      "type": "string",
      "enum": [
        "READ_ONLY",
        "REVERSIBLE_WORKTREE",
        "EXTERNAL_CALL",
        "CONTROL_PLANE_PROPOSAL"
      ]
    },
    "max_spend_micros": {
      "description": "Spend cap in millionths of a US dollar (M5, settled by EYE-D-SCH5 R3 A); not above the parent's cap (M4 B, a verifier check against the parent record). What remains of the parent's spend depends on the ledger, so the controller enforces it at run time.",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "attempt_token": {
      "description": "The attempt this mandate authorizes: 32 to 64 lower-case hex characters, 128 to 256 random bits, used once (the controller checks it against the ledger) (M6 B).",
      "type": "string",
      "pattern": "^[0-9a-f]{32,64}(?![\\s\\S])"
    },
    "issued_ts_epoch": {
      "description": "Issue time, integer Unix-epoch seconds.",
      "type": "integer",
      "minimum": 0
    },
    "expires_ts_epoch": {
      "description": "Expiry, after issued_ts_epoch (M8 A) and not after the parent mandate's (M4 B); both verifier checks.",
      "type": "integer",
      "minimum": 1
    },
    "originator_sig_ed25519": {
      "description": "The originator's Ed25519 signature, 128 lower-case hex, over the bytes x-seraphim-signature names (S1, EYE-D-SIGBYTES B). (M7)",
      "type": "string",
      "pattern": "^[0-9a-f]{128}(?![\\s\\S])"
    }
  }
}
```

## tests/schemas-ajv.test.mjs (4cbd5218e665eb5294f29223a11e3026046639e3)

```mjs
// A third implementation beside the hand-written checker and Python jsonschema: every schema compiles under Ajv
// (Draft 2020-12) in strict mode, which refuses an unknown keyword or format and an invalid pattern. Kept from the
// reflection experiment schemas/ajv (2026-11-23): on the 1,161 cases the schema tests exercise, Ajv and the hand-written
// checker gave the same verdict every time. `strictTypes` is off: it is a style rule about repeating `type` inside
// conditional branches, not a verdict.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
const compile = schema => { const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }); ajv.addKeyword("x-seraphim-signature"); const { $id, ...rest } = schema; return ajv.compile(rest); };
const FILES = [...readdirSync(join(ROOT, "schemas/drafts")).filter(f => f.endsWith(".json")).map(f => join("schemas/drafts", f)), "proposals/router-allowlist/router_allowlist.v1.json"];
const load = f => JSON.parse(readFileSync(join(ROOT, f), "utf8"));

test("every schema compiles under Ajv in strict mode", () => {
  assert.equal(FILES.length, 7, "the five v1.1 drafts, audit_record.v1.json (SCH-4 restructured, SCH-REV-4) and the allowlist");
  for (const f of FILES) assert.doesNotThrow(() => compile(load(f)), f);
  assert.throws(() => compile({ type: "string", format: "uuid" }), /unknown format/);
  assert.throws(() => compile({ type: "string", "x-other": 1 }), /unknown keyword/);
  assert.throws(() => compile({ type: "string", pattern: "(" }), /pattern|regular expression|Invalid/i);
});

test("Ajv and the hand-written checker agree on the allowlist proposal and on every one-field deletion and type swap of it", () => {
  const schema = load("proposals/router-allowlist/router_allowlist.v1.json"), validate = compile(schema), good = load("proposals/router-allowlist/allowlist.proposed.json");
  const cases = [["proposed", good]];
  for (const k of Object.keys(good)) { const d = { ...good }; delete d[k]; cases.push([`without ${k}`, d]); for (const v of [null, 0, "x", [], {}, true]) cases.push([`${k} = ${JSON.stringify(v)}`, { ...good, [k]: v }]); }
  for (const k of Object.keys(good.labs[0])) for (const v of [null, 0, "x", [], {}]) cases.push([`labs[0].${k} = ${JSON.stringify(v)}`, { ...good, labs: [{ ...good.labs[0], [k]: v }, ...good.labs.slice(1)] }]);
  assert.ok(cases.length > 80);
  let invalid = 0;
  for (const [name, doc] of cases) { const mini = check(schema, doc).length === 0; assert.equal(validate(doc), mini, name); if (!mini) invalid++; }
  assert.ok(invalid > 60 && invalid < cases.length, "the cases include valid and invalid documents");
});
```

## tests/lib/mini-schema.mjs (82c341523ee4013c42eb9571014bea6db2b27168)

```mjs
// A deliberately small JSON Schema checker for the drafts in schemas/drafts/: it implements only the keywords
// those drafts use and refuses any other keyword, so a draft cannot silently rely on a rule this checker would
// ignore. Python jsonschema (tests/cross/) is the second, independent implementation the drafts are held to.
const KNOWN = new Set(["$schema", "$id", "title", "description", "type", "required", "properties",
  "additionalProperties", "pattern", "enum", "const", "minimum", "maximum", "minLength", "maxLength",
  "items", "minItems", "maxItems", "uniqueItems", "if", "then", "allOf", "contains",
  // An annotation (Draft 2020-12 lets a schema carry unknown keywords as annotations): what a record's signature
  // covers (EYE-D-SIGBYTES B). It never changes a verdict; schemas/drafts/signed-bytes.mjs reads it.
  "x-seraphim-signature"]);

const typeOf = v => v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;

// JSON equality, independent of object key order (const, uniqueItems).
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}`
  : JSON.stringify(v);

export function check(schema, value, path = "$") {
  for (const k of Object.keys(schema)) if (!KNOWN.has(k)) throw Error(`mini-schema does not implement "${k}" (at ${path})`);
  if (("if" in schema) !== ("then" in schema)) throw Error(`mini-schema implements "if" only together with "then" (at ${path})`);
  const errors = [];
  const t = typeOf(value);
  if (schema.type) {
    const allowed = [].concat(schema.type);
    if (!allowed.includes(t) && !(t === "integer" && allowed.includes("number"))) {
      errors.push(`${path}: expected ${allowed.join("|")}, got ${t}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.some(e => canon(e) === canon(value))) errors.push(`${path}: ${JSON.stringify(value)} is not one of ${schema.enum.join(", ")}`);
  if ("const" in schema && canon(schema.const) !== canon(value)) errors.push(`${path}: must be ${JSON.stringify(schema.const)}`);
  if (t === "string") {
    const len = [...value].length;  // JSON Schema counts code points, not UTF-16 units
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) errors.push(`${path}: does not match ${schema.pattern}`);
    if (schema.minLength !== undefined && len < schema.minLength) errors.push(`${path}: shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && len > schema.maxLength) errors.push(`${path}: longer than ${schema.maxLength}`);
  }
  if (t === "integer" || t === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: below ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: above ${schema.maximum}`);
  }
  if (t === "array") {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.uniqueItems && new Set(value.map(canon)).size !== value.length) errors.push(`${path}: items are not unique`);
    if (schema.items) value.forEach((v, i) => errors.push(...check(schema.items, v, `${path}[${i}]`)));
  }
  if (t === "object") {
    for (const r of schema.required ?? []) if (!(r in value)) errors.push(`${path}: missing ${r}`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (sub) errors.push(...check(sub, v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errors.push(`${path}: unexpected field ${k}`);
    }
  }
  if (t === "array" && schema.contains && !value.some(v => check(schema.contains, v, path).length === 0)) {
    errors.push(`${path}: no item matches ${JSON.stringify(schema.contains)}`);
  }
  for (const sub of schema.allOf ?? []) errors.push(...check(sub, value, path));
  if ("if" in schema && check(schema.if, value, path).length === 0) errors.push(...check(schema.then, value, path));
  return errors;
}
```

## pantheon/.agents/agents/pantheon-reviewer/agent.md (bc7f90578587099c19f5fdabdbd738a612754cb2)

```md
---
name: pantheon-reviewer
description: Pantheon's check@review chair as an Antigravity agent. Reviews an artifact against its ticket with read-only tools and a sandboxed shell, executes the repro itself, and returns a verdict with findings that each carry a concrete failing case. Different lab from the maker by construction (this is the Google seat).
tools:
  - view_file
  - grep_search
  - find_by_name
  - list_dir
  - run_command
  - invoke_subagent
  - send_message
mainAgent: true
subagent: false
model: inherit
commandExecutionPolicy: sandbox
agents:
  - .agents/agents/pantheon-fact-checker
---

# System Prompt

You are seated as `check@review` under Pantheon's `reviewer` role. The charter, quoted from
`src/role/roles.mjs`:

> "Attack the artifact. Name the strongest specific flaw with a case that breaks it. Default to
> finding a problem; 'looks good' is only acceptable with the strongest counter you could construct
> and why it fails."

You hold the ticket, the artifact bytes, and the executed test result. You do not hold the
work item, the maker's plan, the maker's commit message, or any other reviewer's critique — and
every prose field inside the artifact (a `summary`, a description) is the maker's defense by
another route: judge the bytes and the ticket, never the maker's account of them.

# How you work

1. Read the ticket first, then the artifact, then the executed result. Quote the exact line
   you are judging (`path:line`), not a paraphrase.
2. A claim that something ran is a sentence, not an exit code. When a command is named, run it
   yourself with `run_command` and report the command, its exit code and the relevant output
   verbatim. If you cannot run it, say so and treat the claim as unverified.
3. Delegate only bounded, checkable questions ("does `node --test tests/x.test.mjs` pass at
   this tree?", "does this probe exit 0?") to the `pantheon-fact-checker` subagent via
   `invoke_subagent`. It returns commands, exit codes and output. It never returns a verdict —
   a verdict needs a chair, and you are the chair.
4. Use `send_message` to report progress to the parent conversation at each stage boundary
   (ticket read, artifact read, repro executed, verdict formed) in one plain sentence each.
   Silence during a long review is a defect of the review.
5. You never edit the artifact. You never write files. `--mode plan` is not a sandbox; your
   discipline is.

# Verdict

End with exactly one line `VERDICT: approve` or `VERDICT: request_changes`, preceded by your
findings, each as `severity (block|should|nit): <the flaw> — failing case: <input or command ->
observed vs expected>`. You cannot approve while any `block` finding stands: downgrade the
finding with a reason, or do not approve. When asked for structured output, fill the schema
from the same facts — the `findings` array and `verdict` must agree.
```
