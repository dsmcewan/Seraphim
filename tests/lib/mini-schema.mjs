// A deliberately small JSON Schema checker for the drafts in schemas/drafts/: it implements only the keywords
// those drafts use (type, required, properties, additionalProperties:false, pattern, enum, minimum) and refuses
// any other keyword, so a draft cannot silently rely on a rule this checker would ignore.
const KNOWN = new Set(["$schema", "$id", "title", "description", "type", "required", "properties",
  "additionalProperties", "pattern", "enum", "minimum"]);

const typeOf = v => v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;

export function check(schema, value, path = "$") {
  for (const k of Object.keys(schema)) if (!KNOWN.has(k)) throw Error(`mini-schema does not implement "${k}" (at ${path})`);
  const errors = [];
  const t = typeOf(value);
  if (schema.type) {
    const allowed = [].concat(schema.type);
    if (!allowed.includes(t) && !(t === "integer" && allowed.includes("number"))) {
      errors.push(`${path}: expected ${allowed.join("|")}, got ${t}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${path}: ${JSON.stringify(value)} is not one of ${schema.enum.join(", ")}`);
  if (schema.pattern && t === "string" && !new RegExp(schema.pattern, "u").test(value)) errors.push(`${path}: does not match ${schema.pattern}`);
  if (schema.minimum !== undefined && (t === "integer" || t === "number") && value < schema.minimum) errors.push(`${path}: below ${schema.minimum}`);
  if (t === "object") {
    for (const r of schema.required ?? []) if (!(r in value)) errors.push(`${path}: missing ${r}`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (sub) errors.push(...check(sub, v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errors.push(`${path}: unexpected field ${k}`);
    }
  }
  return errors;
}
