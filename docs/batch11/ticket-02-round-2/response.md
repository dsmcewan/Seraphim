### Summary of Changes File by File

- [`proposals/router-allowlist/router_allowlist.v1.json`](file:///home/user/Seraphim/proposals/router-allowlist/router_allowlist.v1.json): Added pattern constraint `^[\\s\\S]*\\S[\\s\\S]*(?![\\s\\S])` on `agreement_ref` to refuse whitespace-only strings.
- [`proposals/router-allowlist/allowlist.mjs`](file:///home/user/Seraphim/proposals/router-allowlist/allowlist.mjs):
  - In `urlRefusal`: Added checks refusing port 0 (`x.port === "0"`) while allowing ports 1 to 65535, and refusing destination hostnames exceeding 253 characters (`x.hostname.length > 253`).
  - In `verifyAllowlist`: Added rejection of whitespace-only `agreement_ref` on `APPROVED` labs, and enforced EYE-D-AL3 option A refusing two approved labs sharing a destination host (comparing parsed, lower-cased hostnames).
  - In `verifySignature`: Enforced that `eye_sig_ed25519` must be exactly 128 lower-case hex characters (`/^[0-9a-f]{128}$/`), refusing trailing spaces, leading spaces, or invalid casing.
  - In `verifyAmendment`: Implemented EYE-D-AL1 option A predecessor verification under The Eye's key and support for validating unbroken version chains back to version 1. Updated CLI call to pass `--pubkey` into `verifyAmendment`.
- [`proposals/router-allowlist/README.md`](file:///home/user/Seraphim/proposals/router-allowlist/README.md): Documented EYE-D-AL1 and EYE-D-AL3 decisions and updated "The rules" table with the new verifier and schema constraints.
- [`tests/router-allowlist.test.mjs`](file:///home/user/Seraphim/tests/router-allowlist.test.mjs): Added unit tests for each of the six specified cases; isolated the `url` helper test to prevent false cross-lab host collisions; marked the AL1 rollback test skipped with reason `NOT_ESTABLISHED`.

---

### Commands Executed and Exit Codes

1. `node --test tests/router-allowlist.test.mjs`
   - Exit code: `1`
   - Confirmed all six new tests were red for reasons in the code under test before applying fixes.
2. `node --test tests/router-allowlist.test.mjs`
   - Exit code: `0`
   - 15 passing, 1 skipped (NOT_ESTABLISHED), 0 failing.
3. `git checkout -b batch11/ALLOWLIST-FIX-V1 && git add proposals/router-allowlist/router_allowlist.v1.json proposals/router-allowlist/allowlist.mjs proposals/router-allowlist/README.md tests/router-allowlist.test.mjs && git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Fix router allowlist verifier and schema for AL1 and AL3'`
   - Exit code: `0`
   - Created commit `270d800242b5cc62fbf570be507981d37cdf0b51` on branch `batch11/ALLOWLIST-FIX-V1`.
4. `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets ALLOWLIST-FIX-V1 --files proposals/router-allowlist/router_allowlist.v1.json,proposals/router-allowlist/allowlist.mjs,proposals/router-allowlist/README.md,tests/router-allowlist.test.mjs --lab GOOGLE`
   - Exit code: `0`
   - Generated completion packet JSON.

---

### Requirement Status and Evidence

- **Whitespace agreement_ref refused**: `MET` — Schema pattern `^[\\s\\S]*\\S[\\s\\S]*(?![\\s\\S])` and `verifyAllowlist` reject whitespace-only `agreement_ref`. Confirmed by test `an approved lab's agreement_ref of only spaces is refused`.
- **verifySignature lower-case 128-hex check**: `MET` — `verifySignature` checks `/^[0-9a-f]{128}$/.test(doc.eye_sig_ed25519)`. Confirmed by test `verifySignature refuses a signature that is not exactly 128 lower-case hex, including one with a trailing space`.
- **Port 0 refused, ports 1-65535 pass, host > 253 refused**: `MET` — `urlRefusal` checks `x.port === "0"` and `x.hostname.length > 253`. Confirmed by test `an endpoint on port 0 is refused, ports 1 to 65535 pass, and a host longer than 253 characters is refused`.
- **AL1 A verifyAmendment predecessor and chain verification**: `MET` — `verifyAmendment` checks `verifySignature(prev, publicKeyHex)` and validates full version chains back to version 1. Confirmed by test `AL1 A: verifyAmendment refuses a version whose predecessor does not carry a signature that verifies under The Eye's key, and a chain is accepted only if every link back to the first signed version verifies`.
- **AL1 A gate log append & rollback**: `NOT_ESTABLISHED` — Per dispatch note instructions: `gate.mjs` only accepts git directory trees and `seraphim.acceptance.decision/v1` records; it cannot be imported or used for allowlist heads without touching files outside the four write-cone files. Reported as `NOT_ESTABLISHED`.
- **AL3 A shared destination host refused across approved labs**: `MET` — `verifyAllowlist` checks parsed lower-case hostnames across approved labs and rejects duplicates. Confirmed by test `AL3 A: two approved labs whose endpoints share a destination host are refused, comparing the parsed, lower-cased host`.

---

### Unverified Items

- Lineage evidence for local checkpoints (AL5): remains unchecked per ticket design.
- Which Google service the agreement covers (AL6): pending confirmation by The Eye.
- Full repository test suites (outside write cone; deferred to host execution).

---

### Completion Packet

```json
{
  "commit_sha": "270d800242b5cc62fbf570be507981d37cdf0b51",
  "tree_sha256": "33f8b50b5a1d65d362425538b8adf4a3658a2a013da4d6d9d4c8b54d83abc75c",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "proposals/router-allowlist/README.md": "sha256:afa280060426ba182e3b9247e597541153fc3d66a4f979ea87dbc86d9bac8193",
    "proposals/router-allowlist/allowlist.mjs": "sha256:ad8a791a73051c3afec2b9735021aa6f6977f1aad2b776e285749232db011ae9",
    "proposals/router-allowlist/router_allowlist.v1.json": "sha256:006ecc7b62be3acece379682b4754e9b173d255580bbd56a0518792e1cfc80ca",
    "tests/router-allowlist.test.mjs": "sha256:8b0c32267b7fe072acd1f234d8e618b1eb8cdf6129a83065bc4c27f1dedcb518"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "ALLOWLIST-FIX-V1"
  ]
}
```

---

### Notice

**FLAG:** VAL-ALLOWLIST's brief needs re-pinning to fix commit `270d800242b5cc62fbf570be507981d37cdf0b51`.