// The Merkle root a ledger line carries (EYE-D-SCH3, option L2 A, decided by The Eye 2026-11-23):
//
//   merkle_root_sha256 of line n = MTH(canonical bytes of lines 0 .. n-1)
//
// MTH is the Merkle Tree Hash of RFC 6962 (Certificate Transparency) section 2.1 with SHA-256: the empty list hashes
// to SHA-256 of the empty string; one leaf d to SHA-256(0x00 || d); a longer list splits at k, the largest power of two
// smaller than its length, and hashes to SHA-256(0x01 || MTH(first k) || MTH(the rest)). The leaves are the full
// canonical bytes of each earlier line, signature included (RFC 8785, as in signed-bytes.mjs), so a re-signed line
// changes every later root. A line commits to what came before it and never to itself; line 0 carries the empty
// tree's root. A standard tree lets an auditor check inclusion and consistency proofs without the whole log.
import { createHash } from "node:crypto";
import { canonical } from "./signed-bytes.mjs";

const sha256 = (...parts) => createHash("sha256").update(Buffer.concat(parts)).digest();
const LEAF = Buffer.from([0x00]), NODE = Buffer.from([0x01]);

/** The empty tree's root: SHA-256 of the empty string, lower-case hex. */
export const EMPTY_ROOT = sha256().toString("hex");

function mth(leaves) {
  if (leaves.length === 0) return sha256();
  if (leaves.length === 1) return sha256(LEAF, leaves[0]);
  let k = 1;
  while (k * 2 < leaves.length) k *= 2;
  return sha256(NODE, mth(leaves.slice(0, k)), mth(leaves.slice(k)));
}

/** RFC 6962 Merkle Tree Hash of `leaves` (an array of Buffers), lower-case hex. */
export function merkleRoot(leaves) {
  if (!Array.isArray(leaves) || !leaves.every(Buffer.isBuffer)) throw Error("MERKLE_INPUT: leaves are an array of byte buffers");
  return mth(leaves).toString("hex");
}

/** The merkle_root_sha256 for line `seqNo` of `lines`, the ledger's parsed lines in order from line 0. */
export function ledgerMerkleRoot(lines, seqNo) {
  if (!Array.isArray(lines) || !Number.isSafeInteger(seqNo) || seqNo < 0 || seqNo > lines.length) {
    throw Error(`MERKLE_RANGE: line ${seqNo} needs lines 0 to ${seqNo - 1}, and ${Array.isArray(lines) ? lines.length : "no"} lines were given`);
  }
  return merkleRoot(lines.slice(0, seqNo).map(l => Buffer.from(canonical(l), "utf8")));
}
