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
  motion: { fast: '120ms', base: '200ms', slow: '320ms' }
};
for (const [fn, steps] of Object.entries(scales)) {
  for (const [step, def] of Object.entries(steps)) {
    const got = value(`tokens.${fn}(${step})`);
    check(`${fn}(${step}) is var(--bb-${fn}-${step}, ${def})`, got === `var(--bb-${fn}-${step}, ${def})`, got);
  }
  const keys = Object.keys(steps).join(', ');
  const m = fails(`tokens.${fn}(huge)`);
  check(`${fn}(huge) stops the build with the list of steps`, m !== null && m.includes(`Unknown ${fn} step "huge". Use one of: ${keys}.`), m);
}
check('easing() is var(--bb-motion-easing, cubic-bezier(0.2, 0, 0, 1))', value('tokens.easing()') === 'var(--bb-motion-easing, cubic-bezier(0.2, 0, 0, 1))', value('tokens.easing()'));
check('space-raw(xs) is the plain 0.5rem, no var()', value('tokens.space-raw(xs)') === '0.5rem');
for (const fn of ['space']) {
  const rm = fails(`tokens.${fn}-raw(huge)`);
  check(`${fn}-raw(huge) stops the build with the list of steps (it used to give null)`,
    rm !== null && rm.includes(`Unknown ${fn} step "huge". Use one of: ${Object.keys(scales[fn]).join(', ')}.`), rm);
}
const fm = fails('tokens.fixed(nope)');
check('fixed(nope) stops the build, naming the value', fm !== null && fm.includes('Unknown fixed value "nope"'), fm);
check('fixed(px-2) is the plain 2px, no var()', value('tokens.fixed(px-2)') === '2px');
check('fixed(navbar-shadow-rainbow) is the plain five-ring shadow, no var()', value('tokens.fixed(navbar-shadow-rainbow)').startsWith('rgb(85, 91, 255) 0px 0px 0px 3px,') && !value('tokens.fixed(navbar-shadow-rainbow)').includes('var('));

