Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# STRICT-JSON

Codex dispatches Google's implementer seat for ticket 5 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- schemas/drafts/ is a pinned set of JSON schema files: add no file there other than strict-json.mjs, and leave every schema JSON file byte-identical. Flag VAL-SCH-V11 for re-pinning if its brief pins the README.

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the edit, made with the file tools, that creates the test file (step 1). If something looks missing, say so in your final response; do not go looking for it. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did. Never write a test that starts itself, clones the repository into itself, or runs the file it lives in.

Budget at most 18 tool calls.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

The shape to follow is `schemas/drafts/merkle.mjs` with `tests/merkle.test.mjs` and `tests/cross/merkle_check.py`, all in this brief: a Node module, a test file that runs every case through it and through a second implementation in Python (a script that reads cases on stdin and prints results on stdout), and a README row. The reader takes wire bytes (a Buffer) and returns the parsed value only if the bytes meet the strict profile; it throws an Error whose `code` names the refusal. It refuses; it never normalizes or repairs. Use `JSON.parse` only after the byte-level checks (byte-order mark, invalid UTF-8, lone surrogate escapes, duplicate keys after unescaping, number tokens), which you implement by scanning the bytes or the decoded text; do not rely on `JSON.parse` to refuse them.

1. Create `tests/schemas-strict-json.test.mjs`: every case under "Tests to write first", each run through the Node reader (`readStrict` from `schemas/drafts/strict-json.mjs`) and through `tests/cross/strict_json_check.py` (reads a JSON list of cases from stdin, each case the hex of the wire bytes, and prints a JSON list with `{"ok": true}` or `{"ok": false}` per case), asserting the two agree. Name each test after its refusal.
2. Run `node --test tests/schemas-strict-json.test.mjs` once. Expect red because the reader does not exist yet.
3. Create `schemas/drafts/strict-json.mjs` exporting `readStrict(bytes)` and `StrictJsonError`.
4. Create `tests/cross/strict_json_check.py`, written apart from the Node reader (use Python's `json` with `object_pairs_hook`, `parse_int`, `parse_float` and `parse_constant` hooks, and check the bytes yourself for the byte-order mark and invalid UTF-8).
5. Run `node --test tests/schemas-strict-json.test.mjs` once. Expect green. If a case fails, fix the reader or the twin with at most three edit calls and run it once more.
6. Edit `schemas/drafts/README.md` with the edit-file tool (at most two calls): the S2 row points to `strict-json.mjs` and lists the safe-integer bound, and the tests table gains a row for `tests/schemas-strict-json.test.mjs`. Add no other file to `schemas/drafts/`.
7. Run `node --test tests/schemas-strict-json.test.mjs tests/schemas-2-5.test.mjs tests/schemas.test.mjs tests/merkle.test.mjs` once. Expect green: the first of these is yours, the other three read files in `schemas/drafts/`.
8. Run `git checkout -b batch11/STRICT-JSON`, `git add -- schemas/drafts/strict-json.mjs tests/cross/strict_json_check.py tests/schemas-strict-json.test.mjs schemas/drafts/README.md`, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the strict wire-profile reader and its Python twin'`. The jail has no Git identity, so the `-c` flags are required. Do not push. Leave nothing uncommitted. After the commit run `node --test tests/schemas-strict-json.test.mjs` once more (the repository is now on a named branch).
9. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets STRICT-JSON --files schemas/drafts/strict-json.mjs,tests/cross/strict_json_check.py,tests/schemas-strict-json.test.mjs,schemas/drafts/README.md --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
10. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED.

If you cannot finish within the cap, say which steps are unfinished. Do not ask for more calls.

## Title

Build the strict wire-profile reader (EYE-D-SCH1 S2 A): before parsing, refuse a number with a fraction or exponent, -0, a duplicated key, a lone surrogate and a byte-order mark

## Detail

Two rules made explicit on 2026-11-23 (The Eye's direction), because a Merkle root (EYE-D-SCH3 L2 A) is repeatable only if every verifier hashes the same bytes. (1) Duplicated keys: refused before parsing by every reader that writes, signs, verifies a signature or recomputes a Merkle root, not only by writers, whichever value comes first; a lenient parser keeps the first or the last value, and two verifiers would then hash different canonical bytes. (2) Text is kept exactly as written: no reader, writer, canonicalizer or verifier applies Unicode normalization (NFC, NFD, NFKC, NFKD) or any other rewriting of strings, and invalid UTF-8 is refused, never replaced with U+FFFD (Node's default decoder maps different bytes to the same string). The NFC and NFD forms of the same word are different bytes, so different signatures and roots, by design. Acceptance cases: a line with a duplicated key is refused with either value first; NFC and NFD forms both read and round-trip byte-identical with different canonical bytes; a line with an invalid UTF-8 byte is refused.

## Goal

A reference reader that turns wire bytes into a value only when they meet the strict wire profile (EYE-D-SCH1 S2 A), so every reader that writes, signs, verifies or recomputes a Merkle root hashes the same bytes. It refuses; it never normalizes or repairs.

## Files

- schemas/drafts/strict-json.mjs (new): the reader, beside signed-bytes.mjs and merkle.mjs
- tests/cross/strict_json_check.py (new): the same refusals in Python, for cross-agreement
- tests/schemas-strict-json.test.mjs (new): runs every case through both
- schemas/drafts/README.md: the S2 row points to the reader and lists the safe-integer bound

## Tests to write first

- refuses a number with a fraction (1.0) or an exponent (1e3), and -0
- refuses a duplicated key with either value first, comparing keys after unescaping ("a" and "\u0061" are the same key)
- refuses a lone surrogate escape such as \ud800
- refuses a byte-order mark at the start, detected before any decoder could strip it
- refuses invalid UTF-8 with a fatal decode, never replacing it with U+FFFD
- refuses an integer token outside -(2^53-1) to 2^53-1, checked on the token before conversion: 9007199254740993 is refused and 9007199254740991 is read exactly (from VAL-SCH-V11 round 1, items 6 and 17)
- reads NFC and NFD forms of the same word as different strings and re-serializes each byte for byte, so their canonical bytes differ
- the Node reader and the Python twin agree on every case

## Write cone

- schemas/drafts/strict-json.mjs
- tests/cross/strict_json_check.py
- tests/schemas-strict-json.test.mjs
- schemas/drafts/README.md

## Measure

every case passes in Node and Python; removing each refusal in turn makes a test fail; npm test green on Node 22 and 24

## Send back

a completion packet built with node scripts/completion-packet.mjs build (commit, tree digest, the provider lab, model id or null, the CAS digests of every file in the write-cone, and any quarantined items), then Codex validates

## Planned by

Claude (planner)

## Planned on

2026-11-23

## NOT_ESTABLISHED

- readers on other platforms, such as Go or Rust: out of scope
- whether insignificant whitespace between tokens is allowed: RFC 8785 canonicalizes after reading, so the README states the choice

## Dispatch notes

- before adding a file to schemas/drafts/, check the pinned-set tests: the completion-packet schema was refused there on 2026-11-23, while modules such as signed-bytes.mjs and merkle.mjs sit there already

## schemas/drafts/merkle.mjs (f6d80fdf4fe17c6a18d8488acec71714b0f262ce)

```mjs
// The Merkle root a ledger line carries (EYE-D-SCH3, option L2 A, decided by The Eye 2026-11-23):
//
//   merkle_root_sha256 of line n = MTH(canonical bytes of lines 0 .. n-1)
//
// MTH is the Merkle Tree Hash of RFC 6962 (Certificate Transparency) section 2.1 with SHA-256: the empty list hashes
// to SHA-256 of the empty string; one leaf d to SHA-256(0x00 || d); a longer list splits at k, the largest power of two
// smaller than its length, and hashes to SHA-256(0x01 || MTH(first k) || MTH(the rest)). The leaves are the full
// canonical bytes of each earlier line, signature included (RFC 8785, as in signed-bytes.mjs), so a re-signed line
// changes every later root. A line commits to what came before it and never to itself; line 0 carries the empty
// tree's root. A standard tree lets an auditor check inclusion and consistency proofs without the whole log.
import { createHash } from "node:crypto";
import { canonical } from "./signed-bytes.mjs";

const sha256 = (...parts) => createHash("sha256").update(Buffer.concat(parts)).digest();
const LEAF = Buffer.from([0x00]), NODE = Buffer.from([0x01]);

/** The empty tree's root: SHA-256 of the empty string, lower-case hex. */
export const EMPTY_ROOT = sha256().toString("hex");

function mth(leaves) {
  if (leaves.length === 0) return sha256();
  if (leaves.length === 1) return sha256(LEAF, leaves[0]);
  let k = 1;
  while (k * 2 < leaves.length) k *= 2;
  return sha256(NODE, mth(leaves.slice(0, k)), mth(leaves.slice(k)));
}

/** RFC 6962 Merkle Tree Hash of `leaves` (an array of Buffers), lower-case hex. */
export function merkleRoot(leaves) {
  if (!Array.isArray(leaves) || !leaves.every(Buffer.isBuffer)) throw Error("MERKLE_INPUT: leaves are an array of byte buffers");
  return mth(leaves).toString("hex");
}

/** The merkle_root_sha256 for line `seqNo` of `lines`, the ledger's parsed lines in order from line 0. */
export function ledgerMerkleRoot(lines, seqNo) {
  if (!Array.isArray(lines) || !Number.isSafeInteger(seqNo) || seqNo < 0 || seqNo > lines.length) {
    throw Error(`MERKLE_RANGE: line ${seqNo} needs lines 0 to ${seqNo - 1}, and ${Array.isArray(lines) ? lines.length : "no"} lines were given`);
  }
  return merkleRoot(lines.slice(0, seqNo).map(l => Buffer.from(canonical(l), "utf8")));
}
```

## schemas/drafts/signed-bytes.mjs (ad87bcab86fc11862f48de952cbd65585a175f7a)

```mjs
// The bytes a Seraphim record's Ed25519 signature covers (EYE-D-SIGBYTES, option B, decided by The Eye 2026-11-23):
//
//   UTF-8( "seraphim-sig-v1\n" + <the schema's $id> + "\n" + JCS(record without its signature field) )
//
// JCS is RFC 8785 canonical JSON, restricted here to strings, safe integers, booleans, null, arrays and objects: a
// fractional or unsafe number has no agreed form across implementations, so it is refused, not rounded. The prefix
// binds a signature to one record type and version, so a signed mandate can never verify as a ledger line, nor a v1
// record as a later version. Each signed draft names its signature field in its "x-seraphim-signature" annotation.
export const DOMAIN = "seraphim-sig-v1";

export function canonical(v) {
  if (v === null || typeof v === "boolean" || typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) throw Error(`NOT_CANONICAL: only safe integers are signed, got ${v}`);
    return String(v);
  }
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  // Object keys sort by UTF-16 code units, which is JavaScript's default string order (RFC 8785 section 3.2.3).
  if (typeof v === "object") return `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
  throw Error(`NOT_CANONICAL: ${typeof v} has no canonical form`);
}

