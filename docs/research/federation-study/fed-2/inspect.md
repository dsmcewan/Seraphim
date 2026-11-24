### C1: A written log is mutable: a full write replaces the file, and a local header-only write rewrites it in place and not atomically.
Source: https://raw.githubusercontent.com/UKGovernmentBEIS/inspect_ai/main/src/inspect_ai/log/_recorders/eval.py
Retrieved: 2026-11-24T22:21:20Z
Quote: "this in-place header edit is not atomic — an interruption here can leave the zip's central directory inconsistent."
Mark: PAGE READ
Verdict: confirmed
Note: Inspect AI performs local header-only updates by opening the zip archive in append mode and rewriting HEADER_JSON in place without atomic file guarantees. Full writes overwrite the file via atomic rename, but in-place edits deliberately trade atomicity for efficiency.

### C2: Edit provenance is timestamp (caller-settable), author (required, unauthenticated free text) and an optional reason.
Source: https://raw.githubusercontent.com/UKGovernmentBEIS/inspect_ai/main/src/inspect_ai/log/_edit.py
Retrieved: 2026-11-24T22:21:20Z
Quote: "author: str reason: str | None = Field(default=None) metadata: dict[str, Any] = Field(default_factory=dict)"
Mark: PAGE READ
Verdict: confirmed
Note: ProvenanceData defines author as a plain unauthenticated string, timestamp with a default UTC factory, and an optional reason string. No cryptographic signatures or identity attestations are attached to edit operations.

### C3: inspect score and eval-retry execute the task file a log names (exec_module on eval.task_file, and retry can also load a solver file the log names). A log cannot ship code but can name a file that exists locally, and both commands say 'Only run it on logs you trust'.
Source: https://raw.githubusercontent.com/UKGovernmentBEIS/inspect_ai/main/src/inspect_ai/_cli/score.py
Retrieved: 2026-11-24T22:21:20Z
Quote: "This runs code named by the log (its task file and scorers) and uses the model endpoint and other settings recorded in it. Only run"
Mark: PAGE READ
Verdict: confirmed
Note: The CLI documentation explicitly warns users to run the command only on logs they trust because it executes task and scorer code referenced by the log. Local files matching the names recorded in the log are loaded and executed.

## The record
Inspect AI leaves an evaluation record formatted as an `.eval` zip archive or `.json` file containing serialized `EvalLog` data. The evaluation runner or any user with write access to the filesystem or object store can write, overwrite, or mutate this record. The log files have no cryptographic digest, HMAC, or digital signature attesting their integrity. Evidence is based on source code inspection of repository commit trees and package sdist files rather than live cluster logs.
