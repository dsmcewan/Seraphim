# v4 verification: Cedar and Open Policy Agent claims C9 to C16

Verifier: read-only helper, 2026-11-24. Every source below was fetched fresh with curl into a new directory
(`/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/federation/v4-dl/`). I did not open the first
helper's copies or notes. Nothing was cloned, installed or run. Marks: CONFIRMED, CORRECTED, NOT_CONFIRMED, NOT_ESTABLISHED.

Summary of what moved: C9, C11, C12, C16 are clean. C10 is confirmed in substance but two of its phrases are inferences, not
doc wording. C13 is confirmed on content but the "dated 2026-10-19" is not in the changelog and OSV does not carry the
advisory. C14 is confirmed. C15 is confirmed for two of three parts and corrected for the third (time.now_ns).

---

## C9. Cedar authorizer is deterministic (arXiv 2403.04651)

Result: CONFIRMED (exact wording)

URL: https://arxiv.org/pdf/2403.04651 (abs: https://arxiv.org/abs/2403.04651; extended version, v2 dated 8 Mar 2024, 39 pages).
Section 2.4 "Safety".

Quote: "The third aspect of safety is that Cedar's authorizer is deterministic: It is guaranteed to terminate and always produce
the same authorization decision for a given request, hierarchy, and set of policies. Because Cedar policies are free of side
effects and general loops, policy evaluation order doesn't matter."

Overstatement check: none. The sentence is verbatim as quoted in the claim. It is a design statement in the paper; the
terminate-and-same-decision property is also one of the Lean-proved properties (see C11, property 7 and order independence).

---

## C10. Cedar docs: `like`, normalisation, skip-on-error

Result: CONFIRMED in substance, with two CORRECTED sub-points on wording (details below).

### C10a. `like`: `*` is the only wildcard; pattern must be a literal
Result: CONFIRMED, but "only" and "must be a literal" come from the grammar, not from a sentence in the prose.

URL: https://docs.cedarpolicy.com/policies/syntax-operators.html
Quote: "The pattern string can include one or more asterisks (*) as wildcard characters that match 0 or more of any character."
Quote: "To match a literal asterisk character, use the escaped \* sequence in the pattern string."

URL: https://docs.cedarpolicy.com/policies/syntax-grammar.html
Quote: "Relation ::= Add [RELOP Add] | Add 'has' (IDENT | STR) | Add 'like' PAT | Add 'is' Path ('in' Add)?"
Quote: "PAT ::= STR with `\*` allowed as an escape"

Reading: the right-hand side of `like` is the grammar token PAT (a string literal with `\*` escape), not an arbitrary
expression `Add`. So a non-literal pattern is not syntactically allowed. No other metacharacter is defined. The docs never
use the words "only wildcard" or "must be a literal".

### C10b. No path normalisation; "Normalize input data prior to invoking the authorization APIs"
Result: the "Normalize..." quote is CONFIRMED verbatim. The phrase "Cedar does no path normalisation" is NOT stated in those
words; it is an inference from the docs' own example. Mark that part CORRECTED.

URL: https://docs.cedarpolicy.com/bestpractices/bp-normalize-data-input.html
Quote (page title): "Security requirement: Normalize input data prior to invoking the authorization APIs"
Quote: "The Cedar policy language omits some well-known operators, including those used to format data and to manipulate and
transform strings and lists. This omission is intentional."
Quote: "Note the capitalization of EXAMPLE.COM and multiple / characters at the beginning of the path. All must be normalized
into a consistent representation prior to authorization. Otherwise, as shown in the following example policy, the rules may
not behave as the author expects."
Example in the page: `context.url.path == "/path/to/page"  // Won't match "///path/to/page"`
Quote: "This policy won't match if the Object ID is provided in a different format. This allows the caller to bypass the forbid
rule and retrieve the object."

Also listed as a bullet on https://docs.cedarpolicy.com/other/security.html:
Quote: "Normalize input data prior to invoking the authorization APIs."

Wording note: say "the docs tell applications to normalise strings, paths and IDs themselves, and show a path with extra
slashes failing an equality match", not "the docs say Cedar does no path normalisation".

### C10c. Policy errors are skipped; "a Forbid policy might unexpectedly fail to block access"
Result: CONFIRMED (the quoted sentence uses lower-case "forbid").

URL: https://docs.cedarpolicy.com/policies/syntax-operators.html (arithmetic operators section)
Quote: "If you exceed the range available for the long data type by using any of the arithmetic operators, it results in an
overflow error. In general, a policy that results in an error is ignored, meaning that a permit policy might unexpectedly fail
to allow access, or a forbid policy might unexpectedly fail to block access."

