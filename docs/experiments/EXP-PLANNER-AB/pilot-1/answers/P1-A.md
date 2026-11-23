I've written four fix tickets for Google (RA-1, RA-2, SH-1, SH-2). Two findings are not ready to ticket: (d)'s second half and (e) need a decision from The Eye first. They are written up below as decisions.

These tickets rest only on Codex's report. I have not reproduced any finding, because this task was text only. So every ticket starts with tests that reproduce the reported behaviour. If a finding does not reproduce, it gets no code change.

## Rules for every ticket
- **Red first.** Write the listed tests and run them on the unchanged code. Keep the failing output for the validator. If a test for a reported finding passes on the unchanged code, do not change code for it. Report it to Codex and me.
- **Files.** Touch only the files the ticket lists. If the fix needs any other file, stop and ask.
- **The roster file.** Do not edit `proposals/router-allowlist/router_allowlist.v1.json` in any ticket. If it is signed, any edit breaks the signature, and model seats never sign. If the existing file fails a new check, stop and report. Fixing that data is The Eye's.
- **Keys.** No test-only switch, bypass or hardcoded test key in production code. Tests use keys they generate themselves. If the code gives tests no way to supply a trusted key, stop and report.
- **Measure of done:**
  - the new tests failed before the fix and pass after it;
  - the full suite passes (I was not given the test command);
  - the README matches the behaviour;
  - xAI has reviewed adversarially, and its findings are fixed or recorded;
  - Codex has validated against the re-pinned brief.
  Then I accept or reject, and The Eye merges.

## RA-1: strict checks on agreement_ref, signature hex and URL (findings a, b, c)
**Goal:** verification rejects:
- an `agreement_ref` that is empty or only whitespace;
- a signature hex string that is not in exact canonical form;
- an explicit port 0;
- a host longer than 253 characters.

**Files:** `proposals/router-allowlist/allowlist.mjs`, `tests/router-allowlist.test.mjs`, `proposals/router-allowlist/README.md`.

**Tests first:**
- **agreement_ref:** these are rejected: `""`, `" "`, `"\t"`, `"\n"`, `" "`, and a valid ref with a leading or trailing space. The current valid ref is accepted.
- **Signature, trailing space:** a valid signature with `" "` appended is rejected. This is the key case: the decoded bytes are unchanged, so only a format check can catch it.
- **Signature, other mutations:** these are also rejected: a leading space, a trailing `"\n"`, one hex digit removed (odd length), one byte removed, one byte added, and one digit replaced by a non-hex character. The original signature is accepted.
- **Port:** `https://<host>:0/` and `:00` are rejected.
- **Host length:** a 254-character host, built only from labels of 63 characters or fewer, is rejected. The same at 253 characters is accepted if otherwise valid. Length is measured on the parsed ASCII hostname.

**Measure of done:** the common rules, plus the README states all three rules.

**Not established:**
- **Root cause.** For (b), a lenient hex decoder that stops at the first non-hex character is a guess. The tests decide.
- **agreement_ref format.** Rejecting blank values still lets through invisible characters that are not whitespace, such as U+200B. If the README defines a format, enforce it. If it does not, raise it and I will specify an allowed pattern.
- **Signature format.**
  - Length: take it from the signature scheme the code uses.
  - Hex case: follow the README if it states a rule. If the repo's signed data uses uppercase, stop and report before requiring lowercase.
- **Out of scope because not reported:** labels over 63 characters, hosts with a trailing dot, which ports other than 0 are allowed, and IP-address hosts. xAI may probe these, and a confirmed issue becomes a new ticket.

## RA-2: an amendment needs a signed predecessor (finding d, first half)
**Goal:** `verifyAmendment` accepts version N only if version N−1 is supplied and its signature verifies under the same rules as a standalone roster.

**Files:** the same three as RA-1. RA-2 starts after RA-1 lands, because both change the same file and RA-2 reuses the stricter signature check.

**Tests first:**
- v2 with an unsigned v1 is rejected (the reported case).
- v2 is rejected when v1's signature fails (one byte flipped), was made by an untrusted key, or has a trailing space.
- v2 with no predecessor supplied is rejected.
- v2 whose version is not v1's version + 1 is rejected.
- If the amendment names its predecessor by hash, a v1 whose bytes don't match is rejected.
- v2 with a validly signed v1 is accepted.

**Measure of done:** the common rules, plus the README:
- says an amendment requires a signed predecessor;
- says plainly that nothing yet fixes which roster version is current (D1).

**Not established:**
- How trusted keys are configured.
- Whether an amendment references its predecessor by hash. If it doesn't, report it: adding a field is a format change and needs a decision.
- Whether verification must walk the whole chain back to v1. That belongs with D1.
- Whether the repo's v1 is signed. If it isn't, no v2 will verify after this fix until The Eye signs v1. That is intended; do not work around it.

