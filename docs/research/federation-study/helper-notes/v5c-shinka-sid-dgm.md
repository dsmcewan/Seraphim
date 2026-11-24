# v5c verification notes: ShinkaEvolve, Project Sid, DGM

Method. Read-only. codeload.github.com (zip and tar.gz) answered HTTP 403 for all three repos with
"GitHub access to this repository is not enabled for this session. Use add_repo to request access."
`gh api .../git/trees/main` returned the same refusal; github.com returned 403; api.github.com returned 400.
I did not call add_repo (it attaches credentials to the session, outside this brief). Source files were
read through raw.githubusercontent.com on branch `main`. Raw returned byte-identical content for `master`
and `main` (same sizes), so treat `master` as an alias, not a second branch. Raw cannot list directories,
so complete file trees are NOT_ESTABLISHED. Downloaded copies are in
/tmp/claude-0/-home-user/8bfef60b-3756-55f3-89df-0ca9a5198fa7/scratchpad/v5c/{shinka,sid,dgm}/ (no code run).
Repo-wide greps were limited to the files I fetched, not the whole repository.

## C1 ShinkaEvolve (SakanaAI/ShinkaEvolve, branch main): CORRECTED

Confirmed parts.
- Local mode launches evaluate.py with plain `subprocess.Popen`, no sandbox wrapper.
  shinka/launch/local.py:278-286: `process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1, env=env, start_new_session=start_new_session)`.
- Command built in shinka/launch/scheduler.py:105-156 (`_build_command`): `[python_executable, eval_program_path, "--program_path", exec_fname, "--results_dir", results_dir]`
  plus `--k v` from `extra_cmd_args`. Optional wrappers are `conda run -n <env>` or `bash -lc 'source <activate_script>; exec ...'`.
- Program loading: shinka/core/wrap_eval.py:28-41 `load_program()`:
  `spec = importlib.util.spec_from_file_location("program", program_path)` ... `module = importlib.util.module_from_spec(spec)` ... `spec.loader.exec_module(module)`.
  Called from `run_shinka_eval` at wrap_eval.py:268 (in the evaluate.py process) and from `_run_single_evaluation` at wrap_eval.py:54
  (ProcessPoolExecutor workers when `run_workers > 1`, docstring "Execute one evaluation run in an isolated process", which is process isolation, not a sandbox).
  Caveat: this is the helper `run_shinka_eval`. evaluate.py is user-written. examples/circle_packing/evaluate.py:10,159 uses the helper, but nothing forces it.
