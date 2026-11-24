# v5b: Inspect AI log layer, source-level re-check of C1-C4

Verifier: read-only helper. Nothing was executed, installed, cloned or committed. No model/provider API called.
No path starting with "findings-" was opened.

## Sources actually read

- PyPI sdist `inspect_ai-0.3.292.tar.gz` (PyPI JSON says upload 2026-11-23T17:59:47). Downloaded from
  `files.pythonhosted.org` using the URL in `https://pypi.org/pypi/inspect-ai/json`. Extracted `src/inspect_ai/*.py` only
  (read, not run) into `/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/v5b-src/full/`.
  The sdist has no `docs/` directory.
- `raw.githubusercontent.com/UKGovernmentBEIS/inspect_ai/main/...` (branch `main`, HTTP 200; fetched 2026-11-24).
  Diffed against the sdist for every file cited below. IDENTICAL: `log/_edit.py`, `log/_score.py`, `log/_file.py`,
  `log/_recorders/eval.py`, `log/_recorders/json.py`, `log/_disposition.py`, `_util/hash.py`, `_util/module.py`,
  `_util/atomic_write.py`, `_util/registry.py`, `_eval/score.py`, `_eval/loader.py`, `_cli/score.py`, `_cli/eval.py`,
  `_cli/log.py`, `_cli/util.py`, `_view/common.py`, `_view/user_info.py`, `log/_shards/_plan.py`,
  `log/_recorders/buffer/{filestore,database}.py`.
  DIFFERENT (main moved on): `_eval/eval.py`, `_eval/run.py`, `scorer/_metric.py`. I read those diffs. Main's `ScoreEdit`
  change is a serializer for explicit `None` fields only; `provenance: ProvenanceData | None = None` is still at main
  `scorer/_metric.py:163`. Main still builds the retry task as `task = f"{task_file}@{task_name}"` (main `_eval/eval.py:1776`)
  and `_eval/run.py:170-171` still calls `solver_from_spec(solver)`. So no cited claim changed. I did not diff every file in
  the package against main, only those cited.
- Docs: `docs/eval-logs.qmd` from raw main (841 lines), used only to quote what the docs claim.

Line numbers below are sdist 0.3.292 line numbers (equal to main for the IDENTICAL files). Paths are relative to `src/inspect_ai/`.

---

## C1. Does the log-writing code compute, store or verify any hash/checksum/digest/HMAC/signature of the log contents?

RESULT: CONFIRMED, with corrections. I found no content hash, HMAC or signature of an eval log written, stored in the log, or
checked on read. Several unrelated hashes and one CRC-32 mechanism exist, listed below so they are not mistaken for integrity features.

Search: `hashlib|sha1|sha256|sha512|sha3|md5|hmac|digest|checksum|crc32|etag|signature|signing|signed|murmur|xxhash|blake|hexdigest|\bhash`
over all of `log/` (case-insensitive), then `hashlib|hmac|hexdigest|crc32|testzip` over the whole package.
Files in `log/` with any hit: `_log.py`, `_file.py`, `_recover/_attachments.py`, `_recorders/{eval,json,recorder}.py`,
`_recorders/buffer/{filestore,database,types}.py`, `_shards/{_plan,_publish,_write,_api}.py`, plus `_condense.py` (mm3).
No `hmac`, no `md5`, and no signing code anywhere in `log/`. The only `signature` hits are `inspect.signature` (`log/_file.py:358-361`)
and a presigned-URL comment (`log/_recorders/buffer/types.py:123`).

Every hit, with purpose:

| Where | What | Purpose |
|---|---|---|
| `log/_file.py:95-96`, `407-498` | `etag` / `if_match_etag` | S3 ETag returned by the write; optional conditional write. Storage-layer only (the exclusion in the brief). |
| `log/_recorders/eval.py:559-624, 800-872`; `json.py:360-430, 497-515` | ETag read/compare, `IfMatch` | Same: `head_object` ETag compare then `put_object(IfMatch=...)`, raising `WriteConflictError`. |
| `log/_log.py:1111`, `1403-1404` | `etag` fields (`EvalShardEntry.etag`; `EvalLog.etag`, `exclude=True`) | `EvalLog.etag` is not serialized. `EvalShardEntry.etag` IS stored in a merged log's shard ledger: the storage ETag of the shard file read. |
| `log/_log.py:1093` + `log/_shards/_plan.py:80-85` | `selection_digest` = SHA-256 of the sorted sample-id selection | Stored in a merged log's `eval.shards.ledger[]`. It hashes the id selection, NOT log contents. Used by the merge planner to detect a changed selection (`_plan.py:402`). |
| `log/_log.py:22, 1257` + `_util/hash.py` (`base57_id_hash`, BLAKE2s truncated) | derived `eval_id` | Derives `eval_id` when a deserialized log has none. An identifier, not an integrity check. |
| `log/_condense.py:831`, `event/_pool.py:63-99`, `_util/hash.py` (`mm3_hash`) | MurmurHash3 128-bit (non-cryptographic) | Content-addressed keys for `attachment://<hash>` and message-pool dedup, stored in the log. Dedup keys only. `log/_recorders/chunked/format.py:37` says "content-hash dedup is a write-time policy, never persisted" for the chunked format. |
| `log/_recorders/eval.py:1028-1041` `_digest_prefix` (BLAKE2b); `1009-1019`, `1540-1580` | digest of the temp zip's leading bytes | Invariant check before an S3 "compose" upload. Only active when env `INSPECT_VERIFY_COMPOSE_PREFIX` is truthy. The docstring says: "The test suite turns it on (`tests/conftest.py`); production leaves it off." Not persisted. |
| `log/_recorders/buffer/filestore.py:338, 372, 651-656`; `database.py:490, 498, 2181, 2431` | SHA-256 of sample metadata/store JSON, of `[id,epoch]` and of the log-dir path | These belong to the live-sample buffer (the viewer's real-time sidecar DB/files), not to the final log file. Used as content-addressed sidecar names and verified on read (`filestore.py:338-341`, `372-375`: "sample metadata hash mismatch"). |
| `log/_recover/_attachments.py:34` | SHA-256 of an attachment ID | Names a temp file in crash recovery. |
| `log/_shards/_write.py:387`; `_shards/_api.py:721-726` | zlib CRC-32 of zip members | Shard merge: "unchanged" test = CRC-32 and size equal between shard and merged member. |
| `_util/async_zip.py:28-47`; callers `log/_shards/_api.py:511, 662, 698`, `_control/log_dir/consistency.py:106` | opt-in `verify_crc=True` CRC-32 check on member reads | The `ZipCrcError` docstring: "Usually means the archive was replaced between the central-directory read and the member read ... the bytes came from two versions of the object." A torn-read / version-mixing guard, not authenticity. |
| `_util/atomic_write.py` | none (temp file + `os.replace`) | Crash-safety of local writes, not integrity. |

Outside `log/` (not log integrity, for completeness): eval-set `task_identifier()` hashes task config (`_eval/evalset.py:2368`);
model cache keys (`model/_cache.py`); sandbox checkpoint archive SHA-256 (`util/_checkpoint/_snapshot/archive.py`), whose own
docstring says "agreement does not authenticate the archive". `EvalRevision.commit` (`log/_log.py:1053`) is a git commit id
of the code, not a digest of the log.

Correction to carry forward: do not say "the log layer has no hashes". Say "no hash, HMAC or signature protects or attests the log
contents. Existing hashes are dedup keys, identifiers, live-buffer sidecar addressing, an off-by-default compose invariant, a
selection digest and optional CRC-32 read-consistency checks".

---

## C2. Is a written log file mutable after writing; does anything prevent or record that?

RESULT: CONFIRMED. Writing replaces or rewrites the file at the same location. Nothing immutable or tamper-evident exists.

Write paths (all on `location`, the same path the log was read from):

1. `write_eval_log` / `write_eval_log_async` (`log/_file.py:404-498`) resolve `location` (default `log.location`, `_file.py:471-473`)
   and call `recorder_type.write_log(location, log, if_match_etag, header_only=...)` (`_file.py:493-495`).
2. `.eval`, local or full write (`log/_recorders/eval.py:559-570`): falls through to `_write_eval_log_with_recorder`, which does
   `recorder.log_init(log.eval, output_file, clean=True)` (`eval.py:772`) and rebuilds the zip from the in-memory log. The result is
   copied by `_copy_temp_to_local` -> `with atomic_write(dest, fsync=fsync)` (`eval.py:885`) -> `os.replace(temp_path, target)`
   (`_util/atomic_write.py:219`). So the old file is replaced wholesale by a new one (atomic rename).
3. `.eval`, local, `header_only=True` (`eval.py:764-769` -> `_replace_eval_header_in_place`, `eval.py:617-638`): edits the existing zip
   in place:
   ```
   with ZipFile(zip_path, "a", **zipfile_compress_kwargs) as zf:
       zf.filelist = [i for i in zf.filelist if i.filename != HEADER_JSON]
       zf.writestr(HEADER_JSON, to_json_safe(eval_header, indent=None))
   ```
   Docstring (`eval.py:618-632`): "The old header bytes become unreferenced — a small size leak" and "this in-place header edit is not
   atomic — an interruption here can leave the zip's central directory inconsistent. It's an intentional trade-off".
4. `.json` (`log/_recorders/json.py:432-440`): `atomic_write_bytes(local_path(location), log_bytes, fsync)`, replacing the file.
5. S3 (`eval.py:571-614`, `json.py:416-430`): `put_object` overwrite. With `if_match_etag`, `_s3_put_object` (`eval.py:800-824`)
   first `head_object`-compares the ETag, then sends `IfMatch`. Without it, last writer wins. Other fsspec stores (GCS/Azure) are
   read-then-rewritten whole (`eval.py:676-687`).
6. `inspect score` defaults `output_file = log_file` (`_cli/score.py:340`) and replaces it with `--overwrite` or an interactive
   "overwrite" answer (`_cli/score.py:343-353`). The viewer `POST /log-edit/...` (`_view/fastapi_server.py:280-300` ->
   `_view/common.py:355-392`) does a `header_only=True` write on the served file.

What prevents it (and only this):
- S3 optimistic concurrency via `if_match_etag` -> `WriteConflictError` (`eval.py:817-821, 846-849`). It is not applied to local
  files: `_view/common.py:373` says "Ignored for non-S3 paths", and the local branches of `eval.py:562` and `json.py:416,433`
  never look at the etag.
- Refusal to edit a log whose `status == "started"`: `LogInProgressError` (`_view/common.py:382-386`) and `_check_disposition`
  (`log/_disposition.py:307-311`).
- Viewer HTTP guards: a required header plus a `Sec-Fetch-Dest` check (`_view/fastapi_server.py:237-243`) and an optional pluggable
  `access_policy.can_write` (`:217-220`). These guard the web endpoint, not the file.
- I found no file lock, read-only bit, WORM/object-lock, hash comparison of old vs new, or external audit log.

What records a mutation: only data inside the same log, written by the same caller: `EvalLog.log_updates` (tags/metadata edits),
`Score.history` and `ScoreEditEvent` in the sample (score edits), `EvalSample.invalidation`. `EvalLog.log_updates` is a plain pydantic
field (`log/_log.py:1373`), and `_eval_log_header` (`eval.py:659-672`) writes whatever `log.log_updates` the in-memory object holds. I found no
code that compares it with the on-disk value before overwriting (a negative result limited to the write paths I read).

---

## C3. Score edits: the docs call it append-only edit history with provenance. Fields, and is `author` free text?

RESULT: CORRECTED. Provenance fields exist, but append-only is only a convention of the API; it is neither enforced nor complete, and
`author` is unauthenticated free text.

Docs claim (docs/eval-logs.qmd:620): "All post-eval edits are recorded in `log.log_updates` as an append-only edit history with
provenance (author and reason), providing a full audit trail." Also :428: "Each score maintains a complete edit history."

Code:
- `ProvenanceData` (`log/_edit.py:13-26`): `timestamp: UtcDatetime = Field(default_factory=datetime_now_utc)`;
  `author: str` (required, no validator); `reason: str | None = None`; `metadata: dict[str, Any] = {}`.
- Score edits: `edit_score` (`log/_score.py:13-164`) takes `edit: ScoreEdit`. `ScoreEdit.provenance: ProvenanceData | None = None`
  with the comment "None indicates this is the original score" (`scorer/_metric.py:114-115`). `edit_score` does not require, check or
  stamp provenance. It appends the caller's `ScoreEdit` to `Score.history` (`_score.py:145`, or `history=[edit]` for a new score
  at `:110`). On the first edit of an existing score it first appends a snapshot of the original with `provenance=None`
  (`_score.py:116-124`). Then it overwrites `score.value`, `answer`, `explanation`, `reason` and `metadata` in place (`_score.py:126-135`) and
  inserts a `ScoreEditEvent(score_name, edit)` into `sample.events` (`_score.py:147-161`; `event/_score_edit.py`).
  So the recorded fields for a score edit are exactly: `provenance.timestamp`, `provenance.author`, `provenance.reason`,
  `provenance.metadata`, all optional as a group and all supplied by the caller.