## SH-1: mini-schema checks own properties only (finding f, first half)
**Goal:** under `additionalProperties: false`, any property not declared in `properties` is rejected. Only the object's own properties count, so inherited names like `toString` no longer pass as declared.

**Files:** `tests/lib/mini-schema.mjs`, with its tests in a new `tests/mini-schema.test.mjs`. If a test file for it already exists, use that one and add it to the re-pin list.

**Tests first:**
- These objects are rejected under a schema that doesn't declare the names: an own `toString`, `constructor`, `hasOwnProperty` or `valueOf`, and `JSON.parse('{"__proto__":1}')`.
- `required: ["toString"]` against an object without its own `toString` is rejected. This is the same mechanism but was not reported; if it already passes, change nothing for it.
- Declared properties are accepted, including on a schema that declares `toString`.

**Measure of done:** the common rules, plus:
- every existing test that uses mini-schema passes, with no schema or fixture loosened; if a real document now fails, stop and report;
- every validation brief that pins this file is listed from the briefs themselves, not from Codex's report;
- each of those briefs is re-pinned before Codex validates again.

**Not established:**
- The root cause. An `in` or bracket lookup is a guess.
- Which briefs pin the file.
- Whether re-pinning means earlier validations under those briefs must be re-run. That is for Codex and The Eye.
- Whether other keywords have the same defect. Report any you find; don't fix them unasked.

## SH-2: signed-bytes rejects lone surrogates (finding f, second half)
**Goal:** the canonicalizer throws on any string containing a lone UTF-16 surrogate, whether a key or a value, at any depth. The bytes for well-formed input stay exactly the same.

**Files:** `schemas/drafts/signed-bytes.mjs`, edited only, since no file may be added to `schemas/drafts/`. Tests go in a new `tests/signed-bytes.test.mjs`, or in the existing test file if there is one, which is then added to the re-pin list.

**Tests first:**
- **Golden vectors, recorded before any change:** the canonical bytes, as hex literals, for a fixed set of well-formed inputs. Include ASCII, non-ASCII text, a surrogate pair (an emoji), control characters and escapes, nested objects whose keys need sorting, and numbers.
- **Rejected:** `"\uD800"`, `"\uDFFF"`, `"a\uD800"`, `"\uD800a"`, `"\uDC00\uD800"`, a lone surrogate in an object key, and one nested inside an array.
- **Accepted:** `"😀"`.

**Measure of done:** the common rules, plus:
- the golden bytes are byte-identical after the change; every signature in the project depends on this, so it is the main target of xAI's review;
- every signed record in the repo that verifies today still verifies;
- briefs re-pinned as in SH-1.

**Not established:**
- Whether the current behaviour is a byte collision. If a lone surrogate is encoded as U+FFFD, then `"\uD800"` and `"�"` produce the same signed bytes. If not, it is only a mismatch with other implementations. Rejecting is the fix either way.
- Whether any existing signed record contains a lone surrogate. If one does, it would stop verifying: stop and report to The Eye.
- Whether the canonicalizer follows a named standard. Don't claim one in the docs unless the code already does.

## Decisions for The Eye (not implementer work)
**D1: what fixes the current roster version (finding d, second half).** With nothing fixing it, an older roster that was validly signed can be passed off as current. The options:
1. A record of the current version and its hash, signed by The Eye and checked by the router. This likely needs a file outside the four allowlist files.
2. The router remembers the highest version it has seen and refuses anything lower. This does not protect a router's first load.
3. Tie the current version to the board.

I recommend option 1, and I'll write the ticket once The Eye decides. Until D1 is settled, or The Eye explicitly accepts the gap, I won't accept the router allowlist as complete.

**D2: may two approved labs share a destination host (finding e)?** I wasn't told how the router uses the host, so I can't call this a defect. If The Eye rules that hosts must be unique, ticket RA-3 follows RA-1 on the same three files:
- it rejects a roster in which two approved labs share a host;
- hosts are compared on the parsed, lowercased ASCII hostname, with case, trailing-dot and IDN variants tested;
- it states whether the port counts and whether entries that aren't approved are included.

If the current v1 already has duplicate hosts, re-signing it is for The Eye.

## Routing
- **Board:** these tickets reach the board only through an import file with its own message, and I have not written one. After that, Codex dispatches to Google, xAI reviews, Codex validates, I accept or reject, and The Eye merges.
- **Order:** SH-1, SH-2 and RA-1 touch different files and can run in parallel. RA-2 follows RA-1. RA-3 waits for D2.
- **Re-validation:** the router allowlist should be validated once more, against its re-pinned brief, after RA-1, RA-2, SH-1 and SH-2 are all in. Codex's "too" suggests that brief also pins the shared files, but that is not established.
- **Re-pinning:** nothing I was given says who re-pins a brief. I've assumed it is the brief's author, Codex; please confirm.
