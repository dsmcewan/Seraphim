#!/usr/bin/env node
// Builds a roster amendment (AL1) from an Eye-signed previous version: board ticket ROSTER-XAI, for The Eye's Final
// Decision EYE-D-THIRD-LAB (2026-11-23). activation_authority: NONE. It signs nothing and installs nothing.
//
// amend(prev, {add, issuedTsEpoch, publicKeyHex})
//   prev          a valid roster whose eye_sig_ed25519 verifies against publicKeyHex (The Eye's raw Ed25519 key, hex).
//                 An amendment chains to a signed version only, so an unsigned previous version is refused.
//   add           the lab entries to add; each lab must be absent from prev.
//   issuedTsEpoch when this version is issued: an integer later than prev's.
// Returns the next version: prev's labs unchanged and in order, then the added ones; version + 1; supersedes_sha256 =
// the full digest of prev, signature included; eye_sig_ed25519 null. It must pass verifyAllowlist and
// verifyAmendment(prev, next), or nothing is returned. The Eye then attests the new lab and signs.
//
// CLI: node proposals/router-allowlist/amend.mjs PREVIOUS --add ENTRY.json [--add ...] --issued EPOCH --pubkey HEX [--out FILE]
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyAllowlist, verifySignature, verifyAmendment, digest } from "./allowlist.mjs";

const refuse = (code, why) => { throw Object.assign(Error(`${code}: ${why}`), { code }); };

export function amend(prev, { add, issuedTsEpoch, publicKeyHex } = {}) {
  const invalid = verifyAllowlist(prev);
  if (invalid.length) refuse("AMEND_PREVIOUS_INVALID", invalid.join("; "));
  if (typeof prev.eye_sig_ed25519 !== "string") refuse("AMEND_PREVIOUS_UNSIGNED", "an amendment chains to a version The Eye has signed");
  if (typeof publicKeyHex !== "string" || !/^[0-9a-f]{64}$/.test(publicKeyHex) || !verifySignature(prev, publicKeyHex)) {
    refuse("AMEND_PREVIOUS_SIGNATURE", "the previous version's signature does not verify against the given key");
  }
  if (!Array.isArray(add) || add.length === 0) refuse("AMEND_NOTHING", "no lab entry to add");
  for (const l of add) if (prev.labs.some(p => p.provider_lab === l?.provider_lab)) refuse("AMEND_LAB_PRESENT", `${l.provider_lab} is already on the roster; changing it is a different amendment`);
  if (!Number.isInteger(issuedTsEpoch)) refuse("AMEND_ISSUED", "issued_ts_epoch is an integer, set by The Eye at issue");
  const next = {
    ...structuredClone(prev),
    version: prev.version + 1,
    supersedes_sha256: digest(prev),
    issued_ts_epoch: issuedTsEpoch,
    labs: [...structuredClone(prev.labs), ...structuredClone(add)],
    eye_sig_ed25519: null,
  };
  const errors = [...verifyAllowlist(next), ...verifyAmendment(prev, next)];
  if (errors.length) refuse("AMEND_INVALID", errors.join("; "));
  return next;
}

function main(argv) {
  const [prevFile, ...rest] = argv;
  const all = k => rest.flatMap((x, i) => (x === k ? [rest[i + 1]] : []));
  const one = k => all(k)[0];
  if (!prevFile || prevFile.startsWith("--")) { console.error("usage: amend.mjs PREVIOUS --add ENTRY.json [--add ...] --issued EPOCH --pubkey HEX [--out FILE]"); return 2; }
  const read = f => JSON.parse(readFileSync(resolve(f), "utf8"));
  try {
    const issued = one("--issued");
    const next = amend(read(prevFile), { add: all("--add").map(read), issuedTsEpoch: issued === undefined ? undefined : Number(issued), publicKeyHex: one("--pubkey") });
    const text = JSON.stringify(next, null, 2) + "\n";
    if (one("--out")) writeFileSync(resolve(one("--out")), text); else process.stdout.write(text);
    return 0;
  } catch (e) { console.error(e.message); return 1; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