/** The signed bytes for `record` under `schema` (a parsed draft carrying "x-seraphim-signature"). */
export function signedBytes(schema, record) {
  const a = schema?.["x-seraphim-signature"];
  if (!a || typeof a.field !== "string" || typeof schema.$id !== "string") throw Error("UNSIGNED_SCHEMA: the schema names no signature field");
  if (!record || typeof record !== "object" || Array.isArray(record)) throw Error("NOT_A_RECORD: a record is a JSON object");
  const { [a.field]: _sig, ...rest } = record;
  return Buffer.from(`${DOMAIN}\n${schema.$id}\n${canonical(rest)}`, "utf8");
}
```

## tests/merkle.test.mjs (b239dfc2e5f75cf185b727d0a75528f8bae0d8cc)

```mjs
// EYE-D-SCH3 L2 A: a ledger line's merkle_root_sha256 is the RFC 6962 (Certificate Transparency) Merkle Tree Hash over
// the full canonical bytes, signature included, of lines 0 to seq_no - 1. Checked three ways: the reference vectors that
// accompany the Certificate Transparency reference code, a second implementation in Python, and the ledger rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { merkleRoot, ledgerMerkleRoot, EMPTY_ROOT } from "../schemas/drafts/merkle.mjs";
import { canonical } from "../schemas/drafts/signed-bytes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sha = b => createHash("sha256").update(b).digest("hex");
const hex = s => Buffer.from(s, "hex");

