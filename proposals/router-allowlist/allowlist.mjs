#!/usr/bin/env node
// The router allowlist verifier (ALLOWLIST-DRAFT; EYE-02 option A). activation_authority: NONE.
//
// verifyAllowlist(doc)       the schema, then what JSON Schema cannot say: each lab once, each base_url agreeing with
//                            the platform's URL parser, endpoint and checkpoint ids unique, version 1 exactly when nothing is superseded, and a signed roster meeting its quorum.
// blockersToSign(doc)        what still stands between this document and The Eye's signature.
// verifySignature(doc, hex)  the Ed25519 signature against a raw 32-byte public key (hex), over the EYE-D-SIGBYTES B bytes.
// verifyAmendment(prev, next) next replaces prev: same roster id, version + 1, and supersedes_sha256 = digest(prev).
// digest(doc)                SHA-256 of the full canonical bytes, signature included: what an amendment chains to.
//
// CLI: node proposals/router-allowlist/allowlist.mjs check FILE [--pubkey HEX] [--previous FILE]
import { readFileSync } from "node:fs";
import { createHash, createPublicKey, verify } from "node:crypto";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "../../tests/lib/mini-schema.mjs";
import { signedBytes, canonical } from "../../schemas/drafts/signed-bytes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(readFileSync(join(HERE, "router_allowlist.v1.json"), "utf8"));
const FRONTIER = new Set(["OPENAI", "ANTHROPIC", "GOOGLE", "XAI"]);

export const digest = doc => createHash("sha256").update(canonical(doc), "utf8").digest("hex");

const dupes = xs => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];

/** The distinct units a quorum counts among APPROVED labs: each frontier lab once, and each distinct lineage of an
 *  approved LOCAL_VPC checkpoint once (EYE-D-SCH5 A). */
export function approvedUnits(doc) {
  const units = new Set();
  for (const l of doc.labs ?? []) {
    if (l?.status !== "APPROVED") continue;
    if (FRONTIER.has(l.provider_lab)) units.add(`lab:${l.provider_lab}`);
    else for (const c of l.vpc_checkpoints ?? []) units.add(`lineage:${c.base_weight_lineage}`);
  }
  return [...units].sort();
}

/** Why a base_url is refused beyond the schema's pattern, or null. The pattern is one reading of a URL; the platform's
 *  parser is the one a proxy will use. They must agree: the URL must parse, and its parsed form must be its own text.
 *  Kept from the reflection experiment ownership/parsed-url (2026-11-23), which found the pattern admits hosts such as
 *  0x7f.0.0.1 and 127.1 (parsed as 127.0.0.1), 010.010.010.010 (parsed as 8.8.8.8) and ports that cannot exist. */
export function urlRefusal(u) {
  if (typeof u !== "string") return null;   // the schema reports a wrong type
  let x; try { x = new URL(u); } catch { return "does not parse as a URL"; }
  if (x.protocol !== "https:" || x.username || x.password || x.search || x.hash) return "is not a plain https URL";
  const parsed = x.origin + (x.pathname === "/" && !u.endsWith("/") ? "" : x.pathname);
  if (parsed !== u) return `parses as ${parsed}, not as written`;
  if (/^[0-9]+$/.test(x.hostname.split(".").at(-1))) return "names an IP address, not a DNS name (AL9)";
  if (x.port === "0") return "specifies port 0";
  if (x.hostname.length > 253) return "names a host longer than 253 characters";
  return null;
}

export function verifyAllowlist(doc) {
  const errors = check(SCHEMA, doc);
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return errors;
  const labs = Array.isArray(doc.labs) ? doc.labs.filter(l => l && typeof l === "object") : [];
  for (const d of dupes(labs.map(l => l.provider_lab))) errors.push(`$.labs: ${d} is listed more than once`);
  for (const l of labs) {
    if (l?.status === "APPROVED" && typeof l?.zero_retention?.agreement_ref === "string" && !/\S/.test(l.zero_retention.agreement_ref)) {
      errors.push(`$.labs: approved lab ${l.provider_lab} agreement_ref cannot be only whitespace`);
    }
  }
  for (const l of labs) for (const e of Array.isArray(l.endpoints) ? l.endpoints : []) { const why = urlRefusal(e?.base_url); if (why) errors.push(`$.labs: base_url ${e.base_url} ${why}`); }
  const hostToApprovedLab = new Map();
  for (const l of labs) {
    if (l?.status !== "APPROVED") continue;
    const labHosts = new Set();
    for (const e of Array.isArray(l.endpoints) ? l.endpoints : []) {
      if (typeof e?.base_url !== "string") continue;
      try {
        const host = new URL(e.base_url).hostname.toLowerCase();
        if (labHosts.has(host)) continue;
        labHosts.add(host);
        if (hostToApprovedLab.has(host)) {
          errors.push(`$.labs: approved labs ${hostToApprovedLab.get(host)} and ${l.provider_lab} share destination host ${host} (AL3)`);
        } else {
          hostToApprovedLab.set(host, l.provider_lab);
        }
      } catch {}
    }
  }
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.endpoints) ? l.endpoints : []).map(e => e?.endpoint_id)))) errors.push(`$.labs: endpoint_id ${d} is used more than once`);
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.vpc_checkpoints) ? l.vpc_checkpoints : []).map(c => c?.checkpoint_id)))) errors.push(`$.labs: checkpoint_id ${d} is used more than once`);
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.vpc_checkpoints) ? l.vpc_checkpoints : []).map(c => c?.weights_sha256)))) errors.push(`$.labs: weights_sha256 ${d} is pinned more than once`);
  if (Number.isInteger(doc.version) && "supersedes_sha256" in doc && ((doc.version === 1) !== (doc.supersedes_sha256 === null))) {
    errors.push("$: supersedes_sha256 is null exactly on version 1");
  }
  if (typeof doc.eye_sig_ed25519 === "string" && Number.isInteger(doc.quorum?.min_distinct_labs_build_review)) {
    const n = approvedUnits(doc).length;
    if (n < doc.quorum.min_distinct_labs_build_review) errors.push(`$: a signed roster needs ${doc.quorum.min_distinct_labs_build_review} distinct approved labs or lineages, has ${n}`);
  }
  return errors;
}

