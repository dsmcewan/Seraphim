// ALLOWLIST-DRAFT: the router/allowlist.json schema and the proposed initial roster (EYE-02 option A, decided by The
// Eye 2026-11-23). The proposal is exactly OpenAI, Anthropic and Google, no VPC, all pending The Eye's attestation; the
// schema and verifier refuse anything that could widen dispatch; the signature uses the EYE-D-SIGBYTES B bytes; an
// amendment chains to the version it replaces; Python jsonschema gives the same schema verdicts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { check } from "./lib/mini-schema.mjs";
import { signedBytes } from "../schemas/drafts/signed-bytes.mjs";
import { urlRefusal, SCHEMA, verifyAllowlist, blockersToSign, verifySignature, verifyAmendment, digest, approvedUnits } from "../proposals/router-allowlist/allowlist.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "proposals/router-allowlist");
const PROPOSED = JSON.parse(readFileSync(join(DIR, "allowlist.proposed.json"), "utf8"));
const END = "(?![\\s\\S])";
const LINE_ENDINGS = { LF: "\n", CRLF: "\r\n", CR: "\r", LS: " ", PS: " ", NEL: "\u0085" };
const clone = v => JSON.parse(JSON.stringify(v));

// A completed roster, as The Eye might fill the proposal in. Agreement names and model ids are placeholders.
const approved = () => {
  const d = clone(PROPOSED);
  d.task_domains = ["code.build", "policy.build", "review.challenge"];
  for (const l of d.labs) {
    l.status = "APPROVED";
    l.zero_retention.agreement_ref = `example zero-retention agreement for ${l.provider_lab}, 2026-11-23`;
    l.endpoints[0].model_ids = [`example-${l.provider_lab.toLowerCase()}-model`];
  }
  return d;
};
const vpcLab = (lineages = ["example-base-a", "example-base-b"]) => ({
  provider_lab: "LOCAL_VPC", status: "APPROVED", endpoints: [],
  vpc_checkpoints: lineages.map((g, i) => ({ checkpoint_id: `ckpt-${i}`, base_weight_lineage: g, weights_sha256: String(i + 1).repeat(64), lineage_evidence: "Publisher model card and release digest." })),
  zero_retention: { required: true, agreement_ref: "Runs inside the client perimeter; no egress.", attested_by: "THE_EYE" },
});
const keys = () => { const k = generateKeyPairSync("ed25519"); return { ...k, hex: k.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") }; };
const signed = (d, k) => ({ ...d, eye_sig_ed25519: sign(null, signedBytes(SCHEMA, d), k.privateKey).toString("hex") });

const allPatterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => allPatterns(v, `${at}.${k}`)),
  ...allPatterns(s.items, `${at}[]`), ...allPatterns(s.if, `${at}<if>`), ...allPatterns(s.then, `${at}<then>`),
  ...(s.allOf ?? []).flatMap((b, i) => allPatterns(b, `${at}<allOf ${i}>`)),
];

