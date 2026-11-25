// scripts/run-detached.sh: a long command runs detached with a time limit, a process cap and a disk floor, and always
// leaves a .done file. These are the four failures batch 10's register records for background shells.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SH = join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", "run-detached.sh");
const have = c => spawnSync("sh", ["-c", `command -v ${c}`]).status === 0;
const skip = ["setsid", "timeout", "pgrep", "df"].filter(c => !have(c)); const SKIP = skip.length ? `missing: ${skip.join(", ")}` : false;
// The tests set their own low disk floor (1 MB), so they pass on a machine with little free space; only the test of
// the floor itself raises it.
const start = (out, env, ...args) => spawnSync("bash", [SH, ...args], { encoding: "utf8", env: { ...process.env, RUN_OUT: out, RUN_BEAT_S: "1", RUN_DISK_FLOOR_MB: "1", ...env } });
async function done(out, name, ms = 30000) {
  const f = join(out, `${name}.done`), t0 = Date.now();
  while (!existsSync(f)) { if (Date.now() - t0 > ms) throw Error(`${name}: no .done after ${ms} ms`); await new Promise(r => setTimeout(r, 200)); }
  return readFileSync(f, "utf8").trim();
}

test("it returns at once and records the command's own exit code, pass or fail", { skip: SKIP }, async () => {
  const out = mkdtempSync(join(tmpdir(), "rd-"));
  const t0 = Date.now(), a = start(out, {}, "ok", "20", "--", "bash", "-c", "sleep 2; echo hello");
  assert.equal(a.status, 0, a.stderr); assert.ok(Date.now() - t0 < 1500, "the caller is not held");
  start(out, {}, "bad", "20", "--", "bash", "-c", "exit 3");
  assert.equal(await done(out, "ok"), "0"); assert.equal(await done(out, "bad"), "3");
  assert.match(readFileSync(join(out, "ok.out"), "utf8"), /hello/);
  assert.match(readFileSync(join(out, "ok.beat"), "utf8"), /procs=\d+ free_mb=\d+/);
});

test("a command past its time limit ends with 124", { skip: SKIP }, async () => {
  const out = mkdtempSync(join(tmpdir(), "rd-"));
  start(out, {}, "slow", "1", "--", "sleep", "30");
  assert.equal(await done(out, "slow"), "124");
});

test("a command that spawns past the process cap is stopped with 137 and its children are gone", { skip: SKIP }, async () => {
  const out = mkdtempSync(join(tmpdir(), "rd-")), mark = `rd-swarm-${process.pid}`;
  start(out, { RUN_MAX_PROCS: "12" }, "swarm", "30", "--", "bash", "-c", `for i in $(seq 30); do bash -c 'exec -a ${mark} sleep 60' & done; wait`);
  assert.match(await done(out, "swarm"), /^137 stopped: \d+ live processes, over the cap of 12$/);
  assert.notEqual(spawnSync("pgrep", ["-f", mark]).status, 0, "no child is left");
});

test("it refuses to start below the disk floor, and refuses bad usage, without creating a run", { skip: SKIP }, () => {
  const out = mkdtempSync(join(tmpdir(), "rd-"));
  const low = start(out, { RUN_DISK_FLOOR_MB: "999999999" }, "x", "5", "--", "true");
  assert.equal(low.status, 3); assert.match(low.stderr, /refused to start x: .* under the floor/);
  assert.equal(existsSync(join(out, "x.done")), false);
  assert.equal(start(out, {}, "x", "five", "--", "true").status, 2);
  assert.equal(start(out, {}, "a/b", "5", "--", "true").status, 2);
  assert.equal(start(out, {}, "x", "5", "true").status, 2);
});

test("a watcher that is itself signalled still writes .done (143) and leaves no child; the default output directory is outside the repository", { skip: SKIP }, async () => {
  const out = mkdtempSync(join(tmpdir(), "rd-")), mark = `rd-term-${process.pid}`;
  start(out, {}, "sig", "60", "--", "bash", "-c", `exec -a ${mark} sleep 60`);
  let pid = ""; for (let i = 0; i < 50 && !pid; i++) { pid = spawnSync("pgrep", ["-f", mark], { encoding: "utf8" }).stdout.trim().split("\n")[0]; if (!pid) await new Promise(r => setTimeout(r, 100)); }
  assert.ok(pid, "the job started");
  // signal only once the watcher is in its loop (a heartbeat exists): that is the running state this test is about
  for (let i = 0; i < 100 && !existsSync(join(out, "sig.beat")); i++) await new Promise(r => setTimeout(r, 100));
  assert.ok(existsSync(join(out, "sig.beat")), "the watcher is running");
  const sid = spawnSync("ps", ["-o", "sid=", "-p", pid], { encoding: "utf8" }).stdout.trim();
  assert.equal(spawnSync("kill", ["-TERM", sid]).status, 0, "the watcher leads the session, so its pid is the session id");
  assert.equal(await done(out, "sig"), "143 stopped: the watcher received TERM");
  assert.notEqual(spawnSync("pgrep", ["-f", mark]).status, 0, "no child is left");
  assert.match(readFileSync(SH, "utf8"), /out=\$\{RUN_OUT:-\$\{TMPDIR:-\/tmp\}\/seraphim-runs\}/);
});

test("a signal that reaches the watcher before its command has started still leaves a .done", { skip: SKIP }, async () => {
  // the traps are set before the command starts; a watcher signalled at once must not die silently
  const out = mkdtempSync(join(tmpdir(), "rd-")), mark = `rd-early-${process.pid}`;
  start(out, {}, "early", "60", "--", "bash", "-c", `exec -a ${mark} sleep 60`);
  let sid = ""; for (let i = 0; i < 200 && !sid; i++) { const pid = spawnSync("pgrep", ["-f", `run-detached .*${mark}`], { encoding: "utf8" }).stdout.trim().split("\n")[0]; if (pid) sid = spawnSync("ps", ["-o", "sid=", "-p", pid], { encoding: "utf8" }).stdout.trim(); }
  assert.ok(sid, "the watcher was found");
  spawnSync("kill", ["-TERM", sid]);
  const code = await done(out, "early");
  assert.ok(code === "143 stopped: the watcher received TERM" || code === "143", code);
  await new Promise(r => setTimeout(r, 300));
  assert.notEqual(spawnSync("pgrep", ["-fx", `${mark} 60`]).status, 0, "no child is left");
});
