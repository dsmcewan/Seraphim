import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { check } from "./lib/mini-schema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const Ajv = createRequire(import.meta.url)("ajv/dist/2020").default;
const compile = schema => {
  const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true });
  ajv.addKeyword("x-seraphim-signature");
  const { $id, ...rest } = schema;
  return ajv.compile(rest);
};

const SCHEMA_PATH = "seats/xai/review_result.v1.json";
const ROLE_CARD_PATH = "seats/xai/adversarial-reviewer.md";

const loadSchema = () => JSON.parse(readFileSync(join(ROOT, SCHEMA_PATH), "utf8"));
const loadRoleCard = () => readFileSync(join(ROOT, ROLE_CARD_PATH), "utf8");

const makeValidResult = () => ({
  candidate_commit: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  candidate_files: [
    {
      path: "seats/xai/adversarial-reviewer.md",
      digest: "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789"
    }
  ],
  lab: "xai",
  model_asked: "grok-4.6",
  model_served: "grok-4.6",
  findings: [
    {
      severity: "block",
      file: "seats/xai/adversarial-reviewer.md",
      line: 12,
      flaw: "Path traversal vulnerability in role card parser",
      reproduction: "Run node --test with malicious filename"
    }
  ],
  could_not_check: [
    "External network calls through proxy"
  ],
  budget_used: 1,
  activation_authority: "NONE"
});

test("the schema accepts a valid result", () => {
  const schema = loadSchema();
  const validate = compile(schema);
  const sample = makeValidResult();

  assert.equal(validate(sample), true, JSON.stringify(validate.errors));
  assert.deepEqual(check(schema, sample), []);
});

test("the schema refuses a result with a missing digest", () => {
  const schema = loadSchema();
  const validate = compile(schema);

  // Missing candidate commit digest
  const withoutCommitDigest = makeValidResult();
  delete withoutCommitDigest.candidate_commit;
  assert.equal(validate(withoutCommitDigest), false);
  assert.ok(check(schema, withoutCommitDigest).length > 0);

  // Missing file digest
  const withoutFileDigest = makeValidResult();
  withoutFileDigest.candidate_files = [{ path: "seats/xai/adversarial-reviewer.md" }];
  assert.equal(validate(withoutFileDigest), false);
  assert.ok(check(schema, withoutFileDigest).length > 0);
});

test("the schema refuses an extra field", () => {
  const schema = loadSchema();
  const validate = compile(schema);

  // Extra top-level property
  const withExtraTopLevel = { ...makeValidResult(), unexpected_field: "disallowed" };
  assert.equal(validate(withExtraTopLevel), false);
  assert.ok(check(schema, withExtraTopLevel).length > 0);

  // Extra property in candidate file item
  const withExtraFileProp = makeValidResult();
  withExtraFileProp.candidate_files = [
    { ...withExtraFileProp.candidate_files[0], extra_prop: 123 }
  ];
  assert.equal(validate(withExtraFileProp), false);
  assert.ok(check(schema, withExtraFileProp).length > 0);

  // Extra property in finding item
  const withExtraFindingProp = makeValidResult();
  withExtraFindingProp.findings = [
    { ...withExtraFindingProp.findings[0], extra_prop: "bad" }
  ];
  assert.equal(validate(withExtraFindingProp), false);
  assert.ok(check(schema, withExtraFindingProp).length > 0);
});

test("the schema refuses a served model that differs from the one asked for", () => {
  const schema = loadSchema();
  const validate = compile(schema);

  const mismatched = {
    ...makeValidResult(),
    model_asked: "grok-4.6",
    model_served: "grok-4.7"
  };

  assert.equal(validate(mismatched), false);
  assert.ok(check(schema, mismatched).length > 0);
});

test("the role card says the reviewer has no tools and must answer in one turn", () => {
  const content = loadRoleCard();

  // Role card frontmatter specifies tools: [] or empty list
  assert.match(content, /^tools:\s*\[\s*\]/m);

  // Must explicitly state no tools
  assert.match(content, /no tools/i);

  // Must explicitly state one turn
  assert.match(content, /one turn/i);

  // Must state never edits files and never rules on acceptance
  assert.match(content, /never edit/i);
  assert.match(content, /never rule.*accept/i);
});
