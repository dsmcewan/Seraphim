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
  writeFileSync(join(dir, "pre.json"), JSON.stringify({ description: "test", sha256: [] }));
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: join(dir, "store"), SERAPHIM_ROADMAP: join(dir, "roadmap.json"), SERAPHIM_NO_DASHBOARD: "1",
    SERAPHIM_PRE_PACKET: join(dir, "pre.json") };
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
    const recorded = {
      option: "C",
      decided_ts: "2026-11-23",
      owner_words: "C\nUntil it shows it cam esculate appropriately"
    };
    b.ok(b.imp({ tickets: [{ key: "EYE-D-AB-NONINF", title: "t", roadmap: "core", state: "ready", decision: recorded }] }), "add ticket");
    const res = b.imp({
      updates: [{
        key: "EYE-D-AB-NONINF",
        merge: {
          decision: {
            option: "B",
            owner_words: "B\nNew words"
          }
        }
      }]
    });
    assert.notEqual(res.status, 0, "clashing decision update must be refused");
    assert.match(res.stderr, /option C/i, "must name the recorded option");
    assert.match(res.stderr, /Until it shows it cam esculate appropriately/, "must name owner_words");
    assert.match(res.stderr, /2026-11-23/, "must name date");
    assert.equal(b.ticket("EYE-D-AB-NONINF").decision.option, "C", "recorded decision remains unchanged");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("the same option again, or the same decision with added fields such as a confirmation, passes", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    const recorded = {
      option: "C",
      decided_ts: "2026-11-23",
      owner_words: "C\nUntil it shows it cam esculate appropriately"
    };
    b.ok(b.imp({ tickets: [{ key: "EYE-D-AB-NONINF", title: "t", roadmap: "core", state: "ready", decision: recorded }] }), "add ticket");
    const res = b.imp({
      updates: [{
        key: "EYE-D-AB-NONINF",
        merge: {
          decision: {
            ...recorded,
            confirmed: "{\"on\": \"2026-11-24\", \"outcome\": \"C stands\"}"
          }
        }
      }]
    });
    assert.equal(res.status, 0, res.stderr);
    const t = b.ticket("EYE-D-AB-NONINF");
    assert.equal(t.decision.option, "C");
    assert.ok(t.decision.confirmed);
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("a decision carrying decision.supersedes, naming the earlier option and date, with new owner_words, passes", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    const recorded = {
      option: "C",
      decided_ts: "2026-11-23",
      owner_words: "C\nUntil it shows it cam esculate appropriately"
    };
    b.ok(b.imp({ tickets: [{ key: "EYE-D-AB-NONINF", title: "t", roadmap: "core", state: "ready", decision: recorded }] }), "add ticket");
    const res = b.imp({
      updates: [{
        key: "EYE-D-AB-NONINF",
        merge: {
          decision: {
            option: "B",
            decided_ts: "2026-11-25",
            owner_words: "B now",
            supersedes: { option: "C", date: "2026-11-23" }
          }
        }
      }]
    });
    assert.equal(res.status, 0, res.stderr);
    assert.equal(b.ticket("EYE-D-AB-NONINF").decision.option, "B");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("a ticket with no decision yet takes one with no refusal", () => {
  const b = scratch();
  try {
    b.ok(b.run("init"), "init");
    b.ok(b.imp({ tickets: [{ key: "T-NEW", title: "t", roadmap: "core", state: "ready" }] }), "add ticket");
    const res = b.imp({
      updates: [{
        key: "T-NEW",
        merge: {
          decision: {
            option: "A",
            decided_ts: "2026-11-25",
            owner_words: "Option A"
          }
        }
      }]
    });
    assert.equal(res.status, 0, res.stderr);
    assert.equal(b.ticket("T-NEW").decision.option, "A");
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});
