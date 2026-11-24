# Validation brief: SHARED-CHECKER-FIX candidate (batch 10, ticket 1)

**Board ticket:** SHARED-CHECKER-FIX, its gate under EYE-D-BATCH10 slot 1 (not a new ticket). **Candidate commit:** `1a610bbd980a2e222978ae2ee97d61cd961eeb8f` on branch `batch10/SHARED-CHECKER-FIX`, one commit over base `f4f5c7bb4e687959a90413a90afb7795e360bb43`. **Seat:** Codex. **Built by:** the Google seat through the launcher's fact-checker fallback role (the launcher has no implementer role); 7 model calls.

The goal of the ticket: the repository's own checker (`tests/lib/mini-schema.mjs`) and the RFC 8785 canonicalizer (`schemas/drafts/signed-bytes.mjs`) agree with Python jsonschema and the RFC on names JavaScript objects inherit (`toString`, `constructor`, `__proto__`, `hasOwnProperty`) and on lone UTF-16 surrogates. Write cone: `tests/lib/mini-schema.mjs`, `schemas/drafts/signed-bytes.mjs`, `tests/schemas-mini-schema-own.test.mjs` (new), `tests/signed-bytes.test.mjs`. Measure (from the ticket): `npm test` green on Node 22 and 24; reverting either fix turns a test red; `node tests/fuzz/schema-fuzz.mjs --cases 10000` finds no disagreement.

## Start here

Your working directory is a scratch checkout already at the candidate (no network). Confirm it, then check these files against these SHA-256 digests. If any differs, stop and report the mismatch: you are not testing what this brief describes.

```sh
git rev-parse HEAD            # must print 1a610bbd980a2e222978ae2ee97d61cd961eeb8f
git merge-base HEAD f4f5c7bb4e687959a90413a90afb7795e360bb43   # must print f4f5c7bb4e687959a90413a90afb7795e360bb43
```

| File | SHA-256 |
|---|---|
| `tests/lib/mini-schema.mjs` | `a19ed4a400bae5090ba72bd3cadb228baa5bc06fb52a411380c938a4824a0590` |
| `schemas/drafts/signed-bytes.mjs` | `58bd141f303eb841c7d74a20a7339ed78d6a1e24f1b7b3b900f74a06a01458a6` |
| `tests/schemas-mini-schema-own.test.mjs` | `77f0a2579afedafb5e3cdda582e56bec03f71dbbc906535f5a5e007b710a92ae` |
| `tests/signed-bytes.test.mjs` | `8e5f68d9a5b2ddcaea90a3d9daecf739592222daef34969b3c1ef541db98053f` |

**Builder's own run** (on the host, for the record; this is not a validation): on the host (Node 22.23.5 and Node 24.22.3, NODE_PATH unset, full history) the ticket's two test files ran 9 tests, 9 pass; `npm test` ran 300 + 337 tests, all pass, on both Node versions; the 10,000-case fuzz reported 0 disagreements on both schemas it covers. The host's logs are in `docs/batch10/ticket-01-round-3/` of the board repository, not in your checkout, and you should not read them before you have your own results.

## What to test

1. **Scope.** Does `git diff --name-status f4f5c7b..HEAD` list exactly the four write-cone files (one added), in exactly one commit? Does the commit message name no model? Is anything under `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json` or `schemas/frozen/` touched? Is any secret or key-like string added?
2. **Inherited names in the checker.** With `additionalProperties: false`, is an object holding an extra property named `toString`, `constructor`, `__proto__` or `hasOwnProperty` refused by mini-schema, by Ajv and (where `python3 -c "import jsonschema"` works) by Python jsonschema, at the top level and nested? Read `tests/lib/mini-schema.mjs` as changed: list every remaining lookup that indexes a schema or a data object by a data-controlled key (`in`, bracket access, `Object.prototype` methods, `hasOwnProperty` called on the object itself) and say whether it can still read an inherited member. A remaining one is a FAIL only if you can show an input that the checker and Python jsonschema disagree on; otherwise report it as a note.
3. **Lone surrogates in the canonicalizer.** Does `canonical()` throw on a lone high surrogate (`\ud800`) and on a lone low surrogate (`\udc00`) as a string value, as an object key, and nested in arrays and objects? Does it still serialize a valid pair (for example `"𐀀"` and an emoji) to the UTF-8 bytes RFC 8785 gives? Does a lone surrogate in a key follow the same rule as in a value?
4. **Signing and verifying.** Is a record holding a lone surrogate refused by every public entry point of `schemas/drafts/signed-bytes.mjs` that signs, verifies or builds the bytes, not only by `canonical()`?
5. **Tests first, reverts turn them red.** Make two scratch copies of the candidate (or reset between steps; leave the checkout as you found it). In one, restore only the base's `tests/lib/mini-schema.mjs`; in the other, restore only the base's `schemas/drafts/signed-bytes.mjs` (keep the candidate's tests). Name the tests that go red in each. Also run the candidate's two test files against the base's sources: which new tests fail there? A new test that passes on the base is a FAIL for that test (it proves nothing).
6. **The suites.** `env -u NODE_PATH npm test` on Node 22 and on Node 24 (Node 24 is at `/opt/node24/bin/node`; put its directory first on PATH). Report `# tests`, `# pass`, `# fail` for each, and every `not ok`. (The board replay test needs the repository's history; this checkout has it.)
7. **The fuzz.** `env -u NODE_PATH node tests/fuzz/schema-fuzz.mjs --cases 10000` finds no disagreement. Report its output and exit status. If the script takes a seed, run it a second time with another seed.
8. **The Python comparison in the new test.** Does the new test file run the Python jsonschema comparison when the module imports, and skip it visibly (a skip with a reason, not a silent pass) when it does not? Run it once with Python hidden (for example `PATH` without a python that has jsonschema, or `python3 -I` equivalent) and say what it prints.
9. **Other callers.** Search the repository for callers of `canonical()` / `signed-bytes.mjs` and of the mini-schema checker. Does any caller's behavior change for ordinary input (not one holding a lone surrogate or an inherited name)? `npm test` is part of the answer; say what else you checked.
10. **The completion packet.** The seat returned a completion packet in its final response (commit `1a610bbd980a2e222978ae2ee97d61cd961eeb8f`, `tree_sha256` `5838b3afacb50cb6d741eae743126d7c4d5a3a19d5452f3af7c6b828ff084bb5`, four `cas_digests` equal to the digests in the table above, `model_id` null with a quarantined item, ticket `SHARED-CHECKER-FIX`). Using `scripts/completion-packet.mjs` (read its header), does the packet verify against the commit: is the tree hash the one that script computes for this commit, and do the four digests equal the files' digests?

## What to send back

- The exact commit you tested, and the SHA-256 of each file in the table as you read it from disk.
- For each item under "What to test": PASS, FAIL or NOT_ESTABLISHED, with a reproduction for each FAIL.
- The SHA-256 of your raw run output (put it in a file and hash it), so the result can be cited later.

## Ground rules

- Google built this. Codex did not coach it and Claude did not build it. A validation is not acceptance: acceptance needs The Eye's decision and the independent reviews. Neither model consensus nor this result satisfies a gate (EYE-D-BATCH10).
- You have no network. Do not run any model API and do not use any key.
- Edit nothing in the repository you are given except scratch copies you make and delete; write your report as your final message only. Keep your held-out tests private: send their SHA-256 and length, not their content.
- If a requirement is ambiguous, mark it NOT_ESTABLISHED and say why. Don't guess.
