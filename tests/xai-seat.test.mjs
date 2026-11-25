import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

import { runXaiSeat } from "../seats/xai/xai-seat.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const launcherPath = path.resolve(__dirname, "../seats/xai/xai-seat.mjs");

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "xai-seat-test-"));
}

describe("xAI seat launcher", () => {
  test("refuses with no budget", () => {
    const tmp = makeTempDir();
    const briefFile = path.join(tmp, "brief.md");
    fs.writeFileSync(briefFile, "Review this code");
    const usageFile = path.join(tmp, "usage.jsonl");

    const res = spawnSync(process.execPath, [
      launcherPath,
      "--xai-usage", usageFile,
      "--brief", briefFile,
      "--out", tmp,
    ], {
      env: {
        ...process.env,
        HTTPS_PROXY: "http://127.0.0.1:8080",
        XAI_API_KEY: "mock-key",
      },
      encoding: "utf8",
    });

    assert.equal(res.status, 2, "must exit with code 2 when --xai-budget is missing");
  });

  test("refuses to run when the proxy is not in use", () => {
    const tmp = makeTempDir();
    const briefFile = path.join(tmp, "brief.md");
    fs.writeFileSync(briefFile, "Review this code");
    const usageFile = path.join(tmp, "usage.jsonl");

    const cleanEnv = { ...process.env };
    delete cleanEnv.HTTPS_PROXY;
    delete cleanEnv.https_proxy;
    delete cleanEnv.HTTP_PROXY;
    delete cleanEnv.http_proxy;

    const res = spawnSync(process.execPath, [
      launcherPath,
      "--xai-budget", "1",
      "--xai-usage", usageFile,
      "--brief", briefFile,
      "--out", tmp,
    ], {
      env: cleanEnv,
      encoding: "utf8",
    });

    assert.equal(res.status, 2, "must exit with code 2 when proxy is not configured");
  });

  test("refuses a second request past a budget of one", async () => {
    const tmp = makeTempDir();
    const briefFile = path.join(tmp, "brief.md");
    fs.writeFileSync(briefFile, "Review this code");
    const usageFile = path.join(tmp, "usage.jsonl");
    const outDir = path.join(tmp, "out");
    fs.mkdirSync(outDir, { recursive: true });

    class FakeOpenAI {
      constructor() {}
      responses = {
        create: async () => ({
          id: "resp_test_1",
          status: "completed",
          output_text: "findings: none",
        }),
      };
    }

    const testEnv = {
      ...process.env,
      HTTPS_PROXY: "http://127.0.0.1:8080",
      XAI_API_KEY: "mock-key",
    };

    // First request uses budget 1
    const res1 = await runXaiSeat([
      "--xai-budget", "1",
      "--xai-usage", usageFile,
      "--brief", briefFile,
      "--out", outDir,
    ], {
      env: testEnv,
      OpenAI: FakeOpenAI,
    });
    assert.equal(res1.ok, true);

    // Second request past budget of one must be refused
    let refused = false;
    try {
      const res2 = await runXaiSeat([
        "--xai-budget", "1",
        "--xai-usage", usageFile,
        "--brief", briefFile,
        "--out", outDir,
      ], {
        env: testEnv,
        OpenAI: FakeOpenAI,
      });
      if (res2 && res2.ok === false) {
        refused = true;
      }
    } catch {
      refused = true;
    }
    assert.equal(refused, true, "second request past budget of 1 must be refused");
  });

  test("writes the usage row before sending", async () => {
    const tmp = makeTempDir();
    const briefFile = path.join(tmp, "brief.md");
    fs.writeFileSync(briefFile, "Review this code");
    const usageFile = path.join(tmp, "usage.jsonl");
    const outDir = path.join(tmp, "out");
    fs.mkdirSync(outDir, { recursive: true });

    let usageRowFoundInConstructor = false;

    class FakeOpenAI {
      constructor() {
        if (fs.existsSync(usageFile)) {
          const content = fs.readFileSync(usageFile, "utf8").trim();
          if (content.length > 0) {
            const lines = content.split("\n");
            const first = JSON.parse(lines[0]);
            if (first.event === "request" || first.request !== undefined) {
              usageRowFoundInConstructor = true;
            }
          }
        }
      }
      responses = {
        create: async () => ({
          id: "resp_test_2",
          status: "completed",
          output_text: "verified",
        }),
      };
    }

    const testEnv = {
      ...process.env,
      HTTPS_PROXY: "http://127.0.0.1:8080",
      XAI_API_KEY: "mock-key",
    };

    await runXaiSeat([
      "--xai-budget", "1",
      "--xai-usage", usageFile,
      "--brief", briefFile,
      "--out", outDir,
    ], {
      env: testEnv,
      OpenAI: FakeOpenAI,
    });

    assert.equal(usageRowFoundInConstructor, true, "fake constructor must find usage row already in usage file");
  });

  test("a recorded request that failed is logged and not counted as a pass", async () => {
    const tmp = makeTempDir();
    const briefFile = path.join(tmp, "brief.md");
    fs.writeFileSync(briefFile, "Review this code");
    const usageFile = path.join(tmp, "usage.jsonl");
    const outDir = path.join(tmp, "out");
    fs.mkdirSync(outDir, { recursive: true });

    class FailingFakeOpenAI {
      constructor() {}
      responses = {
        create: async () => {
          throw new Error("provider error 500");
        },
      };
    }

    const testEnv = {
      ...process.env,
      HTTPS_PROXY: "http://127.0.0.1:8080",
      XAI_API_KEY: "mock-key",
    };

    try {
      await runXaiSeat([
        "--xai-budget", "1",
        "--xai-usage", usageFile,
        "--brief", briefFile,
        "--out", outDir,
      ], {
        env: testEnv,
        OpenAI: FailingFakeOpenAI,
      });
    } catch {
      // It may throw or return failure
    }

    const resultPath = path.join(outDir, "result.json");
    assert.equal(fs.existsSync(resultPath), true, "result.json must be written");
    const result = JSON.parse(fs.readFileSync(resultPath, "utf8"));
    assert.notEqual(result.pass, true, "failed request must not be counted as a pass");
    assert.equal(result.pass, false);

    assert.equal(fs.existsSync(usageFile), true, "usage file must exist");
    const content = fs.readFileSync(usageFile, "utf8").trim();
    const lines = content.split("\n").map(l => JSON.parse(l));
    const failedOutcome = lines.find(l => l.event === "outcome" && l.status === "failed");
    assert.ok(failedOutcome, "failed request must be logged as failed in usage file");
  });
});
