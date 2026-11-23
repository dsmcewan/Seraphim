// Completion packets (EXP-PACKET-ON-OFFER; reflection cycle 2, graph/packet-on-offer; EYE-D-REFLECT-2).
//
// Roadmap v1.1, line 186: "Zero prose handoffs: Seats emit strict JSON completion packets (commit_sha, tree_sha256,
// provider_lab, model_id, cas_digests, quarantined_items)." A packet here has those six fields and the tickets it
// completes, and nothing else. Its shape is schemas/proposals/completion_packet.v1.json.
//
//   commit_sha         the full commit the work is at
//   tree_sha256        Git's SHA-256 tree id of that commit's files, re-derived from `git archive` with the acceptance
//                      gate's treeHash, so it can be checked again from disk
//   provider_lab       the lab of the seat that built it
//   model_id           the model, or null; a null model_id must be quarantined with why (no model identifiers in files)
//   cas_digests        "sha256:<hex>" of each file it names, at that commit
//   quarantined_items  what is QUARANTINED or NOT_ESTABLISHED, and why
//   tickets            the board tickets it completes
//
//   node scripts/completion-packet.mjs build --commit C --tickets A,B --files F1,F2 [--lab ANTHROPIC]
//   node scripts/completion-packet.mjs verify FILE          exit 1 if the packet does not verify
// The repository is this one, or SERAPHIM_PACKET_REPO.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { treeHash } from "../proposals/acceptance-gate/gate.mjs";

export const PACKET_FIELDS = Object.freeze(["commit_sha", "tree_sha256", "provider_lab", "model_id", "cas_digests", "quarantined_items", "tickets"]);
export const QUARANTINE_STATUS = Object.freeze(["QUARANTINED", "NOT_ESTABLISHED"]);
export const MODEL_ID_WITHHELD = "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated";
const HEX40 = /^[0-9a-f]{40}$/, HEX64 = /^[0-9a-f]{64}$/, DIGEST = /^sha256:[0-9a-f]{64}$/;
const LAB = /^[A-Z][A-Z0-9_]{1,31}$/, MODEL = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/, TICKET = /^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*$/;
const plain = v => v !== null && typeof v === "object" && !Array.isArray(v);
const text = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;
const safePath = p => text(p, 512) && !/[\u0000-\u001f]/.test(p) && p.split("/").every(s => s !== "" && s !== "." && s !== "..");
const sha256 = b => createHash("sha256").update(b).digest("hex");
const REPO = resolve(process.env.SERAPHIM_PACKET_REPO ?? join(dirname(fileURLToPath(import.meta.url)), ".."));

/** Why a packet's shape is refused: [{code, why}], empty when it is accepted. Checks no repository. */
export function packetRefusal(p) {
  const bad = why => ({ code: "PACKET_SHAPE", why });
  if (!plain(p) || Object.keys(p).sort().join() !== [...PACKET_FIELDS].sort().join()) return [bad(`a packet has exactly ${PACKET_FIELDS.join(", ")}`)];
  const out = [];
  if (!HEX40.test(p.commit_sha)) out.push(bad("commit_sha is a full 40-character commit id"));
  if (!HEX64.test(p.tree_sha256)) out.push(bad("tree_sha256 is 64 lower-case hex characters"));
  if (!LAB.test(p.provider_lab)) out.push(bad("provider_lab is an upper-case lab name, such as ANTHROPIC"));
  if (!(p.model_id === null || MODEL.test(p.model_id))) out.push(bad("model_id is a model id string, or null"));
  if (!plain(p.cas_digests) || !Object.keys(p.cas_digests).length || Object.keys(p.cas_digests).length > 1000) out.push(bad("cas_digests names 1 to 1000 files"));
  else for (const [f, d] of Object.entries(p.cas_digests)) if (!safePath(f) || !DIGEST.test(d)) out.push(bad(`cas_digests: ${JSON.stringify(f).slice(0, 80)} must be a relative repository path with a "sha256:<hex>" digest`));
  if (!Array.isArray(p.quarantined_items) || p.quarantined_items.length > 100) out.push(bad("quarantined_items is a list of at most 100"));
  else for (const q of p.quarantined_items) {
    if (!plain(q) || Object.keys(q).sort().join() !== "item,status,why" || !text(q.item, 300) || !QUARANTINE_STATUS.includes(q.status) || !text(q.why, 2000)) out.push(bad(`a quarantined item is {item, status: ${QUARANTINE_STATUS.join("|")}, why}`));
  }
  if (!Array.isArray(p.tickets) || !p.tickets.length || p.tickets.length > 50 || !p.tickets.every(t => typeof t === "string" && TICKET.test(t) && t.length <= 64)) out.push(bad("tickets lists 1 to 50 board ticket keys"));
  if (p.model_id === null && Array.isArray(p.quarantined_items) && !p.quarantined_items.some(q => q?.item === "model_id")) out.push(bad("model_id is null, so quarantined_items must say why (item \"model_id\")"));
  return out;
}

