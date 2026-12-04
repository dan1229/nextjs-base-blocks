// Compiles src/styles/_contrast.scss with the repo's own sass and checks known
// answers. Nothing else in the library imports that partial, so without this a
// typo in it would pass `npm run lint`, `build` and the Cypress tests.
// Run by `npm run lint` (and alone as `npm run test:contrast`).
const path = require('path');
const sass = require(process.env.CONTRAST_SASS || 'sass'); // CONTRAST_SASS: path of another sass to try

const root = path.resolve(__dirname, '..');
let failures = 0;

function run (expr) {
  const css = sass.compileString(`@use "sass:color"; @use "src/styles/contrast"; a { x: ${expr}; }`, {
    loadPaths: [root],
    logger: sass.Logger.silent
  }).css;
  return /x: (.*);/.exec(css)[1];
}

// label: what a passing line starts with ('known' for a documented shortfall that must stay exactly as it is)
function check (name, ok, got, label = 'ok  ') {
  if (!ok) {
    failures += 1;
    console.error(`FAIL ${name}${got === undefined ? '' : ` (got ${got})`}`);
  } else {
    console.log(`${label} ${name}`);
  }
}

// the value, or the build error's first line when sass stops (so one broken case is a FAIL line, not a crash)
function attempt (expr) {
  try { return run(expr); } catch (e) { return `error: ${e.message.split('\n')[0]}`; }
}

function fails (expr) {
  try {
    run(expr);
    return null;
  } catch (e) {
    return e.message;
  }
}

