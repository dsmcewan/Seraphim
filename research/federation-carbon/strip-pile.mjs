// What may go to Google from the survey (the board writer's condition 2 on RES-PILE): only the project names and their
// one-line ambitions from the six group tables. No opening paragraph, no group headings, no citations, no ranking,
// no closing paragraph, no board or repository text. Refuses if any private-project name survives.
// Usage: node strip-pile.mjs <source-list.md>  -> prints the stripped list
import { readFileSync } from "node:fs";
const PRIVATE = /OPHANIM|Seraphim|TELOS|ARGO|your work|your ecosystem|you're building|\+1/i;
export function stripPile(text) {
  const lines = text.split("\n"), out = [];
  let inGroups = false;
  for (const l of lines) {
    if (/^### [1-6]\\?\./.test(l)) { inGroups = true; continue; }
    if (/^### /.test(l) || /^## /.test(l)) { inGroups = false; continue; }
    if (!inGroups || !l.startsWith("|") || /^\|\s*-/.test(l) || /^\|\s*Project\s*\|/i.test(l)) continue;
    const cells = l.split("|").slice(1, -1).map(c => c.trim());
    if (cells.length >= 2 && cells[0]) out.push(`- ${cells[0]}: ${cells[1]}`);
  }
  const s = out.join("\n");
  if (PRIVATE.test(s)) throw Error("STRIP: a private name survived; nothing is sent");
  return s;
}
if (process.argv[1]?.endsWith("strip-pile.mjs")) process.stdout.write(stripPile(readFileSync(process.argv[2], "utf8")) + "\n");
