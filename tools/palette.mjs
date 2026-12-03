// Generates the base color scales (OKLCH -> hex) and checks WCAG contrast
// for every design-token pairing in light and dark mode.
//
// Direction: "calm structured, warm" — one main color (amber), warm-tinted
// greys, ink as the second chart color, green/red as system colors.
//
// Run:  node tools/palette.mjs            -> prints markdown tables
//       node tools/palette.mjs --write    -> also writes design/tokens.md

import { writeFileSync, mkdirSync } from 'node:fs';

// ---------- color math ----------
function oklchToLinearRgb(L, C, h) {
  const hr = (h * Math.PI) / 180;
  const a = C * Math.cos(hr), b = C * Math.sin(hr);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);
function oklch(L, C, h) {
  // reduce chroma until the color fits in sRGB, so hex and oklch match
  let c = C, rgb = oklchToLinearRgb(L, c, h);
  while (!inGamut(rgb) && c > 0) { c -= 0.002; rgb = oklchToLinearRgb(L, c, h); }
  const enc = (v) => {
    v = Math.min(1, Math.max(0, v));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  };
  const hex = '#' + rgb.map((v) => Math.round(enc(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  return { hex, css: `oklch(${(L * 100).toFixed(1)}% ${Math.max(c, 0).toFixed(3)} ${h})` };
}
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// ---------- base tokens ----------
const HUE = { amber: 72, green: 150, red: 27 };
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const L = { 50: 0.975, 100: 0.945, 200: 0.9, 300: 0.83, 400: 0.77, 500: 0.66, 600: 0.55, 700: 0.46, 800: 0.37, 900: 0.29, 950: 0.22 };
const chromaCurve = { 50: 0.2, 100: 0.35, 200: 0.55, 300: 0.8, 400: 0.95, 500: 1, 600: 0.95, 700: 0.85, 800: 0.7, 900: 0.55, 950: 0.4 };

const base = {};
// Warm greys: a little of the amber hue in every grey (checklist).
// The lightest steps get slightly more chroma so the page reads as "paper".
const greyChroma = (s) => (s <= 100 ? 0.014 : s >= 950 ? 0.008 : 0.01);
base.grey = {
  0: oklch(1, 0, 0),
  ...Object.fromEntries(steps.map((s) => [s, oklch(L[s], greyChroma(s), HUE.amber)])),
  1000: oklch(0.17, 0.008, HUE.amber),
};
for (const [name, peak] of [['amber', 0.17], ['green', 0.15], ['red', 0.19]]) {
  base[name] = Object.fromEntries(steps.map((s) => [s, oklch(L[s], peak * chromaCurve[s], HUE[name])]));
}

// ---------- design tokens: [light, dark] -> "scale.step" ----------
// Amber is a light color: fills carry dark text (text.on-brand), and anything
// that must reach 3:1 against the background (focus ring, chart line, active
// indicator) uses the deeper border.brand step instead of the fill.
const t = {
  'color.bg.app':             ['grey.50',   'grey.1000'],
  'color.bg.surface':         ['grey.0',    'grey.950'],
  'color.bg.surface-sunken':  ['grey.100',  'grey.900'],
  'color.bg.hover':           ['grey.100',  'grey.900'],
  'color.bg.selected':        ['amber.100', 'amber.900'],
  'color.bg.brand':           ['amber.300', 'amber.400'],
  'color.bg.brand-hover':     ['amber.400', 'amber.300'],
  'color.bg.inverse':         ['grey.900',  'grey.50'],
  'color.bg.success-subtle':  ['green.100', 'green.900'],
  'color.bg.danger-subtle':   ['red.100',   'red.900'],
  'color.text.default':       ['grey.900',  'grey.50'],
  'color.text.subtle':        ['grey.700',  'grey.400'],
  'color.text.on-brand':      ['grey.950',  'grey.1000'],
  'color.text.inverse':       ['grey.0',    'grey.1000'],
  'color.text.brand':         ['amber.700', 'amber.300'],
  'color.text.success':       ['green.700', 'green.300'],
  'color.text.danger':        ['red.700',   'red.300'],
  'color.border.default':     ['grey.200',  'grey.800'],
  'color.border.strong':      ['grey.600',  'grey.500'],
  'color.border.brand':       ['amber.600', 'amber.400'],
  'color.border.focus':       ['amber.700', 'amber.300'],
  'color.icon.default':       ['grey.700',  'grey.300'],
  'color.icon.subtle':        ['grey.600',  'grey.500'],
  'color.chart.1':            ['amber.600', 'amber.400'],
  'color.chart.2':            ['grey.800',  'grey.200'],
  'color.chart.track':        ['grey.100',  'grey.900'],
  // heatmap levels 1-4 (level 0 = chart.track). Always paired with a text
  // alternative (tooltip + hidden table), so only level 4 needs 3:1.
  'color.chart.heat-1':       ['amber.100', 'amber.900'],
  'color.chart.heat-2':       ['amber.200', 'amber.800'],
  'color.chart.heat-3':       ['amber.400', 'amber.600'],
  'color.chart.heat-4':       ['amber.600', 'amber.400'],
};
const get = (ref) => { const [s, k] = ref.split('.'); return base[s][k].hex; };

// pairs to check: [foreground, background, minimum]
const T45 = 4.5, UI = 3;
const checks = [
  ['color.text.default', 'color.bg.surface', T45],
  ['color.text.default', 'color.bg.app', T45],
  ['color.text.default', 'color.bg.selected', T45],
  ['color.text.subtle', 'color.bg.surface', T45],
  ['color.text.subtle', 'color.bg.app', T45],
  ['color.text.subtle', 'color.bg.surface-sunken', T45],
  ['color.text.subtle', 'color.bg.selected', T45],
  ['color.text.brand', 'color.bg.surface', T45],
  ['color.text.brand', 'color.bg.app', T45],
  ['color.text.brand', 'color.bg.selected', T45],
  ['color.text.on-brand', 'color.bg.brand', T45],
  ['color.text.on-brand', 'color.bg.brand-hover', T45],
  ['color.text.inverse', 'color.bg.inverse', T45],
  ['color.text.success', 'color.bg.success-subtle', T45],
  ['color.text.success', 'color.bg.surface', T45],
  ['color.text.danger', 'color.bg.danger-subtle', T45],
  ['color.text.danger', 'color.bg.surface', T45],
  ['color.border.strong', 'color.bg.surface', UI],
  ['color.border.strong', 'color.bg.app', UI],
  ['color.border.brand', 'color.bg.surface', UI],
  ['color.border.brand', 'color.bg.app', UI],
  ['color.border.focus', 'color.bg.surface', UI],
  ['color.border.focus', 'color.bg.app', UI],
  // focus ring is drawn with a 2px offset, so it always sits on a background, never on the button
  ['color.border.focus', 'color.bg.surface-sunken', UI],
  ['color.border.focus', 'color.bg.selected', UI],
  ['color.icon.default', 'color.bg.surface', UI],
  ['color.icon.subtle', 'color.bg.surface', UI],
  ['color.chart.1', 'color.bg.surface', UI],
  ['color.chart.2', 'color.bg.surface', UI],
  // chart.1 and chart.2 never touch: segments are separated by a 2px gap in the surface color
  ['color.chart.1', 'color.bg.app', UI],
  ['color.chart.2', 'color.bg.app', UI],
  ['color.text.subtle', 'color.bg.hover', T45],
  ['color.border.strong', 'color.bg.surface-sunken', UI],
  ['color.bg.inverse', 'color.bg.surface', UI],
  ['color.chart.heat-4', 'color.bg.surface', UI],
];

let out = '## Base tokens (Figma collection "Base", 1 mode)\n\n| variable | hex | oklch (for CSS) |\n|---|---|---|\n';
for (const [scale, vals] of Object.entries(base))
  for (const [k, v] of Object.entries(vals)) out += `| ${scale}/${k} | ${v.hex} | ${v.css} |\n`;
out += '\n## Design tokens (Figma collection "Tokens", modes Light + Dark — every value is an alias)\n\n| variable | Light → alias | Dark → alias |\n|---|---|---|\n';
for (const [k, [l, d]] of Object.entries(t))
  out += `| ${k.replaceAll('.', '/')} | ${l.replace('.', '/')} (${get(l)}) | ${d.replace('.', '/')} (${get(d)}) |\n`;
out += '\n## Contrast checks (WCAG AA: text 4.5:1, UI and charts 3:1)\n\n| foreground | background | min | light | dark |\n|---|---|---|---|---|\n';
let fails = 0;
for (const [fg, bg, min] of checks) {
  const r = [0, 1].map((m) => contrast(get(t[fg][m]), get(t[bg][m])));
  const fmt = (x) => `${x.toFixed(2)}${x >= min ? ' ✓' : ' ✗'}`;
  if (r.some((x) => x < min)) fails++;
  out += `| ${fg} | ${bg} | ${min}:1 | ${fmt(r[0])} | ${fmt(r[1])} |\n`;
}
out += `\n${fails === 0 ? 'All checks pass.' : fails + ' check(s) fail.'}\n`;
console.log(out);
if (process.argv.includes('--write')) {
  mkdirSync('design', { recursive: true });
  writeFileSync('design/tokens.md', '# Color tokens\n\nGenerated by `node tools/palette.mjs --write`. Do not edit by hand; change the script and re-run.\n\n' + out);
  // machine-readable copy (used to build the Figma variables and the CSS)
  const json = {
    base: Object.fromEntries(Object.entries(base).map(([s, v]) => [s, Object.fromEntries(Object.entries(v).map(([k, c]) => [k, c]))])),
    tokens: Object.fromEntries(Object.entries(t).map(([k, [l, d]]) => [k, { light: l, dark: d }])),
  };
  writeFileSync('design/tokens.json', JSON.stringify(json, null, 2));
  mkdirSync('src/styles', { recursive: true });
  writeFileSync('src/styles/tokens.css', buildCss());
}

// ---------- CSS output (src/styles/tokens.css) ----------
// The same two layers and the same names as the Figma variables (their "code syntax"),
// so a token in Figma and in CSS is always the same thing.
function buildCss() {
  const rem = (px) => `${+(px / 16).toFixed(4)}rem`; // px -> rem, so everything scales with the user's font size
  const cssName = (ref) => `--base-${ref.replace('.', '-')}`; // "grey.50" -> "--base-grey-50"
  let css = `/* GENERATED by "npm run tokens" (tools/palette.mjs). Do not edit by hand:
   change the script and run it again, so the contrast checks stay valid. */

/* Layer "tokens" sits low in the cascade order (see src/styles/index.css),
   so any component rule can use these variables without specificity fights. */
@layer tokens {
  /* ---------- 1. Base tokens (primitives) ----------
     Raw colors in oklch: L = lightness, C = chroma (colorfulness), H = hue angle.
     oklch is perceptually even, so every step of a scale looks equally far from the next.
     Components never use these directly; only the design tokens below do. */
  :root {\n`;
  for (const [scale, vals] of Object.entries(base)) {
    css += `\n    /* ${scale} */\n`;
    for (const [k, v] of Object.entries(vals)) css += `    --base-${scale}-${k}: ${v.css}; /* ${v.hex} */\n`;
  }
  css += `  }

  /* ---------- 2. Design tokens (semantic) ----------
     Each one points to a base token and says what it is FOR (background, text, border...).
     light-dark(a, b) picks a in light mode and b in dark mode. Which mode applies comes
     from "color-scheme": "light dark" follows the operating system setting. */
  :root {
    color-scheme: light dark;
\n`;
  for (const [k, [l, d]] of Object.entries(t)) {
    css += `    --${k.replaceAll('.', '-')}: light-dark(var(${cssName(l)}), var(${cssName(d)}));\n`;
  }
  css += `
    /* ---------- 3. Dimension tokens (same in both modes) ----------
       In rem, not px, so spacing grows along when the user picks a bigger font size.
       The space scale follows a 4 px grid (the baseline grid of the design). */
${[[ '050', 2], ['100', 4], ['150', 6], ['200', 8], ['300', 12], ['400', 16], ['500', 20], ['600', 24], ['800', 32], ['1000', 40], ['1200', 48]]
    .map(([n, px]) => `    --space-${n}: ${rem(px)}; /* ${px}px */`).join('\n')}

    --radius-small: ${rem(4)};   /* badges */
    --radius-medium: ${rem(8)};  /* buttons, inputs */
    --radius-large: ${rem(12)};  /* cards */
    --radius-full: 999px;     /* pills and circles: any big value makes the ends fully round */

    /* Border widths stay in px: a hairline should stay a hairline when text gets bigger. */
    --border-width-default: 1px;
    --border-width-focus: 2px;
    --border-width-indicator: 3px; /* the bar next to the active nav item */

    --size-icon-small: ${rem(20)};
    --size-icon-medium: ${rem(24)};

    /* ---------- 4. Typography tokens ----------
       Modular scale with ratio 1.125: every size is 16px x 1.125^n, rounded. */
    --font-family: "Onest Variable", "Onest", system-ui, sans-serif;
${[['caption', 13], ['small', 14], ['body', 16], ['heading-s', 18], ['heading-m', 20], ['heading-l', 26], ['heading-xl', 32], ['display', 41]]
    .map(([n, px]) => `    --font-size-${n}: ${rem(px)}; /* ${px}px */`).join('\n')}
    /* Line heights are multiples of 4px, so text sits on the baseline grid. */
${[20, 24, 28, 32, 40, 48].map((px) => `    --line-height-${px}: ${rem(px)};`).join('\n')}
    --font-weight-regular: 400;
    --font-weight-medium: 500;
    --font-weight-semibold: 600;

    /* Text styles: the same 11 styles as in Figma, as "font" shorthand values
       (weight size/line-height family). Use them as: font: var(--text-heading-m); */
${[['display', 'semibold', 'display', 48], ['heading-xl', 'semibold', 'heading-xl', 40], ['heading-l', 'semibold', 'heading-l', 32], ['heading-m', 'semibold', 'heading-m', 28], ['heading-s', 'semibold', 'heading-s', 24], ['body-default', 'regular', 'body', 24], ['body-strong', 'semibold', 'body', 24], ['body-small', 'regular', 'small', 20], ['label-default', 'medium', 'small', 20], ['label-strong', 'semibold', 'small', 20], ['caption', 'medium', 'caption', 20]]
    .map(([n, w, s, lh]) => `    --text-${n}: var(--font-weight-${w}) var(--font-size-${s})/var(--line-height-${lh}) var(--font-family);`).join('\n')}

    /* ---------- 5. Motion tokens ---------- */
    --duration-fast: 120ms;   /* hover, small color changes */
    --duration-medium: 200ms; /* checkbox, chips */
    --duration-slow: 320ms;   /* layout changes, view transitions */
    --easing-standard: cubic-bezier(0.2, 0, 0, 1);   /* smooth start and soft landing */
    --easing-emphasized: cubic-bezier(0.3, 0, 0, 1.2); /* overshoots a tiny bit: feels "springy" */

    /* Elevation: only the expanded course card is lifted; everything else uses borders. */
    --elevation-raised: 0 1px 2px oklch(0% 0 0 / 0.06), 0 8px 24px oklch(0% 0 0 / 0.08);
  }
}
`;
  return css;
}
