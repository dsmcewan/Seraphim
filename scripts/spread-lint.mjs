// The SLOT-CLOBBER pattern, refused (EXP-SPREAD-LINT; reflection cycle 2, graph/spread-lint; EYE-D-REFLECT-2).
//
// In an object literal, a spread of an entry's payload that comes after a property the literal sets lets the payload
// override that property: `{ slot, cid, ...e.payload }` takes `slot` from whoever wrote the payload. BUG-BOARD-SLOT-CLOBBER
// was this pattern in six places in the board engine. A payload here is any spread whose expression ends in a property
// named `payload`, read or called: `e.payload`, `e?.payload`, `a.entry.payload`, `view.payload(h)`.
//
//   node scripts/spread-lint.mjs [FILE_OR_DIR ...]    default: pantheon/src/board; exit 1 on a finding
import ts from "typescript";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const isPayload = x => {
  if (ts.isCallExpression(x)) x = x.expression;
  return ts.isPropertyAccessExpression(x) && x.name.text === "payload";
};
const nameOf = p => p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) || ts.isNumericLiteral(p.name)) ? p.name.text : p.name ? p.name.getText() : "?";

/** Every payload spread that follows a property its object literal sets: [{ file, line, overridable: [names] }]. */
export function payloadSpreadsAfterFields(text, file = "input.mjs") {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const hits = [];
  const visit = node => {
    if (ts.isObjectLiteralExpression(node)) {
      const set = [];
      for (const p of node.properties) {
        if (ts.isSpreadAssignment(p)) {
          if (isPayload(p.expression) && set.length) hits.push({ file, line: sf.getLineAndCharacterOfPosition(p.getStart(sf)).line + 1, overridable: [...set] });
        } else set.push(nameOf(p));
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return hits;
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const filesUnder = p => statSync(p).isDirectory() ? readdirSync(p).flatMap(f => filesUnder(join(p, f))) : /\.(mjs|js)$/.test(p) ? [p] : [];

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const targets = process.argv.slice(2).length ? process.argv.slice(2) : [join(ROOT, "pantheon/src/board")];
  const hits = targets.flatMap(t => filesUnder(resolve(t))).flatMap(f => payloadSpreadsAfterFields(readFileSync(f, "utf8"), relative(ROOT, f)));
  for (const h of hits) console.log(`${h.file}:${h.line}: a payload spread after ${h.overridable.join(", ")}, which the payload can override`);
  process.exitCode = hits.length ? 1 : 0;
}
