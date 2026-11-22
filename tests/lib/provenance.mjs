// Checking PROVENANCE.json against the files on disk.
//
// `files` maps each copied path to the SHA-256 it had at the source commit, and is never rewritten: it is what was
// copied. A copied file that a later change edits on purpose is recorded in `diverged` as {sha256, why, ticket}, and is
// then checked against that digest instead. Anything else that differs is reported with both digests.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const digest = bytes => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const TICKET = /^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*$/;

/** Every problem with `record` against the tree at `root`, one line each; [] when it holds. */
export function checkRecord(root, record) {
  const problems = [];
  const diverged = record.diverged ?? {};
  for (const [f, d] of Object.entries(diverged)) {
    if (!(f in record.files)) problems.push(`${f}: diverged, but the record never copied it`);
    else if (typeof d?.why !== "string" || !d.why.trim()) problems.push(`${f}: diverged without saying why`);
    else if (typeof d.ticket !== "string" || !TICKET.test(d.ticket)) problems.push(`${f}: diverged without a board ticket key (got ${JSON.stringify(d.ticket)})`);
  }
  for (const [f, copied] of Object.entries(record.files)) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) { problems.push(`${f}: listed but missing`); continue; }
    const now = digest(fs.readFileSync(p));
    const expected = diverged[f]?.sha256 ?? copied;
    if (now !== expected) problems.push(`${f}: ${now} on disk, ${expected} ${diverged[f] ? "recorded in diverged" : "copied"}`);
  }
  return problems;
}

/** A digest of the record's `files` map, independent of key order, for pinning in a test. */
export function filesDigest(record) {
  return digest(JSON.stringify(Object.keys(record.files).sort().map(f => [f, record.files[f]])));
}
