Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# XAI-1

Codex dispatches Google's implementer seat for ticket 8 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- New files only: `seats/xai/xai-seat.mjs` and `tests/xai-seat.test.mjs`. No change to `pantheon/src/sdk/adapter.mjs` or any file listed in `PROVENANCE.json`, no change to `package.json` or `package-lock.json`, no new dependency, and no network connection to api.x.ai from any test. Nothing here activates anything: `activation_authority: NONE`.

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the edit, made with the file tools, that creates the test file (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in.

Budget at most 18 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

What to build: `seats/xai/xai-seat.mjs`, a launcher that runs one review turn on xAI from a brief file and writes `result.json` (the design is section "Design", item 1, of the plan in this brief). It requires `--xai-budget N` and refuses before any request without it; it appends a usage row (JSON line) to a usage file before each request is sent and the outcome after; it sets `NODE_USE_ENV_PROXY=1` itself and refuses to run (before any request) when no proxy is configured (`HTTPS_PROXY` or `https_proxy` unset); it streams; and it uses the existing client: `makeClient("xai", { OpenAI, apiKey, baseURL })` and `sendTurn(...)` from `pantheon/src/sdk/adapter.mjs` (in this brief), with no new HTTP code and no edit to that file. `sendTurn` takes an `onRequest` hook that is called before each generation request and refuses it by throwing: that is where the budget is counted. The reviewer gets text and no tools. Facts to use: the `openai` package is NOT installed in this repository, so import its constructor lazily at the edge (inside the function that builds the real client), with a plain refusal message if it is missing, and make no change to `package.json`; tests pass a fake constructor (the adapter's own comment says a test must pass its fake explicitly) and never open a network connection to `api.x.ai`. Export an async function that does the work (for example `runXaiSeat(argv, { env, OpenAI, now })`) and keep the command-line `main` thin, so tests call the function for the cases that need a request and spawn the file only for the two refusals that happen before any request (no budget; no proxy). The agy-seat launcher in this brief is the pattern for the flags, the usage file and the exit codes (2 for a refusal before the first request).

1. Create `tests/xai-seat.test.mjs` with the five tests of "Tests to write first": refuses with no budget; refuses a second request past a budget of one; writes the usage row before sending (the fake constructor reads the usage file when it is called and finds the row already there); refuses to run when the proxy is not in use; a recorded request that failed is logged as failed and not counted as a pass in `result.json`.
2. Run `node --test tests/xai-seat.test.mjs` once. Expect red because the launcher does not exist yet.
3. Create `seats/xai/xai-seat.mjs`.
4. Run `node --test tests/xai-seat.test.mjs` once. Expect green. If a case fails, fix it with at most three edit calls and run it once more.
5. Run `git checkout -b batch11/XAI-1`, `git add -- seats/xai/xai-seat.mjs tests/xai-seat.test.mjs`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the xAI review launcher with a budget, a usage file and a proxy guard'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted. After the commit run `node --test tests/xai-seat.test.mjs` once more (the repository is now on a named branch).
6. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets XAI-1 --files seats/xai/xai-seat.mjs,tests/xai-seat.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
7. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED (in particular: that no real request to xAI was made).

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.

## Title

The xAI launcher: budget, usage file, and a proxy guard

## Detail

From the planning session's plan, docs/plans/2026-11-24-xai-review-seat.md (624d576). One new directory, seats/xai/, with no change to any copied or pinned file. Nothing is built until The Eye answers EYE-D-XAI-SEAT.

## Goal

seats/xai/xai-seat.mjs runs one review turn from a brief file and writes result.json. It requires --xai-budget N and refuses before any request without it, appends the usage row before each request and the outcome after, sets NODE_USE_ENV_PROXY=1 itself and refuses to run if it cannot reach the API through the proxy, and uses the existing client (pantheon/src/sdk/adapter.mjs and the model client) with no new HTTP code. The reviewer gets text and no tools.

## Tests to write first

- Refuses with no budget
- Refuses a second request past a budget of one
- Writes the usage row before sending
- Refuses to run when the proxy is not in use
- A recorded request that failed is logged and not counted as a pass

## Write cone

- seats/xai/xai-seat.mjs
- tests/xai-seat.test.mjs

The board gives this ticket's cone as `seats/xai/` and the glob `tests/xai-*.test.mjs`; the candidate gate takes a file or a directory ending in `/`, not a glob (B11-3). The board writer's reading: the launcher `seats/xai/xai-seat.mjs` named in the ticket's goal and one test file, `tests/xai-seat.test.mjs`; the other tickets of the xAI plan use other file names in the same directory (`adversarial-reviewer.md`, `review_result.v1.json`, `guard.mjs`).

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

## pantheon/src/sdk/adapter.mjs (67db027c7043645ad5bc2a06a132df381a3498a7)

```mjs
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { streamTurn, untilAborted } from "./stream.mjs";
import { modelId } from "../config/models.mjs";
import { defaultOutputFor } from "../config/tiers.mjs";
import { SEAT_FACTS } from "../route/router.mjs";
import { isFrontier, sendModelTurn, providerFetch, terminalState, reasoningContextFor, reasoningContextReport,
  admitContext, estimateInputTokens, reservedOutput, providerTokenCounter } from "../../../packages/model-client/index.mjs";

// SDK transport. Replaces spawning a vendor CLI and then going to find the transcript it wrote.
//
// The whole class of defect this project kept hitting -- C1 mtime selection, C2 date-nesting, C3
// the lossy sanitizer, and the two silent zero-turn projectors found on 2026-09-27 -- existed
// because the conversation lived in a vendor-owned file we had to locate and parse. Here we hold
// the conversation. There is nothing to locate and nothing to parse.
//
// An adapter's ONLY job is to turn one exchange into a normalized result. It does not touch the
// seat store, does not hash anything, and does not decide what a resume means.

// A vendor's continuity handle. `previous_response_id` (OpenAI/xAI Responses) is server-side:
// we send the id, the vendor holds the history. That is a genuinely different trust position
// from the CLI path, where we could re-read the whole conversation ourselves, and the seat layer
// is where that difference is handled -- see chainOfExchanges in seat-sdk.mjs.
export const ADAPTERS = {
  openai: {
    base_url: null,                       // the SDK's own default
    key_env: "OPENAI_API_KEY",
    default_model: modelId("openai", "luna"),
    continuity: "server",
    continuity_modes: ["server", "replay"],
    // Responses API. Astra's tool calling REQUIRES Responses rather than Chat Completions
    // (developers.openai.com/api/docs/guides/latest-model), so Responses is the only surface
    // this adapter speaks; there is no Chat Completions fallback to silently degrade into.
    surface: "responses",
  },
  xai: {
    base_url: "https://api.x.ai/v1",
    key_env: "XAI_API_KEY",
    default_model: modelId("xai", "grok-4.6"),
    continuity: "server",
    continuity_modes: ["server", "replay"],
    // Same request shape, different host: docs.x.ai shows the OpenAI SDK pointed at this
    // base_url calling client.responses.create. Sharing the code path is the point -- but see
    // the conformance note below, because "OpenAI-compatible" is a claim, not a fact.
    surface: "responses",
  },
  // REPLAY continuity: no server-side conversation, so every turn resends the whole history.
  // The practical consequences are load-bearing and easy to miss, so they are stated here:
  //   - a local copy of the conversation TEXT is mandatory (see history.mjs)
  //   - cost grows with conversation length, because the prefix is re-sent each turn
  //   - there is no vendor id to resume by, so the seat's handle is locally minted and its
  //     provenance is `operator`, not `sdk` — it is our label, not the vendor's fact
  // RAW GEMINI over the public API, this entry's own client construction, OR the optional Antigravity SDK
  // Agent subprocess (scripts/agy-seat.py) -- both live under the vendor key "agy_google" now, having
  // previously been two separate vendor tokens ("google" and "agy").
  //
  // CORRECTED, against real evidence, not the operator's earlier recollection. A prior version of
  // this comment claimed "Antigravity's roster is Gemini, Opus 4.6 and GPT-OSS -- a multi-vendor
  // platform reached through one subscription" and kept the two vendor names apart on that basis.
  // Checked against antigravity.google/docs/sdk/overview/ (fetched live): "The SDK routes to
  // Google's Gemini models" (Gemini only) and "The SDK uses API key authentication... Gemini API
  // key" -- the SAME GEMINI_API_KEY this entry uses, not a separate subscription. Also confirmed
  // in this project's own AGY_SEAT.lanes.sdk.credential (src/role/seating.mjs): "GEMINI_API_KEY".
  // These two API-key transports use the same credential. The board can opt into the agy CLI with
  // cached OAuth, a separate auth and quota surface. Do not infer that a
  // board turn and this raw API adapter have interchangeable credentials from their vendor label.
  //
  // The PRIOR mistake this comment used to record stands as a lesson regardless of the correction
  // above: I once read Claude model names out of ~/.gemini/antigravity-cli/scratch/stats-cache.json
  // and concluded they were Antigravity's roster. A file's LOCATION is not proof of what wrote it --
  // scratch directories hold other tools' output -- and treating a path as provenance is the same
  // proxy-for-identity error this project has paid for more than once. Ask the operator, or check
  // the vendor's own docs; do not infer a roster from a cache file's parent directory.
  agy_google: {
    base_url: null,
    key_env: "GEMINI_API_KEY",
    default_model: modelId("google", "gemini-3.6-flash"),   // 3.5 Flash is deprecated and routed to 3.6 (aistudio deprecations, 2026-11-16)
    surface: "genai",
    continuity: "replay",
    continuity_modes: ["replay"],        // the Gemini API keeps no conversation to resume by id

  },
  anthropic: {
    base_url: null,
    key_env: "ANTHROPIC_API_KEY",
    // The cheap tier, not sonnet: any caller reaching this fallback did not name a model, and an
    // unspecified call should cost the least, not the flagship's price -- see
    // tests/adapter-cheap-default.test.mjs.
    // Raised from haiku on 2026-09-28 by operator decision. The comment above still holds in
    // spirit -- an unspecified call should not cost the flagship's price -- but the floor is now
    // sonnet rather than haiku, which is a deliberate trade of cost for a 1M window and live
    // effort control. tests/adapter-cheap-default.test.mjs pins that it is still not the flagship.
    default_model: modelId("anthropic", "sonnet"),
    surface: "messages",
    continuity: "replay",
    continuity_modes: ["replay"],        // the Messages API is stateless by design

    // This seat rides the Claude SUBSCRIPTION, not a metered platform key. They are different
    // credentials on different billing, and the difference is observable here: the metered key
    // on this machine returns 400 "credit balance is too low" while the subscription works.
    //
    // They are also different WIRE headers, which is the part that fails silently:
    //   apiKey    -> x-api-key                (metered platform key)
    //   authToken -> Authorization: Bearer    (OAuth access token)
    // Passing an OAuth token as `apiKey` puts it in the wrong header and fails as though the
    // credential were invalid — which reads like a bad token rather than a wrong mechanism.
    oauth: {
      file: ".claude/.credentials.json",
      path: ["claudeAiOauth", "accessToken"],
      beta: "oauth-2025-04-20",
    },
  },
};

// Continuity is now a TOGGLE for vendors that support both, not a fixed property.
//
// openai and xai can either let the vendor hold the conversation (previous_response_id) or hold
// it here and replay it. The docs are explicit that replay loses nothing, including reasoning:
// "all_turns has an effect only when the request has access to earlier response items. Use
// previous_response_id, attach the response to a conversation, or manually replay the complete
// response history." With store:false the vendor retains nothing and we hold everything.
//
// The trade is real in both directions, which is why it is a toggle and not a new default:
//   server  cheap  — one id per turn, no growing prefix; the vendor holds the words, so a reply
//                    cannot be read back locally and the audit trail is hashes only.
//   replay  costly — the whole prefix every turn (largely absorbed by prompt caching); every
//                    reply is on disk, auditable offline, and nothing is retained vendor-side.
//
// Precedence: explicit per-call > PANTHEON_CONTINUITY env > the vendor's default. A vendor that
// supports only one mode ignores a request for the other and SAYS so rather than silently
// running the mode it can do.
export function continuityMode(vendor, override, env = process.env) {
  const spec = ADAPTERS[vendor];
  if (!spec) throw new Error(`continuityMode: unknown vendor "${vendor}"`);
  const supported = spec.continuity_modes ?? [spec.continuity];
  const wanted = override ?? env.PANTHEON_CONTINUITY ?? spec.continuity;
  if (!supported.includes(wanted)) {
    return { mode: spec.continuity, requested: wanted, honoured: false,
      why: `${vendor} supports only ${supported.join("/")}; ran ${spec.continuity} instead` };
  }
  return { mode: wanted, requested: wanted, honoured: true, why: null };
}

export const isReplay = (vendor, override, env) => continuityMode(vendor, override, env).mode === "replay";

// Build a client. The SDK constructor is injected so every test runs without a network, a key,
// or the package -- and so a fake cannot be mistaken for the real thing by accident: a test must
// pass its fake explicitly.
export function makeClient(vendor, opts = {}) {
  const { OpenAI, GoogleGenAI, Anthropic, apiKey, baseURL, env = process.env } = opts;
  const spec = ADAPTERS[vendor];
  if (!spec) throw new Error(`makeClient: no SDK adapter for vendor "${vendor}"`);
  const Ctor = { responses: OpenAI, genai: GoogleGenAI, messages: Anthropic }[spec.surface];
  if (!Ctor) throw new Error(`makeClient: pass the constructor for the ${spec.surface} surface (import it at the edge)`);
  const url = baseURL ?? spec.base_url;
  if (opts.poolConfig) {
    const pool = opts.poolConfig;
    if (pool.vendor !== vendor || !env[pool.credential_env]) throw new Error('Configured pool credential unavailable');
    if (pool.auth === 'oauth') {
      if (!spec.oauth) throw new Error('Configured OAuth pool is unsupported for this transport');
      return Object.assign(new Ctor({ apiKey: null, authToken: env[pool.credential_env], maxRetries: 0,
        defaultHeaders: { 'anthropic-beta': spec.oauth.beta }, ...(url ? { baseURL: url } : {}) }), {argoBetaHeaders:[spec.oauth.beta]});
    }
    return makeClient(vendor, { ...opts, poolConfig: null, apiKey: env[pool.credential_env], prefer: 'key' });
  }

  // Subscription OAuth first where the vendor supports it, because that is the credential the
  // operator actually pays for; the metered key is the fallback, not the default. `prefer` lets
  // a caller force either one, so which credential paid for a turn is a decision rather than
  // something discovered later from a bill.
  const prefer = opts.prefer ?? env.PANTHEON_CREDENTIAL_PREFER ?? "oauth";
  if (spec.oauth && prefer !== "key" && !apiKey) {
    const token = (vendor === "anthropic" && env.CLAUDE_CODE_OAUTH_TOKEN) || readOauthToken(spec.oauth, opts.home ?? homedir());
    if (token) {
      return Object.assign(new Ctor({
        // maxRetries: 0 because THIS HARNESS OWNS THE RETRY POLICY.
        //
        // The SDKs retry 429, 408, 409 and 5xx twice by default with exponential backoff. That is a
        // control layer underneath the seating's wait-vs-reseat decision, and it breaks three things at
        // once: shouldFallThrough judges the THIRD refusal as if it were the first, so a transient 429
        // gets two hidden waits instead of a reseat; the run log's call count is wrong, which makes the
        // latency and spend accounting wrong; and subtreeCost's "4 calls, 1 lane" understates by up to
        // 3x. One visible policy, in one place -- see roleTurn in scripts/live-ship.mjs.
        maxRetries: 0,
        authToken: token,                    // Authorization: Bearer — NOT x-api-key
        // apiKey: null is LOAD-BEARING, not tidiness. These SDKs read their key env var
        // themselves when apiKey is left undefined, so an OAuth client built on a machine that
        // also has ANTHROPIC_API_KEY set sends BOTH credentials and the metered one wins. That
        // failed as 400 "credit balance is too low" while this code believed it was on the
        // subscription — and it passed every earlier test only because those shells happened
        // not to have the key loaded. Choosing a credential means excluding the other one.
        apiKey: null,
        ...(spec.oauth.beta ? { defaultHeaders: { "anthropic-beta": spec.oauth.beta } } : {}),
        ...(url ? { baseURL: url } : {}),
      }), {argoBetaHeaders:spec.oauth.beta?[spec.oauth.beta]:[]});
    }
    if (prefer === "oauth-only") {
      throw new Error(`makeClient: ${vendor} has no subscription token at ~/${spec.oauth.file}`);
    }
  }

  const key = apiKey ?? env[spec.key_env];
  if (!key) {
    // Named, not printed. A missing credential must say WHICH one, and never show a value.
    throw new Error(`makeClient: ${vendor} needs ${spec.key_env} (or an explicit apiKey)`);
  }
  // The harness owns retry, so the vendor SDK must not quietly take several attempts where the log
  // says one -- same reason as the OAuth branch above. THE KNOB DIFFERS PER SDK, and passing the
  // wrong one is silently ignored: @google/genai has no `maxRetries`; it reads
  // `httpOptions.retryOptions.attempts` (default 5, counting the original request), so the google seat
  // retried 429/408/5xx four extra times while this comment claimed retries were off. Found by an
  // external review. `attempts: 1` is "no retries" per the SDK's own doc comment.
  if (spec.surface === "genai") {
    return new Ctor({ apiKey: key, httpOptions: { apiVersion: 'v1beta1', fetch: providerFetch(opts.fetch), retryOptions: { attempts: 1 }, ...(url ? { baseUrl: url } : {}) } });
  }
  return new Ctor({ apiKey: key, maxRetries: 0, ...(url ? { baseURL: url } : {}) });
}

// One exchange. Returns a normalized shape the seat layer can hash without knowing the vendor.
//
// `previousResponseId` is the resume: passing it continues that conversation server-side.
// Passing nothing starts a fresh one. There is deliberately no third mode -- "continue the most
// recent" is the cwd-and-recency proxy that produced defect C1, and it is not reintroduced here
// just because a vendor offers it.
// THE SERVED MODEL. What a turn asked for and what answered can differ (an alias, a fallback, a
// snapshot), and provenance must record what answered. Each surface reports it on its own response:
// Responses `model`, Messages `model` (on `message_start` when streamed), Gemini `modelVersion`. The
// client is observed at one point, so both paths, unary and streamed, report it the same way.
const reported = o => (o && typeof o === "object" ? (o.model ?? o.modelVersion ?? o.response?.model ?? o.message?.model ?? null) : null);
async function* watched(stream, seen) { for await (const e of stream) { seen.model ??= reported(e); yield e; } }
// The settings each generation request actually carried, read off the request handed to the SDK (audit
// M5): the output cap and effort as sent, after every default and policy has been applied.
const sentSettings = req => !req || typeof req !== "object" ? null : {
  model: req.model ?? null,
  max_output_tokens: req.max_output_tokens ?? req.max_tokens ?? req.config?.maxOutputTokens ?? null,
  effort: req.reasoning?.effort ?? req.output_config?.effort ?? req.config?.thinkingConfig?.thinkingLevel?.toLowerCase() ?? null,
};
// EVERY BILLED REQUEST IS ADMITTED (independent review round 2, assignment 3 (Google gemini-4-carbon, manual, 77480d6),
// finding 1.1). One turn can make several generation requests: Google's long-decode continuation hops (up to 16, each
// billed), and an Anthropic compaction before the turn. By default the caller charged the turn's FIRST request and every
// further one is passed to `seen.onRequest` BEFORE it is sent; with `seen.chargeFirst` (sendTurn's `chargeFirstRequest`,
// self-audit round 3, assignment 3 (sealed bb1287a), L-301) the FIRST one is passed to it too, at the point of spend, so
// a turn the seat layer refuses before any request is charged nothing. A throw there refuses the request (it is not
// sent). Token counts (countTokens / inputTokens.count) are not generation requests and are not billed by the
// providers: they are not charged here (L-604; docs/routing-task-profile.md, "What one provider call is").
function observe(fn, seen) {
  return async (...args) => {
    if (((seen.requests ?? 0) >= 1 || seen.chargeFirst === true) && typeof seen.onRequest === "function") await seen.onRequest({ request: (seen.requests ?? 0) + 1 });
    seen.requests = (seen.requests ?? 0) + 1;
    seen.sent = sentSettings(args[0]);
    const out = await fn(...args);
    if (out && typeof out[Symbol.asyncIterator] === "function") return watched(out, seen);
    seen.model ??= reported(out);
    return out;
  };
}
function observedClient(client, seen) {
  const wrap = (resource, methods) => {
    if (!resource) return resource;
    const o = Object.create(resource);
    for (const m of methods) if (typeof resource[m] === "function") o[m] = observe(resource[m].bind(resource), seen);
    return o;
  };
  const c = Object.create(client);
  if (client.responses) c.responses = wrap(client.responses, ["create"]);
  if (client.messages) c.messages = wrap(client.messages, ["create"]);
  if (client.beta?.messages) c.beta = Object.assign(Object.create(client.beta), { messages: wrap(client.beta.messages, ["create"]) });
  if (client.models) c.models = wrap(client.models, ["generateContent", "generateContentStream"]);
  return c;
}

export async function sendTurn(args) {
  // `onRequest` (optional): called before every generation request after the first (observe, above), and before the first
  // as well when `chargeFirstRequest` is true; a throw refuses it.
  const seen = { model: null, sent: null, requests: 0, onRequest: typeof args.onRequest === "function" ? args.onRequest : null, chargeFirst: args.chargeFirstRequest === true };
  let result;
  try { const { onRequest, chargeFirstRequest, ...rest } = args; result = await sendTurnOn({ ...rest, client: args.client ? observedClient(args.client, seen) : args.client }); }
  catch (e) {
    // A failed request's evidence: what it carried and how many requests reached the SDK. Attached to
    // the error the caller already receives, never in place of it.
    if (e && typeof e === "object") { try { Object.assign(e, { sent: seen.sent, provider_requests: seen.requests }); } catch { /* frozen error */ } }
    throw e;
  }
  return { ...result, served_model: seen.model, sent: seen.sent, provider_requests: seen.requests };
}

async function sendTurnOn({
  client, vendor, model, prompt, previousResponseId, history, onEvent, label, continuity, extra = {},
  scope, sessionId, effort, architecture, contractHeader, signal, deadline, outputBudgetPolicy,
}) {
  const spec = ADAPTERS[vendor];
  if (!spec) throw new Error(`sendTurn: no SDK adapter for vendor "${vendor}"`);
  if (!client) throw new Error("sendTurn: client is required");
  if (typeof prompt !== "string" || prompt === "") throw new Error("sendTurn: prompt is required");
  const { mode } = continuityMode(vendor, continuity);
  // A caller's output cap is a bound, not a floor: a named cap is sent as named ("explicit") on every
  // provider path. The long-decode allowance applies only where it is the effective policy -- no cap was
  // named, or the caller asked for it by name.
  const named = extra?.max_tokens ?? extra?.max_output_tokens ?? extra?.config?.maxOutputTokens;
  const policy = outputBudgetPolicy ?? (named != null ? "explicit" : "long_decode");
  if (!["explicit", "long_decode"].includes(policy)) throw new Error(`sendTurn: unsupported output budget policy "${policy}"`);
  if (policy === "explicit" && named == null) throw new Error("sendTurn: an explicit output budget policy requires an explicit output token cap");
  // The reusable client owns frontier policy on BOTH unary and streaming paths.
  if (isFrontier(model ?? spec.default_model)) {
    const m = model ?? spec.default_model;
    // Messages needs max_tokens; a caller that names none gets the same default the direct path used.
    const sent = spec.surface === "messages" && extra?.max_tokens == null && extra?.max_output_tokens == null
      ? { ...extra, max_tokens: defaultOutputFor(vendor, m, "medium") } : extra;
    const r = await sendModelTurn({ client, vendor, model: m, prompt, ...(label ? { label } : {}),
      previousResponseId, history, onEvent, continuity: mode, extra: sent, scope, sessionId,
      effort, architecture, contractHeader, signal, deadline, outputBudgetPolicy: policy });
    return { ...r, output_budget_policy: policy };
  }
  // The direct path has no frontier client in front of it, so its context admission is done here, from
  // the cited capability facts, before any generation call.
  // The stage's stop reaches the direct path's unary requests as well as its streams: each request carries it (SDK
  // request options; Google config.abortSignal), an aborted signal sends nothing, and the turn rejects as soon as it
  // fires (independent review round 2, assignment 3 (Google gemini-4-carbon, manual, 77480d6), finding 9).
  const admit = async req => { signal?.throwIfAborted(); await admitDirect({ client, vendor, spec, req, signal }); signal?.throwIfAborted(); };
  const opt = signal ? [{ signal }] : [];

  // Streaming is an OBSERVATION channel, not a second result format: streamTurn accumulates
  // into the same shape the non-streaming path returns, so the seat layer hashes one thing.
  if (onEvent) {
    const req = withEffort(spec.surface, model ?? spec.default_model, effort,
      buildRequest({ spec, vendor, model, prompt, previousResponseId, history, extra, mode }));
    // `label` names the pane these events belong to. It defaults to the vendor, so the base
    // row is unchanged, but a turn run on a different model under a different purpose can be
    // given its own identity instead of overwriting the vendor's pane with another model's
    // output -- two models writing one pane is a display that lies about who said what.
    await admit(req);
    const acc = await streamTurn({ client, surface: spec.surface, req, seat: label ?? vendor, onEvent, signal });
    if (mode === "replay") {
      // EVERY OUTPUT ITEM, on this path too. The unary Responses replay below keeps res.output so the
      // reasoning items (encrypted_content) survive to the next turn; this streaming branch rebuilt the
      // history from accumulated TEXT, so a streamed replay turn -- which is every turn the live view
      // runs -- silently lost reasoning continuity while STATE.md said it was kept. The terminal event
      // carries the completed response; use its items when the surface has them.
      // Each surface's own output, as the unary path keeps it: Responses items,
      // Gemini parts (thought signatures included) and Anthropic content blocks.
      const prior = history ?? [];
      const items = spec.surface === "responses" && Array.isArray(acc.final?.output) && acc.final.output.length
        ? [...prior, { role: "user", content: prompt }, ...acc.final.output]
        : spec.surface === "genai" && acc.parts?.length
          ? [...prior, { role: "user", parts: [{ text: prompt }] }, { role: "model", parts: acc.parts }]
          : spec.surface === "messages" && acc.blocks?.length
            ? [...prior, { role: "user", content: prompt }, { role: "assistant", content: acc.blocks }]
            : appendReplay({ spec, history: prior, prompt, text: acc.text });
      return {
        ...replayResult({
          vendor, text: acc.text, tools: acc.tools, resumed: prior.length > 0,
          history: items, terminal: acc.terminal_state ? { state: acc.terminal_state } : null,
          complete: acc.complete, why_incomplete: acc.why_incomplete, usage: acc.usage,
        }),
        ...(spec.surface === "responses" ? { reasoning_context: reasoningContextReport(req.reasoning?.context, acc.final) } : {}),
      };
    }
    return {
      vendor, response_id: acc.response_id, text: acc.text, tools: acc.tools,
      resumed: Boolean(previousResponseId), streamed: true,
      // Surfaced, not just consumed. It was only folded into usable_for_resume, which made
      // `complete !== false` unfalsifiable for any caller checking it -- a assertion that
      // cannot fail is not a check.
      complete: acc.complete,
      // A truncated stream must not be persisted as a complete exchange.
      usable_for_resume: Boolean(acc.response_id) && acc.complete,
      why_unusable: !acc.complete ? acc.why_incomplete
        : (acc.response_id ? null : "vendor returned no response id; the next turn cannot resume"),
      usage: acc.usage ?? null,
    };
  }

  // Responses surface in REPLAY mode: send the preserved history as input, keep nothing
  // server-side, and ask for all_turns so earlier reasoning items are rendered again.
  if (spec.surface === "responses" && mode === "replay") {
    const items = [...(history ?? []), { role: "user", content: prompt }];
    const req = withEffort(spec.surface, model ?? spec.default_model, effort, buildRequest({ spec, vendor, model, prompt, history, extra, mode }));
    await admit(req);
    const res = await untilAborted(client.responses.create(req, ...opt), signal);
    const n = { ...normalize(res, vendor, (history ?? []).length > 0), reasoning_context: reasoningContextReport(req.reasoning?.context, res) };
    const hasOutput = Array.isArray(res?.output) && res.output.length > 0;
    return {
      ...n,
      // Preserve EVERY output item, not the text. The reasoning items carry encrypted_content and
      // are what make all_turns work on the next turn; keeping only prose would silently drop
      // reasoning continuity while still looking like a working replay.
      history: [...items, ...(res?.output ?? [])],
      usable_for_resume: hasOutput && n.complete,
      why_unusable: !n.complete ? n.why_unusable : hasOutput
        ? null
        : "vendor returned no output items; replay continuity would be broken on the next turn",
    };
  }

  if (spec.surface === "responses") {
    const req = withEffort(spec.surface, model ?? spec.default_model, effort, {
      model: model ?? spec.default_model,
      input: prompt,
      ...(previousResponseId ? { previous_response_id: previousResponseId } : {}),
      ...extra,
    });
    await admit(req);
    const res = await untilAborted(client.responses.create(req, ...opt), signal);
    return normalize(res, vendor, Boolean(previousResponseId));
  }
  return sendReplayTurn({ client, vendor, spec, model, prompt, history, extra, effort, admit, signal });
}

// Replay surfaces. `history` is the prior conversation in the vendor's own message shape; the
// caller owns it and gets an updated copy back. Returning the new history rather than mutating
// the input keeps a failed turn from corrupting the caller's record.
async function sendReplayTurn({ client, vendor, spec, model, prompt, history = [], extra, effort, admit, signal }) {
  const resumed = history.length > 0;
  if (spec.surface === "genai") {
    const contents = [...history, { role: "user", parts: [{ text: prompt }] }];
    const req = withEffort(spec.surface, model ?? spec.default_model, effort, {
      model: model ?? spec.default_model, contents, ...extra,
    });
    await admit(req);
    // NO HIDDEN BILLED REQUEST (register L-136, a sibling of L-301): the pinned @google/genai SDK continues a unary turn ON
    // ITS OWN by default (config.automaticContinuation), sending further billed requests inside this ONE generateContent
    // call, which neither the per-request charge nor the Gemini billing policy sees (observed: a CONTINUATION answer was
    // followed by a second request past a spent budget). Off here, as the frontier path's own continuation loop does
    // (packages/model-client wire.mjs); a CONTINUATION finish is then an incomplete turn, never an unadmitted request.
    const sent = { ...req, config: { ...req.config, automaticContinuation: false, ...(signal ? { abortSignal: signal } : {}) } };
    const res = await untilAborted(client.models.generateContent(sent), signal);
    const candidate = res?.candidates?.[0];
    const text = typeof res?.text === "string" ? res.text : collectGenaiText(res);
    const terminal = terminalState("genai", { finishReason: candidate?.finishReason ?? null, blocked: Boolean(res?.promptFeedback?.blockReason) });
    // The model's own parts, thought signatures included, are what the next turn must replay.
    const parts = Array.isArray(candidate?.content?.parts) && candidate.content.parts.length ? structuredClone(candidate.content.parts) : [{ text }];
    return replayResult({
      vendor, text, resumed, terminal,
      history: [...contents, { role: "model", parts }],
      complete: terminal.complete, why_incomplete: terminal.why, usage: res?.usageMetadata ?? null,
    });
  }
  if (spec.surface === "messages") {
    const messages = [...history, { role: "user", content: prompt }];
    const req = withEffort(spec.surface, model ?? spec.default_model, effort, {
      model: model ?? spec.default_model,
      // Messages requires max_tokens. The default is the medium token tier, capped at the documented
      // ceiling (config/tiers.mjs); it was a flat 1,024, which cut long replies off.
      max_tokens: extra?.max_tokens ?? defaultOutputFor(vendor, model ?? spec.default_model, "medium"),
      messages,
      ...extra,
    });
    await admit(req);
    const res = await untilAborted(client.messages.create(req, ...(signal ? [{ signal }] : [])), signal);
    const text = (res?.content ?? []).filter(b => b?.type === "text").map(b => b.text).join("");
    const tools = [...new Set((res?.content ?? []).filter(b => b?.type === "tool_use").map(b => b.name))].sort();
    // A max_tokens stop is a truncated reply, not a complete exchange.
    const terminal = terminalState("messages", { stopReason: res?.stop_reason ?? null });
    return replayResult({
      vendor, text, tools, resumed, terminal,
      history: [...messages, { role: "assistant", content: res?.content ?? text }],
      complete: terminal.complete, why_incomplete: terminal.why, usage: res?.usage ?? null,
    });
  }
  throw new Error(`sendTurn: unhandled surface "${spec.surface}"`);
}

// Effort on the direct path. The frontier client already applies effort; the direct path used to drop
// it silently, so an escalation that raised effort here would be recorded and have no effect. A value
// the cited capability facts do not document for the model is refused rather than sent.
const CAPABILITY_FACTS = JSON.parse(readFileSync(new URL("../config/capability-facts.json", import.meta.url), "utf8"));
const citedValue = field => field && typeof field === "object" && Number.isSafeInteger(field.value) ? field.value : null;

// Context admission on the direct path: the cited window must be known, and the input (the provider's
// count where its SDK supports one, otherwise the qualified upper-bound estimate) plus the reserved
// output must fit it. Refused before any generation call, with a named reason.
async function admitDirect({ client, vendor, spec, req, signal }) {
  const facts = CAPABILITY_FACTS.models[req.model];
  // The cited fact first; then the window the router's seat table records for the vendor's model.
  const window = citedValue(facts?.window) ?? SEAT_FACTS[vendor]?.windows?.[req.model] ?? null;
  const output = reservedOutput(req, { output: citedValue(facts?.output) });
  if (window === null) return admitContext({ model: req.model, window, output, input: 0, basis: "not_counted" });
  const counter = providerTokenCounter(client, { cap: { vendor, surface: spec.surface }, options: { headers: {} } }, signal);
  const input = counter ? await counter(req) : estimateInputTokens(req);
  return admitContext({ model: req.model, window, output, input, basis: counter ? "provider_count" : "byte_upper_bound" });
}
export function withEffort(surface, model, effort, req) {
  if (effort === undefined || effort === null) return req;
  const documented = CAPABILITY_FACTS.models[model]?.efforts?.values ?? [];
  if (!documented.includes(effort)) throw new Error(`sendTurn: effort "${effort}" is not documented for ${model}`);
  if (surface === "responses") return { ...req, reasoning: { ...req.reasoning, effort } };
  if (surface === "messages") return { ...req, output_config: { ...req.output_config, effort } };
  if (surface === "genai") return { ...req, config: { ...req.config, thinkingConfig: { ...req.config?.thinkingConfig, thinkingLevel: effort.toUpperCase() } } };
  throw new Error(`sendTurn: no effort mapping for surface "${surface}"`);
}

// Read a subscription token off disk. Returns null rather than throwing when absent, so the
// caller can fall back to a metered key. The value is returned to the SDK constructor and
// nowhere else: never logged, never put in an error string, never persisted.
function readOauthToken(spec, home) {
  try {
    const raw = JSON.parse(readFileSync(join(home, spec.file), "utf8"));
    const v = spec.path.reduce((o, k) => o?.[k], raw);
    return typeof v === "string" && v.length > 0 ? v : null;
  } catch {
    return null;
  }
}

// One request builder for both paths, so a streamed turn and a blocking turn cannot drift into
// sending different requests for the same inputs.
function buildRequest({ spec, vendor, model, prompt, previousResponseId, history, extra, mode }) {
  const m = model ?? spec.default_model;
  if (spec.surface === "responses") {
    if (mode === "replay") {
      // Earlier reasoning is requested only where the vendor documents it (see model-client reasoning.mjs);
      // otherwise the model's own default applies. A caller's explicit `reasoning` still wins.
      const context = reasoningContextFor({ vendor, model: m, continuity: "replay" });
      return { model: m, input: [...(history ?? []), { role: "user", content: prompt }],
               store: false, ...(context ? { reasoning: { context } } : {}), ...extra };
    }
    return { model: m, input: prompt, ...(previousResponseId ? { previous_response_id: previousResponseId } : {}), ...extra };
  }
  if (spec.surface === "genai") {
    return { model: m, contents: [...(history ?? []), { role: "user", parts: [{ text: prompt }] }], ...extra };
  }
  return { model: m, max_tokens: extra?.max_tokens ?? defaultOutputFor("anthropic", m, "medium"),
           messages: [...(history ?? []), { role: "user", content: prompt }], ...extra };
}

function appendReplay({ spec, history, prompt, text }) {
  if (spec.surface === "genai") {
    return [...history, { role: "user", parts: [{ text: prompt }] }, { role: "model", parts: [{ text }] }];
  }
  return [...history, { role: "user", content: prompt }, { role: "assistant", content: text }];
}

function collectGenaiText(res) {
  const parts = res?.candidates?.[0]?.content?.parts ?? [];
  return parts.map(p => (typeof p?.text === "string" ? p.text : "")).join("");
}

// A replay vendor returns no conversation id, so there is nothing to resume BY — continuity is
// the history we hold. `usable_for_resume` is therefore true whenever we captured a reply: the
// thing that must exist is the history, not an id. Saying otherwise would make every replay turn
// look like a continuity failure.
function replayResult({ vendor, text, tools = [], resumed, history, complete, why_incomplete = null, terminal = null, usage = null }) {
  if (typeof complete !== "boolean") throw new Error("replayResult: completion must be decided from the provider's terminal state");
  const ok = Array.isArray(history) && history.length > 0 && complete;
  return {
    terminal_state: terminal?.state ?? null,
    vendor,
    response_id: null,
    text: text ?? "",
    tools,
    resumed,
    history,
    // Returned, not merely consumed. It was folded into usable_for_resume and then dropped,
    // so a caller asking "did this stream finish?" got undefined and any check on it was
    // unfalsifiable -- which a tightened stream-check caught immediately.
    complete,
    usable_for_resume: ok,
    why_unusable: ok ? null
      : (why_incomplete ?? "no history captured; the next turn would silently start a new conversation"),
    usage,
  };
}

// Normalize a Responses result. Every field is read defensively and its absence is REPORTED
// rather than defaulted: a missing response id means the next turn cannot resume, and silently
// substituting null would turn that into a fresh conversation wearing a resume's name.
export function normalize(res, vendor, wasResume) {
  const id = res?.id ?? null;
  const text = res?.output_text ?? collectText(res?.output);
  const tools = collectToolNames(res?.output);
  const hasId = typeof id === "string" && id.length > 0;
  // An id proves the vendor holds a response, not that the response finished.
  const terminal = terminalState("responses", { status: res?.status ?? null });
  return {
    vendor,
    response_id: id,
    text: text ?? "",
    tools,
    resumed: wasResume,
    complete: terminal.complete,
    terminal_state: terminal.state,
    // Surfaced so a caller can refuse to continue rather than discover it a turn later.
    usable_for_resume: hasId && terminal.complete,
    why_unusable: !hasId ? "vendor returned no response id; the next turn cannot resume this conversation"
      : terminal.complete ? null : terminal.why,
    usage: res?.usage ?? null,
  };
}

function collectText(output) {
  if (!Array.isArray(output)) return "";
  const parts = [];
  for (const item of output) {
    for (const c of item?.content ?? []) {
      if (typeof c?.text === "string") parts.push(c.text);
    }
  }
  return parts.join("");
}

// Tool names only -- never arguments, never results. The no-content rule that governs the
// transcript projectors governs this path too.
function collectToolNames(output) {
  if (!Array.isArray(output)) return [];
  const names = [];
  for (const item of output) {
    if (item?.type === "function_call" || item?.type === "custom_tool_call") {
      if (item.name) names.push(item.name);
    }
  }
  return [...new Set(names)].sort();
}
```

## pantheon/bin/agy-seat.mjs (7986f750eb527a5fdba11f16202f211b01070d5e)

```mjs
#!/usr/bin/env node
// A GOVERNED STANDALONE RUN OF THE PYTHON ANTIGRAVITY SDK SEAT (register L-151; docs/billing-policy.md). Running
// scripts/agy-seat.py directly makes no metered request at all: without a controller-issued capability it refuses before
// any Agent exists, whatever key the environment holds. This launcher IS such a controller, over the SAME mechanism the
// board and the pipeline use -- the controller's model gateway (src/antigravity/gateway.mjs, through seat-session.mjs) and
// the central policy's spendGemini -- with no billing logic of its own:
//
//   node pantheon/bin/agy-seat.mjs --gemini-api-primary N --gemini-usage FILE [--python PY] -- <agy-seat.py arguments>
//
//   --gemini-api-primary N  the budget of billed Gemini requests (cumulative over FILE); absent: primary execution is OFF and
//                           the seat is refused before it is spawned (GEMINI_PRIMARY_DISABLED). No key or variable enables it.
//   --gemini-usage FILE     the persistent usage record the budget is counted from (required when enabled; one JSON line per
//                           admitted request, appended and fsynced before it is sent; shared by every process using FILE,
//                           under its lock). The outcome of each request is appended to FILE.outcomes.jsonl, never counted.
//   --python PY             the interpreter with google-antigravity (default PANTHEON_AGY_PYTHON, else the board's venv).
//   after `--`              agy-seat.py's own arguments (--role, --workspace, --brief, --out, --model, --max-model-calls, ...).
//                           --max-model-calls (default 40) is also the gateway session's maximum request count.
//
// The real GEMINI_API_KEY stays in THIS process (the gateway forwards with it); the seat gets the session's token and a
// HOME of its own under --out, and no credential. Exit: the seat's own exit code; 2 for a refusal before the spawn (the
// policy, a malformed flag, Vertex, no key, no jail). One JSON line on stderr and <out>/gateway-session.json report the session.
//
// THE SEAT RUNS IN ITS JAIL (register L-155; owner decision 2026-11-20 "Yes, bubble per seat"; src/agy/sandbox.mjs
// sdkSeatJail), the same one the board's SDK seat runs in: its whole process in bwrap, the controller's HOME and credential
// locations hidden, its own PID namespace and /proc, only --workspace and --out writable, an allowlisted environment, and
// no descriptor beyond 0, 1 and 2 (register KG-11: the jail's prefix starts bwrap through the descriptor closer,
// src/agy/fd-exec.mjs, so nothing this launcher was handed reaches the seat but its stdio). No bwrap (on PATH), or a failing
// probe of the jail or of its descriptor closer, refuses before the gateway session exists (SANDBOX_UNAVAILABLE, exit 2); there is
// no override. The seat's path arguments are made absolute (the jail starts in the workspace), and a --progress outside
// --workspace and --out is refused (the jail could not write it). The seat's HOME is removed after it ends, on every path.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve, sep as SEP } from "node:path";
import { fileURLToPath } from "node:url";
import { billingFlagsFromArgv, billingRecord, geminiAdmission, geminiBilling, geminiUsageFile } from "../src/route/gemini-billing.mjs";
import { openSeatSession, seatUpstreamOf, SEAT_VERTEX_UNSUPPORTED, SEAT_NO_CREDENTIAL } from "../src/antigravity/seat-session.mjs";
import { agySdkEnvOf } from "../src/board/agy-cli.mjs";
import { sdkSeatJailGate, dropSdkSeatScratch } from "../src/agy/sandbox.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SEAT = resolve(HERE, "..", "scripts", "agy-seat.py");
const say = obj => process.stderr.write(JSON.stringify({ launcher: "agy-seat.mjs", ...obj }) + "\n");
const refuseEarly = (code, why) => { say({ ok: false, refused: { code, why, provider_requests: 0 } }); process.exit(2); };

let parsed;
try { parsed = billingFlagsFromArgv(process.argv.slice(2)); }
catch (e) { refuseEarly(e.code ?? "GEMINI_BILLING_INVALID", String(e.message)); }
const sep = parsed.argv.indexOf("--");
const own = sep < 0 ? parsed.argv : parsed.argv.slice(0, sep), seatArgs = sep < 0 ? [] : parsed.argv.slice(sep + 1);
const opt = name => { const i = own.indexOf(name); return i >= 0 ? own[i + 1] : undefined; };
const seatOpt = name => { const i = seatArgs.indexOf(name); return i >= 0 ? seatArgs[i + 1] : undefined; };
const unknown = own.filter((a, i) => a.startsWith("--") && a !== "--python" && own[i - 1] !== "--python");
if (unknown.length) refuseEarly("USAGE", `unknown option(s) ${unknown.join(", ")}; agy-seat.py's own arguments go after --`);
let billing;
try { billing = geminiBilling({ policy: parsed.policy, ledger: parsed.usage ? geminiUsageFile(resolve(parsed.usage)) : null }); }
catch (e) { refuseEarly(e.code ?? "GEMINI_BILLING_INVALID", String(e.message)); }
const model = seatOpt("--model") ?? "gemini-3.7-flash", role = seatOpt("--role") ?? null, out = seatOpt("--out");
const maxRequests = Number(seatOpt("--max-model-calls") ?? 40);
if (!out) refuseEarly("USAGE", "agy-seat.py's --out is required (after --)");
if (!(Number.isSafeInteger(maxRequests) && maxRequests > 0)) refuseEarly("USAGE", "--max-model-calls is a positive integer");
// THE UP-FRONT CHECK, as the board's: refused before anything is spawned when primary execution is off or its budget spent.
const spend = { kind: "primary", vendor: "agy_google", model, purpose: "agy-seat standalone", role, transport: "sdk" };
try { geminiAdmission(billing, spend); }
catch (e) { say({ ok: false, refused: { code: e.code, why: e.message, provider_requests: 0 }, billing: billingRecord(billing) }); process.exit(2); }
if (process.env.PANTHEON_AGY_VERTEX_PROJECT) refuseEarly(SEAT_VERTEX_UNSUPPORTED, "PANTHEON_AGY_VERTEX_PROJECT asks for Vertex; the model gateway forwards Gemini API requests only");
if (!process.env.GEMINI_API_KEY) refuseEarly(SEAT_NO_CREDENTIAL, "GEMINI_API_KEY is not in this launcher's environment (the gateway holds it; the seat never does)");
const python = opt("--python") ?? process.env.PANTHEON_AGY_PYTHON ?? join(homedir(), "Projects", "agentic-pipeline", "sdk", ".venv-antigravity", "bin", "python");
if (!existsSync(python)) refuseEarly("USAGE", `python absent at ${python} (--python or PANTHEON_AGY_PYTHON)`);
// The seat's paths, absolute (the jail starts in the workspace, and the launcher's cwd may be a location it hides).
const abs = v => { const r = resolve(v); try { return realpathSync(r); } catch { return r; } };
const PATH_FLAGS = ["--workspace", "--out", "--brief", "--schema", "--progress", "--repo"];
const seatPaths = seatArgs.map((a, i) => (PATH_FLAGS.includes(seatArgs[i - 1]) && !(seatArgs[i - 1] === "--brief" && a === "-") ? abs(a) : a));
const pathOpt = name => { const i = seatPaths.indexOf(name); return i >= 0 ? seatPaths[i + 1] : undefined; };
const workspace = pathOpt("--workspace"), outDir = abs(out);
if (!workspace || !existsSync(workspace)) refuseEarly("USAGE", `agy-seat.py's --workspace is required (after --) and must exist: the jail binds it writable${workspace ? ` (${workspace} does not exist)` : ""}`);
const within = (root, p) => p === root || p.startsWith(root + SEP);
const progressAt = pathOpt("--progress");
if (progressAt && !within(outDir, progressAt) && !within(workspace, progressAt)) refuseEarly("SDK_JAIL_LAYOUT", `--progress ${progressAt} is outside --workspace and --out: the jailed seat writes nothing else`);
// THE JAIL'S GATE, before the gateway session exists: nothing admitted, charged or spawned without it.
let jailGate;
try { jailGate = await sdkSeatJailGate(); }
catch (e) { refuseEarly(e.code ?? "SANDBOX_UNAVAILABLE", String(e.message)); }

let upstream;
try { upstream = seatUpstreamOf(process.env); } catch (e) { refuseEarly(e.code ?? "USAGE", String(e.message)); }
const session = await openSeatSession({ apiKey: process.env.GEMINI_API_KEY, upstream, outcomes: parsed.usage ? `${resolve(parsed.usage)}.outcomes.jsonl` : null,
  model, billing, spend: { vendor: "agy_google", purpose: spend.purpose, role }, maxRequests,
  lineage: { launcher: "bin/agy-seat.mjs", pid: process.pid, seat: { vendor: "agy_google", model, role } } });
const home = join(resolve(out), "home"); mkdirSync(home, { recursive: true });
const args = seatPaths.includes("--max-model-calls") ? seatPaths : [...seatPaths, "--max-model-calls", String(maxRequests)];
const env = agySdkEnvOf(process.env, { capability: session.env, home }).env;
let jail;
try {
  jail = jailGate.build({ python, script: SEAT, repo: pathOpt("--repo") ?? resolve(HERE, ".."), workspace, out_dir: outDir, env,
    read: [pathOpt("--brief"), pathOpt("--schema")].filter(p => p && p !== "-") });
} catch (e) {
  await session.close(); await dropSdkSeatScratch({ home });
  refuseEarly(e.code ?? "SDK_JAIL_LAYOUT", String(e.message));
}
const [cmd, ...argv] = [...jail.prefix, python, SEAT, ...args];
const child = spawn(cmd, argv, { env: jail.env, stdio: ["ignore", "inherit", "inherit"] });
let stopping = false;
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { stopping = true; child.kill("SIGTERM"); });
const code = await new Promise(r => child.on("exit", (c, s) => r(c ?? (s ? 128 : 1))));
// THE SINGLE-ASSIGNMENT TEARDOWN, on every path: the gateway session closed (its token revoked), the seat's HOME removed.
const account = session.summary();
await session.close();
const teardown = await dropSdkSeatScratch(jail);
const report = { ok: code === 0, exit: code, stopped: stopping, gateway: { ...account, closed: true }, billing: billingRecord(billing), jail: jail.record, teardown };
try { writeFileSync(join(resolve(out), "gateway-session.json"), JSON.stringify(report, null, 1) + "\n"); } catch { /* the stderr line still carries it */ }
say(report);
process.exit(code);
```
