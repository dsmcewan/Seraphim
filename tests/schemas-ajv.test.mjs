// A third implementation beside the hand-written checker and Python jsonschema: every schema compiles under Ajv
// (Draft 2020-12) in strict mode, which refuses an unknown keyword or format and an invalid pattern. Kept from the
// reflection experiment schemas/ajv (2026-11-23): on the 1,161 cases the schema tests exercise, Ajv and the hand-written
// checker gave the same verdict every time. `strictTypes` is off: it is a style rule about repeating `type` inside
// conditional branches, not a verdict.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
const compile = schema => { const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }); ajv.addKeyword("x-seraphim-signature"); const { $id, ...rest } = schema; return ajv.compile(rest); };
const FILES = [...readdirSync(join(ROOT, "schemas/drafts")).filter(f => f.endsWith(".json")).map(f => join("schemas/drafts", f)), "proposals/router-allowlist/router_allowlist.v1.json"];
const load = f => JSON.parse(readFileSync(join(ROOT, f), "utf8"));

test("every schema compiles under Ajv in strict mode", () => {
  assert.equal(FILES.length, 7, "the five v1.1 drafts, audit_record.v1.json (SCH-4 restructured, SCH-REV-4) and the allowlist");
  for (const f of FILES) assert.doesNotThrow(() => compile(load(f)), f);
  assert.throws(() => compile({ type: "string", format: "uuid" }), /unknown format/);
  assert.throws(() => compile({ type: "string", "x-other": 1 }), /unknown keyword/);
  assert.throws(() => compile({ type: "string", pattern: "(" }), /pattern|regular expression|Invalid/i);
});

test("Ajv and the hand-written checker agree on the allowlist proposal and on every one-field deletion and type swap of it", () => {
  const schema = load("proposals/router-allowlist/router_allowlist.v1.json"), validate = compile(schema), good = load("proposals/router-allowlist/allowlist.proposed.json");
  const cases = [["proposed", good]];
  for (const k of Object.keys(good)) { const d = { ...good }; delete d[k]; cases.push([`without ${k}`, d]); for (const v of [null, 0, "x", [], {}, true]) cases.push([`${k} = ${JSON.stringify(v)}`, { ...good, [k]: v }]); }
  for (const k of Object.keys(good.labs[0])) for (const v of [null, 0, "x", [], {}]) cases.push([`labs[0].${k} = ${JSON.stringify(v)}`, { ...good, labs: [{ ...good.labs[0], [k]: v }, ...good.labs.slice(1)] }]);
  assert.ok(cases.length > 80);
  let invalid = 0;
  for (const [name, doc] of cases) { const mini = check(schema, doc).length === 0; assert.equal(validate(doc), mini, name); if (!mini) invalid++; }
  assert.ok(invalid > 60 && invalid < cases.length, "the cases include valid and invalid documents");
});
