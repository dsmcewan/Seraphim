Read [AGENTS.md](../../../AGENTS.md) first.

# SHARED-CHECKER-FIX

Codex dispatches this ticket to the Google implementer seat under EYE-D-SEATS.
Base commit `f4f5c7bb4e687959a90413a90afb7795e360bb43`.

## Goal

The repository's own checker and the RFC 8785 canonicalizer agree with Python jsonschema and the RFC on names JavaScript objects inherit and on lone surrogates.

## Files

- tests/lib/mini-schema.mjs: property lookups use own properties only (Object.hasOwn), so toString, constructor, __proto__ and hasOwnProperty are ordinary unknown names
- schemas/drafts/signed-bytes.mjs: canonical() refuses a string holding a lone UTF-16 surrogate, as RFC 8785 requires
- tests/schemas-mini-schema-own.test.mjs (new) and tests/signed-bytes.test.mjs

## Tests to write first

- under additionalProperties false, an object with an extra property named toString, constructor, __proto__ or hasOwnProperty is refused by mini-schema, Ajv and Python jsonschema alike, at the top level and nested
- canonical() throws on \ud800 alone and on a low surrogate alone, and still serializes a valid surrogate pair
- a record holding a lone surrogate cannot be signed or verified through signed-bytes.mjs

## Write cone

- tests/lib/mini-schema.mjs
- schemas/drafts/signed-bytes.mjs
- tests/schemas-mini-schema-own.test.mjs
- tests/signed-bytes.test.mjs

## Measure

npm test green on Node 22 and 24; reverting either fix turns a test red; node tests/fuzz/schema-fuzz.mjs --cases 10000 finds no disagreement

## NOT_ESTABLISHED

- whether other consumers of signed-bytes.mjs rely on lone surrogates passing: the board, the gate and the allowlist are checked by npm test, nothing outside the repository

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates

## Plan notes

- both files are pinned in the VAL-SCH-V11 and VAL-ALLOWLIST briefs, so both are re-pinned to the fix commit; the schema JSON files do not change
- schemas/drafts/ is a pinned set: edit, add nothing there

Flag the two brief pins for re-pinning after the fix commit. Editing the briefs is outside this dispatch.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, `schemas/frozen/`.
- Nobody validates their own work. Do not validate or accept this ticket.
- No secrets in any file.
- No model identifier in a commit message.
- Work test-first and keep tool calls few. Round 1 exhausted its model-call budget after five tool calls. The host runs the 10,000-case differential fuzz after the seat exits. Leave that run to the host.
- Commit the work on a new branch named `batch10/SHARED-CHECKER-FIX` in the workspace. Do not push. Run `env -u NODE_PATH npm test`.
- Write a short result note listing what changed and what remains NOT_ESTABLISHED.
- Build the completion packet with `node scripts/completion-packet.mjs build`. Read the script header for the arguments. Run the command below after committing and return its JSON in your response.

  `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets SHARED-CHECKER-FIX --files tests/lib/mini-schema.mjs,schemas/drafts/signed-bytes.mjs,tests/schemas-mini-schema-own.test.mjs,tests/signed-bytes.test.mjs --lab GOOGLE`

- Stop and report anything beyond these bounds.