// Independent WCAG 2 maths, so the partial is not marked by itself.
const channel = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const hue = ([r, g, b]) => {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const mx = Math.max(R, G, B); const d = mx - Math.min(R, G, B);
  if (d === 0) return 0;
  const h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return (h * 60 + 360) % 360;
};
const hex = (h) => { const n = h.replace('#', ''); const f = n.length === 3 ? [...n].map((c) => c + c).join('') : n; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
const WHOLE = /^rgb\((\d{1,3}), (\d{1,3}), (\d{1,3})\)$/;
const parse = (s) => { const m = WHOLE.exec(s); return m ? [+m[1], +m[2], +m[3]] : null; };

// the numbers in the contrast table: white on the template's three colours
const near = (name, expr, want) => { const got = +run(expr); check(name, Math.abs(got - want) < 0.005, got); };
near('white on black is 21', 'contrast.contrast-ratio(#ffffff, #000000)', 21);
near('white on #3a71a8 is 5.11', 'contrast.contrast-ratio(#ffffff, #3a71a8)', 5.11);
near('white on #f26522 is 3.15', 'contrast.contrast-ratio(#ffffff, #f26522)', 3.15);
near('white on #56c2e8 is 2.04', 'contrast.contrast-ratio(#ffffff, #56c2e8)', 2.04);
near('#181818 on #f26522 is 5.63', 'contrast.contrast-ratio(#181818, #f26522)', 5.63);

check('on-color picks the dark text on a light fill', run('contrast.on-color(#f2f2f2, #181818, #ffffff)') === '#181818');
check('on-color picks the light text on a dark fill', run('contrast.on-color(#202020, #181818, #ffffff)') === '#ffffff');
check('on-color picks the dark text on the orange', run('contrast.on-color(#f26522, #181818, #ffffff)') === '#181818');

// readable-shade: reaches the target against every background, keeps the hue, comes back as whole rgb()
const cases = [
  ['light page and card', '#f26522', ['rgb(210, 210, 210)', 'rgb(250, 250, 250)']],
  ['dark page and card', '#3a71a8', ['rgb(25, 25, 25)', 'rgb(50, 50, 50)']],
  ['one background (trailing comma)', '#56c2e8', ['#3a71a8']],
  ['a light and a dark background', '#808080', ['#ffffff', '#000000']],
  ['the first direction fails, the other works', '#808080', ['#808080', '#ffffff']]
];
for (const [name, color, bgs] of cases) {
  const out = attempt(`contrast.readable-shade(${color}, (${bgs.join(', ')},))`);
  const rgb = parse(out);
  check(`readable-shade, ${name}: whole rgb() form`, rgb !== null, out);
  if (rgb) {
    const lowest = Math.min(...bgs.map((b) => ratio(rgb, b.startsWith('#') ? hex(b) : parse(b))));
    check(`readable-shade, ${name}: reaches 4.5 against every background`, lowest >= 4.5, lowest.toFixed(3));
    if (color !== '#808080') {
      const dh = Math.abs(hue(rgb) - hue(hex(color)));
      check(`readable-shade, ${name}: keeps the hue`, Math.min(dh, 360 - dh) < 2, dh.toFixed(2));
    }
  }
}

// the case above that needs the second direction: lightening from #808080 never reaches 4.5 against
// white, so only the retry (darkening) finds an answer. One-direction code cannot return this.
const retry = attempt('contrast.readable-shade(#808080, (#808080, #ffffff,))');
check('readable-shade tries the other direction when the first one cannot reach', retry === 'rgb(21, 21, 21)', retry);

// it stops at black or white instead of running past them
check('readable-shade stops at black when it cannot reach', run('contrast.readable-shade(#808080, (#ffffff,), 25)') === 'rgb(0, 0, 0)', run('contrast.readable-shade(#808080, (#ffffff,), 25)'));
check('readable-shade stops at white when it cannot reach', run('contrast.readable-shade(#808080, (#000000,), 25)') === 'rgb(255, 255, 255)', run('contrast.readable-shade(#808080, (#000000,), 25)'));
check('readable-shade never writes a lightness past 0 or 100', !/hsl|%/.test(run('contrast.readable-shade(#f26522, (#119922,), 4.5)')));

// Out-of-gamut colours: color.adjust can push a colour past white or black (lightness 115%), and a
// browser paints that as the clipped colour. The maths has to measure what is painted, so luminance
// stays within 0..1 and a ratio within 1..21 whatever Sass hands it.
const clipChannels = (h, s, l) => { // hsl() -> whole-free rgb channels, clipped to 0..255 the way a browser paints it
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => { const k = (n + h / 30) % 12; return 255 * Math.min(Math.max((l / 100) - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)), 0), 1); };
  return [f(0), f(8), f(4)];
};
const pale = 'color.adjust(#e8f4ff, $lightness: 20%)'; // hsl(208.7, 100%, 115.5%): paints as white
check('luminance of an out-of-gamut pale colour is at most 1', +run(`contrast.luminance(${pale})`) <= 1, run(`contrast.luminance(${pale})`));
check('luminance of an out-of-gamut dark colour is at least 0', +run('contrast.luminance(color.adjust(#101820, $lightness: -30%))') >= 0, run('contrast.luminance(color.adjust(#101820, $lightness: -30%))'));
near('an out-of-gamut pale colour against white is 1', `contrast.contrast-ratio(${pale}, #ffffff)`, 1);
check('a contrast ratio stays within 1 and 21', (() => { const v = +run(`contrast.contrast-ratio(${pale}, color.adjust(#101820, $lightness: -30%))`); return v >= 1 && v <= 21; })(), run(`contrast.contrast-ratio(${pale}, color.adjust(#101820, $lightness: -30%))`));
// the nav hover case: text stepped darker against a lightened accent that is really white
for (const accent of ['#f5f0a0', '#ffeeaa', '#e8f4ff']) {
  const bgExpr = `color.adjust(${accent}, $lightness: 20%)`;
  const out = attempt(`contrast.readable-shade(color.adjust(${accent}, $lightness: -20%), (${bgExpr},))`);
  const rgb = parse(out);
  const painted = (() => { const [r, g, b] = hex(accent); const [R, G, B] = [r / 255, g / 255, b / 255]; const mx = Math.max(R, G, B), mn = Math.min(R, G, B); const l = (mx + mn) / 2; const d = mx - mn; const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)); return clipChannels(hue([r, g, b]), s * 100, Math.min(l * 100 + 20, 200)); })();
  const got = rgb ? ratio(rgb, painted) : 0;
  check(`readable-shade against the lightened ${accent} reads 4.5:1 on what is painted`, rgb !== null && got >= 4.5, `${out} ${got.toFixed(3)}`);
}