const git = (repo, args, opts = {}) => execFileSync("git", ["-C", repo, ...args], { maxBuffer: 1 << 30, stdio: ["pipe", "pipe", "ignore"], ...opts });
const treeCache = new Map();
/** Git's SHA-256 tree id of a commit's files, from `git archive` and the acceptance gate's treeHash. */
export function treeOfCommit(repo, commit) {
  const key = `${repo}\0${commit}`;
  if (!treeCache.has(key)) {
    const dir = mkdtempSync(join(tmpdir(), "packet-tree-"));
    try { execFileSync("tar", ["-x", "-C", dir], { input: git(repo, ["archive", commit]), maxBuffer: 1 << 30 }); treeCache.set(key, treeHash(dir)); }
    finally { rmSync(dir, { recursive: true, force: true }); }
  }
  return treeCache.get(key);
}
const fileAt = (repo, commit, path) => { try { return git(repo, ["show", `${commit}:${path}`]); } catch { return null; } };
const isCommit = (repo, c) => { try { return git(repo, ["cat-file", "-t", c]).toString().trim() === "commit"; } catch { return false; } };

/** Does the packet verify against the repository? [{code, why}], empty when it does. */
export function verifyPacket(p, { repo = REPO } = {}) {
  const shape = packetRefusal(p);
  if (shape.length) return shape;
  if (!isCommit(repo, p.commit_sha)) return [{ code: "NO_COMMIT", why: `${p.commit_sha} is not a commit in ${repo}` }];
  const out = [], tree = treeOfCommit(repo, p.commit_sha);
  if (tree !== p.tree_sha256) out.push({ code: "TREE_MISMATCH", why: `the commit's tree re-derives to ${tree}, not ${p.tree_sha256}` });
  for (const [f, d] of Object.entries(p.cas_digests)) {
    const b = fileAt(repo, p.commit_sha, f);
    if (b === null) out.push({ code: "CAS_MISMATCH", why: `${f} is not in ${p.commit_sha.slice(0, 7)}` });
    else if (`sha256:${sha256(b)}` !== d) out.push({ code: "CAS_MISMATCH", why: `${f} at ${p.commit_sha.slice(0, 7)} is sha256:${sha256(b)}, not ${d}` });
  }
  return out;
}

/** Build a packet for a commit, from the repository itself. */
export function buildPacket({ repo = REPO, commit, files, tickets, provider_lab, model_id = null, quarantined = [] }) {
  const commit_sha = git(repo, ["rev-parse", "--verify", `${commit}^{commit}`]).toString().trim();
  const cas_digests = {};
  for (const f of [...new Set(files)].sort()) {
    const b = fileAt(repo, commit_sha, f);
    if (b === null) throw Error(`PACKET_BUILD: ${f} is not in ${commit_sha.slice(0, 7)}`);
    cas_digests[f] = `sha256:${sha256(b)}`;
  }
  const quarantined_items = [...(model_id === null && !quarantined.some(q => q.item === "model_id") ? [{ item: "model_id", status: "QUARANTINED", why: MODEL_ID_WITHHELD }] : []), ...quarantined];
  const p = { commit_sha, tree_sha256: treeOfCommit(repo, commit_sha), provider_lab, model_id, cas_digests, quarantined_items, tickets };
  const bad = packetRefusal(p);
  if (bad.length) throw Error(`PACKET_BUILD: ${bad[0].why}`);
  return p;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...rest] = process.argv.slice(2);
  const opt = k => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : undefined; };
  if (cmd === "build") {
    const list = k => (opt(k) ?? "").split(",").filter(Boolean);
    console.log(JSON.stringify(buildPacket({ commit: opt("commit"), files: list("files"), tickets: list("tickets"), provider_lab: opt("lab") ?? "ANTHROPIC" }), null, 2));
  } else if (cmd === "verify" && rest[0]) {
    const bad = verifyPacket(JSON.parse(readFileSync(rest[0], "utf8")));
    for (const b of bad) console.error(`${b.code}: ${b.why}`);
    process.exitCode = bad.length ? 1 : 0;
  } else { console.error("usage: completion-packet.mjs build --commit C --tickets A,B --files F1,F2 [--lab L] | verify FILE"); process.exitCode = 2; }
}
