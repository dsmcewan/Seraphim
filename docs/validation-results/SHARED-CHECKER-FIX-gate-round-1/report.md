# SHARED-CHECKER-FIX validation

Tested detached commit `1a610bbd980a2e222978ae2ee97d61cd961eeb8f`. Its merge base with the specified base was `f4f5c7bb4e687959a90413a90afb7795e360bb43`. All four disk hashes matched the brief.

| File | SHA-256 from disk |
|---|---|
| `tests/lib/mini-schema.mjs` | `a19ed4a400bae5090ba72bd3cadb228baa5bc06fb52a411380c938a4824a0590` |
| `schemas/drafts/signed-bytes.mjs` | `58bd141f303eb841c7d74a20a7339ed78d6a1e24f1b7b3b900f74a06a01458a6` |
| `tests/schemas-mini-schema-own.test.mjs` | `77f0a2579afedafb5e3cdda582e56bec03f71dbbc906535f5a5e007b710a92ae` |
| `tests/signed-bytes.test.mjs` | `8e5f68d9a5b2ddcaea90a3d9daecf739592222daef34969b3c1ef541db98053f` |

1. **PASS — Scope.** One commit modified exactly the three listed existing files and added `tests/schemas-mini-schema-own.test.mjs`. The commit message names no model. The diff touched none of the protected paths and added no secret or key material.

2. **PASS — Inherited names.** Mini-schema, Ajv and Python jsonschema rejected all four extra names at both levels under `additionalProperties: false`. Mini-schema also rejected missing required properties with those names and accepted them when explicitly declared and supplied as own properties. The data-controlled lookups are `Object.hasOwn(value, r)` for required names, `Object.hasOwn(schema.properties, k)` followed by `schema.properties[k]`, and `v[k]` in the equality canonicalizer after `Object.keys(v)`. Each uses own properties. `Object.entries(value)` also enumerates own properties. There is no receiver-called `hasOwnProperty` or data-controlled `in` lookup. The fixed-key `in` checks for `if`, `then` and `const`, and fixed schema keyword reads, can see inherited members on a custom-prototype schema. I found no disagreement from those reads on parsed JSON.

3. **PASS — Canonicalization.** Both lone surrogate halves threw at the root, in object keys and values, in arrays, and in nested keys and values. Valid pairs serialized as UTF-8. The quoted bytes were `22f090808022` for `𐀀` and `22f09f988022` for `😀`. Valid pairs also serialized as object keys.

4. **FAIL — Signing and verifying.** `signedBytes()` is the module’s only exported record-byte builder. It refused lone surrogates in covered fields and in a string-valued signature field. To reproduce the failure, supply a record whose schema-designated signature field is an array containing a lone surrogate. `signedBytes()` returns bytes. The same happens with a surrogate in an object key or value inside that field. The guard checks only strings before omitting the field, so those records reach any signing or verification caller that uses the returned bytes.

5. **FAIL — Revert checks.** I ran the checker file and the focused signed-bytes tests on the candidate before comparing the revert results. The unfiltered signed-bytes run timed out.
   - Reverting only `mini-schema.mjs` failed “mini-schema and Ajv refuse extra inherited properties under additionalProperties: false (top-level and nested).”
   - Reverting only `signed-bytes.mjs` failed “canonical() throws on lone surrogates and serializes valid surrogate pairs” and “a record holding a lone surrogate cannot be signed or verified through signed-bytes.mjs.” Both reported missing expected exceptions.
   - With both sources reverted, those same three new tests failed. “Python jsonschema agrees on refusing extra inherited properties under additionalProperties: false” still passed. To reproduce, keep the candidate tests, restore the two source files from `f4f5c7bb`, and run `env -u NODE_PATH node tests/schemas-mini-schema-own.test.mjs`. The Python test runs its own reference assertions without exercising mini-schema, so it passes on the base and fails the brief’s per-test requirement.

6. **FAIL — Full suites.** Both `env -u NODE_PATH npm test` runs emitted failures before the 50-second limit and exited `124`. The graph stage did not run. Direct reruns reproduced `EPERM` spawning `git`, `cp` and `mkfifo` in several board tests.

   | Runtime | `# tests` | `# pass` | `# fail` | Cancelled |
   |---|---:|---:|---:|---:|
   | Node 22.23.4 | No summary | No summary | No summary | No summary |
   | Node 24.22.1 | 42 | 17 | 11 | 14 |

   Node 22 printed 10 passing file results and four `not ok` results before timeout. The four were `pantheon/tests/board-refs.test.mjs`, `tests/acceptance-gate.test.mjs`, `tests/board-completion-packet.test.mjs`, and `tests/board-offer-packet.test.mjs`. A separate Node 22 run with `--test-timeout=10000` reported 42 tests, 21 passed, 10 failed and 11 cancelled. Its individual results are in the raw log.

   Node 24 failed those same four files plus `tests/board-roadmap.test.mjs`, `tests/dashboard.test.mjs`, `tests/graph-parser.test.mjs`, `tests/graph-seraphim-board.test.mjs`, `tests/ownership.test.mjs`, `tests/reflect.test.mjs`, and `tests/router-allowlist-amend.test.mjs`. It cancelled `board-replay`, `merkle`, `router-allowlist`, `schema-fuzz`, `schemas-2-5`, `schemas-ajv`, `schemas-audit-record-gen`, `schemas-audit-record`, `schemas-mini-schema-own`, `schemas-pattern-grammar`, `schemas`, `seats-ab`, `signed-bytes`, and `suites`, all under `tests/`.

7. **NOT_ESTABLISHED — Fuzz.** The 10,000-case runs with default seed `1` and explicit seed `2` both produced no output before their 18-second limits. Both bounded commands exited `124`. Neither run established a disagreement count.

8. **PASS — Python availability.** With `jsonschema` available, the candidate’s two checker tests passed, including the Python comparison. With Python hidden via `PATH=/opt/node22/bin`, the run exited `0` with one pass and one visible skip, `# SKIP python3 jsonschema not available`.

9. **PASS — Ordinary caller behavior in the reviewed paths.** I traced the coach log writer and replay check, reflection digests, Merkle leaves, router allowlist validation and signature bytes, and the schema-test and fuzz imports. For ordinary parsed JSON, the changed lookups resolve the same own fields and the canonicalizer emits the same bytes. Six focused signed-bytes tests passed, including byte ordering and signature domain binding. Full-suite coverage remained incomplete as reported in item 6.

10. **NOT_ESTABLISHED — End-to-end packet verification.** The packet’s content hashes matched. I extracted the pinned commit and ran the same `treeHash()` function used by `scripts/completion-packet.mjs`. It returned `5838b3afacb50cb6d741eae743126d7c4d5a3a19d5452f3af7c6b828ff084bb5`. All four CAS digests matched the committed blobs and disk files. The script’s `build` command hit `spawnSync git EPERM`, and `verify` on a packet reconstructed from the brief returned `NO_COMMIT` for the commit independently confirmed by Git. CLI verification therefore remains unestablished.

The checkout was left as found at the candidate commit, with no tracked changes and the pre-existing untracked `node_modules` symlink. Scratch checkout copies were removed.

- [Raw run output](/tmp/seraphim-val.gTelUd/validation-raw.log) SHA-256 `723dcc03b9ca109d5f1ce555fb8f3a6ccf0b815c2c8145be0eb56baf2132a966`
- Held-out probe SHA-256 `1120c2d90e568170714cb267e16ea9dec14e25db50fb5f2fc3c39d28b6664697`, length 1,888 bytes.