- Tag/metadata edits: `edit_eval_log` (`log/_edit.py:70-149`) builds `LogUpdate(edits=filtered, provenance=provenance)` (`:143`)
  and appends it to `log.log_updates` (`:144-146`). `provenance` is a required argument here. No-op edits are dropped (`:103-108, 123-135, 140-141`).
- `exclude_samples` / `zero_samples` (`log/_disposition.py`): call `edit_score` with the supplied provenance and require a non-blank
  `reason` (`_disposition.py:312-313`, "A reason is required (provenance.reason)."). Author is not validated.

Is `author` free text supplied by the caller? Yes.
- API: `ProvenanceData(author="anthony", ...)` in the docs example (docs/eval-logs.qmd:394-396). Any string.
- CLI `inspect log exclude/zero --author`: defaults to `default_provenance_author()` (`_cli/util.py:406-437`): `git config user.name`
  (+ `<user.email>`), else `getpass.getuser()`, else `"unknown"`. Used at `_cli/log.py:692-694`. `--author` can override.
- Viewer: `POST /log-edit` takes a `LogUpdate` body (`_view/fastapi_server.py:281`), and `apply_log_edits` passes `update.provenance` straight
  to `edit_eval_log` (`_view/common.py:387`). Timestamp and author come from the client. `_view/user_info.py:1-6` says verbatim:
  "This is *not* an auth mechanism — the client can still send any author string on `provenance.author`."