// loud failures with a plain message
let m = fails('contrast.readable-shade(#808080, (#ffffff, #000000), 5)');
check('a light and a dark background that cannot be met stop the build, naming both', m !== null && m.includes('#808080') && m.includes('light and dark') && m.includes('#fff') && m.includes('#000'), m);
m = fails('contrast.readable-shade(#808080, (transparent,))');
check('a transparent background stops the build', m !== null && m.includes('transparent'), m);
m = fails('contrast.on-color(rgba(0, 0, 0, 0.5))');
check('a semi-transparent fill stops the build', m !== null && m.includes('rgba(0, 0, 0, 0.5)'), m);
m = fails('contrast.readable-shade(rgba(10, 10, 10, 0.5), (#ffffff,))');
check('a semi-transparent colour stops the build', m !== null && m.includes('transparent'), m);
m = fails('contrast.readable-shade(#808080, ())');
check('an empty background list stops the build with a plain message', m !== null && m.includes('at least one background'), m);
m = fails('contrast.readable-shade(var(--p), (#ffffff,))');
check('a var() stops the build', m !== null && m.includes('var(--p)'), m);

// The parts paint the readable colours. Each stylesheet is compiled the way a project builds it
// (mixins injected, as in next.config.js) and read rule by rule, so what is checked is the rule a
// browser gets. The component tests cannot see this: they stub every stylesheet.
const fs = require('fs');
function compileModule (rel) {
  const f = path.join(root, rel);
  return sass.compileString(`@use "mixins.scss" as *;\n${fs.readFileSync(f, 'utf8')}`, {
    url: new URL(`file://${f}`), loadPaths: [path.join(root, 'src', 'styles')], logger: sass.Logger.silent
  }).css;
}
// innermost `selector { declarations }` blocks, in source order
function rules (css) {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m, i) => ({
    i, selectors: m[1].split(',').map((x) => x.trim().replace(/\s+/g, ' ')), body: m[2]
  }));
}
const declared = (body, prop) => { const m = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`).exec(body); return m ? m[1].trim() : null; };
const colorOf = (list, selector) => { const r = list.filter((x) => x.selectors.includes(selector)).pop(); return r ? declared(r.body, 'color') : null; };

const button = rules(compileModule('src/bbbutton/styles.module.scss'));
const text = rules(compileModule('src/bbtext/styles.module.scss'));
const navbar = rules(compileModule('src/bbnavbar/styles.module.scss'));

// Every filled button's label takes the button's own text colour at rest. The label is a BBText with
// a colour class of its own (white unless the caller picks one), so without a rule on the label a
// set --button-*-text-color reached the hover and press states and never the resting label.
// Primary always overrode it; the others do when the caller leaves the label colour unset, at the
// weight of one class, so a caller's own label rule still wins. Black's text has no token, and its
// label is white without a rule.
for (const v of ['primary', 'secondary', 'accent', 'danger', 'success', 'warning', 'info']) {
  const rest = colorOf(button, `.${v}`);
  const label = colorOf(button, v === 'primary' ? `.${v} .container_text *` : `.${v} :where(.container_text_variant) *`);
  check(`the ${v} button's label at rest is its text colour`, rest !== null && label === rest, `${label} vs ${rest}`);
}
// the white and black buttons' labels keep the caller's colour, as before
for (const v of ['white', 'black']) {
  const any = button.find((x) => x.selectors.some((sel) => sel.startsWith(`.${v} `) && sel.includes('container_text_variant')));
  check(`the ${v} button has no resting label rule`, any === undefined, any && any.selectors.join(', '));
}
// the states still win over the resting label: more weight, and later in the file
for (const v of ['secondary', 'accent', 'danger', 'success', 'warning', 'info']) {
  const at = button.find((x) => x.selectors.includes(`.${v} :where(.container_text_variant) *`));
  const states = [':hover', ':focus', ':active'].map((st) => button.find((x) => x.selectors.includes(`.${v}${st} *`)));
  check(`the ${v} button's hover, focus and press labels come after the resting one`,
    at !== undefined && states.every((st) => st !== undefined && st.i > at.i), at && states.map((st) => st && st.i).join(','));
}
// hovered, focused and pressed, the primary, secondary and accent labels read a token of their own
// first; unset, they are what they were: the resting text, and for secondary and accent focused or
// pressed, --grey-light when that is unset too
for (const v of ['primary', 'secondary', 'accent']) {
  const rest = colorOf(button, `.${v}`);
  const focusWas = v === 'primary' ? rest : `var(--button-${v}-text-color, var(--grey-light, #8199c2))`;
  check(`the hovered ${v} button's label reads --button-${v}-hover-text-color first`,
    colorOf(button, `.${v}:hover *`) === `var(--button-${v}-hover-text-color, ${rest})`, colorOf(button, `.${v}:hover *`));
  for (const st of [':focus', ':active']) {
    check(`the ${v} button's label ${st.slice(1)} reads --button-${v}-focus-text-color first`,
      colorOf(button, `.${v}${st} *`) === `var(--button-${v}-focus-text-color, ${focusWas})`, colorOf(button, `.${v}${st} *`));
  }
}
// the inverse buttons' text: a token of its own (it sits on the inverse fill, white unless set), then
// the brand text colour, then the brand colour
for (const [v, was] of [['primary', '#78cdd7'], ['secondary', '#ffc800'], ['accent', '#ff6b6c']]) {
  check(`the inverse ${v} button's text reads --button-inverse-${v}-text-color first`,
    colorOf(button, `.inverse_${v} *`) === `var(--button-inverse-${v}-text-color, var(--text-color-${v}, var(--${v}-color, ${was})))`,
    colorOf(button, `.inverse_${v} *`));
}
// hovered, focused and pressed, the inverse buttons' text reads a token of its own first; unset, it is
// what it was: the dark shade hovered, the resting text focused and pressed
for (const v of ['primary', 'secondary', 'accent']) {
  const focus = button.filter((x) => x.selectors.includes(`.inverse_${v}:focus`)).pop();
  const dark = focus ? declared(focus.body, 'background-color') : null;
  check(`the hovered inverse ${v} button's text reads --button-inverse-${v}-hover-text-color first`,
    colorOf(button, `.inverse_${v}:hover *`) === `var(--button-inverse-${v}-hover-text-color, ${dark})`,
    colorOf(button, `.inverse_${v}:hover *`));
  const hover = button.find((x) => x.selectors.includes(`.inverse_${v}:hover *`));
  for (const st of [':focus', ':active']) {
    const at = button.find((x) => x.selectors.includes(`.inverse_${v}${st} *`));
    check(`the inverse ${v} button's text ${st.slice(1)} reads --button-inverse-${v}-focus-text-color first, after the hovered one`,
      colorOf(button, `.inverse_${v}${st} *`) === `var(--button-inverse-${v}-focus-text-color, ${colorOf(button, `.inverse_${v} *`)})` &&
        at !== undefined && hover !== undefined && at.i > hover.i,
      colorOf(button, `.inverse_${v}${st} *`));
  }
}
// a hovered link or text in a brand colour: a token of its own, then the dark shade it used before
for (const v of ['primary', 'secondary', 'accent']) {
  const was = { primary: '#89130f', secondary: '#0f1a89', accent: '#b89e00' }[v];
  check(`hovered ${v} text reads --text-color-${v}-hover first`,
    colorOf(text, `.${v}.hover:hover`) === `var(--text-color-${v}-hover, var(--${v}-dark-color, ${was}))`, colorOf(text, `.${v}.hover:hover`));
}
// the navbar title, when the caller leaves its colour unset: --navbar-title-color, then exactly what
// BBText's primary paints (so a project that sets nothing sees no change)
check('the navbar title reads --navbar-title-color first, then the primary text colour',
  colorOf(navbar, '.brand .textTitleDefault') === `var(--navbar-title-color, ${colorOf(text, '.primary')})`,
  `${colorOf(navbar, '.brand .textTitleDefault')} vs ${colorOf(text, '.primary')}`);

