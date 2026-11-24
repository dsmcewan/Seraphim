// A deliberately small JSON Schema checker for the drafts in schemas/drafts/: it implements only the keywords
// those drafts use and refuses any other keyword, so a draft cannot silently rely on a rule this checker would
// ignore. Python jsonschema (tests/cross/) is the second, independent implementation the drafts are held to.
const KNOWN = new Set(["$schema", "$id", "title", "description", "type", "required", "properties",
  "additionalProperties", "pattern", "enum", "const", "minimum", "maximum", "minLength", "maxLength",
  "items", "minItems", "maxItems", "uniqueItems", "if", "then", "allOf", "contains",
  // An annotation (Draft 2020-12 lets a schema carry unknown keywords as annotations): what a record's signature
  // covers (EYE-D-SIGBYTES B). It never changes a verdict; schemas/drafts/signed-bytes.mjs reads it.
  "x-seraphim-signature"]);

const typeOf = v => v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;

// JSON equality, independent of object key order (const, uniqueItems).
const canon = v => Array.isArray(v) ? `[${v.map(canon).join(",")}]`
  : v && typeof v === "object" ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}`
  : JSON.stringify(v);

export function check(schema, value, path = "$") {
  for (const k of Object.keys(schema)) if (!KNOWN.has(k)) throw Error(`mini-schema does not implement "${k}" (at ${path})`);
  if (("if" in schema) !== ("then" in schema)) throw Error(`mini-schema implements "if" only together with "then" (at ${path})`);
  const errors = [];
  const t = typeOf(value);
  if (schema.type) {
    const allowed = [].concat(schema.type);
    if (!allowed.includes(t) && !(t === "integer" && allowed.includes("number"))) {
      errors.push(`${path}: expected ${allowed.join("|")}, got ${t}`);
      return errors;
    }
  }
  if (schema.enum && !schema.enum.some(e => canon(e) === canon(value))) errors.push(`${path}: ${JSON.stringify(value)} is not one of ${schema.enum.join(", ")}`);
  if ("const" in schema && canon(schema.const) !== canon(value)) errors.push(`${path}: must be ${JSON.stringify(schema.const)}`);
  if (t === "string") {
    const len = [...value].length;  // JSON Schema counts code points, not UTF-16 units
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) errors.push(`${path}: does not match ${schema.pattern}`);
    if (schema.minLength !== undefined && len < schema.minLength) errors.push(`${path}: shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && len > schema.maxLength) errors.push(`${path}: longer than ${schema.maxLength}`);
  }
  if (t === "integer" || t === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: below ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: above ${schema.maximum}`);
  }
  if (t === "array") {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.uniqueItems && new Set(value.map(canon)).size !== value.length) errors.push(`${path}: items are not unique`);
    if (schema.items) value.forEach((v, i) => errors.push(...check(schema.items, v, `${path}[${i}]`)));
  }
  if (t === "object") {
    for (const r of schema.required ?? []) if (!Object.hasOwn(value, r)) errors.push(`${path}: missing ${r}`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties && Object.hasOwn(schema.properties, k) ? schema.properties[k] : undefined;
      if (sub) errors.push(...check(sub, v, `${path}.${k}`));
      else if (schema.additionalProperties === false) errors.push(`${path}: unexpected field ${k}`);
    }
  }
  if (t === "array" && schema.contains && !value.some(v => check(schema.contains, v, path).length === 0)) {
    errors.push(`${path}: no item matches ${JSON.stringify(schema.contains)}`);
  }
  for (const sub of schema.allOf ?? []) errors.push(...check(sub, value, path));
  if ("if" in schema && check(schema.if, value, path).length === 0) errors.push(...check(schema.then, value, path));
  return errors;
}
