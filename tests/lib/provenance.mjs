// Checking PROVENANCE.json against the files on disk.
//
// `files` maps each copied path to the SHA-256 it had at the source commit, and is never rewritten: it is what was
// copied. A copied file that a later change edits on purpose is recorded in `diverged` as {sha256, why, ticket}, and is
// then checked against that digest instead. Anything else that differs is reported with both digests. A copied symlink
// is listed in `symlinks` as {path: target}: it must still be that symlink, and its `files` digest is of the bytes it
// points at.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const digest = bytes => `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
const TICKET = /^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*$/;
const SHA256 = /^sha256:[0-9a-f]{64}$/;

/** Every problem with `record` against the tree at `root`, one line each; [] when it holds. */
export function checkRecord(root, record) {
  const problems = [];
  const diverged = record.diverged ?? {};
  const symlinks = record.symlinks ?? {};
  for (const [f, d] of Object.entries(diverged)) {
    if (!(f in record.files)) problems.push(`${f}: diverged, but the record never copied it`);
    else if (typeof d?.sha256 !== "string" || !SHA256.test(d.sha256)) problems.push(`${f}: diverged without a sha256 digest (got ${JSON.stringify(d?.sha256)})`);
    else if (typeof d.why !== "string" || !d.why.trim()) problems.push(`${f}: diverged without saying why`);
    else if (typeof d.ticket !== "string" || !TICKET.test(d.ticket)) problems.push(`${f}: diverged without a board ticket key (got ${JSON.stringify(d.ticket)})`);
  }
  for (const [f, target] of Object.entries(symlinks)) {
    if (!(f in record.files)) problems.push(`${f}: recorded as a symlink, but the record never copied it`);
    else if (typeof target !== "string" || !target) problems.push(`${f}: recorded as a symlink without a target`);
  }
  for (const [f, copied] of Object.entries(record.files)) {
    const p = path.join(root, f);
    let st;
    try { st = fs.lstatSync(p); } catch { problems.push(`${f}: listed but missing`); continue; }
    if (f in symlinks) {
      if (!st.isSymbolicLink()) problems.push(`${f}: recorded as a symlink to ${symlinks[f]}, but it is a regular file`);
      else if (fs.readlinkSync(p) !== symlinks[f]) problems.push(`${f}: a symlink to ${fs.readlinkSync(p)}, recorded as a symlink to ${symlinks[f]}`);
    } else if (st.isSymbolicLink()) problems.push(`${f}: a symlink to ${fs.readlinkSync(p)} on disk, recorded as a regular file`);
    if (!fs.existsSync(p)) { problems.push(`${f}: a symlink whose target is missing`); continue; }
    const now = digest(fs.readFileSync(p));
    // A diverged digest replaces the copied one only when it is well formed (a malformed one is reported above).
    const changed = SHA256.test(diverged[f]?.sha256 ?? "");
    const expected = changed ? diverged[f].sha256 : copied;
    if (now !== expected) problems.push(`${f}: ${now} on disk, ${expected} ${changed ? "recorded in diverged" : "copied"}`);
  }
  return problems;
}

/** A digest of the record's `files` map, independent of key order, for pinning in a test. */
export function filesDigest(record) {
  return digest(JSON.stringify(Object.keys(record.files).sort().map(f => [f, record.files[f]])));
}
