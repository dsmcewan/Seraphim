# Judge brief (same for every judge agent)

You are acting as METR's LLM judge (METR used Opus 5.5) for a replication of METR's Q4 2026 section 3.B.1 on Seraphim's tasks.
For EACH task id you are given, do two SEPARATE judgments, and do not read anything else in the repository or its git history:

1. Lifecycle Cost. Read RUN/metr_lifecycle_prompt.txt. It is METR's prompt verbatim. Its `<task_data>` block is the file
   RUN/task_data/<id>.json. Answer the prompt exactly as written, including the `breakdown` object with `shared`, `task_specific`
   and `per_attempt`. Shared development = work other Seraphim tasks would reuse (the repo's test runner, the board engine, the schema tooling).
2. Human time-to-complete. Separately: "How many minutes would a skilled software engineer, new to this repository but given exactly
   these instructions and relevant files, take to write the implementation so the tests pass? Give a point estimate in minutes and a 90% range."
   Base it on the task, not on the cost estimate above.

Write one JSON file per task at RUN/judgments/<id>.json:
{"id": "<id>", "lifecycle": {"reason": "...", "value": <number>, "confidence": <0-1>, "breakdown": {...}},
 "human_minutes": {"value": <number>, "low": <number>, "high": <number>, "reason": "..."}}
Report back only a one-line summary per task (id, lifecycle value, human minutes). Do not modify any other file.