- The timestamp is also a settable field; the default is only used when the caller omits it.

Why "append-only" is overstated:
1. `uninvalidate_samples` (`log/_edit.py:229-252`) sets `sample.invalidation = None` (`:191, 197`) and recomputes `log.invalidated`,
   i.e. it deletes the invalidation provenance. `invalidate_samples` skips samples that are already invalidated (`_edit.py:193-194`),
   so a second invalidation's provenance is not recorded.
2. `inspect score --action overwrite` replaces `sample.scores` with fresh `Score` objects (`_eval/score.py:187-188`
   `return {k: v.score for k, v in scores.items()}`), so prior `history` is dropped. The docs concede this for exclusions and
   zeroing (docs/eval-logs.qmd:522, 583: "`--action overwrite` replaces the sample's scores, so apply the exclusion again").
3. No-op tag/metadata edits are intentionally not recorded (`_edit.py:140-141`; docs :622).
4. The history is ordinary JSON inside a mutable file (see C2). Nothing stops a caller from editing `history`/`log_updates`
   directly and calling `write_eval_log`. The "append" is performed by `edit_score` / `edit_eval_log` code, not enforced by the format.

---

## C4. `inspect score` and `eval-retry` execute code named in the log: what is loaded, and how?

RESULT: CONFIRMED, with a caveat on what a log can and cannot do. A log can name a file path (`eval.task_file`, and for retry
also `eval.solver`) that gets executed if that file already exists on the machine running the command. A log cannot ship its own code.
Both CLI docstrings already say so.

