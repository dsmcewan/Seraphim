### Completion Packet

```json
{
  "commit_sha": "7353a37c08ba84dcbad928f013531cbe0b49f293",
  "tree_sha256": "9a5458886f754aecb488108a1dc0e61b552745eed0790ed048d6d60a052966bd",
  "provider_lab": "GOOGLE",
  "model_id": null,
  "cas_digests": {
    "seats/xai/xai-seat.mjs": "sha256:c3d796853c3b1ddeb044b5569897c44ccca4e14ee1013df6194d840723c22db5",
    "tests/xai-seat.test.mjs": "sha256:1598407fe2bdd71c162db1afd4b36ee20d4c0225a9366ac9ecebe0180cbfd512"
  },
  "quarantined_items": [
    {
      "item": "model_id",
      "status": "QUARANTINED",
      "why": "withheld: no model identifiers in files (the owner's standing rule); provider_lab is stated"
    }
  ],
  "tickets": [
    "XAI-1"
  ]
}
```

---

### Result Note

#### 1. What Changed, File by File
- [`tests/xai-seat.test.mjs`](file:///home/user/Seraphim/tests/xai-seat.test.mjs): Created the test suite covering the 5 required behaviors:
  1. Refuses with no budget (spawn exits with code 2).
  2. Refuses to run when the proxy is not in use (`HTTPS_PROXY` and `https_proxy` unset, spawn exits with code 2).
  3. Refuses a second request past a budget of 1.
  4. Writes the usage row before sending (fake constructor verifies the usage row is already present in the usage file).
  5. A recorded request that failed is logged as failed in the usage log and not counted as a pass in `result.json`.
- [`seats/xai/xai-seat.mjs`](file:///home/user/Seraphim/seats/xai/xai-seat.mjs): Created the xAI seat launcher:
  - Automatically sets `NODE_USE_ENV_PROXY=1` and refuses execution (exit code 2) before any request if proxy environment variables are absent.
  - Requires `--xai-budget N` (positive integer) and refuses execution (exit code 2) if missing.
  - Tracks cumulative usage from the designated usage file and refuses requests exceeding budget.
  - Appends a request row (JSON line) before each request (including before client instantiation) and an outcome row (`success` or `failed`) after execution.
  - Integrates with [`makeClient`](file:///home/user/Seraphim/pantheon/src/sdk/adapter.mjs) and [`sendTurn`](file:///home/user/Seraphim/pantheon/src/sdk/adapter.mjs) with budget enforcement in `onRequest`.
  - Imports the `openai` SDK lazily at the edge while allowing test injection of fake constructors without network access.
  - Writes `result.json` recording review status (`pass: true` or `pass: false`).

#### 2. Commands Executed and Exit Codes
1. `node --test tests/xai-seat.test.mjs` — Exit code `1` (red as expected: `seats/xai/xai-seat.mjs` did not exist yet).
2. `node --test tests/xai-seat.test.mjs` — Exit code `0` (green: all 5 tests passed).
3. `git checkout -b batch11/XAI-1 && git add -- seats/xai/xai-seat.mjs tests/xai-seat.test.mjs && git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m 'Add the xAI review launcher with a budget, a usage file and a proxy guard'` — Exit code `0` (committed to `batch11/XAI-1`).
4. `node --test tests/xai-seat.test.mjs` — Exit code `0` (green on the named branch).
5. `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets XAI-1 --files seats/xai/xai-seat.mjs,tests/xai-seat.test.mjs --lab GOOGLE` — Exit code `0`.

#### 3. Ticket Requirements Status
- **Refuses with no budget**: MET (Verified via test 1: process exits with code 2).
- **Refuses a second request past a budget of one**: MET (Verified via test 3: subsequent requests exceeding budget are refused).
- **Writes the usage row before sending**: MET (Verified via test 4: constructor observes pre-written request row in usage log).
- **Refuses to run when the proxy is not in use**: MET (Verified via test 2: missing proxy causes exit code 2 before any request).
- **A recorded request that failed is logged and not counted as a pass in `result.json`**: MET (Verified via test 5: outcome marked `failed` in usage log and `pass: false` in `result.json`).

#### 4. Unverified / NOT_ESTABLISHED
- **Live xAI Network Calls**: NOT_ESTABLISHED. In accordance with `activation_authority: NONE` and the requirement that tests never open network connections to `api.x.ai`, all tests used injected mock constructors. No real requests were dispatched to `api.x.ai`.