# Validation brief: VAL-ALLOWLIST (the router allowlist schema and proposed roster)

**Board ticket:** VAL-ALLOWLIST. **Commit:** `28b28372ed7d1a0cc71ac8c7f1632cb1b7deed0c`. **Seat:** Codex. **Source:** roadmap v1.1 section 7 (BLK-EYE-02), and The Eye's decision EYE-02 option A of 2026-11-23 (`docs/decision-packets/EYE-02.md`).

`proposals/router-allowlist/` is an inert proposal with `activation_authority: NONE`. It drafts `router/allowlist.json`, the roster the router may dispatch to. It contains a schema, the proposed version-1 roster, and a verifier. The roster is OpenAI, Anthropic and Google, with no VPC and a quorum of 2. Every lab is `PENDING_ATTESTATION` until The Eye supplies its zero-retention agreement reference and model ids. Since EYE-D-SCH5 R1 C, it also holds `task_domains`, the list of domains route policies may name. The proposal leaves the list empty for The Eye to fill in. The rules and the open choices AL1 to AL8 are in its README. **This brief replaces the one written for `7f82fe8`.**

## Start here

```sh
git clone https://github.com/dsmcewan/Seraphim && cd Seraphim
git checkout --detach 28b28372ed7d1a0cc71ac8c7f1632cb1b7deed0c
env -u NODE_PATH npm ci --ignore-scripts
```

Before testing anything, check the files below against these SHA-256 digests (`sha256sum <files>`). If any differs, stop and report the mismatch: you are not testing what this brief describes.

| File | SHA-256 |
|---|---|
| `proposals/router-allowlist/router_allowlist.v1.json` | `fd8f5183eadcbc351b1af63780bdfe3c79f7019a43967fc798fa196a59d851fb` |
| `proposals/router-allowlist/allowlist.proposed.json` | `5e66ebb60560f6552104308776194454aee538d76e55f9626b0bb935ee2de054` |
| `proposals/router-allowlist/allowlist.mjs` | `d971326d24ce56faf437ee4975f487ea12dbc326a58e7c1c3b6700c1071a07b9` |
| `proposals/router-allowlist/README.md` | `fa1c4adebb7529644fe912682835e6b613d7b79fe0618da50eb6da52967b2b7a` |
| `tests/router-allowlist.test.mjs` | `3d937b383b86bf007ee506dce753ba694d8777cebce8cfa479187eb075edb5fd` |
| `tests/lib/mini-schema.mjs` (shared) | `7dfa6eda4fb63d35ab4eadc8d782a8d464c426206f39a908a99a5b872d6c254c` |
| `schemas/drafts/signed-bytes.mjs` (shared) | `81000277bde5546a651dfc475e24e71f39efafaaeb157f7c658f00e2936b45c5` |
| `tests/cross/jsonschema_check.py` (shared) | `80a30b70eff6140826be43e651a8f34971dc1d4d304ce62b24a89d9026f9b413` |

**Builder's own run here (Node 22.23.5, Python jsonschema 4.26.0):**
- `node --test tests/router-allowlist.test.mjs` gives 9/9.
- Sixteen deliberate breaks of the verifier and schema each turned it red.
- Ten more breaks of the part 2 rules each turned the schema or allowlist tests red.
- The full `npm test` gives 185/185.

This is not a validation.

## What to test

1. **EYE-02 A as decided.** The proposed roster is exactly OpenAI, Anthropic and Google, with:
   - no VPC entry;
   - a quorum of 2, with the challenger and lineage rules fixed `true`;
   - zero retention required of every vendor and attested only by `THE_EYE`;
   - no agreement reference or model id filled in by a seat.

   Does anything in it go beyond what The Eye decided?
2. **Nothing can widen dispatch.** On your own inputs, try to get a roster through `verifyAllowlist` that would let the router send work somewhere The Eye didn't approve. For example:
   - a non-HTTPS or credential-bearing URL;
   - a URL with path traversal (a `..` segment was a real gap, found and fixed);
   - a host outside a lower-case DNS name;
   - an `APPROVED` lab with no agreement;
   - a lab listed twice;
   - a VPC entry with an endpoint;
   - a signed roster below its quorum.
3. **Quorum counting.** Each approved frontier lab counts once. Each distinct lineage of approved VPC checkpoints counts once. Pending and suspended labs don't count. Is there a roster that meets the count while giving fewer real independent reviewers than the quorum says?
4. **Signature.** `verifySignature` accepts only the EYE-D-SIGBYTES B bytes under this schema's `$id`, with the matching key. It must refuse:
   - a signature over any other schema's prefix;
   - one over the bare canonical bytes;
   - any edit after signing.
5. **Amendments.** `verifyAmendment` must refuse each of these:
   - a version that doesn't chain to the exact signed predecessor, including when the predecessor was re-signed;
   - a skipped version;
   - a changed roster id;
   - an issue time that isn't later.

   Say whether chaining by digest alone is enough, or whether the chain needs an external anchor, as the gate's log does.
6. **Cross-implementation agreement.** Node and Python jsonschema reach the same verdict on every schema case, including line endings at every depth (array items and `allOf`/`if`/`then` branches). The lookahead in the `base_url` pattern is the newest construct, so test it in both.
7. **`task_domains`.** It uses SCH-5's grammar, with each domain listed once. An empty list is a blocker to signing, not an error. Checking a policy's domain against the list is the router's job (AL8). Is that the right place for it?
8. **Open choices AL1 to AL8.** Are they complete? In particular, is **AL6** stated honestly? AL6 says the Google endpoint, Vertex AI rather than the Gemini API, is an assumption that depends on which service the zero-retention agreement covers.

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output, so the result can be cited later.

## Ground rules

- Claude built this. Claude does not validate it.
- Keep your held-out tests private: send their SHA-256 and length, not their content.
- A validation is not acceptance. Acceptance needs the gate, The Eye's signed decision, and the independent reviews.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
