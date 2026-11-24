// The model gateway asks for thought summaries on a streamed request the runtime left unset, so a provider that thinks
// for minutes keeps sending bytes and a network path that cuts a silent connection (HTTP 502 at 300 s, batch 10 ticket 3)
// does not end the request. A fake provider on loopback records what it was sent; no real provider is called.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { startModelGateway, keepAliveBody } from "../pantheon/src/antigravity/gateway.mjs";

const MODEL = "gemini-3.7-flash";
async function fake() {
  const seen = [];
  const srv = createServer(async (req, res) => {
    const c = []; for await (const x of req) c.push(x);
    seen.push({ url: req.url, key: req.headers["x-goog-api-key"], body: JSON.parse(Buffer.concat(c).toString("utf8")) });
    res.writeHead(200, { "content-type": "text/event-stream" });
    res.end(`data: ${JSON.stringify({ modelVersion: MODEL, candidates: [{ content: { parts: [{ text: "ok" }] } }], usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 } })}\n\n`);
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  return { seen, url: `http://127.0.0.1:${srv.address().port}`, close: () => new Promise(r => srv.close(r)) };
}
async function call(gw, verb, body) {
  const q = verb === "streamGenerateContent" ? "?alt=sse" : "";
  const r = await fetch(`${gw.url}/v1beta/models/${MODEL}:${verb}${q}`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": gw.token }, body: JSON.stringify(body) });
  await r.text(); return r.status;
}
const open = (up, extra = {}) => startModelGateway({ upstream: up.url, apiKey: "test-key-not-real", root: { model: MODEL, marker: "[m]" }, admit: async () => {}, ...extra });

test("a streamed request with no thinkingConfig is forwarded with includeThoughts true, and nothing else changes", async () => {
  const up = await fake(), gw = await open(up);
  try {
    const body = { contents: [{ role: "user", parts: [{ text: "hi" }] }], generationConfig: { temperature: 0.2 } };
    assert.equal(await call(gw, "streamGenerateContent", body), 200);
    assert.deepEqual(up.seen[0].body, { ...body, generationConfig: { temperature: 0.2, thinkingConfig: { includeThoughts: true } } });
    assert.equal(up.seen[0].key, "test-key-not-real");
    assert.equal(gw.record().requests.at(-1).thought_summaries, "gateway");
  } finally { await gw.close(); await up.close(); }
});

test("an existing thinkingConfig keeps its other fields; a value the runtime set is never changed", async () => {
  const up = await fake(), gw = await open(up);
  try {
    await call(gw, "streamGenerateContent", { contents: [], generationConfig: { thinkingConfig: { thinkingLevel: "HIGH" } } });
    assert.deepEqual(up.seen[0].body.generationConfig.thinkingConfig, { thinkingLevel: "HIGH", includeThoughts: true });
    await call(gw, "streamGenerateContent", { contents: [], generationConfig: { thinkingConfig: { includeThoughts: false } } });
    assert.deepEqual(up.seen[1].body.generationConfig.thinkingConfig, { includeThoughts: false });
    assert.equal(gw.record().requests.at(-1).thought_summaries, "off");
    await call(gw, "streamGenerateContent", { contents: [], generationConfig: { thinkingConfig: { includeThoughts: true } } });
    assert.equal(gw.record().requests.at(-1).thought_summaries, "runtime");
  } finally { await gw.close(); await up.close(); }
});

test("a request that is not a stream is forwarded untouched, and keepAlive false switches the change off", async () => {
  const up = await fake(), gw = await open(up);
  try {
    const body = { contents: [{ role: "user", parts: [{ text: "hi" }] }] };
    await call(gw, "generateContent", body);
    assert.deepEqual(up.seen[0].body, body);
    assert.equal(gw.record().requests.at(-1).thought_summaries, null);
  } finally { await gw.close(); await up.close(); }
  const up2 = await fake(), gw2 = await open(up2, { keepAlive: false });
  try {
    const body = { contents: [] };
    await call(gw2, "streamGenerateContent", body);
    assert.deepEqual(up2.seen[0].body, body);
  } finally { await gw2.close(); await up2.close(); }
});

test("keepAliveBody leaves a malformed generationConfig or thinkingConfig for the provider to refuse", () => {
  for (const body of [{ generationConfig: "x" }, { generationConfig: null }, { generationConfig: { thinkingConfig: [] } }, { generationConfig: { thinkingConfig: null } }]) {
    const raw = Buffer.from(JSON.stringify(body));
    assert.deepEqual(keepAliveBody(body, raw), { raw, added: false });
  }
});
