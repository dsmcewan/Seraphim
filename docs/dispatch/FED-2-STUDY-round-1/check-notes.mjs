import assert from 'node:assert/strict';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const directory = 'docs/research/federation-study/fed-2';
const projects = ['paperclip.md', 'inspect.md', 'shinkaevolve.md', 'project-sid.md'];
const marks = new Set(['PAGE READ', 'SUMMARISED', 'SNIPPET ONLY', 'INFERENCE']);
const verdicts = new Set(['confirmed', 'corrected', 'could not check']);
const keyPattern = /AIza|sk-\S{20}/;
const wordCount = value => value.trim().match(/\S+/gu)?.length ?? 0;
const tableHeader = '| Project | Claim | Verdict | Mark | Note file |';
const tableSeparator = /^\|(?:\s*:?-{3,}:?\s*\|){5}$/;

function checkNotes(root = process.cwd(), report = console.log) {
  let passed = true;
  function check(label, condition) {
    report(`${condition ? 'ok' : 'not ok'} - ${label}`);
    passed &&= Boolean(condition);
  }

  for (const file of [...projects, 'claims.md']) {
    const path = join(root, directory, file);
    let input;
    try {
      if (lstatSync(path).isFile()) input = readFileSync(path, 'utf8');
    } catch {
      // Report unreadable paths alongside the remaining files.
    }
    check(`${file} exists and is readable`, input !== undefined);
    if (input === undefined) continue;
    check(`${file} has no key patterns`, !keyPattern.test(input));
    const lines = input.trimEnd().split(/\r?\n/);

    if (file === 'claims.md') {
      const [header, separator, ...rows] = lines;
      check('claims.md has the required table header', header === tableHeader && tableSeparator.test(separator ?? ''));
      check('claims.md has at least 12 data rows', rows.length >= 12);
      rows.forEach((row, index) => {
        const cells = row.trim().match(/^\|(.*)\|$/)?.[1].split(/(?<!\\)\|/).map(cell => cell.trim()) ?? [];
        check(`claims.md row ${index + 1} has valid columns`,
          cells.length === 5 && cells.every(Boolean) && verdicts.has(cells[2]) &&
          marks.has(cells[3]) && projects.includes(cells[4]));
      });
      continue;
    }

    const recordIndex = lines.indexOf('## The record');
    const record = recordIndex < 0 ? [] : lines.slice(recordIndex + 1);
    check(`${file} ends with a record of at least 20 words`,
      recordIndex >= 0 && !record.some(line => /^#{1,3}\s/.test(line)) && wordCount(record.join(' ')) >= 20);

    const body = lines.slice(0, recordIndex < 0 ? lines.length : recordIndex).join('\n').trim();
    const blocks = body ? body.split(/\n(?=### )/) : [];
    check(`${file} has at least three claim blocks`, blocks.length >= 3);
    for (const [index, block] of blocks.entries()) {
      const label = `${file} block ${index + 1}`;
      const fields = /^### C\d+: \S[^\n]*\nSource: (https:\/\/\S+)\nRetrieved: (\S+)\nQuote: "([^\n]*)"\nMark: ([^\n]+)\nVerdict: ([^\n]+)\nNote: \S[^\n]*$/.exec(block.trimEnd());
      check(`${label} has a heading and all six fields`, fields !== null);
      if (!fields) continue;
      const [, , retrieved, quote, mark, verdict] = fields;
      check(`${label} has a UTC ISO 8601 retrieval time`,
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|\+00:00)$/.test(retrieved) &&
        Number.isFinite(Date.parse(retrieved)));
      check(`${label} has an allowed mark and verdict`, marks.has(mark) && verdicts.has(verdict));
      const words = wordCount(quote);
      check(`${label} meets the quote rules`, words <= 25 && (mark !== 'PAGE READ' || words > 0));
    }
  }
  report(passed ? 'PASS' : 'FAIL');
  return passed ? 0 : 1;
}

function selfTest() {
  const root = mkdtempSync(join(tmpdir(), 'fed-2-notes-'));
  try {
    for (const good of [true, false]) {
      const cwd = join(root, good ? 'good' : 'bad');
      mkdirSync(join(cwd, directory), { recursive: true });
      const claims = [1, 2, 3];
      for (const file of projects) {
        const blocks = claims.map(number => [
          `### C${number}: Sample claim ${number}`,
          'Source: https://example.invalid/readme',
          'Retrieved: 2026-11-24T12:00:00Z',
          good ? 'Quote: "A short sample quote"' : 'Quote: ""',
          'Mark: PAGE READ',
          'Verdict: confirmed',
          'Note: This note uses fabricated source material.',
        ].join('\n'));
        const record = 'A runner writes this local record after each evaluation and an operator with access to the storage can replace it.';
        writeFileSync(join(cwd, directory, file), `${blocks.join('\n\n')}\n\n## The record\n\n${record}\n`);
      }
      const rows = projects.flatMap(file => claims.map(number =>
        `| ${file.slice(0, -3)} | Sample claim ${number} | confirmed | PAGE READ | ${file} |`));
      writeFileSync(join(cwd, directory, 'claims.md'),
        [tableHeader, '| --- | --- | --- | --- | --- |', ...rows].join('\n') + '\n');
      const output = [];
      const status = checkNotes(cwd, line => output.push(line));
      assert.equal(status, good ? 0 : 1, output.join('\n'));
      assert.equal(output.at(-1), good ? 'PASS' : 'FAIL');
      if (!good) assert.ok(output.includes('not ok - paperclip.md block 1 meets the quote rules'));
      console.log(`Self-test ${good ? 'good' : 'bad'} set returned ${good ? 'PASS' : 'FAIL'} as expected`);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv[2] === '--self-test') {
  selfTest();
} else {
  process.exitCode = checkNotes();
}