CLI warnings (verbatim):
- `inspect score` (`_cli/score.py:136-139`): "This runs code named by the log (its task file and scorers) and uses the model endpoint and
  other settings recorded in it. Only run it on logs you trust. With --scorer, the log's metrics are rebuilt without importing its task
  file; the log's model and model roles are still used."
- `inspect eval-retry` (`_cli/eval.py:2823-2826`): "This runs code named by the log (its task file, scorers and solver, or for an `hf/` task
  the Hugging Face repo it names, whose `eval.yaml` chooses the dataset and the solver and scorer arguments) and uses the model
  endpoint, sandbox and other settings recorded in it. Only run it on logs you trust."
- docs/eval-logs.qmd:479: "Retrying a log (`inspect eval-retry`) and rescoring it (`inspect score`) are different: they run code
  and use settings named by the log."

The loader primitive (`_util/module.py:20-36`): for a `.py` path it does
`loader = SourceFileLoader(module_name, module_path.absolute().as_posix())`, `spec_from_loader`, `module_from_spec`, then
`loader.exec_module(module)` (`:35`). It is `importlib.machinery.SourceFileLoader`, so it executes the file. `.ipynb` goes through
`NotebookLoader`. Any other suffix raises `ModuleNotFoundError`. There is no sandbox, hash, allow-list or location restriction. An
optional text `filter` can make it return `None` without executing (`:25-27`).

### `inspect score`
- Fields read from the log: `log.eval.task_file` (a path string), `log.eval.scorers[].name` and `.options` (else
  `log.results.scores[].name`/`.params`), plus metric definitions (`_eval/score.py:930-975`; `task_path = Path(log.eval.task_file)` at `:949`).
