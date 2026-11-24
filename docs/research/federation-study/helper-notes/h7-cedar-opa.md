# H7: Cedar and Open Policy Agent (OPA), read-only research notes

Date of research: 2026-11-24. Researcher: read-only helper. Nothing was cloned, built, installed or run. No model/provider API was called. No repository was modified. No path starting with "findings-" was opened.

## Method and markers

All evidence below was fetched with plain `curl` from the permitted hosts (docs.cedarpolicy.com, www.openpolicyagent.org, raw.githubusercontent.com, arxiv.org) plus a few extra public endpoints that happened to answer (crates.io JSON, npm registry JSON, PyPI JSON, proxy.golang.org, api.osv.dev, www.cncf.io, www.amazon.science, aws.amazon.com). I did not use the WebFetch or WebSearch summariser tools, so there are no SUMMARISED or SNIPPET ONLY items in this file.

- PAGE READ: I downloaded the page/file/PDF and read the passage quoted (for long pages I searched the text and then read the surrounding passage, not every line of the page).
- INFERENCE: my reasoning from PAGE READ material; the premise is stated.
- NOT_ESTABLISHED: could not be established from a source I read; reason given.
- Quotes are verbatim and short. Where a source is a competitor's or the project's own marketing/paper, I say so.

---

# PART A. CEDAR (cedar-policy)

## A1. Identity and status

- Organisation/authors: created by Amazon Web Services; the two papers have mostly AWS authors (Cutler et al., OOPSLA 2024; Disselkoen et al., FSE 2024). PAGE READ: https://arxiv.org/abs/2403.04651 and https://arxiv.org/abs/2407.01688.
- Governance now: CNCF Sandbox. PAGE READ https://www.cncf.io/projects/cedar/ : "Cedar was accepted to CNCF on October 8, 2025 at the Sandbox maturity level." (Same page shows LFX Insights figures: health score 83, 825 total contributors, 271 contributing organisations. These are CNCF dashboard numbers, not independently checked.) Repo files point the same way: SECURITY.md reports to `cedar-policy-security@lists.cncf.io`; CONTRIBUTING.md "follows the CNCF Code of Conduct". https://raw.githubusercontent.com/cedar-policy/cedar/main/SECURITY.md and CONTRIBUTING.md.
- Maintainer organisation mix: NOT_ESTABLISHED (no MAINTAINERS file at `main`; `GOVERNANCE.md`, `MAINTAINERS.md`, `CODEOWNERS` all returned 404 via raw.githubusercontent.com).
- Primary sources:
  - Reference guide: https://docs.cedarpolicy.com/
  - Code: https://github.com/cedar-policy/cedar (read via raw.githubusercontent.com/cedar-policy/cedar/main/...)
  - Formal model + differential testing: https://github.com/cedar-policy/cedar-spec (README and cedar-lean/README read via raw)
  - Papers: https://arxiv.org/abs/2403.04651 (language, OOPSLA 2024) and https://arxiv.org/abs/2407.01688 (verification-guided development, FSE 2024)
  - AWS blog: https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development/ (8 Apr 2024); Amazon Science blog https://www.amazon.science/blog/how-we-built-cedar-with-automated-reasoning-and-differential-testing (10 May 2023, describes an earlier Dafny model, since replaced by Lean).
