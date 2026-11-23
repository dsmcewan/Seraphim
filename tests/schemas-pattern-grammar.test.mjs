// EXP-PATTERN-GRAMMAR (reflection cycle 2, schemas/pattern-grammar; EYE-D-REFLECT-2). The differential fuzz compares
// three implementations of each pattern, so it cannot find a pattern all three read the same wrong way: it missed the
// six glob escapes. Here every pattern in schemas/drafts/ has a grammar: the language it should admit, written as a
// membership check that does not use the pattern, and a generator of strings in it. The pattern must agree with the
// grammar on generated strings and on near misses made from them (characters inserted, deleted or swapped, segments
// replaced, newlines and metacharacters added). A pattern with no grammar fails the test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const END = "(?![\\s\\S])";
const LOWER = "abcdefghijklmnopqrstuvwxyz", UPPER = LOWER.toUpperCase(), DIGIT = "0123456789", HEX = "0123456789abcdef", ALNUM = UPPER + LOWER + DIGIT;
const only = (s, set) => [...s].every(c => set.includes(c));
const hex = (s, n) => s.length === n && only(s, HEX);
const ident = (first, rest, min, max) => s => s.length >= min && s.length <= max && first.includes(s[0]) && only(s.slice(1), rest);
const uuid = s => { const p = s.split("-"); return p.length === 5 && [8, 4, 4, 4, 12].every((n, i) => hex(p[i], n)) && "12345678".includes(p[2][0]) && "89ab".includes(p[3][0]); };
const part = s => s.length > 0 && only(s, LOWER + DIGIT + "-") && s[0] !== "-" && s.at(-1) !== "-" && !s.includes("--");
const GLOB_CH = ALNUM + "._@+-";
const globOK = s => { if (!s.length || s.length > 256) return false; const t = s.endsWith("/**") ? s.slice(0, -3) : s; const segs = t.split("/"); return segs.every(g => g.length > 0 && g !== "." && g !== ".." && only(g, GLOB_CH)); };
// Real Gregorian dates (EYE-D-DATES A): the month's own length, February 29 only in a leap year.
const leap = y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
const monthDays = (y, m) => [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
const daysOk = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= monthDays(y, m);

// A seeded generator, so every run tests the same strings.
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (r, s) => s[Math.floor(r() * s.length)];
const str = (r, set, min, max) => { const n = min + Math.floor(r() * (max - min + 1)); let o = ""; for (let i = 0; i < n; i++) o += pick(r, set); return o; };
const genIdent = (first, rest, min, max) => r => pick(r, first) + str(r, rest, min - 1, Math.min(max - 1, r() < 0.9 ? 12 : max - 1));
const seg = r => { let g; do g = str(r, GLOB_CH, 1, 10); while (g === "." || g === ".."); return g; };

export const LANGS = {
  "id": { pattern: `^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}${END}`, admits: ident(ALNUM, ALNUM + "._:-", 1, 128), gen: genIdent(ALNUM, ALNUM + "._:-", 1, 128) },
  "model id": { pattern: `^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}${END}`, admits: ident(ALNUM, ALNUM + "._:@/-", 1, 128), gen: genIdent(ALNUM, ALNUM + "._:@/-", 1, 128) },
  "sha256 hex": { pattern: `^[0-9a-f]{64}${END}`, admits: s => hex(s, 64), gen: r => str(r, HEX, 64, 64) },
  "ed25519 signature hex": { pattern: `^[0-9a-f]{128}${END}`, admits: s => hex(s, 128), gen: r => str(r, HEX, 128, 128) },
  "uuid": { pattern: `^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}${END}`, admits: uuid,
    gen: r => `${str(r, HEX, 8, 8)}-${str(r, HEX, 4, 4)}-${pick(r, "12345678")}${str(r, HEX, 3, 3)}-${pick(r, "89ab")}${str(r, HEX, 3, 3)}-${str(r, HEX, 12, 12)}` },
  "lower id": { pattern: `^[a-z0-9][a-z0-9._-]{0,63}${END}`, admits: ident(LOWER + DIGIT, LOWER + DIGIT + "._-", 1, 64), gen: genIdent(LOWER + DIGIT, LOWER + DIGIT + "._-", 1, 64) },
  "upper id": { pattern: `^[A-Z][A-Z0-9_]{1,63}${END}`, admits: ident(UPPER, UPPER + DIGIT + "_", 2, 64), gen: genIdent(UPPER, UPPER + DIGIT + "_", 2, 64) },
  "date": { pattern: `^(?:[0-9]{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12][0-9]|3[01])|(?:0[469]|11)-(?:0[1-9]|[12][0-9]|30)|02-(?:0[1-9]|1[0-9]|2[0-8]))|(?:[0-9]{2}(?:0[48]|[2468][048]|[13579][26])|(?:0[048]|[2468][048]|[13579][26])00)-02-29)${END}`,
    admits: s => s.length === 10 && s[4] === "-" && s[7] === "-" && only(s.slice(0, 4) + s.slice(5, 7) + s.slice(8), DIGIT) && daysOk(+s.slice(0, 4), +s.slice(5, 7), +s.slice(8)),
    gen: r => { const y = r() < 0.3 ? 4 * Math.floor(r() * 2500) : Math.floor(r() * 10000), m = 1 + Math.floor(r() * 12), d = r() < 0.3 ? monthDays(y, m) : 1 + Math.floor(r() * monthDays(y, m));
      return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; } },
  "hex 32 to 64": { pattern: `^[0-9a-f]{32,64}${END}`, admits: s => s.length >= 32 && s.length <= 64 && only(s, HEX), gen: r => str(r, HEX, 32, 64) },
  "actor": { pattern: `^(?:eye:[0-9a-f]{64}|controller:[a-z0-9][a-z0-9._-]{0,63}|agent:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})${END}`,
    admits: s => (s.startsWith("eye:") && hex(s.slice(4), 64)) || (s.startsWith("controller:") && ident(LOWER + DIGIT, LOWER + DIGIT + "._-", 1, 64)(s.slice(11))) || (s.startsWith("agent:") && uuid(s.slice(6))),
    gen: r => { const k = r(); return k < 0.33 ? `eye:${str(r, HEX, 64, 64)}` : k < 0.66 ? `controller:${genIdent(LOWER + DIGIT, LOWER + DIGIT + "._-", 1, 64)(r)}` : `agent:${LANGS.uuid.gen(r)}`; } },
  "glob": { pattern: `^(?=[\\s\\S]{1,256}${END})(?!/)(?![\\s\\S]*(?:^|/)\\.\\.?(?:/|${END}))[A-Za-z0-9._@+-]+(?:/[A-Za-z0-9._@+-]+)*(?:/\\*\\*)?${END}`, admits: globOK,
    gen: r => { const n = 1 + Math.floor(r() * 5); const p = Array.from({ length: n }, () => seg(r)).join("/"); return r() < 0.3 ? `${p}/**` : p; } },
  "task domain": { pattern: `^[a-z0-9]+(-[a-z0-9]+)*(\\.[a-z0-9]+(-[a-z0-9]+)*){1,3}${END}`,
    admits: s => { const p = s.split("."); return p.length >= 2 && p.length <= 4 && p.every(part); },
    gen: r => Array.from({ length: 2 + Math.floor(r() * 3) }, () => { const a = str(r, LOWER + DIGIT, 1, 6); return r() < 0.3 ? `${a}-${str(r, LOWER + DIGIT, 1, 4)}` : a; }).join(".") },
};

// Near misses: small edits to a string in the language. One edit swaps in an ordinary letter or digit: without it, a
// pattern loosened to admit day 35 or a UUID of version 0 went unseen (the experiment's first deliberate breaks).
// Another moves one digit up or down by one, so a boundary is crossed: day 28 to 29, 30 to 31 (EYE-D-DATES).
const NOISE = [..."\n \t/.{},?*:@+-_A~é", "\u0000", "..", "/**", "{,/x}", "{..}", ".?", "?.", "K"];
function nearMisses(r, s, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const at = Math.floor(r() * (s.length + 1)), k = r(), x = pick(r, NOISE);
    if (k < 0.25) out.push(s.slice(0, at) + x + s.slice(at));
    else if (k < 0.4) out.push(s.slice(0, at) + s.slice(at + 1));
    else if (k < 0.55) out.push(s.slice(0, at) + x + s.slice(at + 1));
    else if (k < 0.65) out.push(r() < 0.5 ? `${s}\n` : `${x}${s}`);
    else if (k < 0.75) out.push(r() < 0.5 ? s.toUpperCase() : s.toLowerCase());
    else if (k < 0.85) out.push(s + s.slice(0, 1 + Math.floor(r() * 4)));
    else if (k < 0.89) out.push(s.slice(0, at) + pick(r, ALNUM + "._:@/-") + s.slice(at + 1));
    else if (k < 0.95) { const ds = [...s].map((c, i) => (DIGIT.includes(c) ? i : -1)).filter(i => i >= 0);
      if (!ds.length) { out.push(s); continue; }
      const i = pick(r, ds), c = (+s[i] + (r() < 0.5 ? 1 : 9)) % 10; out.push(s.slice(0, i) + c + s.slice(i + 1)); }
    else { const g = s.split("/"); g[Math.floor(r() * g.length)] = pick(r, ["..", ".", "{a,b}", "{,/etc}", "{..,..}", ".?", "?", "*", ""]); out.push(g.join("/")); }
  }
  return out;
}
/** The strings a grammar is tested on: generated strings and two near misses of each. */
export function samples(lang, { seed = 1, n = 1500 } = {}) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const s = lang.gen(r);
    assert.ok(lang.admits(s), `the grammar's own generator made ${JSON.stringify(s)}`);
    out.push(s, ...nearMisses(r, s, 2));
  }
  return out;
}
export function disagreements(pattern, lang, opts = {}) {
  const re = new RegExp(pattern, "u");
  return samples(lang, opts).filter(c => re.test(c) !== lang.admits(c)).map(c => ({ string: c, pattern_admits: re.test(c) }));
}
// EXP-PYTHON-GRAMMAR (EYE-D-REFLECT-3): the same strings through Python's re.search, as Python jsonschema applies a
// pattern. JavaScript's $ never matches before a trailing newline and Python's does, so a pattern can be right in one
// language and wrong in the other.
export function pythonVerdicts(cases) {
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/pattern_check.py")], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 256 << 20 });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}
const pythonDisagreements = (pattern, lang, seeds) => {
  const sets = seeds.map(seed => samples(lang, { seed }));
  const verdicts = pythonVerdicts(sets.map(strings => ({ pattern, strings })));
  return sets.flatMap((strings, i) => strings.filter((c, j) => verdicts[i][j] !== lang.admits(c)).map(c => ({ string: c, python_admits: !lang.admits(c) })));
};

const draftPatterns = () => {
  const found = new Map();
  const walk = (o, where) => { if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${where}/${i}`)); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k === "pattern" && typeof v === "string") found.set(v, [...(found.get(v) ?? []), where]); walk(v, `${where}/${k}`); } };
  for (const f of readdirSync(join(ROOT, "schemas/drafts")).filter(f => f.endsWith(".json"))) walk(JSON.parse(readFileSync(join(ROOT, "schemas/drafts", f), "utf8")), f);
  return found;
};

test("every pattern in the schema drafts has a grammar", () => {
  const found = draftPatterns(), known = new Set(Object.values(LANGS).map(l => l.pattern));
  const missing = [...found].filter(([p]) => !known.has(p)).map(([p, w]) => `${p} (${w[0]})`);
  assert.deepEqual(missing, [], "write a grammar in LANGS for each");
  assert.equal(found.size, Object.keys(LANGS).length, "and no grammar is left over from a pattern that is gone");
});

test("each pattern admits exactly its grammar's language, on generated strings and near misses, over three seeds", () => {
  for (const [name, lang] of Object.entries(LANGS)) for (const seed of [1, 2, 3]) {
    const d = disagreements(lang.pattern, lang, { seed });
    assert.deepEqual(d.slice(0, 3), [], `${name}, seed ${seed}: ${d.length} disagreement(s)`);
  }
});

test("Python's re agrees with each grammar on the same strings, over three seeds", () => {
  for (const [name, lang] of Object.entries(LANGS)) {
    const d = pythonDisagreements(lang.pattern, lang, [1, 2, 3]);
    assert.deepEqual(d.slice(0, 3), [], `${name}: ${d.length} disagreement(s) in Python`);
  }
});

test("the measure: a pattern ending in $ instead of the end lookahead passes in JavaScript and is caught in Python", () => {
  const lang = LANGS["sha256 hex"], dollar = "^[0-9a-f]{64}$";
  assert.deepEqual(disagreements(dollar, lang), [], "JavaScript's $ is the end of the string, so this leg cannot see it");
  const d = pythonDisagreements(dollar, lang, [1]);
  assert.ok(d.length > 0 && d.every(x => x.python_admits && x.string.endsWith("\n")), `${d.length} disagreement(s), each a string with a trailing newline that Python admits`);
});

test("the measure: with the glob pattern as it was at 8106de8, generation alone finds the escape classes, and all six known escapes disagree", () => {
  const OLD = `^(?!/)(?![\\s\\S]*(?:^|/)\\.\\.(?:/|${END}))[A-Za-z0-9._/*?{},@+-]{1,256}${END}`;
  const found = [1, 2, 3].flatMap(seed => disagreements(OLD, LANGS.glob, { seed }));
  const classes = { braces: found.some(d => d.pattern_admits && /[{}]/.test(d.string)), "a ? wildcard": found.some(d => d.pattern_admits && d.string.includes("?")),
    "a . segment": found.some(d => d.pattern_admits && d.string.split("/").includes(".")) };
  assert.deepEqual(classes, { braces: true, "a ? wildcard": true, "a . segment": true }, `${found.length} disagreements`);
  const re = new RegExp(OLD, "u");
  for (const s of ["{,/etc/passwd}", "{..,..}/controller/gate.ts", "src/{..}/controller/gate.ts", "{a,../b}", "src/.?/controller/gate.ts", "src/?./x"]) {
    assert.equal(re.test(s), true, `the old pattern admits ${s}`); assert.equal(LANGS.glob.admits(s), false, `the grammar refuses ${s}`);
    assert.equal(new RegExp(LANGS.glob.pattern, "u").test(s), false, `the current pattern refuses ${s}`);
  }
});

test("dates are real calendar dates (EYE-D-DATES A): each month's length, and February 29 only in a leap year", () => {
  const re = new RegExp(LANGS.date.pattern, "u"), py = pythonVerdicts([{ pattern: LANGS.date.pattern, strings: [] }]);
  assert.deepEqual(py, [[]]);
  const admitted = ["2026-12-31", "2026-04-30", "2028-02-29", "2000-02-29", "2400-02-29", "0000-02-29", "2027-02-28"];
  const refused = ["2027-02-30", "2026-04-31", "2026-06-31", "2027-02-29", "2100-02-29", "1900-02-29", "2026-02-31", "2026-13-01", "2026-00-10", "2026-01-32", "2026-01-00"];
  const [pa, pr] = pythonVerdicts([{ pattern: LANGS.date.pattern, strings: admitted }, { pattern: LANGS.date.pattern, strings: refused }]);
  for (const [i, s] of admitted.entries()) { assert.equal(re.test(s), true, s); assert.equal(pa[i], true, `Python: ${s}`); assert.equal(LANGS.date.admits(s), true, s); }
  for (const [i, s] of refused.entries()) { assert.equal(re.test(s), false, s); assert.equal(pr[i], false, `Python: ${s}`); assert.equal(LANGS.date.admits(s), false, s); }
});
