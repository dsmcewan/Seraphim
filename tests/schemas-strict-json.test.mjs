import { test } from "node:test";
import assert from "node:assert/strict";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { readStrict, StrictJsonError } from "../schemas/drafts/strict-json.mjs";
import { canonical } from "../schemas/drafts/signed-bytes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function runPy(buffers) {
  const hexCases = buffers.map(b => (Buffer.isBuffer(b) ? b : Buffer.from(b)).toString("hex"));
  const res = spawnSync("python3", ["-I", join(ROOT, "tests/cross/strict_json_check.py")], {
    input: JSON.stringify(hexCases),
    encoding: "utf8"
  });
  if (res.status !== 0) {
    throw new Error(`Python twin exited with ${res.status}: ${res.stderr}`);
  }
  return JSON.parse(res.stdout);
}

function verifyStrict(buffer, expectOk) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  let nodeOk = false;
  let nodeVal;
  let nodeErr;
  try {
    nodeVal = readStrict(buf);
    nodeOk = true;
  } catch (err) {
    nodeErr = err;
    assert.ok(err instanceof Error, "thrown error is Error");
    assert.ok(err instanceof StrictJsonError, "thrown error is StrictJsonError");
    assert.ok(typeof err.code === "string" && err.code.length > 0, "error has refusal code");
  }

  const pyResults = runPy([buf]);
  assert.equal(pyResults.length, 1);
  const pyOk = pyResults[0].ok;

  assert.equal(nodeOk, expectOk, `Node expected ok=${expectOk}, got ok=${nodeOk}`);
  assert.equal(pyOk, expectOk, `Python expected ok=${expectOk}, got ok=${pyOk}`);
  assert.equal(nodeOk, pyOk, `Node and Python must agree on ok for ${buf.toString("hex")}`);

  return { val: nodeVal, err: nodeErr };
}

test("refuses a number with a fraction (1.0)", () => {
  verifyStrict(Buffer.from('{"a": 1.0}'), false);
  verifyStrict(Buffer.from('[0.5]'), false);
  verifyStrict(Buffer.from('{"a": -0.0}'), false);
});

test("refuses a number with an exponent (1e3)", () => {
  verifyStrict(Buffer.from('{"a": 1e3}'), false);
  verifyStrict(Buffer.from('{"a": 1E3}'), false);
  verifyStrict(Buffer.from('{"a": 1e+2}'), false);
  verifyStrict(Buffer.from('{"a": 1e-2}'), false);
});

test("refuses -0", () => {
  verifyStrict(Buffer.from('{"a": -0}'), false);
  verifyStrict(Buffer.from('[-0]'), false);
  verifyStrict(Buffer.from('-0'), false);
});

test("refuses a duplicated key with either value first, comparing keys after unescaping (\"a\" and \"\\u0061\" are the same key)", () => {
  verifyStrict(Buffer.from('{"a": 1, "a": 2}'), false);
  verifyStrict(Buffer.from('{"a": 2, "a": 1}'), false);
  verifyStrict(Buffer.from('{"a": 1, "\\u0061": 2}'), false);
  verifyStrict(Buffer.from('{"\\u0061": 1, "a": 2}'), false);
  verifyStrict(Buffer.from('{"nested": {"x": 1, "x": 2}}'), false);
});

test("refuses a lone surrogate escape such as \\ud800", () => {
  verifyStrict(Buffer.from('{"s": "\\ud800"}'), false);
  verifyStrict(Buffer.from('{"s": "\\udc00"}'), false);
  verifyStrict(Buffer.from('{"s": "\\ud83d"}'), false);
  verifyStrict(Buffer.from('{"s": "\\ud83d\\u0020"}'), false);
  // Valid paired surrogates should pass: U+1F600 = \uD83D\uDE00
  verifyStrict(Buffer.from('{"s": "\\ud83d\\ude00"}'), true);
});

test("refuses a byte-order mark at the start, detected before any decoder could strip it", () => {
  const bom = Buffer.from([0xef, 0xbb, 0xbf]);
  const json = Buffer.from('{"a": 1}');
  verifyStrict(Buffer.concat([bom, json]), false);
});

test("refuses invalid UTF-8 with a fatal decode, never replacing it with U+FFFD", () => {
  // Invalid UTF-8 single byte
  verifyStrict(Buffer.from([0x80]), false);
  verifyStrict(Buffer.from([0xff]), false);
  // Invalid continuation
  verifyStrict(Buffer.from([0x7b, 0x22, 0x61, 0x22, 0x3a, 0x20, 0x22, 0xc3, 0x28, 0x22, 0x7d]), false);
});

test("refuses an integer token outside -(2^53-1) to 2^53-1, checked on the token before conversion", () => {
  // 2^53 - 1 = 9007199254740991
  verifyStrict(Buffer.from('{"n": 9007199254740991}'), true);
  verifyStrict(Buffer.from('{"n": -9007199254740991}'), true);
  // 9007199254740993 is refused
  verifyStrict(Buffer.from('{"n": 9007199254740993}'), false);
  verifyStrict(Buffer.from('{"n": 9007199254740992}'), false);
  verifyStrict(Buffer.from('{"n": -9007199254740992}'), false);
  verifyStrict(Buffer.from('{"n": -9007199254740993}'), false);
  // Massive integer tokens
  verifyStrict(Buffer.from('{"n": 9999999999999999999999999999999999999}'), false);
});

test("reads NFC and NFD forms of the same word as different strings and re-serializes each byte for byte, so their canonical bytes differ", () => {
  // "café" in NFC is c a f \u00e9 (4 code units: 0x63, 0x61, 0x66, 0xc3, 0xa9)
  // "café" in NFD is c a f e \u0301 (5 code units: 0x63, 0x61, 0x66, 0x65, 0xcc, 0x81)
  const nfcBuf = Buffer.from('{"note": "caf\u00e9"}', "utf8");
  const nfdBuf = Buffer.from('{"note": "cafe\u0301"}', "utf8");

  const nfcRes = verifyStrict(nfcBuf, true);
  const nfdRes = verifyStrict(nfdBuf, true);

  assert.notEqual(nfcRes.val.note, nfdRes.val.note);
  assert.equal(nfcRes.val.note.normalize("NFD"), nfdRes.val.note);

  const canonNfc = canonical(nfcRes.val);
  const canonNfd = canonical(nfdRes.val);
  assert.notEqual(canonNfc, canonNfd);
});

test("the Node reader and the Python twin agree on every case", () => {
  const testBatch = [
    Buffer.from('{"hello": "world"}'),
    Buffer.from('[1, 2, 3]'),
    Buffer.from('true'),
    Buffer.from('null'),
    Buffer.from('{"a": 1.0}'),
    Buffer.from('{"a": -0}'),
    Buffer.from('{"a": 1, "a": 2}'),
    Buffer.from('{"a": "\\ud800"}'),
    Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('1')]),
    Buffer.from([0xff, 0xff])
  ];
  for (const b of testBatch) {
    let nodeOk = false;
    try {
      readStrict(b);
      nodeOk = true;
    } catch {}
    const pyRes = runPy([b]);
    assert.equal(nodeOk, pyRes[0].ok);
  }
});
