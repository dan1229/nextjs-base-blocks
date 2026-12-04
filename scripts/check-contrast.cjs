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

function check (name, ok, got) {
  if (!ok) {
    failures += 1;
    console.error(`FAIL ${name}${got === undefined ? '' : ` (got ${got})`}`);
  } else {
    console.log(`ok   ${name}`);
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

if (failures > 0) {
  console.error(`${failures} contrast check(s) failed (sass ${sass.info.split('\t')[1]})`);
  process.exit(1);
}
console.log(`contrast partial ok (sass ${sass.info.split('\t')[1]})`);
