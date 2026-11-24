Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `f4f5c7bb4e687959a90413a90afb7795e360bb43`.

# SHARED-CHECKER-FIX

Codex dispatches Google's implementer seat for the one retry under EYE-D-BATCH10.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag VAL-SCH-V11 and VAL-ALLOWLIST for re-pinning after the fix commit. Their brief edits are outside the write cone.

## SEAT PLAN

Budget at most 15 tool calls.

Do not run npm test. Do not start a background process. Do not wait or poll. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Read nothing else. The sources are in this brief. Do not run `cat` on these files again. If one more file is needed, use one call to `run_command` with `sed -n` for the needed lines. Use `run_command` with `cat` or `sed -n` for any necessary file read. Never use the view or search tools.
2. Write the failing tests in one edit. In the new test file, compare mini-schema with Ajv in-process. Probe Python with `python3 -c 'import jsonschema'`. Run the Python comparison only if that probe succeeds. Otherwise visibly skip that comparison and report the skip in your result note. The host runs the three-way 10,000-case differential fuzz.
3. Run `node --test tests/schemas-mini-schema-own.test.mjs tests/signed-bytes.test.mjs` once. Expect red.
4. Make the fixes in at most two edits.
5. Run `node --test tests/schemas-mini-schema-own.test.mjs tests/signed-bytes.test.mjs` once. Expect green.
6. Run `git checkout -b batch10/SHARED-CHECKER-FIX`, `git add` only the four write-cone files, then `git -c user.name='Seraphim batch10 seat' -c user.email='seat@batch10.invalid' commit -m '<a plain message with no model name>'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets SHARED-CHECKER-FIX --files tests/lib/mini-schema.mjs,schemas/drafts/signed-bytes.mjs,tests/schemas-mini-schema-own.test.mjs,tests/signed-bytes.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed and what remains NOT_ESTABLISHED.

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

## tests/lib/mini-schema.mjs (82c341523ee4013c42eb9571014bea6db2b27168)

```mjs
// A deliberately small JSON Schema checker for the drafts in schemas/drafts/: it implements only the keywords
// those drafts use and refuses any other keyword, so a draft cannot silently rely on a rule this checker would
// ignore. Python jsonschema (tests/cross/) is the second, independent implementation the drafts are held to.
const KNOWN = new Set(["$schema", "$id", "title", "description", "type", "required", "properties",
  "additionalProperties", "pattern", "enum", "const", "minimum", "maximum", "minLength", "maxLength",
  "items", "minItems", "maxItems", "uniqueItems", "if", "then", "allOf", "contains",
  // An annotation (Draft 2020-12 lets a schema carry unknown keywords as annotations): what a record's signature
  // covers (EYE-D-SIGBYTES B). It never changes a verdict; schemas/drafts/signed-bytes.mjs reads it.
  "x-seraphim-signature"]);

const typeOf = v => v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;