// Certificate Transparency's merkle_tree_test.cc: eight leaf inputs and the root of each prefix of 1 to 8 leaves.
const CT_LEAVES = ["", "00", "10", "2021", "3031", "40414243", "5051525354555657", "606162636465666768696a6b6c6d6e6f"].map(hex);
const CT_ROOTS = [
  "6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d",
  "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125",
  "aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77",
  "d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7",
  "4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4",
  "76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef",
  "ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c",
  "5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328",
];

test("the empty tree's root is SHA-256 of the empty string, and a leaf is hashed with a 0x00 prefix (RFC 6962 section 2.1)", () => {
  assert.equal(EMPTY_ROOT, sha(Buffer.alloc(0)));
  assert.equal(merkleRoot([]), EMPTY_ROOT);
  assert.equal(merkleRoot([Buffer.from("x")]), sha(Buffer.concat([Buffer.from([0]), Buffer.from("x")])));
});

test("the Certificate Transparency reference vectors: every prefix of 1 to 8 leaves", () => {
  for (let n = 1; n <= 8; n++) assert.equal(merkleRoot(CT_LEAVES.slice(0, n)), CT_ROOTS[n - 1], `${n} leaves`);
});

const PY = spawnSync("python3", ["-I", "-c", "import hashlib"], { encoding: "utf8" });
test("a second implementation in Python agrees on 0 to 70 leaves", { skip: PY.status !== 0 ? "python3 is not installed" : false }, () => {
  const cases = Array.from({ length: 71 }, (_, n) => Array.from({ length: n }, (_, i) => sha(`leaf ${n}.${i}`).slice(0, 2 * (i % 33))));
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/merkle_check.py")], { input: JSON.stringify(cases), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  assert.equal(py.length, cases.length);
  cases.forEach((leaves, n) => assert.equal(py[n], merkleRoot(leaves.map(hex)), `${n} leaves`));
});

const line = (seq_no, sig) => ({ seq_no, prev_line_sha256: seq_no ? "1".repeat(64) : null, controller_sig_ed25519: sig.repeat(64) });
test("a ledger line commits to the full canonical bytes of every earlier line, signature included, and never to itself", () => {
  const lines = [line(0, "ab"), line(1, "cd"), line(2, "ef")];
  assert.equal(ledgerMerkleRoot(lines, 0), EMPTY_ROOT, "line 0 carries the empty tree's root");
  assert.equal(ledgerMerkleRoot(lines, 2), merkleRoot(lines.slice(0, 2).map(l => Buffer.from(canonical(l), "utf8"))));
  const resigned = [line(0, "00"), ...lines.slice(1)];
  for (const n of [1, 2, 3]) assert.notEqual(ledgerMerkleRoot(resigned, n), ledgerMerkleRoot(lines, n), `a re-signed line 0 changes the root of line ${n}`);
  assert.equal(ledgerMerkleRoot([...lines, line(3, "99")], 3), ledgerMerkleRoot(lines, 3), "a later line does not change an earlier root");
  assert.throws(() => ledgerMerkleRoot(lines, 4), /MERKLE_RANGE/);
});

// S2 A, as tightened 2026-11-23: text is hashed exactly as written. Nothing on the signing or verifying path normalizes
// Unicode, so the two ways of writing "café" (NFC, one code point for é; NFD, e plus a combining accent) are different
// bytes, different signatures and different roots. A verifier that normalized would compute a root the writer never did.
test("text is hashed exactly as written: NFC and NFD forms of the same word give different canonical bytes and roots", () => {
  const nfc = { ...line(0, "ab"), note: "café" }, nfd = { ...line(0, "ab"), note: "café" };
  assert.equal(nfc.note.normalize("NFD"), nfd.note, "the two notes are canonically equivalent Unicode");
  assert.notEqual(canonical(nfc), canonical(nfd));
  assert.ok(canonical(nfc).includes("café") && canonical(nfd).includes("café"), "each is kept as written");
  assert.notEqual(ledgerMerkleRoot([nfc], 1), ledgerMerkleRoot([nfd], 1));
});
```

## tests/cross/merkle_check.py (b34068cf91cc837c5d8e8f41d4b3fddbc581154c)

```py
"""A second RFC 6962 Merkle Tree Hash, written apart from schemas/drafts/merkle.mjs (EYE-D-SCH3 L2 A).

Reads a JSON list of cases from stdin; each case is a list of leaves as hex. Prints a JSON list of the roots as hex.
"""
import hashlib
import json
import sys


def mth(leaves):
    if not leaves:
        return hashlib.sha256(b"").digest()
    if len(leaves) == 1:
        return hashlib.sha256(b"\x00" + leaves[0]).digest()
    k = 1
    while k * 2 < len(leaves):
        k *= 2
    return hashlib.sha256(b"\x01" + mth(leaves[:k]) + mth(leaves[k:])).digest()