- Scorer resolution: `scorer_from_log_name(name, task_path, **options)` (`_eval/loader.py:848-902`). The name is looked up with
  `scorer_from_registry` first (registry only; `loader.py:851`: "never parsed as a path, so a scorer name recorded in a log cannot
  select a file to import"). `registry_lookup` can also import installed-package entry points for names of the form `pkg/name`
  (`_util/registry.py:314-316` -> `_util/entrypoints.py`, `ep.load()`), which is limited to packages already installed.
- Fallback that runs code: if the registry raises `ValueError` (name not registered, or the factory rejects the options),
  `loader.py:889` does `load_module(task_path)` on the log's `task_file` (no text filter), prints/logs
  "Imported task file ... (recorded in the log) to load scorer ...", then retries the registry. Condition: `task_path.exists()`
  (`:876`). The file's code runs before the post-import lookup can fail. A log author controls scorer names, so can pick an
  unregistered one to force the fallback.
- Caveat on `--scorer`: `scorer_from_spec` (`loader.py:934-1004`) sends a bare, unregistered `--scorer NAME` to the same
  `scorer_from_log_name(scorer_name, task_path, ...)` (`loader.py:970`) with `task_path` from the log. So an explicit bare `--scorer` does not
  prevent importing the log's task file; the CLI docstring's claim covers only rebuilding metrics. `--scorer path.py@name` loads that
  file, but that path is typed by the operator, not the log.
- Metrics: `LogTaskFileImport.import_metrics_file` (`_eval/score.py:673-715` onward) calls `load_file_tasks(self.task_path)` (this one is
  filtered to files containing a top-level `@task`/`@task_source`) for unregistered metrics, only if `trust_log` is set. `edit_score`,
  `recompute_metrics` and `recover_eval_log` default to `trust_log=False` (`_score.py:21`; docs/eval-logs.qmd:475-477), so those do
  not import. `inspect score` without `--scorer` is the "trusted" path (`_eval/score.py:660-664`).

### `inspect eval-retry` (`eval_retry_async`, `_eval/eval.py:1639ff`)
- Fields read from the log and acted on (`_eval/eval.py:1850-1900`): `eval.task_file`, `eval.task_registry_name or eval.task`,
  `eval.solver` + `solver_args(_passed)`, `eval.model` + `model_args` + `model_base_url` (-> `get_model`), `eval.task_args_passed`, `eval.sandbox`,
  model roles and `eval.config.*`.
- Task: if `task_file` is set it must exist (`:1855-1856`, `FileNotFoundError`), then `task = f"{task_file}@{task_name}"` (`:1857`).
  That reaches `create_tasks` -> `split_spec` -> `load_file_tasks(task_path.absolute())` (`_eval/loader.py:589-591`) ->
  `_load_task_specs` -> `load_module(task_path, code_has_task_or_source)` (`loader.py:653`). `exec_module` runs only if the file has a
  top-level function decorated `@task` or `@task_source` (an AST check, `loader.py:662-688`, which a hostile file satisfies trivially).
  Run inside `chdir_python(file.parent)` (`loader.py:604-607`), which does `os.chdir` and appends the dir to `sys.path`
  (`_util/path.py:60-80`), so sibling modules in that directory are importable too. If `task_file` is None the task is found by
  registry name only (`:1859-1871`, with the `pkg/` entry-point loading above).
- Solver: `SolverSpec(eval.solver, ...)` (`:1875`) is passed as `solver=` into `eval_async` (`:2062`) and resolved by `solver_from_spec`
  (`_eval/run.py:201-202`). `solver_from_spec` (`loader.py:703ff`) starts with `parse_spec_str(spec.solver)` (`loader.py:1071-1083`): if the
  string contains `@` (`split_spec` = `rsplit("@", 1)`, `_eval/task/util.py:224`) or is the path of an existing file, it is treated as
  a FILE and run with `solver_module = load_module(solver_file)` (`loader.py:749`) with NO text filter. This differs from scorers:
  a solver string in a log is not registry-only. Only `.py`/`.ipynb` files load.
- Scorers are not re-resolved from log scorer names in retry; the retried `Task` is rebuilt from the task file/registry.
- `hf/` tasks: the repo named by the log is downloaded and its `eval.yaml` read, but solver and scorer names there are
  `Literal`-restricted (`_eval/task/hf.py:25-52`) so they cannot name a file.
- Model/sandbox settings come from the log too (`get_model(...**eval.model_args)`; `eval.sandbox` config). I did not trace these further.

### Can a log therefore cause arbitrary code from a file path to run?
Yes, to this extent: the log chooses a path string (`eval.task_file` for both commands; `eval.solver` of the form `file.py@name`, or an
existing path, for retry), and inspect `exec`s the file at that path with no integrity or location check, provided it exists locally,
has a `.py`/`.ipynb` suffix and (task-file route under retry) contains a top-level `@task`/`@task_source`. A log cannot embed code,
and a recorded scorer name cannot select a file. The practical risk is a hostile log aimed at a file the attacker already placed or
knows about on the victim machine (a checked-out repo, a shared directory, a downloaded bundle) or one reachable via a relative path.
This matches the documented "only run on logs you trust" guidance. I did not execute anything to demonstrate it.

---

## Summary table

| Claim | Result | One-line correction |
|---|---|---|
| C1 no hash/checksum/HMAC/signature of log contents in the write path (other than storage etag) | CONFIRMED | No integrity digest or signature exists; but the log layer does contain non-integrity hashes (mm3 attachment keys, `selection_digest` and shard `etag` in a merged log's ledger, BLAKE2b compose check off in production, SHA-256 in the live buffer) and opt-in CRC-32 read-consistency checks. |
| C2 a written log is mutable in place; nothing prevents or records it | CONFIRMED | Full writes replace the file (`os.replace` / PutObject), local `header_only` edits append to the same zip non-atomically; only S3 `If-Match` (ignored locally) and a "status started" refusal guard it; the only record is in-file self-reported data. |
| C3 append-only edit history with provenance; author free text | CORRECTED | Provenance = timestamp, author, reason (optional), metadata; `ScoreEdit.provenance` is optional and unchecked; author is unauthenticated free text (source says "not an auth mechanism"); not truly append-only (`uninvalidate_samples` deletes provenance, `inspect score --action overwrite` drops history). |
| C4 `inspect score` / `eval-retry` execute code named by the log | CONFIRMED | `SourceFileLoader.exec_module` on the path in `eval.task_file` (score: fallback when a scorer is unregistered, even with bare `--scorer`; retry: always, if file has `@task`) and on a `file@name`/existing-path `eval.solver` in retry; the log cannot ship code, only name an existing local file. |
