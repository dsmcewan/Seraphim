// The seat launcher's builder role: it exists, it is the only role given the SDK's file-writing tools, and its card
// loads the way agy-seat.py reads a card. These read the launcher and the card as text; the role is exercised for real
// only by a dispatch, which spends model calls and is not run here.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const py = readFileSync(join(ROOT, "pantheon/scripts/agy-seat.py"), "utf8");
const card = readFileSync(join(ROOT, "pantheon/.agents/agents/pantheon-builder/agent.md"), "utf8");

test("the launcher accepts --role builder beside the three read-only roles", () => {
  assert.match(py, /choices=\["reviewer", "scout", "fact-checker", "builder"\]/);
});

test("only the builder is given CREATE_FILE and EDIT_FILE", () => {
  const uses = py.split("\n").filter(l => /BuiltinTools\.(CREATE_FILE|EDIT_FILE)/.test(l));
  assert.equal(uses.length, 1);
  const at = py.indexOf(uses[0]), guard = py.lastIndexOf('if a.role == "builder":', at);
  assert.ok(guard > 0 && at - guard < 120, "the file tools are added under the builder guard");
  assert.doesNotMatch(py.slice(py.indexOf("READ_ONLY = "), py.indexOf("READ_ONLY = ") + 300), /CREATE_FILE|EDIT_FILE/);
});

test("the builder's card has the frontmatter the launcher's loader needs, and says the rules batch 10 showed were missing", () => {
  const m = card.match(/^---\n(.*?)\n---\n(.*)$/s);
  assert.ok(m, "frontmatter");
  assert.match(m[1], /^name: pantheon-builder$/m);
  for (const rule of ["Do not search the repository", "Your first tool call creates or edits a file", "write cone", "Never write a test that starts itself", "Do not push"]) assert.ok(m[2].includes(rule), rule);
});

test("the launcher still parses as Python", { skip: spawnSync("python3", ["--version"]).status !== 0 && "python3 not available" }, () => {
  const r = spawnSync("python3", ["-c", "import ast,sys; ast.parse(open(sys.argv[1]).read())", join(ROOT, "pantheon/scripts/agy-seat.py")], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});