URL: https://docs.cedarpolicy.com/auth/authorization.html
Quote: "skip on error: if a policy's evaluation returns error, the policy does not factor into the authorization response; it
is skipped."
URL: https://docs.cedarpolicy.com/other/security.html
Quote: "An error in a policy results in that policy being ignored for the purpose of an evaluation decision. (skip-on-error
semantics)"

Overstatement check: the "Forbid ... fail to block" sentence sits in the arithmetic-operators note about overflow errors
(which the validator does not detect: "such errors are not detected by the validator"). It is not on the authorization
page. Do not present it as the general statement of the rule; the general rule is the skip-on-error text. The authorization
page also gives the design reason (avoiding deny-on-error failure of all requests) and says errors are reported in the
response diagnostics.

---

## C11. Lean verification paper (arXiv 2407.01688)

Result: CONFIRMED (numbers and wording)

URL: https://arxiv.org/pdf/2407.01688 (abs: https://arxiv.org/abs/2407.01688; single version v1, 1 Jul 2024; FSE Companion '24
paper "How We Built Cedar: A Verification-Guided Approach").

Numbers. Abstract: "While carrying out proofs, we found and fixed 4 bugs in Cedar's policy validator, and DRT and PBT helped us
find and fix 21 additional bugs in various parts of Cedar."
Body: "we found and fixed four bugs." and "Using DRT and PBT we have so far found and fixed 21 bugs in various Cedar components."
Section 4.3: "differential and property testing have uncovered 21 bugs in total."

Of the 4 proof-found bugs, one was the non-termination bug: "Constructing them helped us uncover and fix a non-termination
bug in our definition of the Cedar validator, which would have been difficult to detect through testing. We also found three
other bugs while attempting to carry out the validator soundness proof."

Testing missed a non-termination bug (Section 4.3, "Limitations"): "Unsurprisingly, Cedar's testing framework has missed
bugs, too. The most notable example is that it did not discover the non-termination bug described in Section 3.1. The reason
for this is that the probability of generating inputs triggering this bug is extremely low."
Appendix Table 4 ("Bugs missed by DRT/PBT") lists "The validator did not terminate on certain inputs".

Rust vs Lean is tested, not proved. Introduction: "Second, we use differential random testing (DRT) [29] to show that the
models match the production code, which is written in Rust. DRT involves generating millions of inputs ... and testing that
the model and production code agree on the outputs."
Conclusion: "We use differential random testing (DRT) to check that the Cedar production code, written in Rust, matches the
model".
The paper contrasts this with the road not taken: "A key benefit of this approach is that we would formally verify—rather
than just test—the equivalence of the deployed code and model."

Overstatement check: the proof-found 4 are validator bugs only (soundness proof of the validator). The 21 are across components
(parser, formatter, IP parser, namespaces, and so on), not only the validator. The paper also says "Property 7 (in
conjunction with the others) guarantees total correctness of Cedar", which refers to the Lean model's proved properties, not
the Rust code. Anyone quoting that line needs the model/implementation distinction.

---

## C12. cedar-policy crate and CNCF status

Result: CONFIRMED (all three parts)

URL: https://crates.io/api/v1/crates/cedar-policy (fetched with a generic User-Agent)
Facts read from the JSON: `max_version` 4.15.0; `max_stable_version` 4.15.0; `newest_version` 4.15.0;
`updated_at` 2026-11-16T19:48:43.265384Z; version 4.15.0 `created_at` 2026-11-16T19:48:43.265384Z, `license` "Apache-2.0",
`yanked` false. Previous versions in the list: 4.14.1 (2026-11-02), 4.14.0 (2026-10-17).
Repository field: https://github.com/cedar-policy/cedar. Licence also read from
https://raw.githubusercontent.com/cedar-policy/cedar/main/LICENSE (header: "Apache License Version 2.0, January 2004").

URL: https://www.cncf.io/projects/cedar/
Quote: "Cedar was accepted to CNCF on October 8, 2025 at the Sandbox maturity level."

Overstatement check: the CNCF page states the maturity level at acceptance. Unlike the OPA page it has no "then moved to"
sentence, so "currently Sandbox" is the natural reading but is not spelled out as a separate field. Fine for the claim as written.

---

## C13. OPA v1.21.3 bundle-signature bypass (GHSA-g2pf-6v5v-qcc8)