// BBToast: words and icons take --toast-text-color on --toast-background-color. Unset, those are the
// body text and card background. Checked here for the library's own defaults and for the template's
// light and dark pairs (client/styles/globals.scss: text rgb(24, 24, 24) on #ffffff; text on dark
// rgb(255, 255, 255) on the dark card rgb(50, 50, 50)); a project sets its own pair in its theme blocks.
const toast = rules(compileModule('src/bbtoast/styles.module.scss'));
const firstOf = (sel, prop) => declared(toast.find((x) => x.selectors.includes(sel)).body, prop); // the first rule, not the reduced-motion copy after it
const toastText = firstOf('.container', 'color');
check('the toast reads --toast-text-color on --toast-background-color, falling back to the body text and card',
  toastText === 'var(--toast-text-color, var(--text-color-default, #000000))' &&
    firstOf('.container', 'background-color') === 'var(--toast-background-color, var(--card-background-default-color, #ffffff))',
  toastText);
check('the toast message, title, icon and close button take the toast text colour',
  ['.container .content > *', '.icon', '.container .dismiss span', '.container .dismiss svg'].every((sel) => firstOf(sel, 'color') === toastText),
  ['.container .content > *', '.icon', '.container .dismiss span', '.container .dismiss svg'].map((sel) => firstOf(sel, 'color')).join(' | '));
