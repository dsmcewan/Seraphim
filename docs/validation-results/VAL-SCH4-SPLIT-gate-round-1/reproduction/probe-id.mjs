// The ID grammar of the two new envelope fields, taken straight from the committed schema, checked by mini-schema, Ajv and Python jsonschema.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const W = process.argv[2];
const { check } = await import(join(W, "tests/lib/mini-schema.mjs"));
const schema = JSON.parse(readFileSync(join(W, "schemas/drafts/audit_record.v1.json"), "utf8"));
const Ajv = createRequire(join(W, "package.json"))("ajv/dist/2020").default;
const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true });
const subs = { engagement_id: schema.properties.engagement_id, contracting_entity_id: schema.properties.contracting_entity_id };
console.log("required:", schema.required.slice(0, 4).join(", "), "...");
console.log("subschemas identical apart from description:", JSON.stringify({ ...subs.engagement_id, description: 0 }) === JSON.stringify({ ...subs.contracting_entity_id, description: 0 }));
console.log("pattern:", subs.engagement_id.pattern, "| type:", subs.engagement_id.type);
const values = ["", "a", "A9", "0", ".a", "-a", "_a", ":a", "a b", "a\n", "a\r", "\na", "a\t", "é", "aé", "a ", "a b", "٣", "a٣", "ａ", "a".repeat(128), "a".repeat(129), "a.b:c_d-e", "a..b", "x".repeat(127) + ".", 123, null, true, ["a"], { a: 1 }];
const label = v => typeof v === "string" ? JSON.stringify(v.length > 12 ? `${v.slice(0, 3)}…(${v.length})` : v) : JSON.stringify(v);
const result = {};
for (const [name, sub] of Object.entries(subs)) {
  const validate = ajv.compile({ ...sub });
  const py = spawnSync("python3", ["-I", "-c", `import json,sys\nfrom jsonschema import Draft202012Validator as V\ns=json.loads(sys.argv[1]); v=V(s); vals=json.load(sys.stdin)\nprint(json.dumps([v.is_valid(x) for x in vals]))`, JSON.stringify(sub)], { input: JSON.stringify(values), encoding: "utf8" });
  if (py.status !== 0) { console.log("python failed", py.stderr); process.exit(2); }
  result[name] = JSON.parse(py.stdout).map((p, i) => ({ v: values[i], mini: check(sub, values[i]).length === 0, ajv: Boolean(validate(values[i])), py: p }));
}
let disagreements = 0;
for (const [name, rows] of Object.entries(result)) for (const r of rows) {
  const agree = r.mini === r.ajv && r.ajv === r.py; if (!agree) disagreements++;
  if (name === "engagement_id" || !agree) console.log(`${agree ? "  " : "!!"} ${name.padEnd(22)} ${label(r.v).padEnd(18)} mini=${r.mini} ajv=${r.ajv} py=${r.py}`);
}
const same = JSON.stringify(result.engagement_id.map(r => [r.mini, r.ajv, r.py])) === JSON.stringify(result.contracting_entity_id.map(r => [r.mini, r.ajv, r.py]));
console.log(`disagreements between implementations: ${disagreements}; both fields behave identically: ${same}`);