Result: CONFIRMED for the content. CORRECTED on the date (the changelog gives no date). OSV part: NOT_CONFIRMED (OSV has no
record). Primary GitHub advisory page: NOT_ESTABLISHED (blocked).

URL: https://raw.githubusercontent.com/open-policy-agent/opa/main/CHANGELOG.md (section "## 1.21.3")
Quote: "### Security Fix: Bundle signature verification could be side-stepped ([GHSA-g2pf-6v5v-qcc8](https://github.com/open-policy-agent/opa/security/advisories/GHSA-g2pf-6v5v-qcc8))"
Quote: "An attacker able to alter bundle bytes could supply arbitrary policy and data to an OPA that was configured to verify
bundle signatures."
Quote: "#### Issue 1. Signature verification keyed on `keyid` rather than on the `signing` block"
Quote: "OPA only required a `.signatures.json` file when `signing.keyid` was set, so a bundle stripped of its signature was
accepted if only e.g. `bundles[_].signing` was set instead of `bundles[_].signing.keyid`. Verification now depends on the
presence of a `signing` block, as documented; `keyid` only selects which key to use."
Quote: "#### Issue 2. Unsigned _delta_ bundle downgrade"
Quote: "_Delta_ bundles skipped verification entirely, so an attacker could replace a signed _snapshot_ bundle with an unsigned
_delta_ bundle on the same resource."
Fix: "OPA now rejects them with `delta bundles do not support signature verification`." Opt-out: `bundles[_].signing.allow_unsigned_delta_bundles`.
Credit line: "Reported by Brian Willows (@BrianWillows, Graith Internet, graith.co.uk), authored by @johanfylling."

