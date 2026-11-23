# Roster amendment: adding xAI (draft)

```
activation_authority: NONE
```

The Eye's Final Decision **EYE-D-THIRD-LAB** (2026-11-23): the schema review's third non-authoring lab is **xAI**, added to the router allowlist by signed amendment. The three-lab floor holds: OpenAI, Google and xAI review, and Anthropic, which wrote the drafts, does not. Board ticket **ROSTER-XAI**.

This is a draft by the Claude seat. Only The Eye attests the lab, signs the amendment and installs it. Nothing here holds a key, signs anything or dispatches anything; the router (W1-C1) does not exist yet.

## Files

| File | What it is |
|---|---|
| `xai.lab.json` | The lab entry the amendment adds |
| `../amend.mjs` | Builds the next roster version from an Eye-signed previous version and the entries to add |
| `../../../tests/router-allowlist-amend.test.mjs` | The tests |

Version 1 (`../allowlist.proposed.json`) and its verifier (`../allowlist.mjs`) are unchanged: they are what Codex validates under VAL-ALLOWLIST.

## The entry

| Field | Value | Why |
|---|---|---|
| `provider_lab` | `XAI` | Already a lab value in every schema draft and in the allowlist schema, so no schema changes. |
| `status` | `PENDING_ATTESTATION` | Only The Eye sets `APPROVED`. A pending lab counts toward no quorum, and the router dispatches nothing to it. |
| `endpoints` | `xai-api`, `https://api.x.ai/v1` | xAI's documented API base URL (checked 2026-11-23; sources below). It passes the verifier's parsed-URL rule. |
| `model_ids` | empty | Which Grok models are approved is The Eye's to list, as for the other three labs. |
| `zero_retention` | required, agreement `null`, attested by `THE_EYE` | No seat can verify a contract. The schema refuses `APPROVED` without an agreement reference. |

## What xAI's documentation says, as of 2026-11-23

Read from xAI's own pages; The Eye should confirm the current terms with xAI before attesting.

- **Endpoint.** The documentation uses `https://api.x.ai/v1` throughout, and its quickstart points the OpenAI SDKs at it. A separate US regional endpoint, `https://us.api.x.ai/v1`, keeps request handling and inference in the United States, at a 10% premium on token usage, per the Regional endpoints page and the Grok 4.7 guide. It is not in this draft; under AL3 a regional endpoint would be its own entry, The Eye's choice.
- **Zero data retention** is a team-level setting that applies to every request a team makes, whatever the endpoint (the Regional endpoints FAQ; the Enterprise deployments page says the same of Grok Build). Three further points rest on the enterprise terms, which could not be kept, and are NOT_ESTABLISHED until a copy is: that it is a setting a team admin enables in the Console; that xAI says it retains no user content after processing; and that the terms put the burden on the customer (personal data only through the ZDR-enabled API, anything else a material breach).
- **Caveats for the router (W1-C1).**
  - The regional guarantee does not cover Files, Collections, server-side tools, or the network path to xAI.
  - Under ZDR, chaining by `previous_response_id` in WebSocket mode works on the same open WebSocket connection, from the connection's memory. A response no longer in memory, after a reconnect or an eviction, can't be read back, and the turn fails (`previous_response_not_found`); the router must then resend the full context.
- **Name.** Some pages name the company "SpaceXSI". The API host and the documentation site are still `x.ai`. The lab value stays `XAI`.

Sources: [Quickstart](https://docs.x.ai/developers/quickstart), [Regional endpoints](https://docs.x.ai/developers/advanced-api-usage/regions), [Grok 4.7 guide](https://docs.x.ai/developers/grok-4-7), [Enterprise deployments](https://docs.x.ai/build/enterprise), [Enterprise terms](https://x.ai/legal/terms-of-service-enterprise), [WebSocket mode](https://docs.x.ai/developers/advanced-api-usage/websocket-mode), [Console changelog](https://x.ai/api/changelog). What each page said, as read on 2026-11-23, is kept in [xai-sources-2026-11-23.json](xai-sources-2026-11-23.json): its SHA-256 and the passages relied on. The enterprise terms and the changelog could not be kept; that record says why.

## The Eye's steps

1. **Key ceremony** (EYE-03): The Eye's root Ed25519 key, off-host.
2. **Sign version 1** (EYE-02-SIGN, after Codex validates it under VAL-ALLOWLIST): OpenAI, Anthropic and Google, each attested.
3. **Build version 2** from the signed version 1:
   ```sh
   node proposals/router-allowlist/amend.mjs SIGNED_V1.json \
     --add proposals/router-allowlist/amendments/xai.lab.json \
     --issued ISSUE_TIME_EPOCH --pubkey EYE_PUBLIC_KEY_HEX --out V2.json
   ```
   This refuses an unsigned version 1, a signature that does not verify against the key, a lab already on the roster, and an issue time that is not later. Version 2 carries the three labs unchanged, then xAI, with `supersedes_sha256` set to the full digest of the signed version 1.
4. **Attest xAI** in `V2.json`: set `status` to `APPROVED`, `zero_retention.agreement_ref` to the ZDR agreement, and `model_ids` to the approved Grok models.
5. **Check:** `node proposals/router-allowlist/allowlist.mjs check V2.json --previous SIGNED_V1.json` must report no errors and no blockers.
6. **Sign version 2** under EYE-D-SIGBYTES B, as for version 1, and install it as `router/allowlist.json`.
7. **Add the xAI key** in the environment's settings, for the credential proxy, never in a file or a chat.

Then REVIEW-3LAB-SCH can run with OpenAI, Google and xAI. Google's seat also needs its Gemini key (COORD-CARBON).

## Tests

`tests/router-allowlist-amend.test.mjs` has 5 tests, all with test keys only. They cover:
- the entry as drafted;
- version 2 built from a signed version 1, carrying the three labs unchanged and chaining to version 1's full digest;
- version 2 attested and signed, after which xAI counts as a fourth approved lab and the chain verifies, while an edited version 1 breaks it;
- every refusal;
- the CLI, end to end, with `allowlist.mjs check --previous` accepting its output.

Eight deliberate breaks of `amend.mjs` each turned them red: accepting an unsigned or wrongly signed previous version, skipping the lab-present check, chaining to the unsigned bytes, dropping the final verification, putting the new lab first, carrying the old signature, and skipping the issue-time check.