for (const [name, fg, bg] of [
  ['the library defaults (#000000 on #ffffff)', '#000000', '#ffffff'],
  ['the template, light (rgb(24, 24, 24) on #ffffff)', 'rgb(24, 24, 24)', '#ffffff'],
  ['the template, dark (#ffffff on rgb(50, 50, 50))', '#ffffff', 'rgb(50, 50, 50)']
]) {
  const [f, b] = [fg, bg].map((c) => (c.startsWith('#') ? hex(c) : parse(c)));
  check(`toast text on the toast background, ${name}, reaches 4.5`, ratio(f, b) >= 4.5, ratio(f, b).toFixed(2));
  near(`the partial measures it the same: ${name}`, `contrast.contrast-ratio(${fg}, ${bg})`, ratio(f, b));
}
// the empty state's words are BBText on the page, and its icon takes the body text colour: the same pair
const empty = rules(compileModule('src/bbempty_state/styles.module.scss'));
check('the empty state icon takes the body text colour', colorOf(empty, '.icon') === 'var(--text-color-default, #000000)', colorOf(empty, '.icon'));
// the skeleton paints no words (its label is hidden text and its shapes are aria-hidden, so there is no text pair);
// its shape is 12% of the text colour over whatever is behind it (a tint of the text colour, not a fixed black)
const skeleton = rules(compileModule('src/bbskeleton/styles.module.scss'));
check('the skeleton label is hidden, not coloured', colorOf(skeleton, '.hidden_label') === null);
const skeletonColor = declared(skeleton.find((x) => x.selectors.includes('.shape')).body, 'background-color');
check('the skeleton shape is 12% of the text colour, so it follows the theme',
  skeletonColor === 'var(--skeleton-color, color-mix(in srgb, var(--text-color-default, #000000) 12%, transparent))', skeletonColor);
// The shape is decorative, so it needs to be visibly different from its surface, not 3:1 (the library's
// non-text bar, the focus ring's, would need a heavy block). 🤖 proposed by Claude, 2026-12-04: a ratio of at least 1.2
// between the shape and the surface under it. Measured for the library defaults and the template's light and dark pages and cards.
const SKELETON_MIN = 1.2;
const mix = (fg, bg, a) => fg.map((c, i) => c * a + bg[i] * (1 - a));
for (const [name, text, surface] of [
  ['the library defaults (#000000 text on #ffffff)', '#000000', '#ffffff'],
  ['the template, light page (rgb(24, 24, 24) on #ffffff)', 'rgb(24, 24, 24)', '#ffffff'],
  ['the template, light card (rgb(24, 24, 24) on rgb(250, 250, 250))', 'rgb(24, 24, 24)', 'rgb(250, 250, 250)'],
  ['the template, dark page (#ffffff on rgb(25, 25, 25))', '#ffffff', 'rgb(25, 25, 25)'],
  ['the template, dark card (#ffffff on rgb(50, 50, 50))', '#ffffff', 'rgb(50, 50, 50)']
]) {
  const [t, s] = [text, surface].map((c) => (c.startsWith('#') ? hex(c) : parse(c)));
  const r = ratio(mix(t, s, 0.12), s);
  check(`the skeleton shape differs from the surface by at least ${SKELETON_MIN}, ${name}`, r >= SKELETON_MIN, r.toFixed(2));
}

