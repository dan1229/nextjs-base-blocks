#!/usr/bin/env node
// Runs the Cypress component tests and fails when a spec ran 0 tests.
// Cypress exits 0 for a spec that registered 0 tests (seen under machine load:
// "0 passing (0ms)" after a clean compile), so the run's own per-spec totals are
// checked here. A spec at 0 is re-run once, alone, and logged; if it is still at 0
// the command fails. A spec whose ran-count is below the number of `it(` calls in
// its file also fails (files that loop or use `.each` are skipped for that check).
// Extra arguments are passed to Cypress.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const RESULTS = path.join('cypress', 'results', 'specs.json');
const extra = process.argv.slice(2);

function runCypress(specs) {
  fs.rmSync(RESULTS, { force: true });
  const args = ['cypress', 'run', '--component', ...extra];
  if (specs) args.push('--spec', specs.join(','));
  const r = spawnSync('npx', args, { stdio: 'inherit' });
  let results = null;
  try {
    results = JSON.parse(fs.readFileSync(RESULTS, 'utf8'));
  } catch (e) {
    /* no results file: Cypress did not finish */
  }
  return { status: r.status === null ? 1 : r.status, results };
}

function declared(spec) {
  let src;
  try {
    src = fs.readFileSync(spec, 'utf8');
  } catch (e) {
    return null;
  }
  if (/\.each\(|forEach\(|\bfor \(/.test(src)) return null;
  return (src.match(/^\s*it(\.only|\.skip)?\(/gm) || []).length;
}

const fail = (msg) => {
  console.error('\nTEST GUARD FAILED: ' + msg);
  process.exit(1);
};

const first = runCypress(null);
if (!first.results) fail('Cypress wrote no per-spec results (it did not finish); exit code ' + first.status);
let results = first.results;
let status = first.status;

const empty = results.filter((s) => s.tests === 0).map((s) => s.spec);
if (empty.length) {
  console.error('\nTEST GUARD: ' + empty.length + ' spec(s) ran 0 tests: ' + empty.join(', '));
  console.error('TEST GUARD: re-running only those spec(s) once.');
  const again = runCypress(empty);
  if (!again.results) fail('the re-run of the 0-test spec(s) wrote no results');
  const byName = new Map(results.map((s) => [s.spec, s]));
  again.results.forEach((s) => byName.set(s.spec, s));
  results = [...byName.values()];
  if (status === 0) status = again.status;
}

const problems = [];
results.forEach((s) => {
  if (s.tests === 0) problems.push(s.spec + ' ran 0 tests');
  const n = declared(s.spec);
  if (n !== null && s.tests < n) problems.push(s.spec + ' ran ' + s.tests + ' tests but declares ' + n);
});
if (problems.length) fail(problems.join('; '));
if (status !== 0) process.exit(status);

const total = results.reduce((a, s) => a + s.tests, 0);
console.log('\nTest guard: clean, ' + results.length + ' specs, ' + total + ' tests, none at 0.');
