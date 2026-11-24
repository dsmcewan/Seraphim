// IMP-AUDIT-GEN (reflection cycle 2, schemas/generator-outside; EYE-D-REFLECT-2): schemas/drafts/audit_record.v1.json is
// generated, and its generator is committed beside it. Regenerating must give the committed bytes exactly, so the
// schema can be rebuilt and checked by anyone, and an edit made to the JSON by hand is caught.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { auditRecordSchemaText } from "../schemas/drafts/gen-audit-record.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA = join(ROOT, "schemas/drafts/audit_record.v1.json"), GEN = join(ROOT, "schemas/drafts/gen-audit-record.mjs");

test("the generator reproduces audit_record.v1.json byte for byte", () => {
  const text = auditRecordSchemaText();
  const parsed = JSON.parse(text);
  assert.ok(parsed.required.includes("engagement_id"), "generator schema required must include engagement_id");
  assert.ok(parsed.required.includes("contracting_entity_id"), "generator schema required must include contracting_entity_id");
  assert.equal(text, readFileSync(SCHEMA, "utf8"));
});

test("--check passes on the committed schema and fails on one edited by hand, naming the file", () => {
  assert.equal(spawnSync(process.execPath, [GEN, "--check"], { encoding: "utf8" }).status, 0);
  const dir = mkdtempSync(join(tmpdir(), "audit-gen-"));
  try {
    const edited = join(dir, "audit_record.v1.json");
    writeFileSync(edited, readFileSync(SCHEMA, "utf8").replace('"maxItems": 256', '"maxItems": 257'));
    const r = spawnSync(process.execPath, [GEN, "--check", "--out", edited], { encoding: "utf8" });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /audit_record\.v1\.json.*not what the generator gives/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
