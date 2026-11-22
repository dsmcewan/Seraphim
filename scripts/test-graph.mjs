#!/usr/bin/env node
// Run the knowledge graph's copied tests (graph/test-manifest.json `files`), leaving out exactly the tests the manifest
// lists for a reason that applies here. node:test's --test-skip-pattern removes a left-out test from the run (it is
// not counted as passed or as skipped); the header line on stderr names how many were left out and why, and a file
// whose every test is left out still appears as one file-level line in the totals.
//   ophanim-root, needs-full-history       always skipped: they assert facts about OPHANIM's own repository or history
//   needs-antigravity-sdk                  skipped unless PANTHEON_ANTIGRAVITY_PYTHON is set
//   needs-node24                           skipped when Node is older than 24
//   needs-telos                            skipped unless OPHANIM_TELOS_ROOT is an existing absolute directory
import { readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const manifest = JSON.parse(readFileSync(path.join(ROOT, 'graph/test-manifest.json'), 'utf8'));

const telosRoot = process.env.OPHANIM_TELOS_ROOT;
const hasTelos = typeof telosRoot === 'string' && path.isAbsolute(telosRoot) && (() => { try { return statSync(telosRoot).isDirectory(); } catch { return false; } })();
const nodeMajor = Number(process.versions.node.split('.')[0]);

export const applies = {
  'ophanim-root': () => true,
  'needs-full-history': () => true,
  'needs-antigravity-sdk': () => !process.env.PANTHEON_ANTIGRAVITY_PYTHON,
  'needs-node24': () => nodeMajor < 24,
  'needs-telos': () => !hasTelos,
};

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const e of manifest.exclusions) if (!applies[e.reason]) { console.error(`unknown reason ${e.reason}`); process.exit(2); }
  const skipped = manifest.exclusions.filter(e => applies[e.reason]());
  const counts = {};
  for (const e of skipped) counts[e.reason] = (counts[e.reason] ?? 0) + 1;
  console.error(`test-graph: ${manifest.files.length} files; skipping ${skipped.length} listed tests ${JSON.stringify(counts)}; TELOS ${hasTelos ? 'supplied' : 'not supplied'}; Node ${process.versions.node}`);
  const args = ['--test', '--test-concurrency=4', '--test-timeout=300000',
    ...skipped.flatMap(e => ['--test-skip-pattern', `^${escape(e.test)}$`]), ...process.argv.slice(2), ...manifest.files];
  const r = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