Date. The changelog headings carry no dates ("## 1.21.3", "## 1.21.4", "## 1.22.4"). The date 2026-10-19 comes from the Go module
proxy: https://proxy.golang.org/github.com/open-policy-agent/opa/@v/v1.21.3.info returns
`{"Version":"v1.21.3","Time":"2026-10-19T21:15:59Z", ... "Ref":"refs/tags/v1.21.3"}`. So 2026-10-19 is the proxy's recorded
time for the v1.21.3 tag (the proxy time is the revision's commit time), not a date printed in the changelog entry. v1.21.4
(Go toolchain rebuild only) is 2026-10-23T13:00:56Z.

OSV. https://api.osv.dev/v1/vulns/GHSA-g2pf-6v5v-qcc8 returns HTTP 404 `{"code":5,"message":"Vulnerability not found"}` (also
tried lower-case). A package query (POST https://api.osv.dev/v1/query, ecosystem Go, package github.com/open-policy-agent/opa)
for versions 1.21.2, 1.21.3, 1.5.0 and 1.22.4 returned zero vulnerabilities. Sanity check: the same query for 0.45.0 returned
four older OPA advisories (GHSA-6m8w-jc87-6cr7, GHSA-c77r-fh37-x2px, GO-2025-3660, GO-2024-3141), so the service was answering.
As of 2026-11-24 OSV does not carry GHSA-g2pf-6v5v-qcc8. The only primary evidence for the advisory ID is the changelog text.
The github.com advisory page is blocked here.

Docs follow-up (current docs, not the changelog): https://www.openpolicyagent.org/docs/management-bundles now says "Any signing block
enables the feature, including an empty one. keyid selects which key to use and is not what enables enforcement." and
"Delta bundles do not support bundle signing. A bundle configured to verify signatures rejects delta bundles with delta
bundles do not support signature verification."

Overstatement check: say "the changelog describes" the issue and cite the GHSA ID from the changelog. Do not say "OSV lists" it.

---

## C14. OPA bundle signing and decision logs

Result: CONFIRMED (all parts). On tamper evidence: the docs say nothing.

### Bundle signing is a JWT whose payload lists per-file hashes
URL: https://www.openpolicyagent.org/docs/management-bundles (section "Signing")
Quote: "a signed bundle is a normal OPA bundle that includes a file named .signatures.json that dictates which files should be
included in the bundle, what their SHA hashes are, and is cryptographically secure."
Quote: "The signatures file is a JSON file with an array of JSON Web Tokens (JWTs) that encapsulate the signatures for the bundle."
Quote: "It has a JSON payload of the following form:" followed by `{"files": [{"name": ".manifest", "hash": "c2131544...", "algorithm": "SHA-256"}, ...]}`
Field table: "files[_].hash string Yes Output of the hashing algorithm applied to the file."
Verification steps: "Verify the JWT signature with the appropriate public key / Verify that the JWT payload and target directory specify the
same set of files / Verify the content of each file by checking the hash recorded in the JWT payload is the same as the hash
generated for that file".
Caveat in the docs: "Sub-commands primarily used in pre-production (such as opa eval, opa test, etc.) do not verify bundle
signatures at this point in time."

### Decision logs record decision_id, bundle revision, input and result
URL: https://www.openpolicyagent.org/docs/management-decision-logs
Quote: "Each event includes the policy that was queried, the input to the query, bundle metadata, and other information that
enables auditing and offline debugging of policy decisions."
Field table: "[_].decision_id string Unique identifier generated for each decision for traceability." ;
"[_].bundles[_].revision string Revision of the bundle at the time of evaluation." ;
"[_].input any Input data provided in the policy query." ; "[_].result any Policy decision returned to the client, e.g., true or false."

### Mask and drop rules are written in policy
Quote: "By default, OPA queries the data.system.log.mask path prior to encoding and uploading decision logs or calling custom
decision log plugins."
Quote: "Drop rules filters all decisions from logging where the rule evaluates to true." with example `package system.log` /
`drop if { input.path == "kafka/allow" ... }`.
Related: events record what was changed ("[_].erased ... Set of JSON Pointers specifying fields in the event that were erased",
"[_].masked ..."), and "OPA will drop events if the rate limit is exceeded." (`max_decisions_per_second`).

### Tamper evidence
Result: NOT_CONFIRMED (that is, the docs make no tamper-evidence claim). I read the decision-logs page in full and also
fetched all 150 documentation pages listed in https://www.openpolicyagent.org/sitemap.xml and searched them for "tamper",
"tamper-evident", "tamper-proof", "append-only", "immutable log" and "hash chain". Matches for "tamper" are only on the
configuration page (a caution about unsigned delta bundles: "can open up for an attacker with bundle location access to inject
tampered bundle data") and the crypto built-ins page (a digest example). Nothing in the decision-logs documentation says
logs are signed, hashed, chained or tamper-evident. The page describes them as "auditing and offline debugging" data.

Overstatement check: none for the claim as worded. "Nothing says the logs are tamper-evident" is correct as an absence
finding against the docs I swept (a search of a fixed page set, not proof about every OPA plugin or ecosystem project).

---

## C15. OPA REST API undefined, built-in errors, non-deterministic built-ins

Result: (a) CONFIRMED, scoped to the v1 Data API. (b) CONFIRMED, with a terminology correction. (c) CORRECTED: the docs name
http.send as non-deterministic; time.now_ns is flagged non-deterministic in the source, not in the docs prose, and the docs do
not "list" built-ins as non-deterministic.

### (a) Undefined document gives HTTP 200 with no `result`
URL: https://www.openpolicyagent.org/docs/rest-api ("Get a Document" `GET /v1/data/{path}` and "Get a Document (with Input)"
`POST /v1/data/{path}`)
Quote: "The server returns 200 if the path refers to an undefined document. In this case, the response will not contain a result property."
Quote: "result - The base or virtual document referred to by the URL path. If the path is undefined, this key will be omitted."
Scope limits on the same page: the v0 webhook endpoint says "If the requested document is missing or undefined, the server will
return 404", and the default-decision query `POST /` says "If the default decision (defaulting to /system/main) is undefined,
the server returns 404." So "the REST API" in general is too broad; it is the /v1/data endpoints.

### (b) Built-in errors become undefined by default
URL: https://www.openpolicyagent.org/docs/policy-language (section "Errors")
Quote: "By default, built-in function calls that encounter runtime errors evaluate to undefined (which can usually be treated as
false) and do not halt policy evaluation."
Quote: "If you wish to disable this behaviour and instead have built-in function call errors treated as exceptions that halt
policy evaluation enable "strict built-in errors" in the caller:" (table: `strict-builtin-errors` query parameter on GET/POST
v1/data; `--strict-builtin-errors` for opa eval; `rego.StrictBuiltinErrors(true)`; "Wasm Not Available").
CLI help: https://www.openpolicyagent.org/docs/cli: "--strict-builtin-errors Treat the first built-in function error encountered as fatal".
Terminology: the setting is "strict built-in errors". The CLI also has a separate `-S/--strict` flag ("Enable compiler strict
mode"), which is about compiler checks, not runtime built-in errors. "Strict mode off by default" is true of both but the
two are different things.

### (c) Non-deterministic built-ins
What the docs say. URL: https://www.openpolicyagent.org/docs/management-decision-logs
Quote: "This size-bounding is necessary, because some non-deterministic builtins (such as http.send) can increase the decision log
event size by a potentially unbounded amount."
Field table: "[_].nd_builtin_cache object Key-value pairs of non-deterministic builtin names, paired with objects specifying the
input/output mappings for each unique invocation of that builtin during policy evaluation. Intended for use in debugging and decision replay."
URL: https://www.openpolicyagent.org/docs/rest-api
Quote: "Note that non-determinstic builtins (like http.send) are not evaluated during PE."
URL: https://www.openpolicyagent.org/docs/extensions
Quote: "Since this built-in could have non-deterministic results, depending on network conditions, the declaration also sets
rego.Function#Nondeterministic to true."

time.now_ns. The docs page https://www.openpolicyagent.org/docs/policy-reference/builtins/time says only: "Multiple calls to
the time.now_ns built-in function within a single policy evaluation query will always return the same value." No docs page that
I fetched (all 150 sitemap pages) calls time.now_ns "non-deterministic". The source does:
https://raw.githubusercontent.com/open-policy-agent/opa/main/v1/ast/builtins.go
Quote: "// Marked non-deterministic because it relies on time directly. var NowNanos = &Builtin{ Name: "time.now_ns", ... Nondeterministic: true,"
Quote: "// Marked non-deterministic because HTTP request results can be non-deterministic. var HTTPSend = &Builtin{ Name: "http.send", ... Nondeterministic: true,"
The same source file also sets `Nondeterministic: true` on rand.intn, uuid.rfc4122, io.jwt.decode_verify, io.jwt.encode_sign,
io.jwt.encode_sign_raw, json.verify_schema, json.match_schema, opa.runtime and net.lookup_ip_addr.

Overstatement check: change "the docs list built-ins as non-deterministic (for example http.send, time.now_ns)" to "the docs call
http.send non-deterministic and describe a non-deterministic-builtin cache for decision logs; the built-in definitions in the
source mark time.now_ns, http.send and others `Nondeterministic: true`". Also note that within one query these calls are
memoised ("will always return the same value"), so non-determinism is across decisions, not within one.

---

## C16. OPA v1.22.4, licence, CNCF Graduated

Result: CONFIRMED (all three), with one note on what "dated" means.

Release. URL: https://proxy.golang.org/github.com/open-policy-agent/opa/@v/v1.22.4.info
Read: `{"Version":"v1.22.4","Time":"2026-11-12T10:00:27Z","Origin":{"VCS":"git","URL":"https://github.com/open-policy-agent/opa",
"Hash":"ba39415db4b3c90cd68942a74b3cc2223ec2b23c","Ref":"refs/tags/v1.22.4"}}`.
https://proxy.golang.org/github.com/open-policy-agent/opa/@latest returned the same v1.22.4 record on 2026-11-24, so it is
the latest Go-module version. The changelog has the entry (https://raw.githubusercontent.com/open-policy-agent/opa/main/CHANGELOG.md):
"## 1.22.4 ... This is a fix release for a vulnerability (CVE-2026-97054) in Go's HTTP/1 server" and
"Note that our security guidance includes not running OPA with its interfaces exposed to adversarial actors, like the public
internet." The changelog entry has no date; 2026-11-12 is the proxy's recorded time for the tag (the revision's commit time),
which may differ from a GitHub release-publication timestamp. v1.22.3 is 2026-11-10T12:36:50Z.

Licence. URL: https://raw.githubusercontent.com/open-policy-agent/opa/main/LICENSE
Quote: "Apache License Version 2.0, January 2004" and "Licensed under the Apache License, Version 2.0 (the "License")".

CNCF. URL: https://www.cncf.io/projects/open-policy-agent-opa/
Quote: "Open Policy Agent (OPA) was accepted to CNCF on March 29, 2018, moved to the Incubating maturity level on April 2, 2019,
and then moved to the Graduated maturity level on January 29, 2021."
(The shorter path https://www.cncf.io/projects/opa/ returns 404; the working page is open-policy-agent-opa.)

Overstatement check: none on content. Use "tagged 2026-11-12 per the Go module proxy" rather than "released 2026-11-12 per the
changelog".

---

## Not reached or not read

- GitHub advisory page for GHSA-g2pf-6v5v-qcc8 (github.com blocked). Evidence for it is the OPA changelog only.
- GitHub release pages for OPA (blocked); release dates come from proxy.golang.org, which records tag commit time.