// JSON equality, independent of object key order (const, uniqueItems).
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}`
  : JSON.stringify(v);

export function check(schema, value, path = "$") {
  for (const k of Object.keys(schema)) if (!KNOWN.has(k)) throw Error(`mini-schema does not implement "${k}" (at ${path})`);
  if (("if" in schema) !== ("then" in schema)) throw Error(`mini-schema implements "if" only together with "then" (at ${path})`);
  const errors = [];
  const t = typeOf(value);
  if (schema.type) {
    const allowed = [].concat(schema.type);
    if (!allowed.includes(t) && !(t === "integer" && allowed.includes("number"))) {
      errors.push(`${path}: expected ${allowed.join("|")}, got ${t}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.some(e => canon(e) === canon(value))) errors.push(`${path}: ${JSON.stringify(value)} is not one of ${schema.enum.join(", ")}`);
  if ("const" in schema && canon(schema.const) !== canon(value)) errors.push(`${path}: must be ${JSON.stringify(schema.const)}`);
  if (t === "string") {
    const len = [...value].length;  // JSON Schema counts code points, not UTF-16 units
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) errors.push(`${path}: does not match ${schema.pattern}`);
    if (schema.minLength !== undefined && len < schema.minLength) errors.push(`${path}: shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && len > schema.maxLength) errors.push(`${path}: longer than ${schema.maxLength}`);
  }
  if (t === "integer" || t === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: below ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: above ${schema.maximum}`);
  }
  if (t === "array") {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.uniqueItems && new Set(value.map(canon)).size !== value.length) errors.push(`${path}: items are not unique`);
    if (schema.items) value.forEach((v, i) => errors.push(...check(schema.items, v, `${path}[${i}]`)));
  }
  if (t === "object") {
    for (const r of schema.required ?? []) if (!(r in value)) errors.push(`${path}: missing ${r}`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (sub) errors.push(...check(sub, v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errors.push(`${path}: unexpected field ${k}`);
    }
  }
  if (t === "array" && schema.contains && !value.some(v => check(schema.contains, v, path).length === 0)) {
    errors.push(`${path}: no item matches ${JSON.stringify(schema.contains)}`);
  }
  for (const sub of schema.allOf ?? []) errors.push(...check(sub, value, path));
  if ("if" in schema && check(schema.if, value, path).length === 0) errors.push(...check(schema.then, value, path));
  return errors;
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

## tests/signed-bytes.test.mjs (fa4520e9341d81a19ece426b4337099d5c566cf3)

```mjs
// EYE-D-SIGBYTES B: what each signature covers. Every signed draft names its field; the bytes are the domain prefix,
// the schema's $id and the record's RFC 8785 form without that field; a signature binds one record type; a second,
// Python construction of the bytes agrees.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash, generateKeyPairSync, sign, verify } from "node:crypto";
import { signedBytes, canonical, DOMAIN } from "../schemas/drafts/signed-bytes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const load = f => JSON.parse(readFileSync(join(ROOT, "schemas/drafts", f), "utf8"));
const SIGNED = {
  "mandate_envelope.v1.json": "originator_sig_ed25519",
  "ledger_line.v1.json": "controller_sig_ed25519",
  "ab1405_report.v1.json": "compliance_statement_sig_ed25519",
  "model_route_policy.v1.json": "eye_approval_sig_ed25519",
};
const sha = b => createHash("sha256").update(b).digest("hex");
const record = { mandate_id: "m-1", max_spend_micros: 2500000, allowed_write_globs: ["src/**"], parent_mandate_id: null, originator_sig_ed25519: "ab".repeat(64) };

test("each signed draft names its signature field; the identity chain carries none", () => {
  for (const [f, field] of Object.entries(SIGNED)) {
    const s = load(f), a = s["x-seraphim-signature"];
    assert.equal(a.field, field, f);
    assert.equal(a.algorithm, "Ed25519", f);
    assert.ok(a.signed_bytes.includes(s.$id) && a.signed_bytes.includes(DOMAIN), f);
    assert.ok(field in s.properties && s.required.includes(field), `${f}: ${field} is a required field`);
  }
  assert.equal("x-seraphim-signature" in load("agent_identity_chain.v1.json"), false);
  assert.throws(() => signedBytes(load("agent_identity_chain.v1.json"), {}), /UNSIGNED_SCHEMA/);
});

test("the bytes: prefix, $id, then JCS without the signature field, independent of key order and of the signature", () => {
  const s = load("mandate_envelope.v1.json");
  const b = signedBytes(s, record).toString("utf8");
  assert.equal(b, `seraphim-sig-v1\nseraphim:schemas/mandate_envelope.v1.json\n{"allowed_write_globs":["src/**"],"mandate_id":"m-1","max_spend_micros":2500000,"parent_mandate_id":null}`);
  const reordered = Object.fromEntries(Object.entries(record).reverse());
  assert.equal(signedBytes(s, reordered).toString("utf8"), b);
  assert.equal(signedBytes(s, { ...record, originator_sig_ed25519: null }).toString("utf8"), b, "the signature field is never covered");
  assert.notEqual(signedBytes(s, { ...record, max_spend_micros: 2500001 }).toString("utf8"), b, "every other field is");
});

test("only integers are signed: a fraction, an unsafe integer or a non-JSON value is refused", () => {
  const s = load("model_route_policy.v1.json");
  for (const v of [0.25, 2 ** 53, -(2 ** 53), NaN, Infinity, undefined, () => 1]) {
    assert.throws(() => signedBytes(s, { circuit_breaker_fail_rate_ppm: v }), /NOT_CANONICAL/, String(v));
  }
  assert.equal(canonical({ b: [1, -1, 0], a: "x\n " }), '{"a":"x\\n ","b":[1,-1,0]}');
});

test("a signature binds one record type: the same fields signed as a mandate do not verify as any other record", () => {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const fields = { mandate_id: "m-1", seq_no: 1 };
  const signedAs = f => ({ ...fields, [SIGNED[f]]: sign(null, signedBytes(load(f), fields), privateKey).toString("hex") });
  const m = signedAs("mandate_envelope.v1.json");
  assert.ok(verify(null, signedBytes(load("mandate_envelope.v1.json"), m), publicKey, Buffer.from(m.originator_sig_ed25519, "hex")));
  for (const other of Object.keys(SIGNED).filter(f => f !== "mandate_envelope.v1.json")) {
    assert.equal(verify(null, signedBytes(load(other), m), publicKey, Buffer.from(m.originator_sig_ed25519, "hex")), false, other);
  }
  // Nor do the bare canonical bytes (the rule before EYE-D-SIGBYTES B).
  assert.equal(verify(null, Buffer.from(canonical(fields)), publicKey, Buffer.from(m.originator_sig_ed25519, "hex")), false);
});

const PY = spawnSync("python3", ["-I", "--version"], { encoding: "utf8" });
test("a second, Python construction of the bytes agrees on every case", { skip: PY.status !== 0 ? "python3 is not installed" : false }, () => {
  const cases = [];
  for (const [f, field] of Object.entries(SIGNED)) {
    const s = load(f);
    for (const [n, r] of Object.entries({
      plain: { ...record, [field]: "ab".repeat(64) }, unsigned: { ...record, [field]: null },
      nested: { a: { z: [1, { y: null, b: true }], a: "é ✓ \u0085 \"q\" \\ \t" }, [field]: "x" },
      edges: { max: 2 ** 53 - 1, min: -(2 ** 53 - 1), zero: 0, empty: "", list: [], obj: {} },
      fraction: { r: 0.5 },
    })) cases.push({ name: `${f} ${n}`, schema_id: s.$id, sig_field: field, record: r, node: n === "fraction" ? "REFUSED" : sha(signedBytes(s, r)) });
  }
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jcs_bytes.py")], { input: JSON.stringify(cases), encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  for (const c of cases) assert.equal(py[c.name], c.node, c.name);
});
```

## tests/cross/jcs_bytes.py (b74b87b88d36bf5a331f02632d2cc0b682f5148c)

```py
"""A second, independent construction of the EYE-D-SIGBYTES B signed bytes, beside schemas/drafts/signed-bytes.mjs.
Reads [{"name", "schema_id", "sig_field", "record"}] as JSON on stdin; prints {name: sha256 hex of the bytes, or
"REFUSED"} as JSON. Valid only for records whose object keys are ASCII, where Python's code-point key order equals
RFC 8785's UTF-16 order; the caller keeps to that. Run with `python3 -I`."""
import hashlib
import json
import sys


def canonical(v):
    if v is None or isinstance(v, bool) or isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, int):
        if abs(v) > 2**53 - 1:
            raise ValueError("unsafe integer")
        return str(v)
    if isinstance(v, float):
        raise ValueError("fractional number")
    if isinstance(v, list):
        return "[" + ",".join(canonical(x) for x in v) + "]"
    if isinstance(v, dict):
        if any(not k.isascii() for k in v):
            raise ValueError("non-ASCII key: outside this checker's scope")
        return "{" + ",".join(json.dumps(k) + ":" + canonical(v[k]) for k in sorted(v)) + "}"
    raise ValueError(type(v).__name__)


out = {}
for c in json.load(sys.stdin):
    rest = {k: v for k, v in c["record"].items() if k != c["sig_field"]}
    try:
        data = ("seraphim-sig-v1\n" + c["schema_id"] + "\n" + canonical(rest)).encode("utf-8")
        out[c["name"]] = hashlib.sha256(data).hexdigest()
    except ValueError:
        out[c["name"]] = "REFUSED"
print(json.dumps(out))
```

## tests/fuzz/schema-fuzz.mjs (selected lines)

```text
    12	import { createRequire } from "node:module";
    13	import { spawnSync } from "node:child_process";
    17	const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
   120	    const path = overrides[t.file] ?? join(ROOT, t.file), schema = JSON.parse(readFileSync(path, "utf8")), ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }); ajv.addKeyword("x-seraphim-signature");
   121	    const { $id, ...rest } = schema; const validate = ajv.compile(rest);
   126	    if (python) { const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), path], { input: JSON.stringify(list.map(c => ({ name: c.name, record: c.record }))), encoding: "utf8", maxBuffer: 1 << 30 });
   127	      if (run.status !== 0) throw Error(`python failed on ${t.file}: ${run.stderr.slice(0, 300)}`); py = JSON.parse(run.stdout); }
   129	    for (const c of list) { const mini = check(schema, c.record).length === 0, a = validate(c.record), p = py ? py[c.name] : mini; if (mini) valid++;
   130	      if (mini !== a || mini !== p) disagreements.push({ case: c.name, kinds: c.kinds, mini, ajv: a, python: py ? p : null, record: c.record }); }
```

## tests/cross/jsonschema_check.py (selected lines)

```text
     4	import json
     5	import sys
     7	from jsonschema import Draft202012Validator
     8	
     9	schema = json.load(open(sys.argv[1], encoding="utf-8"))
    10	Draft202012Validator.check_schema(schema)
    11	validator = Draft202012Validator(schema)
    12	cases = json.load(sys.stdin)
    13	print(json.dumps({c["name"]: validator.is_valid(c["record"]) for c in cases}))
```