const ring = run('a { @include tokens.focus-ring; }');
check('focus-ring draws on :focus-visible only', /a:focus-visible \{/.test(ring) && !/a:focus \{/.test(ring), ring);
check('focus-ring reads width, colour and offset with their defaults',
  ring.includes('outline: var(--bb-focus-ring-width, 2px) solid var(--bb-focus-ring-color, #377ae7);') && ring.includes('outline-offset: var(--bb-focus-ring-offset, 2px);'), ring);
const halo = run('a { @include tokens.focus-ring-halo(#fff); }');
check('focus-ring-halo draws a box-shadow on :focus-visible, offset plus two ring widths wide, in the halo colour',
  /a:focus-visible \{\s*box-shadow: 0 0 0 calc\(var\(--bb-focus-ring-offset, 2px\) \+ var\(--bb-focus-ring-width, 2px\) \* 2\) var\(--bb-focus-ring-halo-color, #fff\);/.test(halo) && !/a:focus \{/.test(halo), halo);
check('focus-ring-halo drops the halo and sets no outline under forced colours',
  /@media \(forced-colors: active\) \{\s*a:focus-visible \{\s*box-shadow: none;/.test(halo) && !/outline/.test(halo), halo);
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
const compiled = {};
for (const f of all.filter((p) => p.endsWith('.module.scss'))) {
  let err = null;
  try {
    compiled[path.relative(root, f)] = sass.compileString(`@use "mixins.scss" as *;\n${fs.readFileSync(f, 'utf8')}`, {
      url: new URL(`file://${f}`), loadPaths: [path.join(src, 'styles')], logger: sass.Logger.silent
    }).css;
  } catch (e) { err = e.message.split('\n')[0]; }
  check(`${path.relative(root, f)} compiles`, err === null, err);
}

// Which parts show the focus ring and stop their motion: ONE table, read by both the compiled-CSS
// check below and the README check at the bottom, so neither can drift from the other.
// rings / motion = how many rules the compiled stylesheet must hold (the mixins' output);
// ring / motion label = how the README's sentence names the part. A stylesheet not listed has none.
const behaviour = [
  { file: 'src/bblink/styles.module.scss', ring: 'BBLink', rings: 1 },
  { file: 'src/bbbutton/styles.module.scss', ring: 'BBButton', rings: 1, motion: 'BBButton', motions: 1 },
  { file: 'src/bbmodal/styles.module.scss', ring: 'BBModal', rings: 1, motion: 'BBModal', motions: 1 },
  { file: 'src/form_components/styles.module.scss', ring: 'form fields', rings: 3 },
  { file: 'src/bbtable/styles.module.scss', ring: 'BBTable', rings: 3, motion: 'BBTable', motions: 3 },
  { file: 'src/bbnavbar/styles.module.scss', motion: 'BBNavbar', motions: 4 },
  { file: 'src/bbtooltip/styles.module.scss', motion: 'BBTooltip', motions: 1 },
  { file: 'src/bbtoast/styles.module.scss', motion: 'BBToast', motions: 1 },
  { file: 'src/bbskeleton/styles.module.scss', motion: 'BBSkeleton', motions: 1 }
];
const countIn = (css, re) => (css.match(re) || []).length;
const RING = /:focus-visible \{\s*outline: var\(--bb-focus-ring-width, [^)]*\) solid var\(--bb-focus-ring-color, [^)]*\);\s*outline-offset: var\(--bb-focus-ring-offset, [^)]*\);/g;
const CALM = /prefers-reduced-motion: reduce\) \{\s*[^{}]*\{\s*transition: none;\s*animation: none;|prefers-reduced-motion: reduce\) \{\s*transition: none;\s*animation: none;/g;
for (const [file, css] of Object.entries(compiled)) {
  if (file.includes('demo_components')) continue;
  const row = behaviour.find((b) => b.file === file) || {};
  const rings = countIn(css, RING);
  const motions = countIn(css, CALM);
  check(`${file} holds ${row.rings || 0} focus ring rule(s)`, rings === (row.rings || 0), rings);
  check(`${file} holds ${row.motions || 0} reduced-motion rule(s)`, motions === (row.motions || 0), motions);
}

// An item holding a focused link paints above the items after it. Each item is positioned (.dropdownContainer), so a
// later one paints over the ring of the link above it and its border hides that ring's bottom edge in the small-screen
// menu. The raise is on the item, not the link: a positioned link would become the containing block of a consumer's
// absolutely positioned badge in the title. The Cypress run stubs every stylesheet and the contrast script cannot see
// paint order, so the compiled rules are read here.
const itemCss = compiled['src/bbnavbar_item/styles.module.scss'] || '';
const ruleBody = (css, selector) => [...css.matchAll(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^{}]*)\\}`, 'g'))].map((m) => m[1]).join('\n');
const zOf = (body) => { const m = /z-index: (\d+);/.exec(body); return m ? Number(m[1]) : null; };
const raiseRules = ruleBody(itemCss, '.dropdownContainer:has(a:focus-visible)');
const panelZ = zOf(ruleBody(itemCss, '.dropdownContent'));
const raiseZ = zOf(raiseRules);
check('the item holding a focused navbar link is positioned', /position: relative;/.test(ruleBody(itemCss, '.dropdownContainer')));
check('a focused navbar link\'s item is raised above its neighbours (z-index at least 1)', raiseZ !== null && raiseZ >= 1, raiseRules);
check('the raise stays below the dropdown panel, so an open panel still covers a focused link', raiseZ !== null && panelZ !== null && raiseZ < panelZ, `${raiseZ} vs panel ${panelZ}`);
check('the focused link itself is not positioned (a badge in its title keeps its containing block)', !/position:/.test(ruleBody(itemCss, '.navbarItemBase a:focus-visible')), ruleBody(itemCss, '.navbarItemBase a:focus-visible'));

// BBSkeleton's shimmer is the one animation outside the spinner: a sweep at the fixed 1.2s pace
// that stops under reduced motion (counted above). BBToast has none: it shows with no slide.
const shimmer = compiled['src/bbskeleton/styles.module.scss'] || '';
check('BBSkeleton sweeps once every 1.2s, forever', /animation: [\w-]*shimmer 1\.2s linear infinite;/.test(shimmer), shimmer);
check('BBSkeleton leaves its shapes in place when the sweep stops (the reduced-motion rule sets only transition and animation)',
  !/prefers-reduced-motion: reduce\) \{[^}]*(background|opacity|display)/.test(shimmer));
const toastCss = (compiled['src/bbtoast/styles.module.scss'] || '').replace(/@media \(prefers-reduced-motion: reduce\) \{[^}]*\}[^}]*\}/g, '');
check('BBToast has no transition or animation of its own', !/(transition|animation)\s*:/.test(toastCss), toastCss);

// no spacing, corner, shadow or animation number of a part's own (the ticket's check, as code).
// Read declaration by declaration, not line by line: a value that runs over several lines or sits
// inside calc() is checked like any other. A number in a comment is not one.
// A number is any digits with a length or time unit, in any case (8PX, 5pt, 2ch, 3vh, 0.3s), or a
// unit straight after an interpolation (#{4*4}px). The loading spinner's own animation shorthand
// (its turn) is the one exception the ticket names; a transition or animation anywhere else needs a step.
const OWN_PROPERTY = /^(padding|margin|gap|row-gap|column-gap|border-radius|box-shadow|transition|animation)(-[a-z]+)*$/;
const OWN_VARIABLE = /^\$[a-z-]*(padding|margin|gap|radius|shadow|transition|animation|duration|spacing)[a-z-]*$/;
const UNITS = 'px|rem|em|ex|ch|cap|ic|lh|rlh|cm|mm|q|in|pt|pc|vw|vh|vi|vb|vmin|vmax|[sld]v(?:w|h|i|b|min|max)|ms|s';
const NUMBER = new RegExp(`(?:[0-9.]|\\))(?:${UNITS})(?![\\w-])`, 'i');
const SPINNER_TURN = /bbloading_spinner/;
// "#{...}" becomes "(...)" so its braces do not cut the declaration short and the unit after it is seen
function interpolated (text) {
  let out = '';
  const depth = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '#' && text[i + 1] === '{') { out += '('; depth.push(1); i++; continue; }
    if (depth.length && text[i] === '{') depth.push(0);
    if (depth.length && text[i] === '}') { out += depth.pop() ? ')' : '}'; continue; }
    out += text[i];
  }
  return out;
}
function strays (text, file = '') {
  const bare = interpolated(text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, ''));
  const out = [];
  for (const m of bare.matchAll(/(?:^|[;{}])\s*([$a-z-][\w-]*)\s*:([^;{}]*)/g)) {
    if (m[1] === 'animation' && SPINNER_TURN.test(file)) continue;
    if ((OWN_PROPERTY.test(m[1]) || OWN_VARIABLE.test(m[1])) && NUMBER.test(m[2])) {
      out.push(`${m[1]}:${m[2].replace(/\s+/g, ' ')}`);
    }
  }
  return out;
}
const stray = [];
for (const f of all) for (const d of strays(fs.readFileSync(f, 'utf8'), f)) stray.push(`${path.relative(root, f)}: ${d}`);
check('no part sets a spacing, corner, shadow or transition from a number of its own (multi-line values and calc() included)', stray.length === 0, `\n${stray.join('\n')}`);
// the scan itself: it must see a number on its own line and one inside calc()
const probe = strays('a {\n  box-shadow:\n    0 0 5px red;\n  border-radius: calc($r + 2px);\n  padding: tokens.space(m);\n  // margin: 4px;\n}');
check('the stray-number scan finds a multi-line value and a number inside calc(), and skips comments', probe.length === 2, probe.join(' | '));
const holes = ['padding: 5pt', 'margin: 2ch 3vh', 'animation: fade 0.3s', 'gap: 8PX', 'padding: #{4*4}px', 'animation-duration: 300ms', 'transition-delay: 1S', 'margin: 2DVH'];
const missed = holes.filter((h) => strays(`a { ${h}; }`).length !== 1);
check('the stray-number scan finds pt, ch, vh, upper-case units, an animation time and an interpolated number', missed.length === 0, missed.join(' | '));
const clean = ['padding: tokens.space(m)', 'margin: 0 auto', 'border-radius: 50%', 'padding: #{tokens.space(m)} #{tokens.fixed(px-2)}', 'margin-top: calc(#{tokens.space(s)} * -1)', 'transition: color tokens.motion(base) tokens.easing()', 'animation: slideIn tokens.motion(base) tokens.easing()', 'box-shadow: tokens.shadow(m)'];
const wrong = clean.filter((h) => strays(`a { ${h}; }`).length !== 0);
check('the stray-number scan passes a step, 0, 50%, an interpolated step and a fixed() name', wrong.length === 0, wrong.join(' | '));
check('the spinner turn is the one animation allowed a number', strays('a { animation: spin 1s linear infinite; }', 'src/bbloading_spinner/styles.module.scss').length === 0 && strays('a { animation: spin 1s linear infinite; }', 'src/bbcard/styles.module.scss').length === 1);

// no border width of a part's own: every border width goes through tokens.border-width(<its width>), so
// a project sets --border-width once and every part follows. Same declaration-by-declaration read as above.
// A width of 0, none or a variable is not a literal number. A line scan cannot see a width held in a
// variable or produced inside a mixin or @each, so those pass; the scan is a guard, not a parser.
// tokens.border-width(...) itself is removed first, so the width inside it is the allowed spelling.
const BORDER_PROPERTY = /^border(-(top|right|bottom|left|inline|block)(-(start|end))?)?(-width)?$/;
const WIDTH = new RegExp(`${NUMBER.source}|(?<![\\w-])(?:thin|medium|thick)(?![\\w-])`, 'i');
// Status markers, not borders: a coloured stripe that must keep its size whatever --border-width is
// (a project's 1px borders must not thin it, and 0 must not remove the only colour cue). One entry each.
const STATUS_MARKERS = [
  'src/bbtoast/styles.module.scss: border-left: 4px solid transparent' // BBToast's variant stripe
];
function bareBorders (text) {
  const bare = interpolated(text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, ''))
    .replace(/tokens\.border-width\([^()]*\)/g, 'W');
  const out = [];
  for (const m of bare.matchAll(/(?:^|[;{}])\s*([$a-z-][\w-]*)\s*:([^;{}]*)/g)) {
    if (BORDER_PROPERTY.test(m[1]) && WIDTH.test(m[2])) out.push(`${m[1]}:${m[2].replace(/\s+/g, ' ')}`);
  }
  return out;
}
const bareBorderHits = [];
for (const f of all) {
  if (f.includes('bbdivider')) continue; // a divider's thickness steps are not a part's border
  for (const d of bareBorders(fs.readFileSync(f, 'utf8'))) {
    const hit = `${path.relative(root, f)}: ${d}`;
    if (!STATUS_MARKERS.includes(hit)) bareBorderHits.push(hit);
  }
}
check('every border width goes through tokens.border-width() (a literal width of its own fails)', bareBorderHits.length === 0, `\n${bareBorderHits.join('\n')}`);
check('border-width() is var(--border-width, <the width the part passes>)', value('tokens.border-width(2px)') === 'var(--border-width, 2px)' && value('tokens.border-width(0.2rem)') === 'var(--border-width, 0.2rem)', value('tokens.border-width(2px)'));
const borderProbe = bareBorders('a { border: 1px solid red; border-bottom: 2px solid red; border-width: 3px 0; border-inline-end-width: 0.2rem; border-inline: 1px solid red; border-block: 2px solid red; border: thin solid red; border-top: medium solid red; border-left-width: thick; border:\n    1px\n    solid red; }');
check('the bare-border scan finds border, border-<side>, border-width, logical sides, thin|medium|thick and a multi-line value', borderProbe.length === 10, borderProbe.join(' | '));
const borderClean = ['border: tokens.border-width(1px) solid red', 'border: none', 'border: 0 !important', 'border-width: tokens.border-width($w) 0', 'border-top: tokens.border-width(1px) solid transparent !important', 'border-left-color: red', 'border-radius: 4px', 'border: $thickness solid red', 'border-style: solid'];
const borderWrong = borderClean.filter((h) => bareBorders(`a { ${h}; }`).length !== 0);
check('the bare-border scan passes border-width(), none, 0, a variable, a colour, a radius and a style', borderWrong.length === 0, borderWrong.join(' | '));

// every fixed value is used, every step a part names exists (the compile above stops on a bad one)
const used = new Set();
for (const f of all) for (const m of fs.readFileSync(f, 'utf8').matchAll(/tokens\.fixed\(([a-z0-9-]+)\)/g)) used.add(m[1]);
const keys = /x: (.*);/.exec(run('a { x: #{map.keys(tokens.$fixed)}; }'))[1].split(', ');
const unused = keys.filter((k) => !used.has(k));
check('every fixed() value is used by a part', unused.length === 0, unused.join(', '));

// every custom property the scale reads is in the README's SCSS Variables list
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const props = ['--border-width', '--bb-motion-easing', '--bb-focus-ring-color', '--bb-focus-ring-width', '--bb-focus-ring-offset', '--bb-focus-ring-halo-color'];
for (const [fn, steps] of Object.entries(scales)) for (const s of Object.keys(steps)) props.push(`--bb-${fn}-${s}`);
const missing = props.filter((p) => !readme.includes(`${p}:`));
check('the README documents every scale custom property', missing.length === 0, missing.join(', '));

// the README's two sentences about the ring and about reduced motion name the same parts as the table above
const readmeLine = (start) => (readme.split('\n').find((l) => l.trim().startsWith(start)) || '');
const ringLine = readmeLine('--bb-focus-ring-color:');
const motionLine = readmeLine('- The loading spinner');
const motionNames = (/Transitions in (.*?) stop/.exec(motionLine) || ['', ''])[1];
const names = (text) => [...text.matchAll(/BB[A-Za-z]+|form fields/g)].map((m) => m[0]);
const want = (key) => [...new Set(behaviour.filter((b) => b[key]).map((b) => b[key]))];
const ringNames = ringLine.split(':').slice(1).join(':'); // the sentence, not the property name
check('the README ring sentence names every part in the table', want('ring').every((n) => ringNames.includes(n)), want('ring').filter((n) => !ringNames.includes(n)).join(', '));
check('the README ring sentence names no part the table lacks', names(ringNames).every((n) => want('ring').includes(n)), names(ringNames).filter((n) => !want('ring').includes(n)).join(', '));
check('the README motion sentence names every part in the table', want('motion').every((n) => motionNames.includes(n)), want('motion').filter((n) => !motionNames.includes(n)).join(', '));
check('the README motion sentence names no part the table lacks', names(motionNames).every((n) => want('motion').includes(n)), names(motionNames).filter((n) => !want('motion').includes(n)).join(', '));

// every custom property the scale introduces carries the --bb- prefix, so it cannot collide with a
// project's own --space-xs or --motion-fast. The scale's families are listed once, here; a property
// the scale reads or sets with one of these names and no prefix fails, in the partial itself and in
// every compiled stylesheet (a part that spelled a name by hand would show up there).
const unprefixed = (text) => [...text.matchAll(/(?<![\w-])(--(?:space|radius|shadow|motion|focus-ring)-[a-z-]+)/g)].map((m) => m[1]);
const bare = new Set(unprefixed(fs.readFileSync(path.join(src, 'styles', '_tokens.scss'), 'utf8').replace(/\/\/[^\n]*/g, '')));
for (const [file, css] of Object.entries(compiled)) for (const n of unprefixed(css)) bare.add(`${n} (${file})`);
for (const n of unprefixed(run('a { x: tokens.space(m); y: tokens.radius(full); z: tokens.shadow(l); w: tokens.motion(slow); v: tokens.easing(); @include tokens.focus-ring; @include tokens.focus-ring-halo(#fff); }'))) bare.add(n);
check('every custom property the scale introduces starts with --bb-', bare.size === 0, [...bare].join(', '));
check('the prefix check sees a bare name and passes a prefixed one', unprefixed('a { b: var(--space-xs); c: var(--bb-space-xs); d: var(--card-border-radius); }').join() === '--space-xs');

if (failures > 0) {
  console.error(`${failures} token check(s) failed (sass ${sass.info.split('\t')[1]})`);
  process.exit(1);
}
console.log(`tokens ok (sass ${sass.info.split('\t')[1]})`);