cases = json.load(sys.stdin)
json.dump([mth([bytes.fromhex(x) for x in case]).hex() for case in cases], sys.stdout)
```

## schemas/drafts/README.md (4043136dc2aadb71fb830b952061182438c4bd14)

```md
# Schema drafts (roadmap v1.1)

The Claude seat writes these drafts; roadmap section 2 puts `schemas/drafts/` in Claude's write cone. **None of them is frozen.** Codex validates them (Claude never reviews Claude's output), and The Eye then freezes them into `schemas/frozen/` under its signature (board ticket SCH-FREEZE).

Since the adoption of [roadmap v1.1](../../docs/roadmap/OPHANIM_SERAPHIM_GOVERNANCE_ROADMAP_v1.1.md) there are **five** drafts. Each has exactly the fields v1.1 section 4 lists, in its order, except where The Eye has decided otherwise (below). Where the roadmap leaves a choice open, the draft makes one and lists it below. A listed choice is a proposal, not a decision, unless it is marked **Decided**.

The v1 drafts, and the validations made of them, stay in Git history and in [VALIDATION.md](VALIDATION.md).

| Ticket | Draft | v1.1 item |
|---|---|---|
| SCH-1 | `agent_identity_chain.v1.json` | 1 |
| SCH-5 | `model_route_policy.v1.json` (new in v1.1) | 2 |
| SCH-2 | `mandate_envelope.v1.json` | 3 |
| SCH-3 | `ledger_line.v1.json` | 4 |
| SCH-4 | `ab1405_report.v1.json` | 5 |

## What v1.1 changed

- **AgentIdentityChain.**
  - `seat_role` is now `BUILDER_CODE`, `BUILDER_POLICY`, `CHALLENGER` or `INSPECTOR`.
  - `provider_lab` is added: `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI` or `LOCAL_VPC`.
  - `model_digest` is replaced by `model_id` and `model_config_sha256`.
- **DynamicModelRoutePolicy** is new.
- **SignedMandateEnvelope** gains `route_policy_id`.
- **LedgerEvidenceLine** gains `provider_lab` and `model_id`, and the event kinds `MODEL_DISPATCHED` and `PROVIDER_FAILOVER`.
- **AB1405AuditBundle** gains `evaluated_models` and `independence_attestation.cross_lab_verifier_enforced`.

## What The Eye's decisions of 2026-11-23 changed

The Eye decided EYE-D-SCH5 option A and EYE-D-SIGBYTES option B ([packets](../../docs/decision-packets/)). Board ticket SCH-REV-1 carries the revision.

- **AgentIdentityChain** gains `base_weight_lineage`, after `provider_lab` (D7).
- **DynamicModelRoutePolicy:**
  - gains `eligible_vpc_lineages`, after `eligible_provider_labs` (R2);
  - `circuit_breaker_fail_rate` becomes the integer `circuit_breaker_fail_rate_ppm` (R5);
  - after part 2 of EYE-D-SCH5 (R1 C, R3 A, R4 C, R6 A, R7 A; ticket SCH-REV-2), `task_domain` has a grammar, micros are US dollars, `fallback_order` is the build order, and `fallback_vpc_lineages` is added after it.
- **AB1405AuditBundle:** `compliance_statement_sig` becomes `compliance_statement_sig_ed25519` (A6).
- **Every signed draft** names its signature field and signed bytes in an `x-seraphim-signature` annotation (S1). [`signed-bytes.mjs`](signed-bytes.mjs) builds the bytes.
- **LedgerEvidenceLine:** `prev_line_sha256` is defined to cover the previous line's signature (L1).

## What The Eye's second decisions of 2026-11-23 changed

The Eye decided EYE-D-SCH1 to EYE-D-SCH4, every item as its [packet](../../docs/decision-packets/) recommended, and EYE-D-A5 (at least ten years from a signed issuance). Board ticket SCH-REV-3 carries the revision; every choice in these four drafts is now **Decided**.

- **AgentIdentityChain:** no field changes. A key lives at most 24 hours (D6 B), and the router checks `model_id` against the allowlist (D3 A).
- **SignedMandateEnvelope:**
  - `originator_principal_id` is a typed id (M1 B);
  - globs are exact paths or `/**` prefixes (M3 B);
  - a child narrows its parent in six ways (M4 B);
  - `attempt_token` is 128 to 256 random bits in hex (M6 B).
- **LedgerEvidenceLine:**
  - an `EYE_DECISION` carries no mandate or attempt (L4 B);
  - `actor_uid` is typed (L5 B), and `attempt_token` takes the mandate's form;
  - `merkle_root_sha256` is defined, with [`merkle.mjs`](merkle.mjs) as the reference (L2 A);
  - the event kind `REPORT_ISSUED` records a bundle's issuance (A5).
- **AB1405AuditBundle:** `issued_ts_epoch` is added before `retention_until_ts_epoch` (A5), and evidence digests are the ledger's (A3 B).
- **Every draft** is read under a strict wire profile (S2 A), which is a reader for Codex to build (STRICT-JSON), not a schema change. Two of its rules were made explicit the same day, because a Merkle root (L2 A) is only repeatable if every verifier hashes the same bytes: every reader on the path refuses a duplicated key, and nothing normalizes text.

L9 (no cost on the ledger line) is still open and is not part of these decisions.

