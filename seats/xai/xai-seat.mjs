#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { makeClient, sendTurn } from "../../pantheon/src/sdk/adapter.mjs";

function getArg(argv, flags) {
  for (let i = 0; i < argv.length; i++) {
    if (flags.includes(argv[i]) && i + 1 < argv.length) {
      return argv[i + 1];
    }
  }
  return undefined;
}

function countRecordedRequests(usageFile) {
  if (!usageFile || !fs.existsSync(usageFile)) return 0;
  try {
    const content = fs.readFileSync(usageFile, "utf8").trim();
    if (!content) return 0;
    let count = 0;
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const item = JSON.parse(trimmed);
        if (item.event === "request" || item.type === "request" || (item.request !== undefined && item.event !== "outcome")) {
          count++;
        }
      } catch {}
    }
    return count;
  } catch {
    return 0;
  }
}

function appendUsageRow(usageFile, entry) {
  if (!usageFile) return;
  fs.mkdirSync(path.dirname(path.resolve(usageFile)), { recursive: true });
  fs.appendFileSync(usageFile, JSON.stringify(entry) + "\n");
}

export async function runXaiSeat(argv = process.argv.slice(2), opts = {}) {
  const env = opts.env ?? process.env;
  env.NODE_USE_ENV_PROXY = "1";
  process.env.NODE_USE_ENV_PROXY = "1";

  // Proxy guard: must refuse before any request if no proxy configured
  const proxy = env.HTTPS_PROXY ?? env.https_proxy;
  if (!proxy) {
    const err = new Error("xAI seat requires proxy configuration (HTTPS_PROXY or https_proxy unset)");
    err.code = "PROXY_UNAVAILABLE";
    err.exitCode = 2;
    throw err;
  }

  // Budget guard: --xai-budget N is required
  const budgetStr = getArg(argv, ["--xai-budget", "--budget"]);
  if (!budgetStr) {
    const err = new Error("xAI seat requires --xai-budget N");
    err.code = "BUDGET_REQUIRED";
    err.exitCode = 2;
    throw err;
  }
  const budget = Number(budgetStr);
  if (!Number.isSafeInteger(budget) || budget <= 0) {
    const err = new Error("--xai-budget must be a positive integer");
    err.code = "BUDGET_INVALID";
    err.exitCode = 2;
    throw err;
  }

  const usageFile = getArg(argv, ["--xai-usage", "--usage"]) ?? (opts.usageFile ?? null);
  const outDir = getArg(argv, ["--out", "--out-dir"]) ?? (opts.outDir ?? ".");
  const model = getArg(argv, ["--model"]) ?? opts.model ?? "grok-4.6";
  const briefFile = getArg(argv, ["--brief"]) ?? opts.brief ?? null;

  // Check cumulative budget from usage file
  const priorRequests = countRecordedRequests(usageFile);
  if (priorRequests >= budget) {
    const err = new Error(`xAI budget exhausted: ${priorRequests} requests already used against budget ${budget}`);
    err.code = "BUDGET_EXHAUSTED";
    err.exitCode = 2;
    throw err;
  }

  // Read prompt from brief file
  let prompt = "";
  if (briefFile) {
    if (briefFile === "-") {
      prompt = fs.readFileSync(0, "utf8");
    } else {
      prompt = fs.readFileSync(briefFile, "utf8");
    }
  } else if (opts.prompt) {
    prompt = opts.prompt;
  } else {
    prompt = "Review candidate for defects.";
  }

  if (typeof prompt !== "string" || prompt.trim() === "") {
    prompt = "Review candidate for defects.";
  }

  const nowFn = opts.now ?? Date.now;

  // Append usage row for initial request BEFORE constructing client or sending
  const initialRequestNum = priorRequests + 1;
  appendUsageRow(usageFile, {
    event: "request",
    request: initialRequestNum,
    model,
    budget,
    timestamp: nowFn(),
  });

  // Client resolution: lazy import of openai package or injected constructor
  let OpenAI = opts.OpenAI;
  if (!OpenAI) {
    try {
      const mod = await import("openai");
      OpenAI = mod.default ?? mod.OpenAI ?? mod;
    } catch {
      const err = new Error("openai package is not installed; install it or pass a fake constructor");
      err.code = "OPENAI_PACKAGE_MISSING";
      err.exitCode = 2;
      throw err;
    }
  }

  const apiKey = opts.apiKey ?? env.XAI_API_KEY ?? "xai-seat-key";
  const baseURL = opts.baseURL ?? "https://api.x.ai/v1";

  const client = makeClient("xai", {
    OpenAI,
    apiKey,
    baseURL,
    env,
  });

  const resultPath = path.join(path.resolve(outDir), "result.json");
  fs.mkdirSync(path.dirname(resultPath), { recursive: true });

  const shouldStream = opts.stream ?? (opts.onEvent ? true : (opts.OpenAI ? false : true));
  const onEvent = opts.onEvent ?? (shouldStream ? ((_evt) => {}) : undefined);

  let turnResult;
  let requestFailure = null;

  try {
    turnResult = await sendTurn({
      client,
      vendor: "xai",
      model,
      prompt,
      onEvent,
      chargeFirstRequest: true,
      onRequest: async ({ request }) => {
        const total = priorRequests + request;
        if (total > budget) {
          const err = new Error(`Request ${total} exceeds xAI budget of ${budget}`);
          err.code = "BUDGET_EXCEEDED";
          throw err;
        }
        if (request > 1) {
          appendUsageRow(usageFile, {
            event: "request",
            request: total,
            model,
            budget,
            timestamp: nowFn(),
          });
        }
      },
    });
  } catch (err) {
    requestFailure = err;
  }

  if (requestFailure) {
    // Failure outcome logged
    appendUsageRow(usageFile, {
      event: "outcome",
      status: "failed",
      error: requestFailure.message,
      timestamp: nowFn(),
    });

    const failureRecord = {
      ok: false,
      pass: false,
      status: "failed",
      error: requestFailure.message,
      model,
      budget,
      activation_authority: "NONE",
    };
    fs.writeFileSync(resultPath, JSON.stringify(failureRecord, null, 2) + "\n");
    return failureRecord;
  }

  // Success outcome logged
  const servedModel = turnResult.served_model ?? model;
  appendUsageRow(usageFile, {
    event: "outcome",
    status: "success",
    model: servedModel,
    timestamp: nowFn(),
  });

  const successRecord = {
    ok: true,
    pass: true,
    status: "completed",
    model,
    served_model: servedModel,
    budget,
    output: turnResult.text,
    activation_authority: "NONE",
  };
  fs.writeFileSync(resultPath, JSON.stringify(successRecord, null, 2) + "\n");
  return successRecord;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runXaiSeat().then(
    (res) => {
      if (res && res.pass === false) {
        process.exit(1);
      }
      process.exit(0);
    },
    (err) => {
      console.error(err.message);
      process.exit(err.exitCode ?? 1);
    }
  );
}
