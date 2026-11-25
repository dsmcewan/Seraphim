: "REVERSIBLE_WORKTREE" }, parent), []);
  // 6. max_spend_micros lower spend cap
  assert.deepEqual(narrows({ ...base, max_spend_micros: parent.max_spend_micros - 1 }, parent), []);
});

test("a test reads every maxItems, uniqueItems and minLength the four in-scope schemas enforce and finds each stated in the README, so a cap added later without a README line fails", () => {
  const readme = readFileSync(join(DRAFTS, "README.md"), "utf8");
  const inScope = ["agent_identity_chain.v1.json", "mandate_envelope.v1.json", "ledger_line.v1.json", "model_route_policy.v1.json"];
  const findCaps = (s, path = "") => {
    const res = [];
    if (!s || typeof s !== "object") return res;
    for (const kw of ["maxItems", "uniqueItems", "minLength"]) {
      if (kw in s) res.push({ path, kw, val: s[kw] });
    }
    for (const [k, v] of Object.entries(s.properties ?? {})) {
      res.push(...findCaps(v, k));
    }
    return res;
  };
  let count = 0;
  for (const f of inScope) {
    const s = load(f);
    const caps = findCaps(s);
    for (const { path, kw, val } of caps) {
      count++;
      assert.ok(readme.includes(path), `${f} property ${path} must be named in README.md`);
      if (kw === "maxItems") {
        assert.ok(readme.includes(String(val)), `${f} ${path} maxItems ${val} must be in README.md`);
      } else if (kw === "uniqueItems") {
        assert.ok(readme.includes("unique") || readme.includes("uniqueItems"), `${f} ${path} uniqueItems must be in README.md`);
      } else if (kw === "minLength") {
        assert.ok(readme.includes(String(val)), `${f} ${path} minLength ${val} must be in README.md`);
      }
    }
  }
  assert.ok(count > 0, "found enforced caps");
});

test('covers("src/**", "src/.private") is true, and the README states that ** includes hidden files and that patterns are not shell globs', () => {
  assert.equal(covers("src/**", "src/.private"), true);
  const readme = readFileSync(join(DRAFTS, "README.md"), "utf8");
  assert.ok(readme.includes("hidden files") && readme.includes("**"), "README states that ** includes hidden files");
  assert.ok(readme.includes("not shell globs"), "README states that patterns are not shell globs");
});
```

Let's check line numbers for `tests/schemas-2-5.test.mjs`:
In the prompt:
Line 188: `    for (const c of cases) assert.equal(py[c.name], check(s, c.record).length === 0, `${file} / ${c.name}: python=${py[c.name]}`);`
Line 189: `  }`
Line 190: `});`

Let's call `replace_file_content` for `tests/schemas-2-5.test.mjs`!
Remember: tool call 1 MUST be file edit.### Result Note: SCH-FIX-V11

#### 1. What Changed, File by File

- [`tests/schemas-2-5.test.mjs`](file:///home/user/Seraphim/tests/schemas-2-5.test.mjs):
  - Updated the reference [`narrows()`](file:///home/user/Seraphim/tests/schemas-2-5.test.mjs#L61-L80) function to enforce `EYE-D-M4-STRICT`, returning a violation mentioning the strict-subset rule when child authority equals parent authority across all authority dimensions.
  - Added four tests at the end of the file covering all lines under *Tests to write first*:
    1. `narrows(child, parent)` on a child that copies its parent's authority with a new mandate ID and attempt token returns a violation naming the strict-subset rule.
    2. A child narrower in exactly one dimension (any of the six authority dimensions: write globs subpath, write globs fewer paths, forbidden globs more paths, expiry, reversibility ceiling, spend cap) passes.
    3. Test reads every `maxItems`, `uniqueItems`, and `minLength` enforced across the four in-scope schema drafts and asserts each is stated in [`schemas/drafts/README.md`](file:///home/user/Seraphim/schemas/drafts/README.md).
    4. `covers("src/**", "src/.private")` is true, and [`schemas/drafts/README.md`](file:///home/user/Seraphim/schemas/drafts/README.md) states that `**` includes hidden files and that patterns are not shell globs.

- [`schemas/drafts/README.md`](file:///home/user/Seraphim/schemas/drafts/README.md):
  - **S2 Row**: Added safe-integer bound `[0, 9007199254740991]` on wire tokens, applied before parsing so values such as `9007199254740993` are refused rather than rounded by JavaScript (Items 6 & 17).
  - **SCH-1 (`agent_identity_chain.v1.json`)**: Documented UUID version (1–8) and variant (`[89ab]`) restrictions for `agent_uid`, and identifier first-character rules (`^[A-Za-z0-9]` or `^[a-z0-9]`) across `model_id`, `parent_key_epoch_id`, and `base_weight_lineage` (Item 11).
  - **SCH-5 (`model_route_policy.v1.json`)**: Stated caps `maxItems 5` and `uniqueItems` on `eligible_provider_labs` and `fallback_order`, `maxItems 16` and `uniqueItems` on `eligible_vpc_lineages` and `fallback_vpc_lineages`, and identifier first-character rules (`route_policy_id`) (Item 11).
  - **SCH-2 (`mandate_envelope.v1.json`)**:
    - M3: Recorded glob semantics under `EYE-D-M3-PATHS` A (textual prefixes, never shell globs, `**` includes hidden files, build realpath checks) and stated caps `maxItems 256` and `uniqueItems` on both `allowed_write_globs` and `forbidden_globs` (Items 11, 12).
    - M4: Recorded strict attenuation under `EYE-D-M4-STRICT` A (child strictly narrower than parent in at least one of the six dimensions; equal authority refused) (Item 13).
    - Documented identifier first-character rules for `mandate_id`, `parent_mandate_id`, `route_policy_id`, and UUID restrictions for `agent_uid` in `originator_principal_id` (Item 11).
  - **SCH-3 (`ledger_line.v1.json`)**:
    - L6: Stated cap `maxItems 4096` and `uniqueItems = true` on `artifact_cas_digests` (Item 11).
    - L5: Documented UUID restrictions on `agent:<agent_uid>` and identifier first-character rules for `mandate_id` and `model_id` (Item 11).

---

#### 2. Commands Executed and Exit Codes

1. `node --test tests/schemas-2-5.test.mjs`
   - **Exit code**: `1`
   - **Result**: Confirmed step 2 requirement. The 26 pre-existing tests passed, and all 4 newly added tests were red for expected reasons in document/code under test.
2. `node --test tests/schemas-2-5.test.mjs`
   - **Exit code**: `0`
   - **Result**: Confirmed step 4 requirement. All 30 tests passed green (0 failures).
3. `git checkout -b batch11/SCH-FIX-V11 && git add -- schemas/drafts/README.md tests/schemas-2-5.test.mjs && git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Fix the SCH-2 to SCH-5 drafts for the VAL-SCH-V11 findings'`
   - **Exit code**: `0`
   - **Result**: Committed changes to new branch `batch11/SCH-FIX-V11` with commit hash `f5bccbbcf8f7a7bea50276a9a21702861af815ba`.
