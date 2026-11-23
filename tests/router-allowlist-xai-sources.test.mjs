// IMP-XAI-TERMS (reflection cycle 2, ownership/terms-not-kept; EYE-D-REFLECT-2): the xAI documentation the roster
// amendment relies on is kept as a record: each page's URL, when it was read, the SHA-256 of the bytes served, and the
// passages relied on, quoted. A page that could not be kept says why, and what rests on it is NOT_ESTABLISHED.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "proposals/router-allowlist/amendments");
const README = readFileSync(join(DIR, "README.md"), "utf8");
const KEPT = JSON.parse(readFileSync(join(DIR, "xai-sources-2026-11-23.json"), "utf8"));

test("every source the README cites has a record: kept with its digest and quoted passages, or not kept with why", () => {
  const cited = [...README.matchAll(/\]\((https:\/\/(?:docs\.)?x\.ai\/[^)]+)\)/g)].map(m => m[1]);
  assert.ok(cited.length >= 7);
  assert.deepEqual([...new Set(cited)].sort(), KEPT.sources.map(s => s.url).sort());
  for (const s of KEPT.sources) {
    assert.match(s.retrieved, /^2026-11-23T\d{2}:\d{2}:\d{2}Z$/, s.url);
    if (s.kept) {
      assert.match(s.sha256, /^[0-9a-f]{64}$/, s.url);
      assert.ok(Number.isInteger(s.bytes) && s.bytes > 0, s.url);
      assert.ok(s.passages.length >= 1, `${s.url}: the passages relied on`);
      for (const p of s.passages) { assert.ok(p.quote.length > 0 && p.quote.length <= 300, p.quote); assert.ok(p.supports.length > 0); }
    } else {
      assert.equal(s.sha256, null); assert.deepEqual(s.passages, []);
      assert.ok(s.why_not_kept.length > 0, `${s.url}: why it was not kept`);
    }
  }
});

test("what rests only on a page that was not kept is NOT_ESTABLISHED in the README", () => {
  const notKept = KEPT.sources.filter(s => !s.kept);
  for (const s of notKept) for (const claim of s.relied_on_for) {
    assert.ok(README.includes(claim), `the README states: ${claim}`);
    const para = README.split("\n").find(l => l.includes(claim));
    assert.match(para, /NOT_ESTABLISHED/, `${claim} rests on ${s.url}, which was not kept`);
  }
});

test("the README's WebSocket caveat matches the kept page: chaining works on an open connection under ZDR", () => {
  const ws = KEPT.sources.find(s => s.url.endsWith("/websocket-mode"));
  assert.ok(ws.passages.some(p => p.quote.includes("This works with both Zero Data Retention (ZDR) and store=false")));
  assert.doesNotMatch(README, /must send each request's full context/, "the old overstatement is gone");
  assert.match(README, /same open (WebSocket )?connection/);
});