## Choices across all drafts

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D1 | Timestamps in seconds or milliseconds | **Decided (EYE-D-SCH1 D1 A).** Seconds. The roadmap's own durations are in seconds (315,576,000 for ten years; 31,536,000 for twelve months). |
| D2 | How an Ed25519 public key is encoded | **Decided (EYE-D-SCH1 D2 A).** 64 lower-case hex characters. Signatures are 128 hex characters. |
| P1 | The lab enumeration | **Decided (EYE-D-SCH1 P1 A).** `OPENAI`, `ANTHROPIC`, `GOOGLE`, `XAI`, `LOCAL_VPC`, exactly as v1.1 lists them. A new lab is a deliberate schema change plus a signed roster amendment. |
| S1 | What each signature covers (`originator_sig_ed25519`, `controller_sig_ed25519`, `compliance_statement_sig_ed25519`, `eye_approval_sig_ed25519`) | **Decided (EYE-D-SIGBYTES B).** Ed25519 over UTF-8 of `"seraphim-sig-v1\n"` + the schema's `$id` + `"\n"` + the RFC 8785 (JCS) form of the record without its own signature field. Only strings, safe integers, booleans, null, arrays and objects; a fraction is refused. The prefix stops one record type's signature from verifying as another's. SCH-1 has no signature field, so S1 does not apply to it. |
| S2 | A number written `1.0` on the wire | **Decided (EYE-D-SCH1 S2 A): a strict wire profile, applied before parsing.** Refuse any number with a fraction or exponent (`1.0`, `1e3`), `-0`, a duplicated object key, a lone surrogate and a byte-order mark, so every implementation reads and signs the same bytes. It is a reader, not a schema change: board ticket STRICT-JSON, for Codex to build and validate. `signed-bytes.mjs` works on parsed values and cannot see the token. Two rules, made explicit on 2026-11-23: **(1) duplicated keys** are refused by every reader that writes, signs, verifies a signature or recomputes a Merkle root, not only by writers, whichever value comes first. A lenient parser keeps the first or the last value, so two verifiers would hash different canonical bytes and disagree on a root. **(2) Text is kept exactly as written.** No reader, writer, canonicalizer or verifier applies Unicode normalization (NFC, NFD, NFKC or NFKD) or any other rewriting of strings, and invalid UTF-8 is refused, never replaced with U+FFFD (a lenient decoder turns different bytes into the same string). `café` written with one code point for é (NFC) and with e plus a combining accent (NFD) are different bytes, so different signatures and roots, by design: they commit to the bytes signed. Pinned for the reference code by `tests/merkle.test.mjs`. |

## agent_identity_chain.v1.json (SCH-1)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| D3 | The form of `model_id` | **Decided (EYE-D-SCH1 D3 A).** The provider's own model name: 1 to 128 characters from `A-Z a-z 0-9 . _ : @ / -`, starting with a letter or digit. The configuration is pinned separately, by `model_config_sha256`. The router refuses a `model_id` the signed allowlist does not list for that lab: the schema checks the form, the allowlist decides what is allowed. |
| D4 | Whether `parent_key_epoch_id` can be absent | **Decided (EYE-D-SCH1 D4 A).** Required. It is `null` only for an identity's first epoch. |
| D5 | Expiry after issue | **Decided (EYE-D-SCH1 D5 A).** A verifier check. JSON Schema cannot compare two fields. |
| D6 | A maximum key lifetime | **Decided (EYE-D-SCH1 D6 B).** 24 hours: `expires_ts_epoch − issued_ts_epoch ≤ 86400`, a verifier check. The router may issue shorter keys. |
| D7 | `base_weight_lineage` (EYE-D-SCH5 A) | **Decided field; its form is a draft choice.** A lower-case id of 1 to 64 characters from `a-z 0-9 . _ -`, so case can't make two lineages distinct. It must be a string on `LOCAL_VPC`, and may be `null` on a frontier lab, whose lab already distinguishes it. Fine-tunes of one base model share a lineage. Who declares a checkpoint's lineage, and on what evidence, is listed with the VPC digests in `router/allowlist.json` (EYE-02). |

## model_route_policy.v1.json (SCH-5)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| R1 | The form of `task_domain` | **Decided (EYE-D-SCH5 R1 C).** Lower case, with 2 to 4 dot-separated parts of `a-z 0-9` and inner hyphens, at most 128 characters (e.g. `code.build`). The Eye keeps the list of domains in use in `router/allowlist.json` (`task_domains`), so a new domain is a signed amendment, not a schema change. |
| R2 | `vpc_local_only` against two distinct labs | **Decided (EYE-D-SCH5 A).** Inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct, enforced by four rules in `allOf`:<br>(1) with `vpc_local_only` true, `eligible_provider_labs` is exactly `["LOCAL_VPC"]` and there are at least 2 lineages;<br>(2) with it false, at least 2 labs;<br>(3) `LOCAL_VPC` eligible requires at least 1 lineage;<br>(4) a lineage requires `LOCAL_VPC`.<br>Lineages are unique, 0 to 16. |
| R3 | The cost unit | **Decided (EYE-D-SCH5 R3 A).** Millionths of a US dollar, an integer up to 2^53−1. The router converts at the labs' published price lists. |
| R4 | `fallback_order` | **Decided (EYE-D-SCH5 R4 C).** It is the order labs are tried for build dispatch: 1 to 5 unique labs, each eligible (a verifier check). An eligible lab not listed serves review and challenge only. A failover never moves a review onto the builder's lab; that is enforced at run time (Wave 1's SoD check), not here. |
| R5 | The failure rate | **Decided (EYE-D-SIGBYTES B): integers only.** `circuit_breaker_fail_rate_ppm`, an integer from 0 to 1,000,000. |
| R6 | `eye_approval_sig_ed25519` | **Decided (EYE-D-SCH5 R6 A).** The approval stays in the record, and is `null` while the policy is a draft. A router refuses an unapproved policy. A policy is withdrawn only by a signed policy that replaces it, recorded as an `EYE_DECISION` ledger line. |
| R7 | Fallback inside `LOCAL_VPC` | **Decided (EYE-D-SCH5 R7 A).** `fallback_vpc_lineages` orders lineages for build dispatch, each in `eligible_vpc_lineages` (a verifier check). It is non-empty exactly when `LOCAL_VPC` is in `fallback_order` (two more `allOf` rules). An eligible lineage not listed serves review and challenge only. |