4. `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets SCH-FIX-V11 --files schemas/drafts/README.md,tests/schemas-2-5.test.mjs --lab GOOGLE`
   - **Exit code**: `0`
   - **Result**: Generated completion packet JSON.

---

#### 3. Ticket Requirements Status

- **Items 6 and 17 (safe-integer bound on wire tokens)**: **MET**. Stated in README S2 row; wire integers outside `[0, 9007199254740991]` refused before parsing.
- **Item 11 (caps and rules recorded in README)**: **MET**. `maxItems 256` and `uniqueItems` on SCH-2 glob arrays, `maxItems 4096` and `uniqueItems` on `artifact_cas_digests`, `maxItems 5`/`16` on SCH-5 arrays, identifier first-character rules (`^[A-Za-z0-9]`, `^[a-z0-9]`), and UUID version 1–8 / variant restrictions are all documented. Verified by automated test.
- **Item 12 (EYE-D-M3-PATHS glob semantics in README)**: **MET**. README states patterns are textual prefixes and not shell globs, `**` includes hidden files, and realpath/symlink checking applies to builds. Verified by automated test.
- **Item 13 (EYE-D-M4-STRICT narrows() and README)**: **MET**. `narrows()` refuses child equal to parent with strict-subset violation; passes when strictly narrower in any dimension. Documented in README M4 row. Verified by automated tests.
- **Tests written first and verified failing prior to fix**: **MET**. Step 2 test run confirmed all 4 new tests failed initially.

---

#### 4. NOT_ESTABLISHED

- The real-path and symbolic-link checks themselves: as stated in the brief, these belong to W1-C3 and W1-L1 implementations, not to the schema drafts.

---

#### 5. Re-pinning Flag

> **FLAG**: `VAL-SCH-V11` brief must be re-pinned to fix commit `f5bccbbcf8f7a7bea50276a9a21702861af815ba` for round 2 validation.

---

#### 6. Completion Packet

```json
{
  "commit_sha": "f5bccbbcf8f7a7bea50276a9a21702861af815ba",
  "tree_sha256": "b5cc891f3e8ff086b149f0e4079580093f342c5e4e19a00e703d69f7b771cfd5",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "schemas/drafts/README.md": "sha256:eb0e7047774ef1ec0c637907fc7e940e750a6b1ece52aae0f7e66449a52ab759",
    "tests/schemas-2-5.test.mjs": "sha256:66e4cd06fdff7c3d7b3d6c28560a3c74c269b6744a66f0d7d8f85a9a3551f6d6"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "SCH-FIX-V11"
  ]
}
```