- First release: `cedar-policy` 2.0.0 on crates.io, 2023-05-10 (PAGE READ, https://crates.io/api/v1/crates/cedar-policy). The Amazon Science post is dated May 10, 2023 and says "we recently released it publicly".
- Licence: Apache-2.0 (LICENSE file read; crates.io license field Apache-2.0).
- Last release: `cedar-policy` 4.15.0 on 2026-11-16 (changelog and crates.io agree). Recent cadence: 4.14.1 2026-11-02, 4.14.0 2026-10-17, 4.13.0 2026-09-15, 4.12.0 2026-07-28; 83 versions since 2023-05. Old major lines still get fixes (3.4.3 on 2026-06-22). Verdict: active as of November 2026. npm `@cedar-policy/cedar-wasm` also at 4.15.0 (2026-11-16).
- Maturity: engine is past 4.x and widely used in AWS services (the guide says "Amazon Verified Permissions is a managed service using Cedar", https://docs.cedarpolicy.com/). CNCF Sandbox is the lowest CNCF tier. Several pieces are still labelled experimental in the CLI README: symbolic analysis (`symcc`), partial evaluation (`tpe`); "Surface area of these features can change between releases". The `cedar-policy-symcc` crate is at 0.9.0 (first published 2025-11-10), i.e. pre-1.0.
- The list's claim "Deterministic, formally grounded authorization policies": TRUE, with one caveat. Determinism is stated by the authors: "Cedar's authorizer is deterministic: It is guaranteed to terminate and always produce the same authorization decision for a given request, hierarchy, and set of policies." (https://arxiv.org/abs/2403.04651, section 2.4, PAGE READ). The formal grounding is of the engine, not of the policies a user writes (see A5): proofs are about a Lean model; the Rust code is tied to the model by differential random testing, not by proof. Caveat for the phrase "authorization policies": nothing about Cedar makes your policies correct; the guide says "it is ultimately the user's responsibility to write policies correctly" (https://docs.cedarpolicy.com/other/security.html).

## A2. The model, decision rule, and what repeats

- Model (PAGE READ, https://docs.cedarpolicy.com/auth/authorization.html): "an authorization request has four parts, abbreviated PARC: P is the principal, A is the action, R is the resource, and C is the request context. P, A, and R are entity references, while C is a record."
- Decision rule (same page): "If any forbid policy evaluates to true, then the final result is Deny." / "Else, if any permit policy evaluates to true, then the final result is Allow." / "Otherwise (i.e., no policy is satisfied), the final result is Deny." The page names three properties: default deny, forbid overrides permit, and skip on error.
- Skip on error (important): "if a policy's evaluation returns error, the policy does not factor into the authorization response; it is skipped." The designers chose this on purpose to avoid "suddenly start denying all requests if the 101st policy has an error". The datatypes page repeats the consequence: "A policy that results in an error is ignored, meaning that a Permit policy might unexpectedly fail to allow access, or a Forbid policy might unexpectedly fail to block access." (https://docs.cedarpolicy.com/policies/syntax-datatypes.html). So an erroring forbid is a fail-open.
- Output: decision (Allow/Deny) plus diagnostics: the determining policy IDs, and the IDs and messages of policies that errored.
- Evaluation is deterministic and side-effect free: "Cedar has no facilities for I/O, so Cedar policies are unable to perform activities like reading files or talking to the network. The evaluation of one Cedar policy can't effect the evaluation of another policy." (https://docs.cedarpolicy.com/other/security.html).
- Termination: "Cedar policies of a bounded size are guaranteed to terminate, and are effect free." (same page). The same page also says "The Cedar spec places no restrictions on the size of Cedar policies, schemas, or requests", so the caller must bound input sizes. FSE paper (https://arxiv.org/abs/2407.01688) lists "(7) Termination: Cedar functions always terminate" among the Lean-proved properties. Lean forces well-founded recursion, and the authors report that constructing termination proofs "helped us uncover and fix a non-termination bug in our definition of the Cedar validator". INFERENCE: termination is proved for the Lean model; the Rust code is checked against it by testing. The Rust code has had stack-depth failures: changelog 4.3.2 "Assume sufficient stack space when it cannot be determined ... on platforms not supported by `stacker` (e.g., Wasm, Android) ... large inputs may result in stack overflows and crashing the process", and the Unreleased section (Nov 2026) adds "calls to `stacker` to guard against stack overflows when computing the transitive closure of a deep entity hierarchy (#2718)" and `*_with_depth_limit` parse functions (4.15.0). Source: https://raw.githubusercontent.com/cedar-policy/cedar/main/cedar-policy/CHANGELOG.md.
- Request-time repeat: stateless per-request. Nothing loops, learns or remembers.
- Who holds authority: the calling application. The authorizer is a library function; the policy set, the entity data and the context are all supplied by the caller on every call ("This collection of information about the relevant entities must be provided to the authorization engine as part of the request, along with the policies to evaluate." https://docs.cedarpolicy.com/). The guide: "Cedar does not perform authentication" and "Ensure that data used for authorization decisions, such as policies, entities, or context information, can't be accessed or modified by potential attackers." (security page).
- What happens when evaluation fails: Deny by default (if no permit satisfied); the erroring policy is skipped and reported in diagnostics; the engine does not throw for policy errors. Malformed input (bad entity JSON, a request not matching the schema when `Request::new` is given a schema) is reported to the caller as an error rather than as a decision (INFERENCE from the Rust API shape; the guide only says `Request::new()` can validate requests), so the caller must treat any such error as deny.

## A3. Eight-step map (a policy engine is not an agent loop; most steps do not apply)

1. Stabilize on the known: PARTIAL. Policies + schema + entities are the known; validator checks a policy set against a schema; nothing pins the set (no digest, no revision).
2. Identify the unresolved: PARTIAL/OPTIONAL. SymCC analysis can find counterexample requests for a property (A6); the engine itself does not.
3. Research or propose: ABSENT. Not a generator. (SymCC returns counterexamples, which is evidence, not a proposal.)
4. Apply: ABSENT. The decision is returned; the caller enforces. Policy changes are made by whoever owns the policy store.
5. Validate ground truth: PARTIAL. Validator is proved sound against a schema (for the error classes listed in A5) and SymCC can check properties like "policy set A subsumes B". Neither validates that the real world matches the entity data supplied.
6. Record what changed: ABSENT. No log, no digest. Caller must record the decision and diagnostics.
7. Hand off: NOT APPLICABLE (returns a value).
8. Converge or continue: NOT APPLICABLE (single-shot).

## A4. Policy validation against a schema

PAGE READ, https://docs.cedarpolicy.com/policies/validation.html and https://docs.cedarpolicy.com/other/security.html.

- The schema "defines the types of entities" and, importantly, "Cedar doesn't use the schema when evaluating an authorization request. Instead, it uses the schema to validate the policies only when you create or update them." (https://docs.cedarpolicy.com/). Validation is "an entirely separate API" and optional ("for Cedar policy validation is optional").
- Detects: unrecognised entity types/actions, actions applied to unsupported principal/resource types, improper `in` vs `==`, unrecognised attributes, unsafe access to optional attributes without `has`, operator type mismatches, invalid extension-constructor arguments, invalid enumerated-entity literals. Warnings (not errors) for always-false conditions, mixed-script strings/identifiers, bidirectional control characters, and unexpected characters in entity identifiers.
- Soundness statement and its limits: "Validation soundness ensures the absence of most, but not all errors that could arise during policy evaluation. The only errors that are not precluded are the following: Errors due to integer overflow ... Errors due to missing entities ... Errors due to incorrect extension values (in non-strict mode)." And it only holds "for requests that adhere to the expectations defined by the schema"; whether requests and entities conform is the application's job (utilities exist: `Request::new()` with a schema, schema-based entity/context JSON parsing).
- If the schema changes, previously validated policies "might no longer be valid" and "Policies that result in errors aren't included in the authorization decision, possibly leading to unexpected results."
- Validator gaps still being fixed in Nov 2026: Unreleased changelog entry "The validator now rejects a template-linked policy whose slot is filled with an entity of an enumerated entity type but an eid that is not one of the declared choices ... Such a link would have been reported as a warning, and results in a policy that never applies (#2715)."

## A5. Formal grounding: how much is proved, how much is tested

Primary quotes (PAGE READ):

- Project's own security page (https://docs.cedarpolicy.com/other/security.html): "A formal model implemented in Lean ... Lean verifies that the properties hold"; "A production authorization engine written in Rust ... property based testing to check that the Rust implementation satisfies properties that would be difficult to prove in Lean, for example, that a policy parser and formatter roundtrip correctly"; "A differential testing engine that can test automatically that #1 and #2 have the same semantics, ensuring the properties proven about the model will also be true for the production implementation."
- FSE 2024 paper (https://arxiv.org/abs/2407.01688), section 3.2, properties proved in Lean about the models: (1) Forbid trumps permit; (2) Default deny; (3) Explicit allow; (4) Order independence ("regardless of policy evaluation order or duplicates"); (5) Sound slicing; (6) Validation soundness ("If the validator accepts a policy, its evaluation will never result in a type error"); (7) Termination. "Our total proof-to-model ratio is roughly 3.4 : 1".
- What is NOT modelled or proved (same paper): "our parsers are not modeled in Lean because there is currently no library support for parser generators"; the Rust code is optimised and larger than the model ("The Lean models are an order of magnitude smaller than their Rust counterparts, which include optimizations, extra code to provide useful diagnostic output, and some unmodeled code"). The link between Lean and Rust is differential random testing: "we use differential random testing (DRT) to show that the models match the production code ... generating millions of inputs". So: model proved; implementation tested against model.
- Bugs found: "While carrying out proofs, we found and fixed 4 bugs in Cedar's policy validator, and DRT and PBT helped us find and fix 21 additional bugs in various parts of Cedar." Test limits, in the authors' words: DRT "did not discover the non-termination bug"; "Our framework is also inherently unable to find bugs outside the scope of the test generators. For example, we did not discover some parser bugs triggered by malformed policies".
- Process claim, AWS blog (https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development/): "A new version of Cedar isn't released unless its model, proofs, and differential tests are up to date." Size at that time: Lean model 1,673 LOC; Lean proofs 5,714 LOC; Rust 24,915 LOC (blog table; the FSE paper's table gives different Rust totals for a different count). Validator-soundness proof: 4,686 LOC, "18 person-days".
- Current repo README (https://raw.githubusercontent.com/cedar-policy/cedar-spec/main/cedar-lean/README.md) lists verified properties, now including sound level-based entity slicing and "Sound and complete symbolic compilation" and "Sound and complete verification". I read the README claims, not the Lean proofs. The 2024 OOPSLA paper said Lean proofs of the symbolic encoder were "underway" (https://arxiv.org/abs/2403.04651, section 4.4), so the README is the newer statement.
- Source drift note: the 2023 Amazon Science blog says the model was in Dafny; the project moved to Lean (AWS blog April 2024: "Over the past 6 months, we built a formal model of Cedar in Lean"). Anyone citing Dafny is citing an old source.
- Build note: cedar-spec README says its DRT build "has only been tested on Amazon Linux 2" (practical limit if someone wanted to re-run the differential tests).
- Verdict on "how much": proved (in Lean, about the model): the 7 properties above, plus (per README) symbolic-compilation soundness/completeness. Tested not proved: Rust implementation equals the model (DRT, daily fuzz runs; paper says 6 hours per target per day on ECS), parser, formatter, and all unmodelled code. Not covered by either: your policies, your entity data, your schema, and the code that calls Cedar.

## A6. Analysis tooling (symbolic analysis)

PAGE READ, https://raw.githubusercontent.com/cedar-policy/cedar/main/cedar-policy-symcc/README.md and https://raw.githubusercontent.com/cedar-policy/cedar/main/cedar-policy-cli/README.md.

- `cedar-policy-symcc` compiles policies to SMT-LIB and checks: policy never errors; policy set always allows; always denies; subsumption (implies); equivalence; disjointness; each also with a counterexample (a synthesised request and entity store).
- Needs the external SMT solver cvc5 (README pins cvc5-1.3.1). CLI exposes `cedar symcc ...` only in the "experimental flavor" binaries; "Surface area of these features can change between releases". Crate is 0.9.0.
- Paper (https://arxiv.org/abs/2403.04651) claims a sound, complete, decidable SMT encoding and reports SMT queries taking "on average, 75.1 ms to encode and solve" on the authors' example models.
- Use for this process: "policy never errors" is exactly the check that would catch the skip-on-error fail-open; "equivalence/subsumption" checks refactors of a policy set.

## A7. How policies and entities are stored, and who can change them

- Cedar the library has no store. The guide says the authorizer "considers the request against the application's store of policies", and says the application must "gather all of the relevant information and provide it". The CLI reads `--policies` and `--entities` files. Amazon Verified Permissions is the AWS managed store (not needed here).
- Policy files are plain text (or the JSON policy-set format, language 3.4 onward). Policies can carry annotations (`@id("...")`); "@id is not special in the Cedar language"; "An annotation has no impact on policy evaluation" (https://docs.cedarpolicy.com/policies/syntax-policy.html).
- Integrity: no signing, digest or tamper-evidence feature appears in the 13 guide pages I downloaded and searched (index, terminology, authorization, policy syntax, operators, datatypes, entity, grammar, templates, validation, schema, security, doc-history; search for tamper/signature/digest/checksum found nothing; I read the relevant passages of most, and only searched the schema page). So who may change policies is entirely the caller's controls. The guide says: "Be careful about who you allow to modify your policies" and warns about policy injection by string concatenation (use templates).
- Templates: placeholders `?principal`/`?resource` only, only in the scope (https://docs.cedarpolicy.com/policies/templates.html). Linked policies are live: changing a template changes every linked policy.

## A8. Path-prefix and glob-like conditions on a resource: what it can and cannot express

- Only one string operator: `like`. PAGE READ https://docs.cedarpolicy.com/policies/syntax-operators.html: "The pattern string can include one or more asterisks (*) as wildcard characters that match 0 or more of any character. To match a literal asterisk character, use the escaped \* sequence". Grammar (https://docs.cedarpolicy.com/policies/syntax-grammar.html): `Add 'like' PAT` with `PAT ::= STR with \* allowed as an escape`.
- INFERENCE 1: the pattern must be a literal inside the policy text (grammar says PAT is a string literal, not an expression), so a per-seat allowlist of globs cannot be data; each glob is written in a policy. For this process that is a fit with "only a human changes the control plane", and a cost (many policies).
- INFERENCE 2: `*` is not path-aware (no `**` vs `*` distinction, no `/` delimiter). `context.path like "src/*"` therefore also matches `src/../secrets/key`. Cedar performs no `..` handling, symlink handling, case folding, percent-decoding or Unicode normalisation. The guide's own advice is "Normalize input data prior to invoking the authorization APIs." So the traversal bug class the process already had would not be closed by Cedar; the caller must canonicalise the path before calling, and a defensive forbid such as `context.path like "*..*"` over-blocks legitimate names containing `..`.
- Alternative that avoids string globs (INFERENCE from the entity-hierarchy docs): model directories as entities (`File::"src/a/b.py"` with parent `Dir::"src/a"`) and write `resource in Dir::"src"`. Membership is exact and structural, an unknown or malformed path simply has no parents and gets default deny. But the caller builds the parent chain, so canonicalisation is still the caller's job.
- Cannot express: regular expressions, `startsWith`, case-insensitive match, split/segment functions (none in the operator list read), a pattern taken from data, loops over a variable-length list of allowed prefixes with `like` (set operations exist, but the `like` pattern must be a literal).
- Cross-vendor rule ("reviewer's vendor may never equal maker's vendor"): expressible as attribute equality between principal and resource or context (INFERENCE; the language supports `==` on attributes and `has` guards). Danger: if written as a `forbid` and the compared attribute is missing, the policy errors and is skipped, so the review is allowed. Safer shape: put the inequality in the `permit` condition (an erroring permit is skipped, which denies), with the attribute `required` in the schema and request/entity validation on.

## A9. Known bugs, advisories, limitations

Advisories (PAGE READ via OSV API https://api.osv.dev/v1/query, queried for crates.io `cedar-policy`, `cedar-policy-core`, `-validator`, `-cli`, `-symcc`, `-formatter`, `cedar-wasm`, npm `@cedar-policy/cedar-wasm`, Maven `com.cedarpolicy:cedar-java`; OSV may lag, and the GitHub advisory pages themselves are blocked here):

- GHSA-c33x-vcv4-vg3g (LOW, published 2026-10-29): "JSON template is in scope missing slot-id validation allows link panic and decision divergence". Only for JSON-format policy templates with a malformed `is in` slot; fixed in 4.11.1 and 3.4.3. The advisory text's own example shows a forbid being silently linked to the wrong slot, so "access is unintentionally allowed".
- CedarJava, three GHSAs rated HIGH (GHSA-93g4-m6xv-cmvr type confusion across the Java/Rust FFI via reserved `__entity`/`__extn` keys; GHSA-qmch-v2q9-wg4p Cedar-expression injection via unescaped `toCedarExpr()`; GHSA-4r9r-4425-74p7 inverted `equals()` branches), all fixed in CedarJava 4.9 (and 2.3.6, 3.4.1). Relevance: they are integration-boundary bugs, the same class as policy injection through string building. They affect the Java binding, not the Rust engine ("This does not affect Cedar authorization decisions (computed in Rust from JSON)").
- OSV returned no advisories for the Rust crates other than GHSA-c33x. A RustSec page for the crate returned 404 (weak signal; INFERENCE only).
- Changelog fixes worth knowing (https://raw.githubusercontent.com/cedar-policy/cedar/main/cedar-policy/CHANGELOG.md): 4.14.1 "Fixed `Entities::upsert_entities` keeping a stale ancestor when the same entity is given more than once in one batch"; a 4.x fix for "transitive closure computation for schemas with cyclic entity type hierarchies of length >= 3 (introduced in 4.11.0)"; 4.15.0 added depth-limited parsers because deeply nested input can overflow the stack.
- Limitations stated by the project or visible in its docs: skip-on-error (A2); validation optional and incomplete (A4); no authentication; no input-size limits (caller must add them); caller supplies and must protect entity data; entity IDs should be unique, immutable, non-recyclable (UUIDs), per the guide; the reference guide's front page still says "Version 4.6" while its history table lists 4.7 released 2026-11-16 (docs lag the code by one language version).
- Competitor-authored caveat: the Cedar paper's comparison with Rego (performance "42.8x-80.8x faster than Rego") is by Cedar's authors on their own benchmarks. Treat as secondary.

## A10. What it could add to the process, and what would conflict

All INFERENCE unless a quote is given.

Could add:
1. A small, deterministic, side-effect-free decision function with default-deny and forbid-overrides-permit built in and proved in the model. The write cone and router allowlist both become policy text a human can read and a symbolic checker can compare ("does the new policy set ever allow what the old one denied?").
2. Write cone as policies: principal = `Seat::"implementer"` (attributes: role, vendor); action = `Action::"write"` / `Action::"review"`; resource = a file entity or a canonical path string in `context`. Sketch (UNTESTED, not run; illustration only):
   `permit (principal == Seat::"implementer", action == Action::"write", resource) when { context.path like "src/impl/*" };`
   `permit (principal is Seat, action == Action::"review", resource) when { principal.vendor != context.maker_vendor };`
   Both obey the caveats in A8.
3. Router allowlist as exact entity matches (`resource == Model::"vendorA:model-x"`, `resource == Host::"api.vendor.example"`) after the caller canonicalises host and model strings. Exact match on a canonical ID avoids the URL-pattern problem that caused the earlier `..`/odd-host fixes, but only if the caller does the canonicalising. If someone writes `resource.host like "*.vendor.example"` the old bug class returns.
4. The validator's warnings about mixed-script identifiers and bidi characters (A4) apply to policy text; they do not inspect request-time host strings.
5. SymCC "never errors" and "subsumes" checks as an advisory gate when a human edits the control plane.

Would it close "tested code that nothing calls on the working path"? No. INFERENCE grounded in the quoted architecture: "Your applications then authorize access requests by calling Cedar's authorization engine" (README); the application "needs to invoke the Cedar authorization engine" (guide). Cedar replaces the rule-evaluating code with a better-grounded one but does not interpose on writes. Something must (a) call `is_authorized` on every write/model call, (b) be outside the agents' ability to skip, (c) pass honest entity data and context (seat, vendor, canonical path, maker vendor), and (d) treat errors/Err as deny. The natural place is the acceptance gate / diff check, computing changed paths from the real diff and the seat from the signed record, rather than from an agent's claim.

Would conflict or need care:
- Cedar has no signing. The process's signed control plane would have to wrap the policy-set and schema files in its own signature and verify before loading. Cedar's own docs give no help here.
- Skip-on-error versus "validator must never be bypassed": needs schema, required attributes, request and entity validation turned on and tested, or forbids silently stop applying.
- The decision record (A11) has to be written by the caller; Cedar will not produce a replayable record by itself. Replay needs the exact policy-set bytes, schema, entities and request stored by content hash.
- Python is not a first-party binding: PyPI `cedarpy` is a community wrapper (project page links to `k9securityio/cedar-py`), at 4.12.2 (uploaded 2026-10-14, built for engine 4.12.0) while the engine is at 4.15.0. First-party routes: Rust crate, CLI binary, npm Wasm, CedarJava. The CLI is easy to call from any language (subprocess) and the Wasm package can run in JS.

Adoption is a judgement call for the process owner: NOT_ESTABLISHED by this research.

## A11. Practicalities

- Language: Rust (library, CLI with prebuilt binaries for Linux x86_64/aarch64, macOS, Windows with sha256 sums), Wasm/TypeScript via npm, Java via CedarJava; community Python (cedarpy). No server or daemon needed.
- Dependencies: engine has ordinary Rust dependencies; symbolic analysis additionally needs cvc5 at runtime; Lean toolchain only for people who want to re-check proofs.
- Model API: none. Fully offline. No network access in policy evaluation.
- Cost: Apache-2.0, no fees. Managed Amazon Verified Permissions is optional and out of scope.
- Performance: paper reports Cedar authorizer faster than Rego/OpenFGA on its own benchmarks (secondary, authors' own). Not needed to decide here.

## A12. Record it leaves that another system could read

- The `Response`: decision + `diagnostics.reason` (determining policy IDs) + errors. PAGE READ (authorization page). It is an in-memory return value; nothing is persisted or signed. Writer of any durable record: the calling application only.
- No digest of the policy set, schema or entities is produced by the engine (none found in the pages read). A checker would have to compute a content hash of those inputs itself and store the hash beside the decision.
- Policy IDs: the CLI takes `@id("...")` annotations; the API assigns IDs otherwise. Policy ID stability is the caller's job.

---

# PART B. OPEN POLICY AGENT (OPA)

## B1. Identity and status

- Organisation: open source, CNCF Graduated. PAGE READ https://www.cncf.io/projects/open-policy-agent-opa/ : "accepted to CNCF on March 29, 2018, moved to the Incubating maturity level on April 2, 2019, and then moved to the Graduated maturity level on January 29, 2021." Docs: "OPA is proud to be a graduated Cloud Native Computing Foundation (CNCF) project." (https://www.openpolicyagent.org/docs).
- Maintainers: MAINTAINERS.md lists 10 people; 6 list Apple as organisation (Anders Eknert, Ash Narkar, Charlie Egan, Stephan Renatus, Tim Hinrichs, Torin Sandall), 1 Google, 2 Microsoft, 1 independent (https://raw.githubusercontent.com/open-policy-agent/opa/main/MAINTAINERS.md). GOVERNANCE.md uses "organizational voting" so that "no single organization can dominate an area of expertise". Original creator organisation: NOT_ESTABLISHED from a page I read.
- Primary sources: docs https://www.openpolicyagent.org/docs ; code https://github.com/open-policy-agent/opa (read via raw); security policy https://www.openpolicyagent.org/security ; changelog https://raw.githubusercontent.com/open-policy-agent/opa/main/CHANGELOG.md ; CNCF page above.
- First release: v0.1.0 tagged 2016-07-14 (PAGE READ, Go module proxy `.../@v/v0.1.0.info`). v1.0.0 on 2024-12-20 (changelog 1.0.0, PAGE READ: "Using `if` for all rule definitions and `contains` for multi-value rules is now mandatory", and checks that were only in `opa check --strict` became the default).
- Licence: Apache-2.0 (LICENSE, and docs footer "Licensed under the Apache License, Version 2.0").
- Last release: v1.22.4 on 2026-11-12 (`proxy.golang.org/github.com/open-policy-agent/opa/@latest`). Recent: v1.22.1 2026-11-05, v1.22.0 2026-10-29, v1.21.3 2026-10-19, v1.21.2 2026-10-12. Active as of November 2026. Changelog has an "Unreleased" section with a breaking bundle-layout change.
- Maturity: highest CNCF tier; broad ecosystem (Envoy plugin, Gatekeeper, Wasm, Go SDK).
- The list's claim "General-purpose policy enforcement separated from application logic": TRUE with one wording correction. Docs: "OPA is an open source, general-purpose policy engine that unifies policy enforcement across the stack" and "OPA decouples policy decision-making from policy enforcement." (https://www.openpolicyagent.org/docs). OPA makes the decision; the caller enforces. So "enforcement separated from application logic" is looser than OPA's own wording: the enforcement point stays in your code or an adapter.

## B2. Language (Rego), and what makes policies hard to get right

PAGE READ unless noted: https://www.openpolicyagent.org/docs/policy-language, /docs/policy-reference, /docs/faq, /docs/policy-performance, /docs/rest-api, and builtins pages.

- Rego "was inspired by Datalog and extends it to support structured document models such as JSON." Policies are declarative rules over `input` (caller-supplied JSON) and `data`; the output is any JSON, not just allow/deny ("Policy decisions are not limited to simple yes/no or allow/deny answers").
- Undefined versus false: a rule whose body does not hold is undefined, not false: "Evaluating v returns undefined because the body of the rule never evaluates to true." "Expressions that refer to undefined values are also undefined. This includes comparisons such as !=." The reference page conflates absent and false on purpose: `not obj.foo.bar.baz` means "check if path foo.bar.baz, foo.bar, or foo does not exist or is false". The REST API: "The server returns 200 if the path refers to an undefined document. In this case, the response will not contain a result property." A client that defaults a missing `result` to allow fails open.
- Default rules: `default allow := false` supplies a value "when all the rules sharing the same name are undefined". A default function "will still fail ... if any of the arguments provided in the call are undefined".
- No built-in allow/deny semantics: FAQ: "Neither allow nor deny are keywords in Rego so if you want to treat them as contradictory, you control which one takes precedence explicitly." Complete rules with different values conflict: "OPA returns an error in this case because the rule definitions are in conflict."
- Built-in errors are swallowed by default: "By default, built-in function calls that encounter runtime errors evaluate to undefined (which can usually be treated as false) and do not halt policy evaluation." Strict mode exists (`--strict-builtin-errors`, the HTTP query parameter, the Go option) but "Wasm: Not Available". In a deny-style rule this is the same fail-open as Cedar's skip-on-error.
- Non-determinism and built-ins that call out. From OPA source `v1/ast/builtins.go` (https://raw.githubusercontent.com/open-policy-agent/opa/main/v1/ast/builtins.go, PAGE READ) the built-ins flagged `Nondeterministic: true` are: `rand.intn`, `uuid.rfc4122`, `io.jwt.decode_verify`, `io.jwt.encode_sign_raw`, `io.jwt.encode_sign`, `time.now_ns`, `http.send`, `json.verify_schema`, `json.match_schema`, `opa.runtime`, `net.lookup_ip_addr`. The `time.now_ns` doc: "Multiple calls to the time.now_ns built-in function within a single policy evaluation query will always return the same value." `http.send` doc: "This built-in function must not be used for effecting changes in external systems. Due to caching behavior, http.send calls with the same request object may not result in a new outbound request on every policy evaluation." The `opa.runtime` built-in exposes environment variables (FAQ shows `runtime.env`).
- Determinism guarantee: OPA's docs do not state one in general (NOT_ESTABLISHED). What they do state is that some built-ins are non-deterministic and that decision logs can capture their results: `nd_builtin_cache` "Intended for use in debugging and decision replay". So a policy that avoids the 11 built-ins above is deterministic by INFERENCE only.
- Termination/performance: docs say "OPA lets you write non-linear policies, because sometimes you need to" and describe a "linear fragment" that evaluates "in near constant time" (https://www.openpolicyagent.org/docs/policy-performance). I found no statement of guaranteed termination on the pages read: NOT_ESTABLISHED. Secondary, Cedar-authors' view (competitor, not neutral): Rego "worst-case performance is exponential" and "Rego provides a policy validator that leverages JSON schema, but it is neither specified carefully nor proved sound" (https://arxiv.org/abs/2403.04651, related work).
- Path/glob pitfalls in the docs: `glob.match(pattern, delimiters, match)`; delimiters default to `["."]` if unset, empty array also means dot, and "If you provide multi-character or empty delimiters, glob.match will return undefined (or an error with --strict-builtin-errors enabled)" (https://www.openpolicyagent.org/docs/policy-reference/builtins/glob). Path globs need `["/"]` explicitly, and bad arguments give undefined, not false. OPA has `regex.match`, `startswith`, `strings.*` and `urlquery.decode` in its built-in set (source). I found no path-canonicalisation built-in in the source I searched (INFERENCE: `..` handling is the caller's or the policy's job).

## B3. Decision logs: what is recorded, tamper-evidence

PAGE READ https://www.openpolicyagent.org/docs/management-decision-logs.

- Each event: `decision_id`, `labels` (instance), `bundles.<name>.revision`, `path`, `input`, `result`, `requested_by`, `timestamp`, `metrics`, optionally `trace_id/span_id`, `erased`, `masked`, `nd_builtin_cache`, `ids`, `rule_labels`. Sent as gzip JSON to an HTTP service, to the console, or to a custom plugin.
- Tamper-evidence: none in the docs I read. No signing, hashing or chaining of log events appears on the page (searched for tamper/signed/hash/chain: nothing relevant). INFERENCE: tamper-evidence would have to be added by whatever receives and stores the log.
- Things that remove or alter events, all policy- or config-controlled: "By default, OPA queries the data.system.log.mask path prior to encoding and uploading decision logs", which can erase or overwrite fields of `/input` and `/result`; "Drop rules filters all decisions from logging where the rule evaluates to true"; `max_decisions_per_second`: "OPA will drop events if the rate limit is exceeded"; and failed uploads are requeued (not guaranteed). Oversized events lose `nd_builtin_cache` ("best-effort"). The mask/drop rules live in policy, so whoever controls the bundle controls what the log shows (INFERENCE).

## B4. Bundles, signing, distribution, authority

PAGE READ https://www.openpolicyagent.org/docs/management-bundles and CHANGELOG.

- Distribution: OPA downloads bundles (gzipped tarball of policy + data + `.manifest`) from an HTTP bundle service or an OCI registry, by polling or long polling; "Updated policies and data are loaded on the fly ... they are enforced immediately." Policies can also be pushed through the REST API (`PUT /v1/policies/<id>`, `DELETE /v1/policies/<id>`, `PUT /v1/data/...`; https://www.openpolicyagent.org/docs/rest-api); "By default, the OPA REST APIs will prevent you from modifying policy and data loaded via bundles." Authority therefore sits with: whoever runs the bundle server or registry; anyone who can reach an unprotected OPA API; and whoever edits OPA's config.
- Signing: "a signed bundle is a normal OPA bundle that includes a file named .signatures.json" holding a JWT with SHA hashes of every file; OPA verifies with a public key "configured with out-of-band" and "Only if that verification succeeds does OPA activate the new bundle; otherwise, OPA continues using its existing bundle and reports an activation failure via the status API and error logging." Only one signature currently. Supported file-hash algorithms include MD5, SHA-1 and SHA-2 variants (use SHA-256 or better). Filesystem bundles use `--verification-key`; remote bundles use the config `keys` section; "opa eval, opa test, etc. do not verify bundle signatures at this point in time".
- Verification is opt-in per bundle: "A bundle is configured to verify signatures when it has a bundles[_].signing block ... If the top-level keys value is set without a signing block set, signature verification is only applied to bundles containing signatures. This is weaker as a bundle without a signature is still activated regardless."
- Known bypass, fixed 2026-10-19 in v1.21.3 (GHSA-g2pf-6v5v-qcc8, https://raw.githubusercontent.com/open-policy-agent/opa/main/CHANGELOG.md): "An attacker able to alter bundle bytes could supply arbitrary policy and data to an OPA that was configured to verify bundle signatures." Two causes: verification was keyed on `signing.keyid` rather than the `signing` block, so a stripped bundle was accepted; and unsigned delta bundles skipped verification entirely ("Delta bundles do not support bundle signing" was documented but unenforced). The advisory's workaround for old versions was only transport/access protection. Anyone running an older pinned OPA with signed bundles is exposed.
- Forward change: the Unreleased changelog says bundles signed by older OPA "must be re-signed" because the bundle root is now the `.manifest` directory.
- Authority and key custody: OPA holds only the verification (public) key; whoever holds the signing key holds authority over policy. OPA itself neither knows nor checks that a human approved a given bundle.

## B5. Can a policy be formally verified; are decisions deterministic

- Formal verification: NOT_ESTABLISHED for OPA. I found no formal semantics, proof or verification claim on the pages read (docs, FAQ, philosophy, policy language). Rego testing exists (`opa test`, coverage) and type checking against JSON Schema; those are tests, not proofs.
- Determinism: see B2 (not stated generally; 11 built-ins flagged non-deterministic; decision logs record their results for replay).

## B6. Known CVEs and failure modes

OSV API (https://api.osv.dev/v1/query, Go ecosystem; OSV does not yet list the 2026-10 bundle advisory above, so OSV lags the changelog):

- GHSA-9f29-v6mm-pw6w / CVE-2026-26205 (HIGH, 2026-02-18), `opa-envoy-plugin`: "Authorization Bypass via Double-Slash Path Misinterpretation in input.parsed_path". `GET //admin/users` was seen by policy as `["users"]` while the backend served `/admin/users`: "a path interpretation mismatch between authorization policies and backend servers". Fixed 1.13.2-envoy-2. This is the same bug class as the process's earlier path-normalisation fixes.
- v1.21.2 (2026-10-12) changelog: "addresses a mismatch in how encoded slashes were handled in the input to a basic authorization policy and the Data API (#9323)".
- GHSA-6m8w-jc87-6cr7 / CVE-2025-46569 (HIGH, 2025-05-01, fixed 1.4.0): Data API HTTP path injection of Rego; effects "oracle attacks or ... erroneous policy decision results" and DoS, if exposed and the authorization policy does not do exact matching of `input.path`.
- GHSA-f524-rf33-2jjr / CVE-2022-36085 (HIGH): `WithUnsafeBuiltins` bypass using `with` to mock functions (so `http.send` could be called despite being denied).
- GHSA-hcw3-j74m-qc58 / CVE-2022-23628 (MODERATE): pretty-printing a programmatically built AST "could change the logic of some statements by reordering array literals"; example is a path comparison `["foo", _] = split(input.resource, "/")` turning into `[_, "foo"] = ...`; happens with optimised bundles (`opa build -O=1`).
- GHSA-2m4x-4q9j-w97g / CVE-2022-33082 and GHSA-x7f3-62pm-9p38 / CVE-2022-28946 (HIGH): parser DoS / out-of-range memory access. GHSA-c77r-fh37-x2px / CVE-2024-8260 (MODERATE): Windows SMB force-authentication.
- Project stance on exposure: "By default, OPA does not perform authentication or authorization" (https://www.openpolicyagent.org/docs/security) and "We do not accept reports that need an OPA server with authentication and authorization turned off, because OPA does not protect its APIs in that state." (https://www.openpolicyagent.org/security). Default bind is localhost. Restricting `/v1/data/<path>` does not restrict the Query and Compile APIs.
- Dependency churn: many patch releases only to pick up Go stdlib fixes (1.22.4 for a Go net/http crash; "our security guidance includes not running OPA with its interfaces exposed to adversarial actors").
- Behaviour-change risk: v1.x changelog shows `:=` safety tightened (policies that compiled now fail `rego_unsafe_var_error`); upgrades can break policy builds.
- Failure modes summary (PAGE READ above): undefined treated as allow by a careless client; built-in errors become undefined; complete-rule conflicts raise errors; `glob.match` delimiter defaults; unsigned or weakly configured bundles; decision logs droppable; `http.send` results cached and non-deterministic.

## B7. What a policy engine cannot decide (both Cedar and OPA)

INFERENCE grounded in each project's own statements:

- Whether a human approval is real. Cedar: "Cedar does not perform authentication"; the application "must gather all of the relevant information" and supply it. OPA: "OPA accepts arbitrary structured data as input." Both trust the caller's facts. A policy can require `context.approval_verified == true` (Cedar) or `input.approval.verified` (Rego), but the engine cannot know whether the flag is true or whether a human, not an automated holder of the key, produced the approval.
- Difference: OPA can verify signatures inside a policy (`io.jwt.verify_*`, `io.jwt.decode_verify`, per the FAQ, and `crypto.*` built-ins exist) so a policy can check that an approval token was signed by a configured key; but that proves key use, not human intent, and `io.jwt.decode_verify` is flagged non-deterministic (it checks time). Cedar has no such functions (extension types are ip, decimal, datetime, duration), so approval-signature checking must be done before calling Cedar.
- Neither can tell if the entity or input data is complete or honest, or whether the enforcement point actually calls the engine. Neither checks that a decision was obeyed.

## B8. Its loop (what repeats, how it decides, what it records, who has authority, failure behaviour)

- Repeats: per query. A caller sends `input`; OPA evaluates rules over input plus loaded `data`; returns JSON (or "undefined"). Background loops exist only for bundle polling, status reporting and decision-log upload.
- Decides: by the rules the policy author wrote, with no built-in allow/deny semantics.
- Records: decision logs (B3), status API (bundle activation state).
- Authority: bundle/registry owner and signing-key holder, plus anyone with API access if the API is open (B4).
- On evaluation failure: undefined (REST 200 without `result`; or 404 for undefined default decision per rest-api page), built-in errors swallowed by default, conflicts raise errors, bundle verification failure keeps the previous bundle active (fail-stale rather than fail-closed).

## B9. Eight-step map (a policy engine is not an agent loop)

1. Stabilize on the known: PARTIAL. A bundle with `.manifest` revision, optionally signed, is the pinned known set. `opa build` and `opa check/test` verify before use.
2. Identify the unresolved: ABSENT in the engine (`opa test` coverage and `--explain` help humans).
3. Research or propose: ABSENT. (Partial evaluation and the Compile API are query-planning features, not proposals.)
4. Apply: PARTIAL. Bundle download and activation applies a new policy set to a running instance, gated by signature checks if configured.
5. Validate ground truth: PARTIAL. `opa test`, type-check against schemas, `--strict` builds, capabilities files (restrict built-ins at build time). Nothing checks the real world.
6. Record what changed: PARTIAL. Decision log events with bundle revision; no record of why policy changed beyond whatever the bundle server keeps.
7. Hand off: NOT APPLICABLE (returns a value; status API reports bundle state).
8. Converge or continue: NOT APPLICABLE.

## B10. What it could add to the process, and what would conflict

INFERENCE unless quoted.

Could add:
1. Signed policy distribution with a verifier that is already built (`.signatures.json`, key configured out of band, activation only on success). The process already has "signing keys" in a human-only control plane; OPA could consume policy signed by that key. Caveats: it is a JWT/per-file-hash scheme with a single signature, and the 2026-10 bypass fix (v1.21.3+) is mandatory; also the changelog says signatures from older OPA must be redone after the next release.
2. Write cone and router allowlist as Rego with `glob.match(pattern, ["/"], path)`, `startswith`, exact-match sets of model IDs and hosts. Richer than Cedar's `like`, but richer means more ways to be wrong: unset delimiters default to `.`; bad arguments return undefined; a missing `input` field makes the body undefined, which for a `deny` rule means no denial. Write allow-rules under `default allow := false` and keep inequalities in the allow-body so undefined means deny.
3. Decision logs with `decision_id` and `bundles.<name>.revision` give a ready-made record format, though not tamper-evident.
4. `opa test` and `--strict-builtin-errors` (not in Wasm) in CI for the control plane.

Closing the "nothing calls it" gap: No, same reasoning as Cedar. OPA is called, it does not intercept. Existing interposers (Envoy ext_authz via the OPA-Envoy plugin; Kubernetes via Gatekeeper) cover HTTP and Kubernetes paths. If the model router is an HTTP proxy, an Envoy-style interposer would be a pattern, but that plugin is exactly where the 2026 `//admin` bypass occurred (fixed). For file writes by agents, I found no ready-made interposer in the pages read: NOT_ESTABLISHED. Something still has to call OPA on every write and be trusted to do so, and to pass honest `input`.

Would conflict or need care:
- Operational weight: a policy daemon with an HTTP API that is unauthenticated by default is a new attack surface inside an environment of agents. Using it as a library (Go) or as compiled Wasm (no `http.send`) avoids the network surface; calling the CLI `opa eval` per check avoids the daemon but costs a process spawn.
- Rego's fail-open habits (undefined, swallowed built-in errors, missing `result`) conflict with "validation must never silently pass". They are manageable but need a house style and tests.
- Decision logs are droppable and maskable by policy authors, so they cannot serve as the evidence record unless an external, append-only writer receives them.
- Maintainer concentration (6/10 at one company) is a governance fact, not a defect; CNCF graduation and organisational voting mitigate.

Adoption is a judgement call for the process owner: NOT_ESTABLISHED by this research.

## B11. Practicalities

- Language/runtime: Go binary (go.mod `go 1.26.0`), single static executable for CLI/server; Go library; Wasm compile target (`opa build -t wasm`; "a number of built-in functions that are not [supported] ... (e.g., http.send)"); REST API for other languages; Java/other SDKs exist (not read).
- Dependencies: none beyond the binary for local use; remote bundles need an HTTP/OCI server only if you choose remote distribution.
- Model API: none. Offline: yes (local bundles and files). `http.send` and remote schema fetch are the only built-in network paths (capabilities files can restrict them: `opa build --capabilities`, and `allow_net` for schema fetching).
- Cost: Apache-2.0, no fees. Commercial support exists elsewhere (https://www.openpolicyagent.org/support); not needed.

## B12. Record it leaves that another system could read

- Decision log events (B3) to console or to a log service; writer is the OPA instance, shaped by mask/drop policy and rate limits; no signature or hash chain. `bundles.<name>.revision` ties a decision to a bundle revision string; if the bundle is signed, `.manifest` is among the hashed files in the documented example (PAGE READ), so the revision is covered by the signature (INFERENCE).
- Status API: reports bundle activation success/failure and revision.
- Bundle itself: a content-addressable artifact if you hash it yourself; `.signatures.json` is a signed list of per-file hashes (the closest thing to a signed digest line the project produces).

---

# PART C. SHORT SIDE-BY-SIDE (evidence only)

| Question | Cedar | OPA |
|---|---|---|
| Built-in default-deny and forbid-overrides | Yes, proved in the Lean model | No; you write it (FAQ quote) |
| Failure of a policy at runtime | Policy skipped; forbid fail-open possible (docs say so) | Built-in errors become undefined by default; undefined can mean no deny |
| Determinism | Stated and design-enforced (no I/O, no loops) | Not stated generally; 11 non-deterministic built-ins flagged in source |
| Termination | Stated for bounded-size policies; proved in Lean model | Not stated on pages read |
| Formal grounding | Lean model proofs + differential testing vs Rust | None found in pages read |
| Policy signing/distribution | None built in | Signed bundles, OCI, polling (with 2026-10 bypass fixed in 1.21.3) |
| Decision record | Return value only | Decision logs (not tamper-evident, can be masked/dropped) |
| Path-glob expressiveness | `like` with `*` only, literal pattern, not path-aware | `glob.match` with delimiters, regex, startswith; richer and easier to misuse |
| Needs a model API | No | No |
| Governance | CNCF Sandbox (2025-10-08), AWS-led | CNCF Graduated (2021-01-29), 6/10 maintainers at one company |

---

# PART D. WHAT I COULD NOT ESTABLISH

1. Cedar maintainer/organisation mix (no MAINTAINERS/GOVERNANCE file at `main`).
2. Whether Cedar has any signing/integrity feature beyond the 13 guide pages and the READMEs I read (I found none; absence in those pages is not proof of absence everywhere, e.g. the RFC repository was not read).
3. Whether the Rust Cedar evaluator is itself proved terminating (the Lean model is; Rust is tested against it, and has had stack-overflow handling fixes through Nov 2026).
4. The Lean proofs themselves: I read the README's list of verified properties and the papers' statements, not the `.lean` proof files. "Sound and complete symbolic compilation" rests on the README.
5. Independent evidence on Cedar's formal claims; all of it comes from the Cedar authors or AWS.
6. OPA's general determinism guarantee and termination guarantee (not stated on pages read; my 11-builtin list comes from source flags, not docs).
7. Any formal verification of Rego or OPA (none found).
8. OPA's original-creator organisation (not on a page I read).
9. Completeness of the OSV advisory lists: OSV omitted the 2026-10 OPA bundle-signature advisory that the changelog documents, so OSV lags; GitHub advisory pages are blocked from here, and RustSec returned 404 for `cedar-policy`.
10. Any ready-made interposer for agent file writes (git hook, filesystem layer) for either engine.
11. Whether either engine can reproduce a past decision byte-for-byte from a stored record: Cedar needs the caller to store policy bytes/schema/entities/request; OPA stores `input`, `result`, `bundle revision` and `nd_builtin_cache` but replay procedure was not read.
12. Performance numbers for these workloads (only the Cedar authors' benchmark, which is secondary).
13. Whether adopting either is a good idea for this process: judgement, left to the owner.

Helper file created in the same folder: `/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/federation/h7-totext.py` (my own HTML-to-text script, run with `python3 -I`). Downloads are in `.../scratchpad/dl-cedar/` and `.../scratchpad/dl-opa/`.
