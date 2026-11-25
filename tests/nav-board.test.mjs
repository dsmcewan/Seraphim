import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { readBoard, downstream, upstream, isOpen } from "../navigator/board.mjs";
import { seatOf, SEATS } from "../navigator/seats.mjs";

const BOARD_CLI = resolve(dirname(fileURLToPath(import.meta.url)), "../scripts/board.mjs");

function scratch() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "nav-board-")));
  const roadmap = join(dir, "roadmap.json");
  writeFileSync(roadmap, JSON.stringify({ schema_version: 1, categories: [{ id: "core", title: "Core" }, { id: "infra", title: "Infra" }] }));
  const root = join(dir, "store");
  const env = { ...process.env, SERAPHIM_BOARD_ROOT: root, SERAPHIM_ROADMAP: roadmap };
  const ok = (...a) => {
    const r = spawnSync(process.execPath, [BOARD_CLI, ...a], { env, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  ok("init");
  return { dir, root, ok };
}

test("readBoard reads every ticket's whole payload", () => {
  const { root, ok } = scratch();
  ok("add", "--key", "A-1", "--title", "First", "--roadmap", "core");
  ok("add", "--key", "B-1", "--title", "Second", "--roadmap", "infra", "--depends", "A-1", "--detail", "words");

  const { commit, tickets } = readBoard({ root });
  assert.ok(typeof commit === "string" && commit.startsWith("commit:"));
  assert.ok(tickets.has("A-1"));
  assert.ok(tickets.has("B-1"));
  const b = tickets.get("B-1");
  assert.equal(b.detail, "words");
  assert.deepEqual(b.depends_on, ["A-1"]);
  assert.ok(b.cid);
  assert.ok(b.slot);
  assert.equal(isOpen(b), true);
  assert.equal(isOpen({ state: "done" }), false);
  assert.equal(isOpen({ state: "cancelled" }), false);
});

test("downstream and upstream are transitive past the graph's 16-step ceiling", () => {
  const m = new Map();
  for (let i = 1; i <= 20; i++) {
    const key = `T${i}`;
    const deps = i === 1 ? [] : [`T${i - 1}`];
    m.set(key, { key, depends_on: deps, state: "ready" });
  }

  const down = downstream(m, "T1");
  assert.equal(down.size, 19);
  assert.equal(down.has("T1"), false);
  assert.equal(down.has("T2"), true);
  assert.equal(down.has("T20"), true);

  const up = upstream(m, "T20");
  assert.equal(up.size, 19);
  assert.equal(up.has("T20"), false);
  assert.equal(up.has("T19"), true);
  assert.equal(up.has("T1"), true);
});

test("a missing board throws NO_BOARD", () => {
  const emptyDir = realpathSync(mkdtempSync(join(tmpdir(), "empty-board-")));
  assert.throws(
    () => readBoard({ root: emptyDir }),
    err => {
      assert.equal(err.code, "NO_BOARD");
      return true;
    }
  );
});

test("seatOf maps every name in 6.5 and keeps an unknown name as its own group", () => {
  assert.equal(seatOf("Google (implementer)").id, "google");
  assert.equal(seatOf("Google (implementer)").group, "google");
  assert.equal(seatOf("Agy").id, "xai");
  assert.equal(seatOf("Agy").group, "xai");
  assert.equal(seatOf("local builder (LEXI)").id, "google");
  assert.equal(seatOf("local builder (LEXI)").group, "google");
  assert.equal(seatOf("The Eye").id, "eye");
  assert.equal(seatOf("Claude").id, "claude");
  assert.equal(seatOf("Codex").id, "codex");
  assert.equal(seatOf("Zebra").group, "Zebra");
  assert.equal(seatOf("Zebra").id, "other");

  assert.ok(Array.isArray(SEATS));
  const ids = SEATS.map(s => s.id);
  assert.deepEqual(ids, ["eye", "claude", "codex", "google", "xai"]);
});

test("every seat name used on the live board is mapped or listed in the test's known-unmapped list", () => {
  const KNOWN_UNMAPPED = new Set([
    "Claude (module); the checker seat is a lab other than the researching seat's",
    "Claude (planner), arms run as helper agents; Codex scores",
    "Google (research team, Carbon), run by the METR session",
    "The Eye (routes to OPHANIM)",
    "The quorum (the three Claude sessions)",
    "xAI (adversarial advisor)",
  ]);

  assert.equal(seatOf("Controller").id, "other");
  assert.equal(seatOf("Controller").group, "other");
  assert.equal(seatOf("Controller + TELOS").id, "other");
  assert.equal(seatOf("Controller + TELOS").group, "other");
  assert.equal(seatOf("TELOS maintainer").id, "other");
  assert.equal(seatOf("TELOS maintainer").group, "other");
  assert.equal(seatOf("assigned elsewhere").id, "other");
  assert.equal(seatOf("assigned elsewhere").group, "other");

  const { tickets } = readBoard();
  for (const ticket of tickets.values()) {
    if (!ticket.seat) continue;
    const seatInfo = seatOf(ticket.seat);
    const isMapped = seatInfo.group !== ticket.seat;
    const isKnownUnmapped = KNOWN_UNMAPPED.has(ticket.seat);
    assert.ok(
      isMapped || isKnownUnmapped,
      `Seat name "${ticket.seat}" is neither mapped nor in KNOWN_UNMAPPED`
    );
  }
});
