#!/usr/bin/env node
// Runs the Cypress component tests and fails when a spec ran too few tests or never ran.
// Cypress exits 0 for a spec that registered 0 tests. The known cause, Cypress 14's
// justInTimeCompile serving a spec the previous spec's bundle, is switched off in
// cypress.config.ts; the run's own per-spec totals are still checked here, so anything
// else that empties a spec cannot pass quietly:
//  - a spec at 0 is re-run once, alone, and logged (a second line of defence only: with the
//    cause above fixed it should not fire); if it is still at 0 the command fails;
//  - a spec that ran fewer tests than its file declares fails. The count is the `it(`,
//    `it.only(` and `it.skip(` calls written out in the file, a MINIMUM for every spec: a
//    loop or `.each` can only add tests, never remove one;
//  - a spec file on disk (the specPattern in cypress.config.ts) that is absent from the
//    results never started, and fails;
//  - no results file means Cypress did not finish: that fails. If no spec ran at all (no
//    file, or an empty one: the browser failed to start) the whole run is repeated ONCE and
//    the repeat is printed; when some specs ran there is no retry, so a crash is not hidden.
// Extra arguments are passed to Cypress; with a --spec among them the on-disk comparison is skipped.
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

// Every spec file the specPattern in cypress.config.ts matches: cypress/component/**/[^_]*.cy.{js,jsx,ts,tsx}
function specsOnDisk(dir = path.join('cypress', 'component')) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return specsOnDisk(p);
    return !e.name.startsWith('_') && /\.cy\.(js|jsx|ts|tsx)$/.test(e.name) ? [p.split(path.sep).join('/')] : [];
  });
}

// The tests written out as `it(` / `it.only(` / `it.skip(` at the start of a line, comments left out.
// A loop can add more at run time, so this is the least a spec must report.
function declared(spec) {
  let src;
  try {
    src = fs.readFileSync(spec, 'utf8');
  } catch (e) {
    return null;
  }
  src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  return (src.match(/^\s*it(\.only|\.skip)?\(/gm) || []).length;
}

const fail = (msg) => {
  console.error('\nTEST GUARD FAILED: ' + msg);
  process.exit(1);
};

let first = runCypress(null);
if (!first.results || first.results.length === 0) {
  console.error('\nTEST GUARD: no spec ran (exit code ' + first.status + '; the browser may have failed to start).');
  console.error('TEST GUARD: running the whole suite again, once.');
  first = runCypress(null);
  if (!first.results) fail('Cypress wrote no per-spec results (it did not finish), also on the one retry; exit code ' + first.status);
  if (first.results.length === 0) fail('no spec ran, also on the one retry; exit code ' + first.status);
}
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
if (!extra.some((a) => a === '--spec' || a === '-s' || a.startsWith('--spec='))) {
  const ran = new Set(results.map((s) => s.spec));
  specsOnDisk().filter((f) => !ran.has(f)).forEach((f) => problems.push(f + ' is a spec file but reported no results (it never ran)'));
}
results.forEach((s) => {
  if (s.tests === 0) problems.push(s.spec + ' ran 0 tests');
  const n = declared(s.spec);
  if (n !== null && s.tests < n) problems.push(s.spec + ' ran ' + s.tests + ' tests but declares ' + n);
});
if (problems.length) fail(problems.join('; '));
if (status !== 0) process.exit(status);

const total = results.reduce((a, s) => a + s.tests, 0);
console.log('\nTest guard: clean, ' + results.length + ' specs, ' + total + ' tests, none at 0.');
