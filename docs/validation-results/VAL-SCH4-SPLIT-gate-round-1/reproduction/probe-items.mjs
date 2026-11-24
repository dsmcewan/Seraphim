// Board writer's own reproduction of Codex's items 5 and 8 (from the report's recipes, not from its held-out files).
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const W = process.argv[2];
const m = await import(join(W, "tests/_probe-export.mjs"));
const { record, verifyRecord, SCHEMA, clone, check } = m;
const out = (...a) => console.log("PROBE", ...a);
// item 5: an ENACTED_OPERATIVE authority whose operative_date is in the future or unknown, record issued in 2027
const met = (auth, more = {}) => { const r = record(); Object.assign(r.authority_records[0], auth); r.findings[1] = { ...r.findings[1], status: "ESTABLISHED", ...more }; return r; };
const base = { verification_status: "ESTABLISHED", established_by: "Counsel, example", applicability: "APPLIES", exceptions_checked: true };
for (const [label, a] of [["ENACTED_OPERATIVE, operative_date 2029-01-01", { ...base, authority_kind: "ENACTED_OPERATIVE", operative_date: "2029-01-01" }],
                          ["ENACTED_OPERATIVE, operative_date null", { ...base, authority_kind: "ENACTED_OPERATIVE", operative_date: null }],
                          ["ENACTED_FUTURE, operative_date 2029-01-01 (control: should be refused)", { ...base, authority_kind: "ENACTED_FUTURE", operative_date: "2029-01-01" }]]) {
  const r = met(a); out(`item5 issued_ts_epoch=${r.issued_ts_epoch} ${label}: schema errors=${check(SCHEMA, r).length}, verifyRecord errors=${verifyRecord(r).length}`);
}
// item 8: an own property named like an Object.prototype member
const Ajv = createRequire(join(W, "package.json"))("ajv/dist/2020").default;
const ajv = new Ajv({ strict: true, strictTypes: false, unicodeRegExp: true }); ajv.addKeyword("x-seraphim-signature");
const { $id, ...rest } = SCHEMA; const ajvValid = ajv.compile(rest);
const cases = [["control", record()]];
for (const k of ["toString", "constructor", "__proto__", "hasOwnProperty", "unknown_extra_field"]) cases.push([k, JSON.parse(JSON.stringify(record()).replace(/^\{/, `{${JSON.stringify(k)}:1,`))]);
const py = spawnSync("python3", ["-I", join(W, "tests/cross/jsonschema_check.py"), join(W, m.FILE)], { input: JSON.stringify(cases.map(([name, r]) => ({ name, record: r }))), encoding: "utf8", maxBuffer: 64 << 20 });
const pyres = JSON.parse(py.stdout);
for (const [name, r] of cases) out(`item8 own property ${name.padEnd(22)} own=${Object.prototype.hasOwnProperty.call(r, name)} mini=${check(SCHEMA, r).length === 0} ajv=${Boolean(ajvValid(r))} py=${pyres[name]}`);
