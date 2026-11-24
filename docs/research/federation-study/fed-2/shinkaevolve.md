### C1: the evaluator is launched with a plain subprocess.Popen, with no sandbox, network restriction, or memory or CPU limit.
Source: https://raw.githubusercontent.com/SakanaAI/ShinkaEvolve/main/shinka/launch/local.py
Retrieved: 2026-11-24T22:21:44Z
Quote: "process = subprocess.Popen( cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1,"
Mark: PAGE READ
Verdict: confirmed
Note: The local execution backend runs evaluators via standard subprocess.Popen without sandboxing containers, cgroups, network namespaces, or CPU/memory limits. Wall-clock timeouts exist optionally or via an adaptive hang limit, but resource and network boundaries are absent.

### C2: It inherits the runner's whole environment, including any exported API keys, and it loads the evolved program with importlib exec_module through the run_shinka_eval helper.
Source: https://raw.githubusercontent.com/SakanaAI/ShinkaEvolve/main/shinka/core/wrap_eval.py
Retrieved: 2026-11-24T22:21:44Z
Quote: "sys.modules[spec.name] = module spec.loader.exec_module(module) return module"
Mark: PAGE READ
Verdict: confirmed
Note: Evaluators inherit the parent environment copied via os.environ.copy() in local.py, retaining exported keys. The evolved program is then loaded directly into Python memory using importlib spec.loader.exec_module.

### C3: The evaluator writes the verdict files the runner stores, and the results directory and the database sit on the same filesystem with no isolation code.
Source: https://raw.githubusercontent.com/SakanaAI/ShinkaEvolve/main/shinka/database/run_db_path.py
Retrieved: 2026-11-24T22:21:44Z
Quote: "A run directory holds one program database, directly inside it: the prompt database, the meta files and the analysis helpers all look next"
Mark: PAGE READ
Verdict: confirmed
Note: The run database programs.sqlite is located directly in the results directory alongside generated programs and evaluator output files. Both the runner and the uncontained evaluator process share access to this filesystem path without isolation barriers.

## The record
ShinkaEvolve records evolutionary runs as SQLite database rows in `programs.sqlite` and JSON verdict files (`metrics.json`, `correct.json`) in the results directory. Both the uncontained evaluator subprocess and the runner write these records directly without cryptographic digests, signatures, or append-only guarantees. Any actor or script with filesystem write access to the results directory can alter scores, programs, and metadata undetected. Evidence is based on static source inspection of SakanaAI/ShinkaEvolve on GitHub.