test("the schema: anchored patterns at every depth, closed objects, and the EYE-D-SIGBYTES B signature", () => {
  const ps = allPatterns(SCHEMA);
  assert.ok(ps.length >= 9);
  for (const [at, p] of ps) assert.ok(p.startsWith("^") && p.endsWith(END) && !/(^|[^\\])\$/.test(p), `${at}: ${p}`);
  const closed = (s, at) => { if (s?.type === "object") assert.equal(s.additionalProperties, false, at); for (const [k, v] of Object.entries(s?.properties ?? {})) closed(v, `${at}.${k}`); if (s?.items) closed(s.items, `${at}[]`); };
  closed(SCHEMA, "$");
  assert.equal(SCHEMA["x-seraphim-signature"].field, "eye_sig_ed25519");
  assert.ok(SCHEMA["x-seraphim-signature"].signed_bytes.includes(SCHEMA.$id));
  assert.deepEqual(SCHEMA.properties.labs.items.properties.provider_lab.enum, ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"]);
});

test("the proposal is EYE-02 A exactly: OpenAI, Anthropic, Google, no VPC, quorum 2, unsigned, every lab pending The Eye", () => {
  assert.deepEqual(verifyAllowlist(PROPOSED), []);
  assert.deepEqual(PROPOSED.labs.map(l => l.provider_lab), ["OPENAI", "ANTHROPIC", "GOOGLE"]);
  assert.deepEqual(PROPOSED.quorum, { min_distinct_labs_build_review: 2, require_distinct_challenger_lab: true, lineage_distinct_inside_vpc: true });
  assert.equal(PROPOSED.version, 1); assert.equal(PROPOSED.supersedes_sha256, null); assert.equal(PROPOSED.eye_sig_ed25519, null);
  for (const l of PROPOSED.labs) {
    assert.equal(l.status, "PENDING_ATTESTATION", l.provider_lab);
    assert.equal(l.zero_retention.agreement_ref, null, `${l.provider_lab}: no seat attests a contract`);
    assert.deepEqual(l.vpc_checkpoints, []); assert.deepEqual(l.endpoints[0].model_ids, [], `${l.provider_lab}: models are The Eye's to name`);
  }
  assert.deepEqual(PROPOSED.task_domains, [], "the domains in use are The Eye's to list (EYE-D-SCH5 R1 C)");
  assert.deepEqual(approvedUnits(PROPOSED), []);
  const b = blockersToSign(PROPOSED);
  assert.equal(b.length, 5);
  assert.ok(b.some(e => e.startsWith("task_domains: none listed")));
  assert.ok(b.at(-1).startsWith("quorum: 0"));
});

test("a completed roster signed with The Eye's key verifies; any edit, another key or another schema's prefix does not", () => {
  const k = keys(), d = signed(approved(), k);
  assert.deepEqual(verifyAllowlist(d), []);
  assert.deepEqual(blockersToSign(d), []);
  assert.equal(verifySignature(d, k.hex), true);
  assert.equal(verifySignature(d, keys().hex), false, "another key");
  const edited = clone(d); edited.labs[2].endpoints[0].base_url = "https://generativelanguage.googleapis.com/v1beta";
  assert.equal(verifySignature(edited, k.hex), false, "an edited endpoint");
  const added = clone(d); added.labs[0].endpoints[0].model_ids.push("another-model");
  assert.equal(verifySignature(added, k.hex), false, "an added model");
  const asMandate = { ...approved(), eye_sig_ed25519: sign(null, signedBytes(JSON.parse(readFileSync(join(ROOT, "schemas/drafts/mandate_envelope.v1.json"), "utf8")), approved()), k.privateKey).toString("hex") };
  assert.equal(verifySignature(asMandate, k.hex), false, "signed under the mandate schema's prefix");
  assert.equal(verifySignature(approved(), k.hex), false, "unsigned");
});

test("everything that could widen dispatch is refused", () => {
  const cases = {
    "a lab listed twice": d => { const l = clone(d.labs[0]); l.endpoints[0].endpoint_id = "openai-api-2"; d.labs.push(l); },
    "a frontier lab with checkpoints": d => d.labs[0].vpc_checkpoints = vpcLab().vpc_checkpoints,
    "a frontier lab with no endpoint": d => d.labs[0].endpoints = [],
    "LOCAL_VPC with an endpoint": d => d.labs.push({ ...vpcLab(), endpoints: [{ ...clone(d.labs[0].endpoints[0]), endpoint_id: "vpc-endpoint" }] }),
    "APPROVED LOCAL_VPC with no checkpoint": d => d.labs.push({ ...vpcLab(), vpc_checkpoints: [] }),
    "APPROVED without an agreement": d => d.labs[0].zero_retention.agreement_ref = null,
    "APPROVED with no model": d => d.labs[0].endpoints[0].model_ids = [],
    "zero retention not required": d => d.labs[0].zero_retention.required = false,
    "attested by a seat": d => d.labs[0].zero_retention.attested_by = "CLAUDE",
    "an unknown status": d => d.labs[0].status = "TRIAL",
    "an unknown lab": d => d.labs[0].provider_lab = "META",
    "plain http": d => d.labs[0].endpoints[0].base_url = "http://api.openai.com/v1",
    "credentials in the URL": d => d.labs[0].endpoints[0].base_url = "https://user:pw@api.openai.com/v1",
    "a query string": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1?key=x",
    "an upper-case host": d => d.labs[0].endpoints[0].base_url = "https://API.openai.com/v1",
    "a bare host with no dot": d => d.labs[0].endpoints[0].base_url = "https://localhost/v1",
    "a path with ..": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/../v1",
    "a trailing ..": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1/..",
    "a . segment": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/./v1",
    "an endpoint id reused": d => d.labs[1].endpoints[0].endpoint_id = d.labs[0].endpoints[0].endpoint_id,
    "a repeated model": d => d.labs[0].endpoints[0].model_ids.push(d.labs[0].endpoints[0].model_ids[0]),
    "quorum of one": d => d.quorum.min_distinct_labs_build_review = 1,
    "challenger rule off": d => d.quorum.require_distinct_challenger_lab = false,
    "lineage rule off": d => d.quorum.lineage_distinct_inside_vpc = false,
    "version 1 superseding something": d => d.supersedes_sha256 = "a".repeat(64),
    "version 2 superseding nothing": d => d.version = 2,
    "an unknown top-level field": d => d.note = "x",
    "an unknown lab field": d => d.labs[0].note = "x",
    "an upper-case lineage": d => d.labs.push(vpcLab(["Example-base-a", "example-base-b"])),
    "a checkpoint id reused": d => { const v = vpcLab(); v.vpc_checkpoints[1].checkpoint_id = v.vpc_checkpoints[0].checkpoint_id; d.labs.push(v); },
    "one weights digest pinned twice": d => { const v = vpcLab(); v.vpc_checkpoints[1].weights_sha256 = v.vpc_checkpoints[0].weights_sha256; d.labs.push(v); },
    "empty lineage evidence": d => { const v = vpcLab(); v.vpc_checkpoints[0].lineage_evidence = ""; d.labs.push(v); },
    "a fractional quorum": d => d.quorum.min_distinct_labs_build_review = 2.5,
    "an upper-case task domain": d => d.task_domains.push("Code.Review"),
    "a one-part task domain": d => d.task_domains.push("code"),
    "a repeated task domain": d => d.task_domains.push(d.task_domains[0]),
    "task_domains missing": d => delete d.task_domains,
  };
  for (const [n, f] of Object.entries(cases)) { const d = approved(); f(d); assert.ok(verifyAllowlist(d).length > 0, n); }
});

test("a signed roster must meet its quorum, counting each approved frontier lab and each distinct VPC lineage once", () => {
  const sig = d => ({ ...d, eye_sig_ed25519: "ab".repeat(64) });
  const one = approved(); one.labs = one.labs.slice(0, 1);
  assert.ok(verifyAllowlist(sig(one)).some(e => e.includes("has 1")), "one lab");
  assert.deepEqual(verifyAllowlist(one), [], "an unsigned draft may be short; blockersToSign says so");
  assert.ok(blockersToSign(one).some(e => e.startsWith("quorum: 1")));
  const pending = approved(); pending.labs[1].status = "PENDING_ATTESTATION"; pending.labs[2].status = "SUSPENDED";
  assert.ok(verifyAllowlist(sig(pending)).some(e => e.includes("has 1")), "pending and suspended labs do not count");
  const vpc = { ...approved(), labs: [vpcLab()] };
  assert.deepEqual(approvedUnits(vpc), ["lineage:example-base-a", "lineage:example-base-b"]);
  assert.deepEqual(verifyAllowlist(sig(vpc)), [], "VPC-only, two lineages");
  const sameLineage = { ...approved(), labs: [vpcLab(["example-base-a", "example-base-a"])] };
  assert.ok(verifyAllowlist(sig(sameLineage)).some(e => e.includes("has 1")), "two checkpoints of one lineage are one");
  const three = approved(); three.quorum.min_distinct_labs_build_review = 4;
  assert.ok(verifyAllowlist(sig(three)).some(e => e.includes("needs 4")));
});

test("an amendment chains to the exact signed version it replaces", () => {
  const k = keys(), v1 = signed(approved(), k);
  const v2 = () => { const d = clone(v1); d.version = 2; d.supersedes_sha256 = digest(v1); d.issued_ts_epoch = v1.issued_ts_epoch + 86400; d.labs.push({ ...vpcLab(), status: "PENDING_ATTESTATION" }); d.eye_sig_ed25519 = null; return signed(d, k); };
  assert.deepEqual(verifyAllowlist(v2()), []);
  assert.deepEqual(verifyAmendment(v1, v2()), []);
  assert.equal(verifySignature(v2(), k.hex), true);
  const resigned = { ...v1, eye_sig_ed25519: signed({ ...approved(), issued_ts_epoch: v1.issued_ts_epoch }, keys()).eye_sig_ed25519 };
  assert.ok(verifyAmendment(resigned, v2()).some(e => e.includes("digest")), "the digest covers v1's signature");
  for (const [n, f, frag] of [["a skipped version", d => d.version = 3, "version"], ["a new roster id", d => d.allowlist_id = "other", "allowlist_id"], ["an earlier issue time", d => d.issued_ts_epoch = v1.issued_ts_epoch, "issued_ts_epoch"]]) {
    const d = v2(); f(d); assert.ok(verifyAmendment(v1, d).some(e => e.includes(frag)), n);
  }
});

const PATCHED = {
  allowlist_id: (d, v) => d.allowlist_id = v, task_domain: (d, v) => d.task_domains = [v], endpoint_id: (d, v) => d.labs[0].endpoints[0].endpoint_id = v, base_url: (d, v) => d.labs[0].endpoints[0].base_url = v,
  model_id: (d, v) => d.labs[0].endpoints[0].model_ids = [v], checkpoint_id: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], checkpoint_id: v }, vpcLab().vpc_checkpoints[1]] }),
  base_weight_lineage: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], base_weight_lineage: v }, vpcLab().vpc_checkpoints[1]] }),
  weights_sha256: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], weights_sha256: v }, vpcLab().vpc_checkpoints[1]] }),
  supersedes_sha256: (d, v) => { d.version = 2; d.supersedes_sha256 = v; }, eye_sig_ed25519: (d, v) => d.eye_sig_ed25519 = v,
};
const SAMPLES = { allowlist_id: "roster", task_domain: "code.build", endpoint_id: "openai-api", base_url: "https://api.openai.com/v1", model_id: "example-model", checkpoint_id: "ckpt-0", base_weight_lineage: "example-base-a", weights_sha256: "1".repeat(64), supersedes_sha256: "a".repeat(64), eye_sig_ed25519: "ab".repeat(64) };

