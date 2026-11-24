// Board writer's probe of Codex's item 4 (run from a checkout at 1a610bbd980a2e222978ae2ee97d61cd961eeb8f):
//   node probe-item4.mjs
// Which records does signedBytes() accept when a lone surrogate sits in the signature field's value?
import { signedBytes } from "/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/wt-val-t1/schemas/drafts/signed-bytes.mjs";
const schema = { $id: "seraphim:test.v1.json", "x-seraphim-signature": { field: "sig" } };
const t = (label, rec) => { try { const b = signedBytes(schema, rec); console.log(label, "-> returns", b.length, "bytes"); } catch (e) { console.log(label, "-> throws", e.message); } };
t("string sig with lone surrogate", { a: 1, sig: "\ud800" });
t("array sig with lone surrogate", { a: 1, sig: ["\ud800"] });
t("object sig with lone surrogate key", { a: 1, sig: { ["\udc00"]: 1 } });
t("covered field with lone surrogate", { a: "\ud800", sig: "x" });
t("covered key with lone surrogate", { ["\ud800"]: 1, sig: "x" });
t("ordinary record", { a: 1, sig: "abc" });
