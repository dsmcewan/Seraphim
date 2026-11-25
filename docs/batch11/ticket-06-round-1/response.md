### Summary of Changes

1. [tests/eye-sign-bytes.test.mjs](file:///home/user/Seraphim/tests/eye-sign-bytes.test.mjs)
   - Created the test file containing the three acceptance tests:
     - **Test (a)**: Verified that the bytes written by `allowlist.mjs bytes` and `gate.mjs bytes` (for both decision and checkpoint records) equal `signedBytes(schema, record)` exactly.
     - **Test (b)**: Verified that an Ed25519 signature generated with `openssl pkeyutl -rawin -sign` over those bytes passes `allowlist.mjs check` and [`verifyDecision`](file:///home/user/Seraphim/proposals/acceptance-gate/gate.mjs#L112-L127), while a signature generated over bytes lacking the domain line fails.
     - **Test (c)**: Verified that schema-invalid records passed to `allowlist.mjs bytes` and `gate.mjs bytes` (both decision and checkpoint) are refused with nonzero exit codes and that no output file is created.

2. [proposals/router-allowlist/allowlist.mjs](file:///home/user/Seraphim/proposals/router-allowlist/allowlist.mjs)
   - Added `writeFileSync` import from `node:fs`.
   - Added `bytes` CLI command handling in `main`: validates the allowlist against the schema using [`verifyAllowlist`](file:///home/user/Seraphim/proposals/router-allowlist/allowlist.mjs#L54-L71), and on success writes [`signedBytes(SCHEMA, doc)`](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs#L18-L26) to the specified output file and exits 0; on validation failure, writes nothing, prints error details to stderr, and exits 1.

3. [proposals/acceptance-gate/gate.mjs](file:///home/user/Seraphim/proposals/acceptance-gate/gate.mjs)
   - Added `writeFileSync` import from `node:fs`.
   - Implemented [`validateDecisionRecord(decision)`](file:///home/user/Seraphim/proposals/acceptance-gate/gate.mjs#L262-L277) and [`validateCheckpointRecord(cp)`](file:///home/user/Seraphim/proposals/acceptance-gate/gate.mjs#L279-L290) to validate decision and checkpoint record shapes against their respective schemas prior to signing.
   - Added `bytes` CLI command handling in `main`: supports `--decision FILE` and `--checkpoint FILE` (as well as positional arguments and schema detection), validates the record, writes [`signedBytes(rec)`](file:///home/user/Seraphim/proposals/acceptance-gate/gate.mjs#L73-L77) or [`checkpointSignedBytes(rec)`](file:///home/user/Seraphim/proposals/acceptance-gate/gate.mjs#L150-L154) to the output file on success, and on validation failure catches `Refusal`, writes nothing, and exits 1.

---

### Commands Executed

1. `node --test tests/eye-sign-bytes.test.mjs`
   - Exit code: 1 (Failing as expected before implementation: `acceptance (a)` and `acceptance (b)` failed because `bytes` command did not exist).
2. `node --test tests/eye-sign-bytes.test.mjs`
   - Exit code: 0 (3/3 tests passed after implementing the `bytes` command in both files).
3. `node --test tests/router-allowlist.test.mjs tests/acceptance-gate.test.mjs tests/eye-sign-bytes.test.mjs`
   - Exit code: 0 (27/27 tests passed across all three suites).
4. `git checkout -b batch11/EYE-SIGN-BYTES && git add -- proposals/router-allowlist/allowlist.mjs proposals/acceptance-gate/gate.mjs tests/eye-sign-bytes.test.mjs && git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add a bytes command that writes the exact bytes The Eye signs' && node --test tests/eye-sign-bytes.test.mjs`
   - Exit code: 0 (Committed commit `468b372968ba4456ffb249b8ae05b3be9871089e` on branch `batch11/EYE-SIGN-BYTES`; 3/3 tests passed).
5. `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets EYE-SIGN-BYTES --files proposals/router-allowlist/allowlist.mjs,proposals/acceptance-gate/gate.mjs,tests/eye-sign-bytes.test.mjs --lab GOOGLE`
   - Exit code: 0.
6. `git status --porcelain`
   - Exit code: 0 (No modified tracked files; working tree clean).
7. `git diff HEAD`
   - Exit code: 0 (No diff against HEAD).
8. `node -e 'import("./tests/eye-sign-bytes.test.mjs").then(m => console.log("SIGNER:", m.SIGNER_NAME))'`
   - Exit code: 0 (Reported `SIGNER: openssl pkeyutl -rawin -sign`).

---

### Signer Used

The test verified that `openssl` is present on the `PATH` and executed:
- **Signer**: `openssl pkeyutl -rawin -sign`

---

### Completion Packet

```json
{
  "commit_sha": "468b372968ba4456ffb249b8ae05b3be9871089e",
  "tree_sha256": "dc963691160c3128c81a3f5a37844d31eada700255b0bd14306fdbad8cd056d7",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "proposals/acceptance-gate/gate.mjs": "sha256:9192295cad24681080778cd0337b010e9f5f9f197662fa6f25c1dc7c41f1c356",
    "proposals/router-allowlist/allowlist.mjs": "sha256:25d61315a3ef12a28b605ac4f5083bfa48e4ffdef561e079eda633c8d6188228",
    "tests/eye-sign-bytes.test.mjs": "sha256:f6ab01447d4bd6671ba3c4fcb9545b54c83b36d352477fafde500d5c48664285"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "EYE-SIGN-BYTES"
  ]
}
```

---

### Status of Ticket Requirements

- **The bytes the command writes for a record equal signedBytes(schema, record) exactly**: **MET**
  - Verified by `tests/eye-sign-bytes.test.mjs` test `acceptance (a)` for allowlist, gate decision, and gate checkpoint.
- **A signature made over those bytes passes allowlist.mjs check and gate.mjs verifyDecision; signature over any other bytes fails**: **MET**
  - Verified by `tests/eye-sign-bytes.test.mjs` test `acceptance (b)` using `openssl pkeyutl -rawin -sign`. Signature without the domain line fails allowlist check (status 1) and verifyDecision (throws `BAD_SIGNATURE`).
- **The command refuses a record that does not match its schema, writing nothing**: **MET**
  - Verified by `tests/eye-sign-bytes.test.mjs` test `acceptance (c)` for invalid allowlist, invalid gate decision, and invalid gate checkpoint. In all cases, command exited with status 1 and no destination file was created.
- **Write cone respected**: **MET**
  - Only `proposals/router-allowlist/allowlist.mjs`, `proposals/acceptance-gate/gate.mjs`, and `tests/eye-sign-bytes.test.mjs` were modified or added.

---

### NOT_ESTABLISHED & Upstream Re-pinning Flags

- **NOT_ESTABLISHED**: Nothing about The Eye's ceremony device (the `bytes` command runs on the host/networked machine and only its output file travels to the ceremony machine).
- **Flag for re-pinning**: The validation briefs pinning `proposals/router-allowlist/allowlist.mjs` (VAL-ALLOWLIST) and `proposals/acceptance-gate/gate.mjs` (VAL-GATE) need to be re-pinned to fix commit `468b372968ba4456ffb249b8ae05b3be9871089e`.