test("a leading or trailing line ending on any patterned value is refused, at every depth", () => {
  for (const [f, patch] of Object.entries(PATCHED)) {
    const ok = approved(); patch(ok, SAMPLES[f]);
    assert.deepEqual(check(SCHEMA, ok), [], `${f} sample`);
    for (const [n, e] of Object.entries(LINE_ENDINGS)) for (const v of [SAMPLES[f] + e, e + SAMPLES[f]]) {
      const d = approved(); patch(d, v); assert.ok(check(SCHEMA, d).length > 0, `${f} with ${n}`);
    }
  }
});

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("Python jsonschema and the Node checker agree on every schema case", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  const cases = [{ name: "proposed", record: PROPOSED }, { name: "approved", record: approved() }, { name: "vpc", record: { ...approved(), labs: [vpcLab()] } }];
  const mut = (name, f) => { const d = approved(); f(d); cases.push({ name, record: d }); };
  mut("frontier with checkpoint", d => d.labs[0].vpc_checkpoints = vpcLab().vpc_checkpoints);
  mut("frontier no endpoint", d => d.labs[0].endpoints = []);
  mut("vpc with endpoint", d => d.labs.push({ ...vpcLab(), endpoints: [{ ...clone(d.labs[0].endpoints[0]), endpoint_id: "vpc-endpoint" }] }));
  mut("approved vpc no checkpoint", d => d.labs.push({ ...vpcLab(), vpc_checkpoints: [] }));
  mut("approved no agreement", d => d.labs[0].zero_retention.agreement_ref = null);
  mut("approved no model", d => d.labs[0].endpoints[0].model_ids = []);
  mut("pending no model", d => { d.labs[0].status = "PENDING_ATTESTATION"; d.labs[0].endpoints[0].model_ids = []; d.labs[0].zero_retention.agreement_ref = null; });
  mut("http", d => d.labs[0].endpoints[0].base_url = "http://api.openai.com/v1");
  mut("query", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1?x=1");
  mut("port", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com:8443/v1/");
  mut("dot-dot segment", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1/../x");
  mut("dot-prefixed segment", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/.well-known");
  mut("quorum 1", d => d.quorum.min_distinct_labs_build_review = 1);
  mut("extra field", d => d.labs[0].note = "x");
  mut("upper-case domain", d => d.task_domains = ["Code.Build"]);
  mut("five-part domain", d => d.task_domains = ["a.b.c.d.e"]);
  for (const [f, patch] of Object.entries(PATCHED)) for (const [n, e] of Object.entries(LINE_ENDINGS)) mut(`${f} + ${n}`, d => patch(d, SAMPLES[f] + e));
  const file = join(mkdtempSync(join(tmpdir(), "allowlist-")), "schema.json");
  writeFileSync(file, JSON.stringify(SCHEMA));
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), file], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 64 << 20 });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  for (const c of cases) assert.equal(py[c.name], check(SCHEMA, c.record).length === 0, `${c.name}: python=${py[c.name]}`);
});

