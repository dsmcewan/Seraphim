import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { check } from "./lib/mini-schema.mjs";

const require = createRequire(import.meta.url);
const Ajv = require("ajv/dist/2020").default;

const schema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "seraphim:schemas/test-own-props.v1.json",
  type: "object",
  properties: {
    name: { type: "string" },
    nested: {
      type: "object",
      properties: {
        val: { type: "integer" },
      },
      additionalProperties: false,
    },
  },
  additionalProperties: false,
};

const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true });
const validateAjv = ajv.compile(schema);

const PY_PROBE = spawnSync("python3", ["-c", "import jsonschema"], { encoding: "utf8" });
const hasPython = PY_PROBE.status === 0;

const OWN_NAMES = ["toString", "constructor", "__proto__", "hasOwnProperty"];

test("mini-schema and Ajv refuse extra inherited properties under additionalProperties: false (top-level and nested)", () => {
  const validRecord = { name: "ok", nested: { val: 42 } };
  assert.equal(check(schema, validRecord).length, 0, "valid record passes mini-schema");
  assert.equal(validateAjv(validRecord), true, "valid record passes Ajv");

  for (const prop of OWN_NAMES) {
    // Top-level extra property
    const objTop = JSON.parse(`{"name":"ok","nested":{"val":42},"${prop}":"extra"}`);
    const miniErrorsTop = check(schema, objTop);
    assert.ok(miniErrorsTop.length > 0, `mini-schema should refuse top-level extra property ${prop}`);
    const ajvValidTop = validateAjv(objTop);
    assert.equal(ajvValidTop, false, `Ajv should refuse top-level extra property ${prop}`);

    // Nested extra property
    const objNested = JSON.parse(`{"name":"ok","nested":{"val":42,"${prop}":"extra"}}`);
    const miniErrorsNested = check(schema, objNested);
    assert.ok(miniErrorsNested.length > 0, `mini-schema should refuse nested extra property ${prop}`);
    const ajvValidNested = validateAjv(objNested);
    assert.equal(ajvValidNested, false, `Ajv should refuse nested extra property ${prop}`);
  }
});

test("Python jsonschema agrees on refusing extra inherited properties under additionalProperties: false", { skip: !hasPython ? "python3 jsonschema not available" : false }, () => {
  const code = `
import json, sys
from jsonschema import Draft202012Validator
schema = json.loads(sys.argv[1])
record = json.loads(sys.argv[2])
v = Draft202012Validator(schema)
print("1" if v.is_valid(record) else "0")
`;
  for (const prop of OWN_NAMES) {
    const objTop = JSON.parse(`{"name":"ok","nested":{"val":42},"${prop}":"extra"}`);
    const resTop = spawnSync("python3", ["-c", code, JSON.stringify(schema), JSON.stringify(objTop)], { encoding: "utf8" });
    assert.equal(resTop.status, 0, resTop.stderr);
    assert.equal(resTop.stdout.trim(), "0", `Python should refuse top-level ${prop}`);

    const objNested = JSON.parse(`{"name":"ok","nested":{"val":42,"${prop}":"extra"}}`);
    const resNested = spawnSync("python3", ["-c", code, JSON.stringify(schema), JSON.stringify(objNested)], { encoding: "utf8" });
    assert.equal(resNested.status, 0, resNested.stderr);
    assert.equal(resNested.stdout.trim(), "0", `Python should refuse nested ${prop}`);
  }
});