// The keyboard focus ring against what it is drawn next to. WCAG 2.2 (1.4.11) wants the indicator at 3:1
// against the colours beside it. The ring is two colours: the outline (--bb-focus-ring-color, the text colour)
// and, on a BBNavbarItem link, a halo band (--bb-focus-ring-halo-color, the page colour; a box-shadow) that
// fills the gap inside the outline and runs one ring-width outside it. The outline then always sits beside a
// colour it contrasts with, and the halo reads where the outline cannot (the light active pill). The Cypress
// component run stubs every stylesheet, so the ring is read here from the compiled CSS, with each var()
// resolved against the colours a theme sets. Themes: the template's (client/styles/globals.scss: the ring
// takes the text colour; --bg-color is the page; the navbar bar is rgb(54, 54, 54) in dark and the primary
// #3a71a8 in light; the active pill is the primary lightened 45% = rgb(214, 228, 241) in both) and the
// library's own defaults.
const resolveVars = (value, vars) => {
  const m = /var\((--[\w-]+)\s*(?:,\s*([\s\S]*))?\)\s*$/.exec(value.trim());
  if (!m) return value.trim();
  return resolveVars(vars[m[1]] !== undefined ? vars[m[1]] : (m[2] || ''), vars);
};
const colorValue = (s) => (s.startsWith('#') ? hex(s) : (/^rgb\((\d+), (\d+), (\d+)\)$/.exec(s.trim()) || []).slice(1).map(Number));
const splitTop = (s) => { const out = []; let depth = 0; let cur = ''; for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ' ' && depth === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.filter(Boolean); };
const ringOutline = (list, selector) => { // the outline's colour expression and the ring's inner band, if any
  const rs = list.filter((x) => x.selectors.includes(selector));
  const outline = rs.map((x) => declared(x.body, 'outline')).filter(Boolean).pop();
  const shadow = rs.map((x) => declared(x.body, 'box-shadow')).filter((v) => v && v !== 'none').pop();
  return { outer: outline ? outline.replace(/^var\([^)]*\) solid /, '') : null, inner: shadow ? splitTop(shadow).slice(4).join(' ') : null };
};
const RING_THEMES = {
  'template, light': { '--bb-focus-ring-color': 'var(--text-color-default)', '--text-color-default': 'rgb(24, 24, 24)', '--bg-color': 'rgb(245, 246, 248)' },
  'template, dark': { '--bb-focus-ring-color': 'var(--text-color-default)', '--text-color-default': 'rgb(255, 255, 255)', '--bg-color': 'rgb(25, 25, 25)' }
};
// The surfaces are hard-coded copies, not read from the compiled CSS, so they drift if their source changes. The
// template's come from client/styles/globals.scss (page, card, bar, and the primary the pill is lightened from).
// The library defaults are the Sass fallbacks: page and card #ffffff (no --bg-color), bar --navbar-background-color
// #dddddd (src/bbnavbar/styles.module.scss), pill --bg-dark-color #1c1c1c (src/bbnavbar_item/styles.module.scss).
const SURFACES = {
  'template, light': { page: 'rgb(245, 246, 248)', card: 'rgb(250, 250, 250)', bar: '#3a71a8', pill: 'rgb(214, 228, 241)' },
  'template, dark': { page: 'rgb(25, 25, 25)', card: 'rgb(50, 50, 50)', bar: 'rgb(54, 54, 54)', pill: 'rgb(214, 228, 241)' },
  'library defaults': { page: '#ffffff', card: '#ffffff', bar: '#dddddd', pill: '#1c1c1c' }
};
const ringLink = rules(compileModule('src/bblink/styles.module.scss'));
const ringItem = rules(compileModule('src/bbnavbar_item/styles.module.scss'));
const ringButton = rules(compileModule('src/bbbutton/styles.module.scss'));
const ringFields = rules(compileModule('src/form_components/styles.module.scss'));
const FLOOR = 3; // WCAG 2.2 non-text contrast
for (const theme of Object.keys(SURFACES)) {
  const vars = RING_THEMES[theme] || {}; const s = SURFACES[theme]; // no theme vars: the library's own fallbacks
  const link = ringOutline(ringLink, '.no_underline:focus-visible');
  const item = ringOutline(ringItem, '.navbarItemBase a:focus-visible');
  const ring = colorValue(resolveVars(link.outer, vars));
  // with no halo, the outline is the only colour beside whatever lies under it
  const halo = item.inner ? colorValue(resolveVars(item.inner, vars)) : ring;
  check(`navbar link ring, ${theme}: has a halo band as well as the outline`, item.inner !== null, item.inner);
  check(`navbar link ring, ${theme}: the outline contrasts with its halo by ${FLOOR}:1`, ratio(ring, halo) >= FLOOR, ratio(ring, halo).toFixed(2));
  // one band always reads against each colour the ring can lie across: the bar, the active pill, the page
  for (const surface of ['bar', 'pill', 'page']) {
    const best = Math.max(ratio(ring, colorValue(s[surface])), ratio(halo, colorValue(s[surface])));
    // the one known shortfall: the default ring colour on the library's default #dddddd bar is 2.71, named in the
    // README beside the other coloured surfaces; it is asserted to stay at that number, not hidden
    if (theme === 'library defaults' && surface === 'bar') {
      check(`navbar link ring, ${theme}: against the bar it is the documented 2.71 (below ${FLOOR}:1, see the README)`, best.toFixed(2) === '2.71', best.toFixed(2), 'known');
      continue;
    }
    check(`navbar link ring, ${theme}: a band reaches ${FLOOR}:1 against the ${surface}`, best >= FLOOR, best.toFixed(2));
  }
}
// the shared ring is unchanged where it already passed: a default button and a form field on the page and on a card
for (const theme of Object.keys(SURFACES)) {
  const vars = theme === 'library defaults' ? {} : RING_THEMES[theme]; const s = SURFACES[theme];
  for (const [name, list, sel] of [['BBLink', ringLink, '.no_underline:focus-visible'], ['BBButton', ringButton, '.base:focus-visible'], ['form field', ringFields, '.form_control:focus-visible']]) {
    const r = ringOutline(list, sel);
    check(`${name} ring has one outline and no second band (unchanged), ${theme}`, r.outer !== null && r.inner === null, `${r.outer} / ${r.inner}`);
    if (r.outer === null) continue;
    const c = colorValue(resolveVars(r.outer, vars));
    for (const surface of ['page', 'card']) {
      const v = ratio(c, colorValue(s[surface]));
      check(`${name} ring against the ${surface}, ${theme}, reaches ${FLOOR}:1`, v >= FLOOR, v.toFixed(2));
    }
  }
}

// the README lists every one of these tokens
const readmeText = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const documented = ['--bb-focus-ring-halo-color', '--toast-background-color', '--toast-text-color', '--skeleton-color', '--skeleton-highlight-color', '--navbar-title-color', '--button-inverse-primary-text-color', '--button-inverse-secondary-text-color',
  '--button-inverse-accent-text-color', '--text-color-primary-hover', '--text-color-secondary-hover', '--text-color-accent-hover',
  ...['primary', 'secondary', 'accent'].flatMap((v) => [`--button-inverse-${v}-hover-text-color`, `--button-inverse-${v}-focus-text-color`,
    `--button-${v}-hover-text-color`, `--button-${v}-focus-text-color`])];
const undocumented = documented.filter((t) => !readmeText.includes(`${t}:`));
check('the README documents the title, button state, hover text, toast, skeleton and ring tokens', undocumented.length === 0, undocumented.join(', '));

if (failures > 0) {
  console.error(`${failures} contrast check(s) failed (sass ${sass.info.split('\t')[1]})`);
  process.exit(1);
}
console.log(`contrast partial ok (sass ${sass.info.split('\t')[1]})`);
