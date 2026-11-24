// The bytes a Seraphim record's Ed25519 signature covers (EYE-D-SIGBYTES, option B, decided by The Eye 2026-11-23):
//
//   UTF-8( "seraphim-sig-v1\n" + <the schema's $id> + "\n" + JCS(record without its signature field) )
//
// JCS is RFC 8785 canonical JSON, restricted here to strings, safe integers, booleans, null, arrays and objects: a
// fractional or unsafe number has no agreed form across implementations, so it is refused, not rounded. The prefix
// binds a signature to one record type and version, so a signed mandate can never verify as a ledger line, nor a v1
// record as a later version. Each signed draft names its signature field in its "x-seraphim-signature" annotation.
export const DOMAIN = "seraphim-sig-v1";

export function canonical(v) {
  if (v === null || typeof v === "boolean") return JSON.stringify(v);
  if (typeof v === "string") {
    if (!v.isWellFormed()) throw Error("NOT_CANONICAL: string contains lone surrogate");
    return JSON.stringify(v);
  }
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) throw Error(`NOT_CANONICAL: only safe integers are signed, got ${v}`);
    return String(v);
  }
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  // Object keys sort by UTF-16 code units, which is JavaScript's default string order (RFC 8785 section 3.2.3).
  if (typeof v === "object") return `{${Object.keys(v).sort().map(k => `${canonical(k)}:${canonical(v[k])}`).join(",")}}`;
  throw Error(`NOT_CANONICAL: ${typeof v} has no canonical form`);
}

/** The signed bytes for `record` under `schema` (a parsed draft carrying "x-seraphim-signature"). */
export function signedBytes(schema, record) {
  const a = schema?.["x-seraphim-signature"];
  if (!a || typeof a.field !== "string" || typeof schema.$id !== "string") throw Error("UNSIGNED_SCHEMA: the schema names no signature field");
  if (!record || typeof record !== "object" || Array.isArray(record)) throw Error("NOT_A_RECORD: a record is a JSON object");
  if (typeof record[a.field] === "string" && !record[a.field].isWellFormed()) throw Error("NOT_CANONICAL: lone surrogate in signature field");
  const { [a.field]: _sig, ...rest } = record;
  return Buffer.from(`${DOMAIN}\n${schema.$id}\n${canonical(rest)}`, "utf8");
}
