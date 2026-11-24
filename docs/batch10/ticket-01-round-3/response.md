### Completion Packet

```json
{
  "commit_sha": "1a610bbd980a2e222978ae2ee97d61cd961eeb8f",
  "tree_sha256": "5838b3afacb50cb6d741eae743126d7c4d5a3a19d5452f3af7c6b828ff084bb5",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "schemas/drafts/signed-bytes.mjs": "sha256:58bd141f303eb841c7d74a20a7339ed78d6a1e24f1b7b3b900f74a06a01458a6",
    "tests/lib/mini-schema.mjs": "sha256:a19ed4a400bae5090ba72bd3cadb228baa5bc06fb52a411380c938a4824a0590",
    "tests/schemas-mini-schema-own.test.mjs": "sha256:77f0a2579afedafb5e3cdda582e56bec03f71dbbc906535f5a5e007b710a92ae",
    "tests/signed-bytes.test.mjs": "sha256:8e5f68d9a5b2ddcaea90a3d9daecf739592222daef34969b3c1ef541db98053f"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "SHARED-CHECKER-FIX"
  ]
}
```

---

### Result Note

#### What Changed
1. **[tests/lib/mini-schema.mjs](file:///home/user/Seraphim/tests/lib/mini-schema.mjs)**:
   - Updated `schema.required` checks to use `Object.hasOwn(value, r)` instead of `r in value`.
   - Updated `schema.properties` lookups to use `schema.properties && Object.hasOwn(schema.properties, k)` so inherited names like `toString`, `constructor`, `__proto__`, and `hasOwnProperty` are treated as ordinary unknown properties rather than inheriting prototype methods/attributes.
2. **[schemas/drafts/signed-bytes.mjs](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs)**:
   - Added lone surrogate checks (`!v.isWellFormed()`) in [`canonical()`](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs#L11-L24) to throw `NOT_CANONICAL: string contains lone surrogate` on any string containing a lone surrogate (per RFC 8785).
   - Applied [`canonical(k)`](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs#L22) to object keys, rejecting object keys containing lone surrogates.
   - Added lone surrogate checking on the record's signature field in [`signedBytes()`](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs#L27-L34) to prevent signing or verifying records containing lone surrogates in the signature field.
3. **[tests/schemas-mini-schema-own.test.mjs](file:///home/user/Seraphim/tests/schemas-mini-schema-own.test.mjs)**:
   - Added tests verifying that under `additionalProperties: false`, objects with extra properties named `toString`, `constructor`, `__proto__`, or `hasOwnProperty` are refused by mini-schema, Ajv, and Python jsonschema (tested both at top level and nested).
   - Probed `python3 -c "import jsonschema"`, found it available (`PYTHON_JSONSCHEMA=available`), and ran the Python jsonschema cross-comparison test cleanly.
4. **[tests/signed-bytes.test.mjs](file:///home/user/Seraphim/tests/signed-bytes.test.mjs)**:
   - Added unit tests verifying [`canonical()`](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs#L11-L24) throws on `\ud800` alone, on low surrogates alone, and inside strings/keys/arrays, while properly serializing valid surrogate pairs (e.g. `\ud83d\ude00`).
   - Added tests verifying records holding lone surrogates cannot be signed or verified via [`signedBytes()`](file:///home/user/Seraphim/schemas/drafts/signed-bytes.mjs#L27-L34).

#### Re-pinning Flags
- **VAL-SCH-V11** and **VAL-ALLOWLIST** are flagged for re-pinning to commit `1a610bbd980a2e222978ae2ee97d61cd961eeb8f`.

#### What Remains NOT_ESTABLISHED
- Whether consumers outside the repository rely on lone surrogates passing canonicalization.