test("the CLI: 0 for a valid document, 1 for an invalid or unverified one, 2 for bad usage", () => {
  const cli = (...a) => spawnSync(process.execPath, [join(DIR, "allowlist.mjs"), ...a], { encoding: "utf8" });
  const r = cli("check", join(DIR, "allowlist.proposed.json"));
  assert.equal(r.status, 0, r.stdout);
  const out = JSON.parse(r.stdout);
  assert.equal(out.valid, true); assert.equal(out.signed, false); assert.equal(out.sha256, digest(PROPOSED)); assert.equal(out.blockers_to_sign.length, 5);
  const w = mkdtempSync(join(tmpdir(), "allowlist-")), k = keys(), d = signed(approved(), k);
  writeFileSync(join(w, "v1.json"), JSON.stringify(d));
  assert.equal(cli("check", join(w, "v1.json"), "--pubkey", k.hex).status, 0);
  assert.equal(cli("check", join(w, "v1.json"), "--pubkey", keys().hex).status, 1, "wrong key");
  assert.equal(cli("check", join(w, "v1.json")).status, 1, "signed but no key given");
  assert.equal(cli("nonsense").status, 2);
});

test("a base_url must agree with the platform's URL parser: hosts that parse as another address, and impossible ports, are refused", () => {
  const url = u => { const d = approved(); d.labs = [d.labs[0]]; d.labs[0].endpoints[0].base_url = u; return { schema: check(SCHEMA, d).length === 0, verifier: verifyAllowlist(d).length === 0 }; };
  for (const u of ["https://api.openai.com/v1", "https://api.openai.com/v1/", "https://api.openai.com", "https://api.openai.com:8443/v1", "https://aiplatform.googleapis.com/v1", "https://a.b/v1/.well-known"]) {
    assert.deepEqual(url(u), { schema: true, verifier: true }, u);
  }
  // Each of these passes the schema's pattern, and is caught only by parsing.
  const caught = { "https://0x7f.0.0.1/v1": /parses as https:\/\/127\.0\.0\.1/, "https://127.1/v1": /127\.0\.0\.1/, "https://010.010.010.010/v1": /8\.8\.8\.8/, "https://api.openai.com:443/v1": /not as written/,
    "https://a.b:00443/v1": /not as written/, "https://a.b:99999/v1": /does not parse/, "https://1.2.3.256/v1": /does not parse/, "https://1.2.3.4/v1": /IP address/, "https://a.1/v1": /does not parse/ };
  for (const [u, why] of Object.entries(caught)) { assert.deepEqual(url(u), { schema: true, verifier: false }, u); assert.match(urlRefusal(u), why, u); }
  for (const u of ["https://api.openai.com/v1", "https://xn--pple-43d.com/v1"]) assert.equal(urlRefusal(u), null, u);
  assert.equal(urlRefusal(42), null, "a wrong type is the schema's to report");
  // The parser never admits what the pattern refuses: the verifier needs both.
  for (const u of ["http://api.openai.com/v1", "https://user:pw@api.openai.com/v1", "https://api.openai.com/v1?x=1", "https://API.openai.com/v1", "https://api.openai.com/../v1", "https://a-.b/v1"]) assert.equal(url(u).verifier, false, u);
});

