// Checks src/styles/_tokens.scss and how the stylesheets use it, with the repo's own sass.
// Nothing else compiles the partial on its own, and the Cypress run stubs every stylesheet,
// so without this a typo in it or a stray number in a part would pass `npm run lint`.
// Run by `npm run lint` (and alone as `npm run test:tokens`).
const fs = require('fs');
const path = require('path');
const sass = require(process.env.CONTRAST_SASS || 'sass'); // the same override check-contrast.cjs takes

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');
let failures = 0;

function check (name, ok, got) {
  if (!ok) {
    failures += 1;
    console.error(`FAIL ${name}${got === undefined ? '' : ` (got ${got})`}`);
  } else {
    console.log(`ok   ${name}`);
  }
}

function run (body) {
  const css = sass.compileString(`@use "sass:map"; @use "src/styles/tokens"; ${body}`, { loadPaths: [root], logger: sass.Logger.silent }).css;
  return css;
}
const value = (expr) => /x: (.*);/.exec(run(`a { x: ${expr}; }`))[1];
const fails = (expr) => { try { value(expr); return null; } catch (e) { return e.message; } };

// the scale, written out independently of the partial
const scales = {
  space: { xxs: '0.25rem', xs: '0.5rem', s: '0.75rem', m: '1rem', l: '1.5rem', xl: '2rem', xxl: '3rem' },
  radius: { s: '0.25rem', m: '0.5rem', l: '1rem', full: '9999px' },
  shadow: { s: '0 1px 2px rgba(0, 0, 0, 0.08)', m: '0 4px 12px rgba(0, 0, 0, 0.12)', l: '0 12px 32px rgba(0, 0, 0, 0.16)' },
  motion: { fast: '0.15s', base: '0.2s', slow: '0.32s' }
};
for (const [fn, steps] of Object.entries(scales)) {
  for (const [step, def] of Object.entries(steps)) {
    const got = value(`tokens.${fn}(${step})`);
    check(`${fn}(${step}) is var(--${fn}-${step}, ${def})`, got === `var(--${fn}-${step}, ${def})`, got);
  }
  const keys = Object.keys(steps).join(', ');
  const m = fails(`tokens.${fn}(huge)`);
  check(`${fn}(huge) stops the build with the list of steps`, m !== null && m.includes(`Unknown ${fn} step "huge". Use one of: ${keys}.`), m);
}
check('easing() is var(--motion-easing, cubic-bezier(0.2, 0, 0, 1))', value('tokens.easing()') === 'var(--motion-easing, cubic-bezier(0.2, 0, 0, 1))', value('tokens.easing()'));
check('space-raw(xs) is the plain 0.5rem, no var()', value('tokens.space-raw(xs)') === '0.5rem');
check('radius-raw(s) is the plain 0.25rem, no var()', value('tokens.radius-raw(s)') === '0.25rem');
const fm = fails('tokens.fixed(nope)');
check('fixed(nope) stops the build, naming the value', fm !== null && fm.includes('Unknown fixed value "nope"'), fm);
check('fixed(px-8) is the plain 8px, no var()', value('tokens.fixed(px-8)') === '8px');
check('fixed(elevation-low) is the plain two-layer shadow', value('tokens.fixed(elevation-low)') === 'rgba(0, 0, 0, 0.12) 0px 1px 3px, rgba(0, 0, 0, 0.24) 0px 1px 2px', value('tokens.fixed(elevation-low)'));

const ring = run('a { @include tokens.focus-ring; }');
check('focus-ring draws on :focus-visible only', /a:focus-visible \{/.test(ring) && !/a:focus \{/.test(ring), ring);
check('focus-ring reads width, colour and offset with their defaults',
  ring.includes('outline: var(--focus-ring-width, 2px) solid var(--focus-ring-color, #3b82f6);') && ring.includes('outline-offset: var(--focus-ring-offset, 2px);'), ring);
const calm = run('a { @include tokens.reduce-motion; }');
check('reduce-motion stops transitions and animations under the system setting',
  /@media \(prefers-reduced-motion: reduce\) \{\s*a \{\s*transition: none;\s*animation: none;/.test(calm), calm);

// every stylesheet compiles the way a project builds it (mixins injected, as in next.config.js)
function files (dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p) : e.name.endsWith('.scss') ? [p] : [];
  });
}
const all = files(src).filter((f) => !f.includes('demo_components') && !f.endsWith('_tokens.scss'));
for (const f of all.filter((p) => p.endsWith('.module.scss'))) {
  let err = null;
  try {
    sass.compileString(`@use "mixins.scss" as *;\n${fs.readFileSync(f, 'utf8')}`, {
      url: new URL(`file://${f}`), loadPaths: [path.join(src, 'styles')], logger: sass.Logger.silent
    });
  } catch (e) { err = e.message.split('\n')[0]; }
  check(`${path.relative(root, f)} compiles`, err === null, err);
}

// no spacing, corner, shadow or animation number of a part's own (the ticket's check, as code)
const own = [
  /^\s*(padding|margin|gap|row-gap|column-gap|border-radius|box-shadow|transition|transition-duration)(-[a-z]+)*\s*:.*[0-9.]+(px|rem|em|ms|s)\b/,
  /^\s*\$[a-z-]*(padding|margin|gap|radius|shadow|transition|duration|spacing)[a-z-]*\s*:.*[0-9.]+(px|rem|em|ms|s)\b/
];
const stray = [];
for (const f of all) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (!line.includes('calc(') && own.some((re) => re.test(line))) stray.push(`${path.relative(root, f)}:${i + 1}: ${line.trim()}`);
  });
}
check('no part sets a spacing, corner, shadow or transition from a number of its own', stray.length === 0, `\n${stray.join('\n')}`);

// every fixed value is used, every step a part names exists (the compile above stops on a bad one)
const used = new Set();
for (const f of all) for (const m of fs.readFileSync(f, 'utf8').matchAll(/tokens\.fixed\(([a-z0-9-]+)\)/g)) used.add(m[1]);
const keys = /x: (.*);/.exec(run('a { x: #{map.keys(tokens.$fixed)}; }'))[1].split(', ');
const unused = keys.filter((k) => !used.has(k));
check('every fixed() value is used by a part', unused.length === 0, unused.join(', '));

// every custom property the scale reads is in the README's SCSS Variables list
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const props = ['--motion-easing', '--focus-ring-color', '--focus-ring-width', '--focus-ring-offset'];
for (const [fn, steps] of Object.entries(scales)) for (const s of Object.keys(steps)) props.push(`--${fn}-${s}`);
const missing = props.filter((p) => !readme.includes(`${p}:`));
check('the README documents every scale custom property', missing.length === 0, missing.join(', '));

if (failures > 0) {
  console.error(`${failures} token check(s) failed (sass ${sass.info.split('\t')[1]})`);
  process.exit(1);
}
console.log(`tokens ok (sass ${sass.info.split('\t')[1]})`);
