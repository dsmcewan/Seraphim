# VAL-ALLOWLIST validation report · Codex

Tested detached commit `947b5d139ecca9e1c4a7c289735be4118542a9dc`. All eight file hashes matched the brief. The allowlist and Ajv suites passed **12/12**, with no skips. The private corpus compared **247 schema cases** and found **one Node/Python disagreement**. No tracked files changed.

I used Node 22.23.4 and Python jsonschema 4.26.0, with in-process Node test isolation and file-backed subprocess I/O to accommodate the sandbox. URL checks were offline. This report records validation findings. Acceptance still requires the gate, The Eye’s signed decision, and independent reviews.

## Verdicts

| # | Verdict | Finding and reproduction |
|---|---|---|
| 1. EYE-02 A | **PASS** | The proposal contains exactly OpenAI, Anthropic and Google, with no VPC, quorum 2, and both challenger and lineage flags fixed `true`. All labs are pending, require zero retention, name `THE_EYE` as attestor, and leave agreements and model IDs blank. The concrete endpoint URLs go beyond the packet as draft choices. The unsigned proposal leaves their approval to The Eye. |
| 2. Dispatch constraints | **FAIL** | The listed malformed URLs, duplicate lab, VPC with an endpoint, null agreement on an approved lab, and signed roster below quorum were refused. Set an approved lab’s `agreement_ref` to a single space and `verifyAllowlist` returns no errors. It also accepts two approved frontier lab entries with distinct endpoint IDs that share the same fictional destination. The verifier checks URL syntax and declared lab labels. Provider ownership and contract coverage depend on The Eye’s review. |
| 3. Quorum counting | **FAIL** | The set arithmetic works, including exclusion of pending and suspended labs. In a signed VPC-only fixture with quorum 2, give two checkpoints distinct IDs and weight digests, and declare the same base weights in both evidence fields. With one shared lineage label the roster is refused. Change only the second lineage label and re-sign, and the verifier counts two units. AL5 discloses that lineage evidence is unchecked. Actual reviewer independence depends on that attestation and dispatch-time enforcement. |
| 4. Signature | **FAIL** | The expected signature verified. A different key, another schema prefix, bare canonical bytes, and a signed-body edit were refused. Appending a space to the signature hex still yields `true` from standalone `verifySignature`, although the schema rejects it. Separately, place a lone UTF-16 surrogate in an agreement reference and sign with the shared canonicalizer. Both the roster and signature checks accept it, although RFC 8785 requires rejecting lone surrogates. |
| 5. Amendments | **FAIL** | A changed predecessor digest, a predecessor re-signed with a different key, a skipped version, a changed roster ID, and equal or earlier issue times were all refused. However, use an unsigned version 1 as `prev` and sign a version 2 that references its full digest. `verifyAmendment` returns no errors. The digest binds a link to the supplied predecessor. The chain also needs verified signatures and an independently trusted current head, as the gate log does, to detect rollback or a competing history. |
| 6. Cross-implementation agreement | **FAIL** | Node and Python agreed on the tested line endings across patterned fields, nested array items and conditional cases, and on the `base_url` lookahead cases. They disagreed when an endpoint had an extra JSON string property named `toString`. Node’s checker accepted it and Python rejected it under `additionalProperties: false`. The Node property lookup sees an inherited property on the schema’s `properties` object. |
| 7. `task_domains` | **PASS** | The item grammar and length limit match SCH-5. Duplicates are refused. An empty list passes document validation and appears in `blockersToSign`. That blocker is advisory, so even a correctly signed empty-list fixture validates. The router is the right place to check policy membership against the active signed roster. Runtime enforcement remains unverified. |
| 8. Parsed URLs | **FAIL** | None of the tested URLs passed both checks and parsed to a different host. Unicode spellings, trailing dots, percent-encoded hosts, IP literals and alternate IPv4 spellings were refused. A valid punycode spelling stayed unchanged. Both checks accept a fictional HTTPS endpoint on explicit port `0`, and a host made of four 63-character labels, which exceeds DNS’s 253-character textual limit without a trailing dot. Refusing IP literals is appropriate for this roster. DNS resolution and redirect behavior were outside the offline test. |
| 9. AL1–AL9 | **FAIL** | AL6 is candid. Vertex AI is a draft assumption, and The Eye must confirm which Google service the agreement covers. The choices are incomplete. AL1 omits how the router authenticates the active predecessor and anchors the current head, as the unsigned-predecessor fixture demonstrates. AL3 leaves provider-to-endpoint binding implicit, as the shared-destination fixture demonstrates. AL4 and AL5 explicitly leave checkpoint hashing and lineage evidence unresolved. |

## File hashes read from disk

| File | SHA-256 |
|---|---|
| `proposals/router-allowlist/router_allowlist.v1.json` | `fd8f5183eadcbc351b1af63780bdfe3c79f7019a43967fc798fa196a59d851fb` |
| `proposals/router-allowlist/allowlist.proposed.json` | `5e66ebb60560f6552104308776194454aee538d76e55f9626b0bb935ee2de054` |
| `proposals/router-allowlist/allowlist.mjs` | `04b9e22cfb40f8632d0be6802def089cbc725bc53fdaafbb256c260f1862ee51` |
| `proposals/router-allowlist/README.md` | `42c036056967a9cc4dcc38453ef6d1f249bdd6f044797dc8876d0d989b0f3e0c` |
| `tests/router-allowlist.test.mjs` | `afc306c0816f8b07e733993e7f5580343b2f2df5c6cabc91da46fd28469a6fff` |
| `tests/lib/mini-schema.mjs` | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `schemas/drafts/signed-bytes.mjs` | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `tests/cross/jsonschema_check.py` | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |

## Run evidence

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| Raw run output | 4,653 | `9dafd0a28a1f43f68ded65d8bf54573db19c8faea6a29459b44bd9024f6c9aaa` |
| Private held-out test script | 10,771 | `26ffe2e7de5cafb7b3165d1ae2aee623ac81fd9004956ed84801fe4acc759b04` |
| Private generated schema corpus | 326,580 | `ae22c5c2fe59e0f847276919053cb9a3160578452f52ea22164a8c9931e18533` |