test("an approved lab's agreement_ref of only spaces is refused", () => {
  const d = approved();
  d.labs[0].zero_retention.agreement_ref = "   ";
  assert.ok(verifyAllowlist(d).length > 0, "verifier catches whitespace agreement_ref");
  assert.ok(check(SCHEMA, d).length > 0, "schema catches whitespace agreement_ref");
});

test("verifySignature refuses a signature that is not exactly 128 lower-case hex, including one with a trailing space", () => {
  const k = keys(), d = signed(approved(), k);
  assert.equal(verifySignature(d, k.hex), true);
  const trailingSpace = { ...d, eye_sig_ed25519: d.eye_sig_ed25519 + " " };
  assert.equal(verifySignature(trailingSpace, k.hex), false, "trailing space refused");
  const leadingSpace = { ...d, eye_sig_ed25519: " " + d.eye_sig_ed25519 };
  assert.equal(verifySignature(leadingSpace, k.hex), false, "leading space refused");
  const upperHex = { ...d, eye_sig_ed25519: d.eye_sig_ed25519.toUpperCase() };
  assert.equal(verifySignature(upperHex, k.hex), false, "upper-case hex refused");
  const shortHex = { ...d, eye_sig_ed25519: d.eye_sig_ed25519.slice(0, 126) };
  assert.equal(verifySignature(shortHex, k.hex), false, "short hex refused");
});

