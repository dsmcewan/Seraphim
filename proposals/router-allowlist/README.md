# The router allowlist (proposal)

```
activation_authority: NONE
```

This is the draft of `router/allowlist.json`: the multi-lab provider roster the router may dispatch to (roadmap v1.1 section 7, BLK-EYE-02). It follows The Eye's decision **EYE-02 option A** of 2026-11-23 ([packet](../../docs/decision-packets/EYE-02.md)).

`router/allowlist.json` is in The Eye's write-cone and in the control plane, so this directory is a proposal by the Claude seat (board ticket ALLOWLIST-DRAFT). Only The Eye fills it in, signs it and installs it. Codex validates it (VAL-ALLOWLIST). The schema is not one of v1.1's five frozen schemas, so it sits here rather than in `schemas/drafts/`. It does reuse their checker and their signed bytes.

## Files

| File | What it is |
|---|---|
| `router_allowlist.v1.json` | The schema (Draft 2020-12) |
| `allowlist.proposed.json` | The proposed initial roster: version 1, unsigned |
| `allowlist.mjs` | The verifier and a CLI |
| `../../tests/router-allowlist.test.mjs` | The tests |

```sh
node proposals/router-allowlist/allowlist.mjs check proposals/router-allowlist/allowlist.proposed.json
node proposals/router-allowlist/allowlist.mjs check FILE --pubkey EYE_PUBLIC_KEY_HEX [--previous PREVIOUS_VERSION]
```

`check` prints:
- whether the document is valid;
- whether it is signed;
- its SHA-256, which is what an amendment chains to;
- the approved labs and lineages the quorum counts;
- every error;
- `blockers_to_sign`: what still stands between the document and The Eye's signature.

## The proposed roster

- **Labs:** OpenAI, Anthropic and Google. No xAI. No VPC, because no checkpoint exists to pin.
- **Quorum:**
  - a build plus its review needs 2 distinct labs;
  - the challenger's lab differs from the builder's;
  - inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct (EYE-D-SCH5 A).
- **Status:** every lab is `PENDING_ATTESTATION`. Two things are The Eye's, and no seat fills them in:
  - each vendor's **zero-data-retention agreement reference**, because no seat can verify a contract;
  - the **approved model ids** on each endpoint.
- **Before signing:** The Eye sets each lab to `APPROVED` and sets `issued_ts_epoch` to the time of issue. Until then the router dispatches to nothing.

- **Task domains:** `task_domains` lists the domains route policies may name (EYE-D-SCH5 R1 C). The proposal leaves it empty, because which domains are in use is The Eye's to say.

Today `check` gives five blockers: one per lab, the empty domain list, and the quorum (0 of 2 approved).

## The rules

| Rule | Where it is enforced |
|---|---|
| Only `https://` with a lower-case host. No user info, query, fragment, or `.` or `..` path segment. | Schema |
| A frontier lab has endpoints and no checkpoints. `LOCAL_VPC` has checkpoints and no endpoints. | Schema |
| `APPROVED` needs a zero-retention agreement reference (cannot be whitespace only). A frontier lab also needs at least one model id; `LOCAL_VPC` needs at least one checkpoint. | Schema & Verifier |
| Zero retention is always required, and always attested by `THE_EYE`. | Schema |
| The quorum is at least 2, and the challenger and lineage rules are fixed `true`. | Schema |
| `task_domains` uses SCH-5's domain grammar (lower case, 2 to 4 dot-separated parts), with each domain listed once. | Schema |
| Each `base_url` agrees with the platform's URL parser: it parses, its parsed form is its own text, its host is a DNS name (at most 253 characters), not an IP address, and port 0 is refused (ports 1 to 65535 pass). The pattern alone admits `0x7f.0.0.1` and `127.1` (both parse as `127.0.0.1`), `010.010.010.010` (parses as `8.8.8.8`) and ports that can't exist. | Verifier |
| Each approved lab has its own distinct destination host (parsed, lower-cased); two approved labs sharing a destination host are refused (EYE-D-AL3 option A). | Verifier |
| Each lab appears once. Endpoint ids, checkpoint ids and weight digests are each unique across the roster. | Verifier |
| `supersedes_sha256` is `null` exactly on version 1. | Verifier |
| A **signed** roster meets its quorum. Each approved frontier lab counts once, and each distinct lineage of an approved VPC checkpoint counts once. Pending and suspended labs don't count. | Verifier |
| The signature is Ed25519 over the EYE-D-SIGBYTES B bytes (`seraphim-sig-v1`, then this schema's `$id`, then JCS without `eye_sig_ed25519`), exactly 128 lower-case hex characters. | Verifier |
| An amendment keeps the roster id, adds 1 to the version, is issued later, sets `supersedes_sha256` to the previous signed version's full digest, signature included, and verifies that the predecessor and chain verify under The Eye's key (EYE-D-AL1 option A). | Verifier (`--previous`) |

**Tests:** 9 of 9 pass, including the Python jsonschema cross-check. Sixteen deliberate breaks of the verifier and schema each turned them red. Writing the tests found one real gap: the URL path pattern first admitted a `..` segment. It is fixed, and those cases are now tested.

## Open choices and decisions for The Eye

| # | Question | Decision / Draft choice |
|---|---|---|
| AL1 | How amendments chain | **Decided (EYE-D-AL1 option A, 2026-11-23):** The router trusts only an unbroken chain of roster versions, each signed with The Eye's key, back to the first version The Eye signs. It refuses any version whose predecessor does not verify, and records each accepted head in the gate's hash-chained log, so a rollback or a rival history is visible. |
| AL2 | Withdrawing a lab | `SUSPENDED` keeps the entry, and the router never dispatches to it. Removing the entry also works. Either way it takes a signed amendment. |
| AL3 | What an endpoint is | **Decided (EYE-D-AL3 option A, 2026-11-23):** Each approved lab has its own destination host; the verifier refuses two approved labs on one host, so the quorum counts distinct providers. A shared platform can be added later only by a signed amendment. |
| AL4 | What `weights_sha256` hashes | Not defined: one file, or a manifest of shards. It has to be fixed before the first VPC checkpoint is pinned. |
| AL5 | What establishes a lineage | Free text (`lineage_evidence`), declared by The Eye. Nothing checks it. |
| AL6 | **Google's endpoint** | Proposed as Vertex AI (`aiplatform.googleapis.com`) rather than the Gemini API (`generativelanguage.googleapis.com`). **This is an assumption.** The endpoint must be the one the zero-retention agreement covers, and only The Eye knows which service the agreement is for. The same goes for OpenAI's and Anthropic's endpoints. |
| AL7 | Spend and budget | Not in this file. Per-step caps are in the route policy (SCH-5), in millionths of a US dollar (EYE-D-SCH5 R3 A), and the budget is in COORD-LIVE-ROUTING. |
| AL9 | IP addresses as endpoints | Refused: a roster endpoint is a DNS name. A VPC appliance reached by private address would need this relaxed, by The Eye. |
| AL8 | Checking a policy's domain against this list | That is a check across two records, which the router makes when it loads a policy (W1-C1). This verifier checks only the list itself: the SCH-5 grammar, with each domain listed once. |

The parsed-URL rule came from the builder team's reflection experiment `ownership/parsed-url` (2026-11-23), kept because it found those gaps.

## What this does not do

- It doesn't sign anything. The Eye's key comes from the key ceremony (EYE-03), and signing is board ticket EYE-02-SIGN.
- It doesn't install `router/allowlist.json`, and nothing loads it yet. The router is W1-C1.
- It holds no API keys. Keys belong to the credential-brokering proxy, not to this file or any seat.
