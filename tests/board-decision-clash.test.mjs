import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "board.mjs");

function scratch() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "seraphim-clash-")));
  writeFileSync(join(dir, "roadmap.json"), JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }] }));
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: join(dir, "store"), SERAPHIM_ROADMAP: join(dir, "roadmap.json"), SERAPHIM_NO_DASHBOARD: "1" };
  const run = (...a) => spawnSync(process.execPath, [CLI, ...a], { env, encoding: "utf8" });
  const file = (name, doc) => { const p = join(dir, name); writeFileSync(p, JSON.stringify(doc)); return p; };
  const imp = doc => run("import", "--file", file(`i-${Math.random().toString(36).slice(2)}.json`, { schema_version: 1, message: "t", updates: [], ...doc }));
  const ticket = key => JSON.parse(run("status", "--json").stdout).groups.core?.find(t => t.key === key);
  const ok = (res, what = "") => { assert.equal(res.status, 0, `${what} ${res.stderr}`); return res; };
  return { dir, env, run, file, imp, ticket, ok };
}

test("an update setting decision.option B on a ticket whose decision records option C is refused, naming the recorded option, its owner_words and its date", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    b.ok(b.imp({
      tickets: [{
        key: "EYE-D-AB-NONINF",
        title: "recorded decision",
        roadmap: "core",
        state: "active",
        decision: { option: "C", owner_words: "keep existing router", date: "2026-11-24" }
      }]
    }));
    const res = b.imp({
      tickets: [],
      updates: [{
        key: "EYE-D-AB-NONINF",
        merge: {
          decision: { option: "B", owner_words: "relayed answer B", date: "2026-11-24" }
        }
      }]
    });
    assert.notEqual(res.status, 0, "must refuse clashing decision");
    assert.match(res.stderr, /C/, "must name recorded option C");
    assert.match(res.stderr, /keep existing router/, "must name recorded owner_words");
    assert.match(res.stderr, /2026-11-24/, "must name recorded date");
    assert.equal(b.ticket("EYE-D-AB-NONINF").decision.option, "C");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("the same option again, or the same decision with added fields such as a confirmation, passes", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    b.ok(b.imp({
      tickets: [{
        key: "T-SAME",
        title: "same option",
        roadmap: "core",
        state: "active",
        decision: { option: "C", owner_words: "keep existing router", date: "2026-11-24" }
      }]
    }));
    const same = b.imp({
      tickets: [],
      updates: [{
        key: "T-SAME",
        merge: {
          decision: { option: "C", owner_words: "keep existing router", date: "2026-11-24" }
        }
      }]
    });
    b.ok(same, "same option passes");

    const added = b.imp({
      tickets: [],
      updates: [{
        key: "T-SAME",
        merge: {
          decision: { option: "C", owner_words: "keep existing router", date: "2026-11-24", confirmation: "planner check" }
        }
      }]
    });
    b.ok(added, "same decision with confirmation passes");
    assert.equal(b.ticket("T-SAME").decision.confirmation, "planner check");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("a decision carrying decision.supersedes, naming the earlier option and date, with new owner_words, passes", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    b.ok(b.imp({
      tickets: [{
        key: "T-SUPER",
        title: "superseded decision",
        roadmap: "core",
        state: "active",
        decision: { option: "C", owner_words: "keep existing router", date: "2026-11-24" }
      }]
    }));
    const res = b.imp({
      tickets: [],
      updates: [{
        key: "T-SUPER",
        merge: {
          decision: {
            option: "B",
            owner_words: "relayed answer B superseding C",
            date: "2026-11-25",
            supersedes: { option: "C", date: "2026-11-24" }
          }
        }
      }]
    });
    b.ok(res, "superseded decision passes");
    const t = b.ticket("T-SUPER");
    assert.equal(t.decision.option, "B");
    assert.equal(t.decision.owner_words, "relayed answer B superseding C");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("a ticket with no decision yet takes one with no refusal", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    b.ok(b.imp({
      tickets: [{
        key: "T-NODEC",
        title: "ticket with no decision",
        roadmap: "core",
        state: "active"
      }]
    }));
    const res = b.imp({
      tickets: [],
      updates: [{
        key: "T-NODEC",
        merge: {
          decision: { option: "C", owner_words: "first decision", date: "2026-11-24" }
        }
      }]
    });
    b.ok(res, "ticket with no decision takes one");
    assert.equal(b.ticket("T-NODEC").decision.option, "C");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});