- No network restriction, no memory or CPU limit in the local path. No setrlimit, cgroup, unshare, seccomp, bwrap, firejail, nsjail or sandbox hit in
  any fetched file (README, docs/configuration.md, docs/getting_started.md, docs/index.md, CONTRIBUTING.md, launch/*.py, core/wrap_eval.py, core/async_runner.py).
  Only resource knob for local jobs: `numeric_threads_per_job` sets OMP/MKL/OPENBLAS thread env vars (scheduler.py:43-64), a thread cap, not a hard limit.

Corrections.
1. Timeout DOES exist for local mode (claim said none).
   - `LocalJobConfig.time: Optional[str] = None` (shinka/launch/job_config.py:50). When set, scheduler.py:204 `timeout = self.config.time or None`;
     local.py:341-351 kills the process group and raises `TimeoutError(f"Local evaluator exceeded timeout of {timeout}")`.
   - When `time` is None the async runner still applies an adaptive "hang limit": shinka/core/async_runner.py:158-159
     `max(60.0, longest_evaluation_seconds * 5.0 + 60.0)`; logic at async_runner.py:6492-6543 (`_get_evaluation_runtime_limit_seconds`).
     Before the first success it is provisional, capped at 3600 s (`_PROVISIONAL_HANG_LIMIT_CAP_SECONDS`, line 149-152). After a success it is uncapped.
     docs/configuration.md "Hang limit for local jobs without `time`": "The seed evaluation runs before anything is known. Only `time` bounds it."
   - So: wall-clock limit yes (optional or learned), seed evaluation unbounded if `time` unset, no memory/CPU/network limit.
2. Environment. local.py:265-269: `env = os.environ.copy(); env["PYTHONUNBUFFERED"]="1"; env["PYTHONIOENCODING"]="utf-8"; if env_overrides: env.update(env_overrides)`.
   Overrides (scheduler.py:158-175) are `SHINKA_EVAL_VERBOSE` plus optional numeric-thread caps. The evaluator inherits the runner's FULL environment, including any API keys exported in it.
3. Working directory. No `cwd=` argument in the Popen call (local.py:278-286), so the evaluator inherits the runner process's cwd.
   Paths passed are as given (`<results_dir>/gen_N/main.<ext>`, `<results_dir>/gen_N/results`, async_runner.py:3240-3242).
4. Docker option exists, but not for local mode. `SlurmDockerJobConfig` (job_config.py:62-72) with `image`, `docker_flags=""`, `mem="8G"`, `cpus=1`, `gpus=1`, `time="01:00:00"`.
   Template (shinka/launch/slurm_script.py:84-87): `docker run --rm {eval_env_docker_flags} {docker_flags} {image} {cmd}`.
   No network flag or limit is set by default; whatever isolation exists depends on user-supplied `docker_flags` and Slurm.
   shinka/launch/slurm.py:381-415 also has `submit_local_docker` (docker run on the local machine), reached only via `submit_docker(..., local=True)` (slurm.py:141,148).
   scheduler.py and async_runner.py (as fetched) never pass `local=True`, so I found no path from the config API to it. This is not a repo-wide search.
   No bubblewrap, firejail or other sandbox option found in fetched files. A full-repo grep was not possible.
5. Results dir and database access. The evaluator gets `--results_dir <results_dir>/gen_N/results`; the run database is `<results_dir>/programs.sqlite`
   (shinka/database/run_db_path.py:20,33; async_runner.py:1725-1735). Same OS user, same filesystem, no isolation code, so it can read and write both
   (inference from absence of isolation, not tested). The runner also trusts what the evaluator writes there:
   `load_results` (shinka/utils/general.py:72-97) reads `metrics.json` and `correct.json` from the results dir, and docs/configuration.md says the program is stored as correct when those files are valid, `correct` is true, and the exit status is 0.
   With `evaluate_str`, evaluate.py itself is written to `<results_dir>/evaluate.py` (async_runner.py:449-452).

## C2 Project Sid (altera-al/project-sid): NOT_ESTABLISHED (tree); evidence consistent with the claim

- Could not list the tree (archive and API blocked as above).
- README.md (raw, 1999 bytes): "This repository contains our technical report: "Project Sid: Many-agent simulations toward AI civilization"".
  It references `./visual_abstract.png` and `[2024-10-31.pdf](2024-10-31.pdf) (in this repository)`.
- Raw range requests (HTTP 206, exist): README.md, 2024-10-31.pdf, visual_abstract.png.
- Raw HTTP 404 for 19 guessed paths: LICENSE, LICENSE.md, .gitignore, .gitattributes, requirements.txt, pyproject.toml, setup.py, package.json, Makefile,
  CITATION.cff, main.py, src/main.py, code/README.md, src/README.md, sim/README.md, notebooks/README.md, config.json, .github/workflows/ci.yml, docs/README.md.
  A 404 on a guessed file does not prove no folder exists, so "only a PDF, README and image" is supported but NOT confirmed.

## C3 Darwin Godel Machine (jennyzzt/dgm): container call CONFIRMED; "no other file" CORRECTED; tree NOT_ESTABLISHED

Container call. utils/docker_utils.py:133:
`container = client.containers.run(image=image_name, name=container_name, detach=True)`
No network_mode, mem_limit, nano_cpus, cap_drop, read_only, security_opt, privileged, volumes or ulimits. Image built at line 118 from the repo Dockerfile
(`FROM python:3.10-slim`, `COPY . .`, `CMD ["tail","-f","/dev/null"]`, no USER, no limits).

Other files.
- polyglot/docker_build.py:529,539 passes `nano_cpus=nano_cpus` (from `config.get("nano_cpus")`) to `client.containers.create`. This IS a limit argument, but
  polyglot/constants.py (MAP_REPO_VERSION_TO_SPECS at line 102, specs at lines 61-109) defines no `nano_cpus`, so the value is None: no effective CPU limit.
- SWE-bench path: swe_bench/harness.py:12,53 imports `swebench.harness.docker_build.build_container`, from external SWE-bench pinned in the README to commit dc4c087c... (not in the dgm repo).
  Upstream docker_build.py:515-525 also passes `nano_cpus=config.get("nano_cpus")`; upstream constants.py:683 sets `nano_cpus = int(2e9)` for pylint versions only.
  Nothing for network or memory.
- Search of every fetched .py (DGM_outer.py, self_improve_step.py, coding_agent.py, swe_bench/harness.py, swe_bench/utils.py, swe_bench/report.py, polyglot/*, utils/*) and Dockerfile, .dockerignore:
  no network_mode, mem_limit, cap_drop, read_only or security_opt. No docker-compose file found (docker-compose.yml, compose.yaml 404).
- Wall-clock limits exist inside the containers via `timeout`: self_improve_step.py:348 `"timeout", "1800"`; swe_bench/harness.py:124 `"timeout", "32400"`; polyglot/harness.py:112 `"timeout", "600"`.
- API keys are passed into the container: self_improve_step.py:339-358 `environment=env_vars` with ANTHROPIC_API_KEY, OPENAI_API_KEY, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY.
  Default Docker bridge networking applies, so outbound network is open.
- README "Safety Consideration": "This repository involves executing untrusted, model-generated code."

Top-level tree. Not listable from raw. README "File Structure" names analysis/, initial/, initial_polyglot/, swe_bench/, polyglot/, prompts/, tests/, tools/, coding_agent.py, DGM_outer.py.
Raw range probes confirmed (HTTP 206): README.md, LICENSE, Dockerfile, DGM_outer.py, coding_agent.py, coding_agent_polyglot.py, self_improve_step.py, requirements.txt, requirements_dev.txt,
.gitignore, .dockerignore, pytest.ini, llm.py, llm_withtools.py, and files inside misc/, prompts/, tools/, tests/, analysis/, swe_bench/, polyglot/, utils/.
initial/ and initial_polyglot/ were not probed. The list is partial and may miss files I did not guess.