## mandate_envelope.v1.json (SCH-2)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| M1 | The form of `originator_principal_id` | **Decided (EYE-D-SCH2 M1 B).** A typed id: `eye:<key_id>` (64 lower-case hex, the hash of The Eye's key, as the acceptance gate pins it), `controller:<id>` (a lower-case id of 1 to 64 characters from `a-z 0-9 . _ -`) or `agent:<agent_uid>`. The type says whose key checks `originator_sig_ed25519`. The ledger's `actor_uid` has the same form (L5). |
| M2 | `parent_mandate_id` | **Decided (EYE-D-SCH2 M2 A).** Required. It is `null` only for a root mandate. |
| M3 | Glob syntax | **Decided (EYE-D-SCH2 M3 B).** Exact repository-relative paths, or directory prefixes ending in `/**`, and no other wildcard: segments of `A-Z a-z 0-9 . _ @ + -`, no leading `/`, no `.` or `..` segment, at most 256 characters. Child-inside-parent is then a prefix test, the rule `cone-check.mjs` already applies to write cones, and no glob library needs pinning. `src/leases/*.ts` becomes `src/leases/**`. |
| M4 | Attenuation | **Decided (EYE-D-SCH2 M4 B).** A child narrows its parent: its globs lie inside the parent's, it keeps every path the parent forbids, it expires no later, its `reversibility_ceiling` is not above the parent's (in the enum's order), its `route_policy_id` is the parent's, and its spend cap is not above the parent's. A verifier check against the parent record; what remains of the parent's spend depends on the ledger, so the controller enforces that at run time. The tests pin the rules with a reference `narrows()`. |
| M5 | Spend | **Decided (with EYE-D-SCH5 R3 A).** An integer number of millionths of a US dollar, 0 to 2^53−1. |
| M6 | `attempt_token` | **Decided (EYE-D-SCH2 M6 B).** 32 to 64 lower-case hex characters (128 to 256 random bits), used once; the controller checks reuse against the ledger. |
| M8 | Expiry after issue | **Decided (EYE-D-SCH2 M8 A).** A verifier check. |
| M9 | `route_policy_id` | **Decided (EYE-D-SCH2 M9 A).** Must name a policy The Eye approved (SCH-5). Resolving it is a verifier check. |

## ledger_line.v1.json (SCH-3)

| # | Open in the roadmap | Draft choice |
|---|---|---|
| L1 | Where the chain starts, and what it hashes | `seq_no` starts at 0. `prev_line_sha256` is `null` exactly on line 0. **Decided (EYE-D-SIGBYTES B):** it is the SHA-256 of the previous line's full canonical bytes, signature included, so a re-signed line breaks the chain. |
| L2 | How `merkle_root_sha256` is built | **Decided (EYE-D-SCH3 L2 A).** The RFC 6962 (Certificate Transparency) Merkle Tree Hash over the full canonical bytes, signature included, of lines 0 to `seq_no − 1`; line 0 carries the empty tree's root, SHA-256 of the empty string. A line commits to everything before it, never to itself, and an auditor gets inclusion and consistency proofs without the whole log. Reference implementation: [`merkle.mjs`](merkle.mjs). A verifier recomputes the root from the lines as read under the strict wire profile (S2 A): duplicated keys refused, text never normalized. |
| L3 | `git_tree_sha256` | **Decided (EYE-D-SCH3 L3 A).** 64 hex characters, so Git's SHA-256 object format. The acceptance-gate proposal derives exactly this. |
| L4 | Whether every event has a mandate and an attempt | **Decided (EYE-D-SCH3 L4 B).** Every event does, except an `EYE_DECISION`, where `mandate_id` and `attempt_token` are both `null`: The Eye acts on its own authority, not under a mandate. Two if/then rules in `allOf` say so, one per side; the tests hold their event-kind lists to cover every kind once. |
| L5 | The form of `actor_uid` | **Decided (EYE-D-SCH3 L5 B).** The mandate's typed id (M1): `eye:<key_id>`, `controller:<id>` or `agent:<agent_uid>`. A line's `attempt_token` is the mandate's token, so it takes M6's form too. |
| L6 | `artifact_cas_digests` | **Decided (EYE-D-SCH3 L6 A).** Bare lower-case SHA-256 hex, unique. The list may be empty. |
| L9 | Cost on the ledger | **Open, found 2026-11-23.** No ledger line carries a cost; spend appears only as a cap on the mandate and the route policy. So the roadmap's "cost per verified merge" and an A/B test's cost figures have no source of record. Adding a spend field to the line is a schema change for The Eye (EYE-D-SCH3). |
| L8 | `provider_lab` and `model_id` on an event with no model, such as `EYE_DECISION` | **Decided (EYE-D-SCH3 L8 A).** Both are `null` together, which the verifier checks. |

## ab1405_report.v1.json (SCH-4, superseded by audit_record.v1.json)

**Superseded (EYE-D-LEGAL S1, 2026-11-23).** An outside-lab legal-authority audit found that this draft mixes three engagement types in one record, treats cross-lab review as legal independence, and records no authority for its claims (`docs/legal-audits/2026-11-23-authority-audit.md`). Its restructure is `audit_record.v1.json`, below. This file stays until The Eye freezes SCH-4 (SCH-4-FREEZE); its choices below are kept for the record, and A5 carries over.


| # | Open in the roadmap | Draft choice |
|---|---|---|
| A1 | Independence by mode | **Decided (EYE-D-SCH4 A1 A).** For `THIRD_PARTY_COVERED_AUDIT` and `SB813_IVO_ASSESSMENT`, the attestation must read `built_by_auditor: false`, `twelve_month_cooling_off_verified: true`, `fee_contingent_on_outcome: false` and `cross_lab_verifier_enforced: true`. `INTERNAL_GOVERNANCE` is not constrained. |
| A2 | Scope and the framework comparison | **Decided (EYE-D-SCH4 A2 A).** Free text, 1 to 65,536 code points, until counsel says what structure the law requires. |
| A3 | Evidence | **Decided (EYE-D-SCH4 A3 B).** At least one unique digest, and they are the same content-addressed digests the ledger records in `artifact_cas_digests`, so every item resolves to an artifact the ledger can show. |
| A4 | Remediations | **Decided (EYE-D-SCH4 A4 A).** May be empty. Each entry has exactly `owner`, `action` and `due_ts_epoch`. |
| A5 | Retention | **Decided (EYE-D-A5): at least ten years from a signed issuance.** `issued_ts_epoch` is added, and the verifier requires `retention_until_ts_epoch ≥ issued_ts_epoch + 315576000`; retaining longer passes. **Fixed seconds kept (EYE-D-LEGAL T1, 2026-11-23)** after the audit showed 315,576,000 s is not ten calendar years: over issue dates in 2027 to 2126, a retention up to 12 hours short of the calendar anniversary passes for 132 of 300 sampled dates, and one to the exact anniversary is refused for the other 168. The Eye kept the fixed rule knowing this; counsel reviews it (COUNSEL-AB1405, LA-11). The ledger establishes the issue: the earliest `REPORT_ISSUED` line naming the bundle's digest counts, and a bundle claiming a later issue fails. A margin inside the controller clock's stated accuracy is NOT_ESTABLISHED. A timestamp token over the digest proves the bytes existed, not that they were issued. Counsel confirms the legal reading (COUNSEL-AB1405). |
| A6 | `compliance_statement_sig_ed25519` | **Renamed and defined (EYE-D-SIGBYTES B).** It is the human lead's Ed25519 signature over the whole bundle, under S1, and `null` until the lead signs. |
| A7 | Limitations | **Decided (EYE-D-SCH4 A7 A).** A non-empty list of non-empty strings. |
| A8 | What the schema establishes | **Decided (EYE-D-SCH4 A8 A).** Shape only. It establishes no statutory compliance, and the contents come from the roadmap's secondary source; qualified counsel reviews the statutory content before the freeze (COUNSEL-AB1405). |
| A9 | `evaluated_models` | **Decided (EYE-D-SCH4 A9 A).** 1 to 256 entries. Each has exactly `provider_lab`, `model_id` and `config_sha256`. |
| A10 | `cross_lab_verifier_enforced` | **Decided (EYE-D-SCH4 A10 A).** Required in the attestation for every mode, and must be `true` for the covered modes. |

## audit_record.v1.json (SCH-4 restructured, SCH-REV-4)

The Eye's Final Decision **EYE-D-LEGAL S1** (2026-11-23): restructure SCH-4 now, so counsel reviews a concrete draft. The findings it answers are LA-5, LA-6, LA-7, LA-9, LA-10, LA-12, LA-13, LA-14, LA-18 and LA-19 of `docs/legal-audits/2026-11-23-authority-audit.md`. **Every statutory element is the audit's reading, NOT_ESTABLISHED until counsel confirms it** (COUNSEL-AB1405); the statute text could not be read in this environment. The schema checks shape only (A8).

| Part | What it holds | Finding |
|---|---|---|
| The envelope | `record_id`, `engagement_type`, `evaluated_models`, `evidence_cas_digests` (the ledger's digests, A3 B), `limitations_and_not_established` (never empty), `issued_ts_epoch`, `retention`, `record_sig_ed25519` | |
| `authority_records` | One per law, framework, order, contract or Seraphim policy relied on: `citation`, `source_version`, `authority_kind` (the eight kinds of `proposals/roadmap-v1.2/CROSSWALK.md`), `applicability` (`APPLIES`, `CONDITIONAL`, `NOT_APPLICABLE`, `NOT_ESTABLISHED`) with its basis, `effective_date`, `operative_date`, `exceptions_checked`, `verification_status`, and `established_by`, which `ESTABLISHED` requires | LA-14, LA-18, LA-19 |
| `findings` | Three kinds kept apart: `CONTROL_RESULT`, `APPLICABILITY` and `OBLIGATION_SATISFIED`. The last two name their authority records. | LA-14 |
| `covered_audit` | The auditor and registration status (`REGISTRY_NOT_OPEN` before the registry exists); the report elements, with the internal-framework assessment covering implementation and adherence; the full independence conditions; the signer's own dated compliance statement, with their authority. The six report elements are scope and objectives, results, remediations, the framework assessment, the limitations and the statement; counsel maps each to its clause. | LA-5, LA-9, LA-10 |
| `ivo_assessment` | Designation status and date, approved criteria apart from the methodologies the applicant submitted, and a fee not contingent on the result | LA-6, LA-13 |
| `internal_review` | The reviewer, and `statutory_audit: false`: an internal review claims no statutory compliance | LA-5 |
| `retention.retention_class` | `AB1405_AUDIT_DOCUMENTATION` (at least 315,576,000 s from the ledger's issue, EYE-D-A5 as kept by T1), `SB813_REDACTED_REPORT_INFORMATION`, `SB53_DISCLOSURE`, `SERAPHIM_VOLUNTARY_ARCHIVE` | LA-12 |

**The schema's rules.**
- Exactly the block matching `engagement_type` is an object; the other two are `null`.
- A covered audit requires every independence condition: no financial or business interest, not built or operated by the auditor, no review of its own work, no engagement employment conflict, no subject-matter employment within the prior 12 months, no unresolved impartiality threat, competence established, and no fee contingent on the outcome. It also requires Seraphim's own cross-lab rule (`SERAPHIM_VOLUNTARY`, EYE-D-SCH4 A1), which improves the review but is not legal independence.
- A covered audit keeps `AB1405_AUDIT_DOCUMENTATION`.
- An SB 813 IVO's fee is not contingent on the result.
- Dates are real `YYYY-MM-DD` dates or `null`, never guessed. The pattern encodes the Gregorian calendar: each month's own length, and February 29 only in a leap year (EYE-D-DATES A, 2026-11-23). It is generated by `gen-audit-record.mjs`, and `tests/schemas-pattern-grammar.test.mjs` checks it in JavaScript and Python.

**The verifier's rules** (reference: `verifyRecord` in `tests/schemas-audit-record.test.mjs`).
- A finding names only listed authorities and listed evidence.
- An authority is listed once.
- An `OBLIGATION_SATISFIED` finding is `ESTABLISHED` only if every authority it names is enacted or contractual, applies, has an established reading with its exceptions checked, and, for a law with a later trigger, is operative by the record's issue. Anything less fails the record rather than passing it.
- A compliance statement's date and the signer's signature are set together.
- An auditor has a registration number exactly when registered.
- An IVO has a designation date exactly when designated.

`record_sig_ed25519` authenticates the record's bytes; it is not the auditor's statement (LA-10).

## Pattern anchors (all drafts)

Every `pattern` starts with `^` and ends with `(?![\s\S])`, never `$`. In ECMA-262, the regex dialect JSON Schema specifies, `$` matches only at the end of the string. In Python's `re`, which `jsonschema` uses, `$` also matches just before a final line feed.

Codex found this while validating SCH-1 at `8d69c55`: Python jsonschema 4.26.0 accepted five fields with a trailing `\n`. `tests/schemas.test.mjs` and `tests/schemas-2-5.test.mjs` hold every draft to the anchor rule, and run the same cases through Python jsonschema when it is installed.

## Tests

Two further checks came from the builder team's reflection experiments (2026-11-23). `tests/schemas-ajv.test.mjs` compiles every schema under Ajv, a third implementation. `tests/fuzz/schema-fuzz.mjs` mutates valid records at random and compares the three implementations: 180,000 cases over three seeds gave no disagreement, and with the original trailing-newline bug planted it finds it 59 times in 10,000.

| File | What it checks |
|---|---|
| `tests/schemas.test.mjs` | SCH-1 |
| `tests/schemas-2-5.test.mjs` | SCH-2 to SCH-5, including R2's four rules |
| `tests/merkle.test.mjs` | L2 A. `merkle.mjs` against Certificate Transparency's reference vectors (every prefix of 8 leaves), a second implementation in Python (`tests/cross/merkle_check.py`, 0 to 70 leaves), and the ledger rules: line 0 has the empty root, a re-signed line changes every later root, a later line never changes an earlier one. S2 A's no-normalization rule: the NFC and NFD forms of the same word give different canonical bytes and roots (breaking `canonical()` to normalize to either form turns it red). |
| `tests/schemas-audit-record.test.mjs` | SCH-REV-4. `audit_record.v1.json`: the conventions (anchored patterns, closed objects, the signature annotation); exactly one engagement block per type; every independence condition and the cross-lab rule for covered audits; authority records and dates; the reference verifier's obligation rule both ways; retention by class; the record signature; and Python jsonschema and Ajv agreeing with the hand-written checker on over 300 cases. Ten deliberate breaks of the schema each turned it red. |
| `tests/signed-bytes.test.mjs` | S1. Each signed draft names its field. The exact bytes are checked, and are independent of key order and of the signature. A fraction is refused. A signature binds one record type. A second construction in Python (`tests/cross/jcs_bytes.py`) gives the same bytes. |

The Node checker (`tests/lib/mini-schema.mjs`) now also implements `allOf` and `contains`, and accepts the `x-seraphim-signature` annotation without letting it change a verdict. Thirteen deliberate breaks of the new rules each turned the tests red. Each break was one of:
- one of R2's four rules removed;
- lineages not unique;
- the rate a number again;
- SCH-1's VPC rule removed;
- an upper-case lineage allowed;
- the prefix dropped;
- the signature kept in its own bytes;
- fractions allowed;
- `contains` ignored;
- `allOf` ignored.

SCH-REV-3's new rules were broken on purpose too, 22 times, and each break turned the tests red:
- in the mandate: a `*` in a glob, no `/**`, a `.` segment, an Eye key of any length, an untyped id, an 8-hex token;
- in the ledger: either L4 branch dropped, `REPORT_ISSUED` left outside the rule, one null allowed, an untyped actor, the old token form, no `REPORT_ISSUED`;
- in `merkle.mjs`: halving instead of a power-of-two split, no leaf prefix, no node prefix, the signature left out, a line committing to itself;
- in the bundle: `issued_ts_epoch` not required, removed, fractional or negative (the last two needed a test of their own).

The local builder reported six escapes against the glob pattern at `8106de8`. Braces hid a leading `/` or a `..` segment from the lookaheads (`{,/etc/passwd}`, `{..,..}/controller/gate.ts`, `src/{..}/controller/gate.ts`, `{a,../b}`), and `?` matched a dot (`src/.?/controller/gate.ts`, `src/?./x`). M3 B's pattern refuses all six, in both glob fields. The tests now list them, and a test of what the pattern means checks 20,000 generated paths: every glob admitted must be plain path segments with an optional trailing `/**`. With the old pattern put back, both tests fail. The three-implementation fuzzer could not find this class, because all three agreed the strings were valid.

After the revision, `node tests/fuzz/schema-fuzz.mjs --cases 10000` gave 60,000 cases over the six schemas with no disagreement between the three implementations.
```