test("an endpoint on port 0 is refused, ports 1 to 65535 pass, and a host longer than 253 characters is refused", () => {
  const port0 = approved();
  port0.labs[0].endpoints[0].base_url = "https://api.openai.com:0/v1";
  assert.ok(verifyAllowlist(port0).length > 0, "port 0 refused by verifier");
  assert.notEqual(urlRefusal("https://api.openai.com:0/v1"), null, "port 0 refused by urlRefusal");

  const port1 = approved();
  port1.labs[0].endpoints[0].base_url = "https://api.openai.com:1/v1";
  assert.deepEqual(verifyAllowlist(port1), [], "port 1 passes verifier");
  assert.equal(urlRefusal("https://api.openai.com:1/v1"), null, "port 1 passes urlRefusal");

  const port65535 = approved();
  port65535.labs[0].endpoints[0].base_url = "https://api.openai.com:65535/v1";
  assert.deepEqual(verifyAllowlist(port65535), [], "port 65535 passes verifier");
  assert.equal(urlRefusal("https://api.openai.com:65535/v1"), null, "port 65535 passes urlRefusal");

  const tooLongHost = "https://" + "a".repeat(60) + "." + "b".repeat(60) + "." + "c".repeat(60) + "." + "d".repeat(60) + "." + "e".repeat(20) + ".com/v1";
  const longDoc = approved();
  longDoc.labs[0].endpoints[0].base_url = tooLongHost;
  assert.ok(verifyAllowlist(longDoc).length > 0, "host longer than 253 characters refused by verifier");
  assert.notEqual(urlRefusal(tooLongHost), null, "host longer than 253 characters refused by urlRefusal");
});

test("AL1 A: verifyAmendment refuses a version whose predecessor does not carry a signature that verifies under The Eye's key, and a chain is accepted only if every link back to the first signed version verifies", () => {
  const k = keys(), v1 = signed(approved(), k);
  const v2 = { ...clone(v1), version: 2, supersedes_sha256: digest(v1), issued_ts_epoch: v1.issued_ts_epoch + 100, eye_sig_ed25519: null };
  const v1Unsigned = { ...clone(v1), eye_sig_ed25519: null };
  const v1BadSig = { ...clone(v1), eye_sig_ed25519: "0".repeat(128) };
  assert.ok(verifyAmendment(v1Unsigned, v2, k.hex).length > 0, "unsigned predecessor refused");
  assert.ok(verifyAmendment(v1BadSig, v2, k.hex).length > 0, "bad signature on predecessor refused");
  assert.ok(verifyAmendment(v1, v2, keys().hex).length > 0, "predecessor under another key refused");

  const v2Signed = signed(v2, k);
  const v3 = signed({ ...clone(v2Signed), version: 3, supersedes_sha256: digest(v2Signed), issued_ts_epoch: v2Signed.issued_ts_epoch + 100 }, k);
  assert.deepEqual(verifyAmendment([v1, v2Signed, v3], k.hex), [], "valid chain accepted");

  const brokenV2 = { ...clone(v2Signed), eye_sig_ed25519: "f".repeat(128) };
  const v3AfterBroken = signed({ ...clone(brokenV2), version: 3, supersedes_sha256: digest(brokenV2), issued_ts_epoch: brokenV2.issued_ts_epoch + 100 }, k);
  assert.ok(verifyAmendment([v1, brokenV2, v3AfterBroken], k.hex).length > 0, "broken predecessor link in chain refused");
});

test("AL1 A: each accepted head is appended to the gate's hash-chained log; offering an older version, or a rival version with the same number, after a newer head was recorded is refused as a rollback", {
  skip: "NOT_ESTABLISHED: gate.mjs only accepts git trees and acceptance decisions; using it for allowlist heads requires touching files outside the write cone",
}, () => {
});

test("AL3 A: two approved labs whose endpoints share a destination host are refused, comparing the parsed, lower-cased host", () => {
  const d = approved();
  d.labs[1].endpoints[0].base_url = "https://api.openai.com/v2";
  const errs = verifyAllowlist(d);
  assert.ok(errs.some(e => e.includes("share") && e.includes("destination host")), "shared destination host refused");
});