export function blockersToSign(doc) {
  const out = verifyAllowlist({ ...doc, eye_sig_ed25519: null });
  for (const l of doc.labs ?? []) {
    if (l?.status !== "PENDING_ATTESTATION") continue;
    const missing = [
      ...(l.zero_retention?.agreement_ref == null ? ["zero-retention agreement reference"] : []),
      ...((l.endpoints ?? []).some(e => !e.model_ids?.length) ? ["approved model ids"] : []),
      ...(l.provider_lab === "LOCAL_VPC" && !(l.vpc_checkpoints ?? []).length ? ["pinned checkpoints"] : []),
    ];
    out.push(`${l.provider_lab}: PENDING_ATTESTATION${missing.length ? `, needs ${missing.join(" and ")}` : ""}; The Eye sets APPROVED`);
  }
  if (Array.isArray(doc.task_domains) && doc.task_domains.length === 0) out.push("task_domains: none listed, so no route policy can name a domain; The Eye lists the domains in use");
  const n = approvedUnits(doc).length, min = doc.quorum?.min_distinct_labs_build_review ?? 2;
  if (n < min) out.push(`quorum: ${n} distinct approved labs or lineages, ${min} needed`);
  return out;
}

const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
export function verifySignature(doc, publicKeyHex) {
  if (typeof doc?.eye_sig_ed25519 !== "string" || !/^[0-9a-f]{128}$/.test(doc.eye_sig_ed25519) || typeof publicKeyHex !== "string" || !/^[0-9a-f]{64}$/.test(publicKeyHex)) return false;
  const key = createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(publicKeyHex, "hex")]), format: "der", type: "spki" });
  return verify(null, signedBytes(SCHEMA, doc), key, Buffer.from(doc.eye_sig_ed25519, "hex"));
}

export function verifyAmendment(prevOrChain, nextOrKey, maybeKey) {
  if (Array.isArray(prevOrChain)) {
    const chain = prevOrChain;
    const publicKeyHex = nextOrKey;
    const errors = [];
    if (!chain.length) {
      errors.push("chain: empty chain");
      return errors;
    }
    if (chain[0].version !== 1) {
      errors.push("chain: first version must be version 1");
    }
    if (publicKeyHex && !verifySignature(chain[0], publicKeyHex)) {
      errors.push("chain: version 1 signature does not verify under The Eye's key");
    }
    for (let i = 1; i < chain.length; i++) {
      const prev = chain[i - 1];
      const next = chain[i];
      errors.push(...verifyAmendment(prev, next, publicKeyHex));
      if (publicKeyHex && typeof next.eye_sig_ed25519 === "string" && !verifySignature(next, publicKeyHex)) {
        errors.push(`chain: version ${next.version} signature does not verify under The Eye's key`);
      }
    }
    return errors;
  }
  const prev = prevOrChain;
  const next = nextOrKey;
  const publicKeyHex = maybeKey;
  const errors = [];
  if (next.allowlist_id !== prev.allowlist_id) errors.push("amendment: allowlist_id changed");
  if (next.version !== prev.version + 1) errors.push(`amendment: version must be ${prev.version + 1}`);
  if (next.supersedes_sha256 !== digest(prev)) errors.push("amendment: supersedes_sha256 is not the digest of the version it replaces");
  if (Number.isInteger(next.issued_ts_epoch) && Number.isInteger(prev.issued_ts_epoch) && next.issued_ts_epoch <= prev.issued_ts_epoch) errors.push("amendment: issued_ts_epoch must be after the version it replaces");
  if (publicKeyHex && !verifySignature(prev, publicKeyHex)) {
    errors.push("amendment: predecessor does not carry a signature that verifies under The Eye's key");
  }
  return errors;
}

function main(argv) {
  const [cmd, file, ...rest] = argv;
  const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
  if (cmd !== "check" || !file) { console.error("usage: allowlist.mjs check FILE [--pubkey HEX] [--previous FILE]"); return 2; }
  const doc = JSON.parse(readFileSync(resolve(file), "utf8"));
  const errors = verifyAllowlist(doc);
  const pub = opt("--pubkey"), prevFile = opt("--previous");
  if (prevFile) errors.push(...verifyAmendment(JSON.parse(readFileSync(resolve(prevFile), "utf8")), doc, pub));
  const signed = typeof doc.eye_sig_ed25519 === "string";
  if (signed && !pub) errors.push("$: signed, but no --pubkey to verify it against");
  if (signed && pub && !verifySignature(doc, pub)) errors.push("$: eye_sig_ed25519 does not verify");
  const out = { valid: errors.length === 0, signed, sha256: digest(doc), approved_units: approvedUnits(doc), errors, blockers_to_sign: blockersToSign(doc) };
  console.log(JSON.stringify(out, null, 2));
  return errors.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
