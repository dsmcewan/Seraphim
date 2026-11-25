### Result Note

#### 1. What changed, file by file

- [`tests/schemas-strict-json.test.mjs`](file:///home/user/Seraphim/tests/schemas-strict-json.test.mjs) (new):
  Created test suite covering all strict wire profile refusals (fractions, exponents, `-0`, duplicate unescaped keys in either order, lone surrogate escapes, byte-order mark, invalid UTF-8, integer bounds) and NFC/NFD preservation, asserting agreement between [`readStrict`](file:///home/user/Seraphim/schemas/drafts/strict-json.mjs) and the Python twin [`tests/cross/strict_json_check.py`](file:///home/user/Seraphim/tests/cross/strict_json_check.py).
- [`schemas/drafts/strict-json.mjs`](file:///home/user/Seraphim/schemas/drafts/strict-json.mjs) (new):
  Implemented and exported `StrictJsonError` (with error `code`) and `readStrict(bytes)`. Scans and validates wire bytes before calling `JSON.parse` (detecting BOM, fatal UTF-8 decode, lone surrogate escapes, duplicate keys after unescaping, `-0`, fractions, exponents, and integers outside safe integer range `-(2^53 - 1)` to `2^53 - 1`). Does not normalize Unicode.
- [`tests/cross/strict_json_check.py`](file:///home/user/Seraphim/tests/cross/strict_json_check.py) (new):
  Implemented the cross-implementation Python twin for strict JSON parsing using `json.loads` with `object_pairs_hook`, `parse_int`, `parse_float`, and `parse_constant` hooks, plus BOM, fatal UTF-8 decoding, and surrogate checks. Reads a JSON array of hex-encoded byte strings from stdin and writes `[{"ok": true | false}, ...]` to stdout.
- [`schemas/drafts/README.md`](file:///home/user/Seraphim/schemas/drafts/README.md):
  Updated the S2 row to point to [`strict-json.mjs`](file:///home/user/Seraphim/schemas/drafts/strict-json.mjs), stated the safe-integer bounds `-(2^53 - 1)` to `2^53 - 1` (`-9007199254740991` to `9007199254740991`) and permitted insignificant whitespace; added row for [`tests/schemas-strict-json.test.mjs`](file:///home/user/Seraphim/tests/schemas-strict-json.test.mjs) in the tests table.

---

#### 2. Commands executed and exit codes

1. `node --test tests/schemas-strict-json.test.mjs`
   - Exit code: `1` (red as expected before reader implementation existed; module not found).
2. `node --test tests/schemas-strict-json.test.mjs`
   - Exit code: `0` (10/10 tests passed green).
3. `node --test tests/schemas-strict-json.test.mjs tests/schemas-2-5.test.mjs tests/schemas.test.mjs tests/merkle.test.mjs`
   - Exit code: `0` (all 51 tests passed green).
4. `git checkout -b batch11/STRICT-JSON && git add -- schemas/drafts/strict-json.mjs tests/cross/strict_json_check.py tests/schemas-strict-json.test.mjs schemas/drafts/README.md && git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the strict wire-profile reader and its Python twin' && node --test tests/schemas-strict-json.test.mjs`
   - Exit code: `0` (commit created cleanly, tests ran green on branch `batch11/STRICT-JSON`).
5. `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets STRICT-JSON --files schemas/drafts/strict-json.mjs,tests/cross/strict_json_check.py,tests/schemas-strict-json.test.mjs,schemas/drafts/README.md --lab GOOGLE`
   - Exit code: `0` (generated completion packet).

---

#### 3. Requirements status

- **Refuses a number with a fraction (`1.0`) or exponent (`1e3`), and `-0`**:
  *MET* — Tested with `1.0`, `0.5`, `-0.0`, `1e3`, `1E3`, `1e+2`, `1e-2`, and `-0`; both Node and Python refuse them.
- **Refuses a duplicated key with either value first, comparing keys after unescaping**:
  *MET* — Tested with `{"a": 1, "a": 2}`, `{"a": 2, "a": 1}`, `{"a": 1, "\\u0061": 2}`, `{"\\u0061": 1, "a": 2}`, and nested duplicates; both implementations refuse them.
- **Refuses a lone surrogate escape such as `\ud800`**:
  *MET* — Tested with `\ud800`, `\udc00`, `\ud83d`, and `\ud83d\u0020` (refused); paired surrogates like `\ud83d\ude00` pass in both implementations.
- **Refuses a byte-order mark at the start, detected before any decoder could strip it**:
  *MET* — Detected on raw wire bytes before decoding; refused in both implementations.
- **Refuses invalid UTF-8 with a fatal decode, never replacing it with U+FFFD**:
  *MET* — Tested with invalid byte sequences `0x80`, `0xff`, and broken continuation bytes; fatal decoding enforced.
- **Refuses an integer token outside `-(2^53-1)` to `2^53-1` checked on token before conversion**:
  *MET* — `9007199254740991` and `-9007199254740991` accepted; `9007199254740992`, `9007199254740993`, `-9007199254740992`, and large integer tokens refused in both implementations.
- **Reads NFC and NFD forms of the same word as different strings and re-serializes each byte for byte, so their canonical bytes differ**:
  *MET* — NFC and NFD strings retain distinct code point sequences and produce differing canonical JSON representations.
- **Node reader and Python twin agree on every case**:
  *MET* — Verified on both individual and batch cases in [`tests/schemas-strict-json.test.mjs`](file:///home/user/Seraphim/tests/schemas-strict-json.test.mjs).
- **README documentation**:
  *MET* — Updated S2 row pointing to [`strict-json.mjs`](file:///home/user/Seraphim/schemas/drafts/strict-json.mjs) with safe-integer bounds and whitespace choice; added tests table row.

---

#### 4. NOT_ESTABLISHED

- Readers on other platforms (such as Go or Rust) remain out of scope and NOT_ESTABLISHED.
- Full suite verification beyond the requested four test files was not run in this seat and remains for host / independent validation.

---

#### 5. Completion Packet

```json
{
  "commit_sha": "4d5e1ef0fbabac43276381447ba45c8681347953",
  "tree_sha256": "4a11db05d3ea7ed3905afd1bcb4ae65dc99eb128cc24a4b44119ebf27cc72591",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "schemas/drafts/README.md": "sha256:b334fb7b4a361e70a4aae4ee37597a4b6053b690adadb57b275de8b86a22a808",
    "schemas/drafts/strict-json.mjs": "sha256:24d64fabe3f3ddff615868b99cf17fd96f43e754bc31fba3538a63fdb0b2e87f",
    "tests/cross/strict_json_check.py": "sha256:c205a66ab5c5292888876a28590fb6f995ca3731c30a2d0f8c17cc4759e99b31",
    "tests/schemas-strict-json.test.mjs": "sha256:487e87803393362bd4c75f748678e1c04fe49181d414a1e2655c999452e503e5"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "STRICT-JSON"
  ]
}
```