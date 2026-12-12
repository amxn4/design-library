// Radio group: the pure core. Runs in Node.
//
// The native <fieldset> and its radios do the work: one choice per name,
// arrow keys, required, submitting. This file holds the geometry the warm
// and playful skins draw over each native circle, on a 20 × 20 grid.

import { rng } from '../../engine/src/rng.js';
import { makeNoise } from '../../engine/src/noise.js';

/** The component adds no words of its own: the legend and labels are the builder's. */
export const STRINGS = {};

const f = v => +v.toFixed(2);

/**
 * A ring drawn by hand: a circle whose radius wavers with seeded noise,
 * started at a seeded angle and carried a little past where it began. The
 * overrun sits `spread` units outside the start, so the overlap shows. With
 * `squash` below 1 and a `tilt` in degrees it is the leaning oval a pen makes
 * round an answer.
 * @returns {{ d: string, length: number, points: number[][] }}
 */
export function handRing(seed, { r = 7.6, wobble = 0.45, overlap = 0.12, cx = 10, cy = 10, spread = 0.25, squash = 1, tilt = 0 } = {}) {
  const R = rng(`radio-ring:${seed}`);
  const noise = makeNoise(`radio-ring:${seed}`);
  const start = R.range(0, Math.PI * 2);
  const turns = 1 + overlap;
  const n = Math.round(48 * turns);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = start + t * turns * Math.PI * 2;
    const rr = r + noise(t * 3.2, 1.7) * wobble * 1.6 + spread * Math.max(0, Math.min(1, (t * turns - 0.85) / 0.3));
    const x = Math.cos(a) * rr / Math.sqrt(squash), y = Math.sin(a) * rr * Math.sqrt(squash), k = (tilt * Math.PI) / 180;
    pts.push([cx + x * Math.cos(k) - y * Math.sin(k), cy + x * Math.sin(k) + y * Math.cos(k)]);
  }
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { d: `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`, length: f(len), points: pts };
}

/** An ink dot: a round blot, a little uneven at the edge. */
export function inkDot(seed, r = 3.6) {
  const noise = makeNoise(`radio-dot:${seed}`);
  const pts = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2, rr = r * (1 + noise(i * 0.4, 5.3) * 0.12);
    pts.push([10 + Math.cos(a) * rr, 10 + Math.sin(a) * rr]);
  }
  return `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
}

/**
 * The kolam dot: the pulli at the centre, and four round petal loops drawn
 * round it the way a kolam line loops round a dot. Together they fill the
 * radio's circle as a four-petalled flower, with a notch between each pair of
 * petals, so it reads as a flower at 20 px from arm's length. Each petal
 * starts and ends at the centre; the pulli is left as a hole of paper.
 */
export const KOLAM = {
  dot: { cx: 10, cy: 10, r: 1.7 },
  petals: [0, 90, 180, 270].map(deg => {
    const a = (deg * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const at = (u, n) => `${f(10 + ux * u + nx * n)} ${f(10 + uy * u + ny * n)}`;
    return `M10 10C${at(1.1, 5)} ${at(9, 3.9)} ${at(8.4, 0)}C${at(9, -3.9)} ${at(1.1, -5)} 10 10`;
  }),
};

/**
 * How the choice arrives, by component motion. `ring`: the inked ring drawn
 * round the chosen radio (warm); `bloom`: the kolam petals opening (playful).
 */
export function arrival(motion, kind) {
  if (motion === 'still' || motion === 'state') return null;
  if (kind === 'ring') return { timing: { duration: 280, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)' } };
  return {
    frames: [{ transform: 'scale(0.2) rotate(-45deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(6deg)', opacity: 1, offset: 0.65 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }],
    timing: { duration: 320, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' },
  };
}

// Selectors that single out one answer: by place (first, last, nth), by sibling order, or by what the
// answer is called (value, id, name, lang). A pill look must have none of them in its own rules.
const SINGLES_OUT = /:(?:first|last|only)-(?:child|of-type)|:nth-|\[\s*(?:value|id|for|name|lang|class)\b|[+~]/;

/**
 * The selectors in `css` that mention `scope` (the pill look by default) and single out one answer, so
 * that one option could be dressed better than another. Pure: give it a stylesheet's text, get back
 * the offending selectors (empty when every answer is styled by the same rules).
 */
export function biasedSelectors(css, scope = 'look="pill"') {
  const out = [];
  const bare = String(css).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of bare.matchAll(/([^{}]+)\{/g)) {
    const sel = m[1].trim();
    if (sel.startsWith('@') || !sel.includes(scope)) continue;
    if (SINGLES_OUT.test(sel)) out.push(sel);
  }
  return out;
}
/* <sg-radio-group>. Without JavaScript, and in the quiet register, these are
   the native radios as hairline circles with a crisp dot, drawn with CSS only.
   Warm and playful lay an aria-hidden drawing over each circle; the native
   radios stay underneath and keep the arrow keys. In forced-colours mode the
   native radios come back, in the system's colours. */

sg-radio-group[hidden] { display: none; } /* our display rule would otherwise beat the browser's [hidden] */

sg-radio-group {
  display: block;
  color: var(--sg-text, CanvasText);
  font: var(--sg-step-0, 1rem) / var(--sg-leading-body, 1.5) var(--sg-font-body, system-ui, sans-serif);
}
sg-radio-group > fieldset {
  display: grid;
  gap: var(--sg-space-2, 0.5rem);
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}
sg-radio-group > fieldset > legend {
  padding: 0;
  margin-bottom: var(--sg-space-2, 0.5rem);
  font-weight: var(--sg-weight-medium, 500);
}
sg-radio-group[orientation="row"] > fieldset {
  display: flex;
  flex-wrap: wrap;
  column-gap: var(--sg-space-4, 1.5rem);
}
sg-radio-group[orientation="row"] > fieldset > legend { flex-basis: 100%; }

/* Each circle sits in column one of its label, level with the first line of the words. */
sg-radio-group label:has(> input[type="radio"]) {
  display: inline-grid;
  grid-template-columns: 1.15em minmax(0, 1fr);
  column-gap: 0.6em;
  align-items: start;
  cursor: pointer;
}
sg-radio-group input[type="radio"],
sg-radio-group .sg-radio-art { grid-area: 1 / 1; }

sg-radio-group input[type="radio"] {
  appearance: none;
  box-sizing: border-box;
  display: grid;
  place-content: center;
  width: 1.15em;
  height: 1.15em;
  margin: calc((1lh - 1.15em) / 2) 0 0;
  font: inherit;
  border: var(--sg-stroke, 1.5px) solid var(--sg-rule-strong, CanvasText);
  border-radius: 50%;
  background: var(--sg-surface-raised, Canvas);
  cursor: pointer;
}
sg-radio-group input[type="radio"]::before {
  content: "";
  width: 0.5em;
  height: 0.5em;
  border-radius: 50%;
  background: var(--sg-accent-text, CanvasText);
  transform: scale(0);
  transition: transform var(--sg-dur-quick, 120ms) var(--sg-ease-out, ease-out);
}
sg-radio-group input[type="radio"]:checked::before { transform: scale(1); }
sg-radio-group input[type="radio"]:checked { border-color: var(--sg-accent-text, CanvasText); }
sg-radio-group input[type="radio"]:focus-visible {
  outline: var(--sg-focus-width, 2px) solid var(--sg-focus, Highlight);
  outline-offset: var(--sg-focus-offset, 2px);
}
sg-radio-group input[type="radio"]:user-invalid { border-color: var(--sg-danger, CanvasText); }
sg-radio-group label:has(input:disabled) { color: var(--sg-text-soft, GrayText); cursor: not-allowed; }
sg-radio-group input[type="radio"]:disabled { border-style: dashed; background: var(--sg-surface-sunk, Canvas); cursor: not-allowed; }

/* ── warm and playful: the drawing replaces the look, not the control ─── */

sg-radio-group .sg-radio-art {
  width: 1.15em;
  height: 1.15em;
  margin-top: calc((1lh - 1.15em) / 2);
  overflow: visible;
  pointer-events: none;
}
sg-radio-group:is([data-skin="warm"], [data-skin="playful"]) input[type="radio"] {
  border-color: transparent;
  background: transparent;
}
sg-radio-group:is([data-skin="warm"], [data-skin="playful"]) input[type="radio"]::before { visibility: hidden; }

sg-radio-group .sg-radio-pencil { fill: none; stroke: var(--sg-text-soft, CanvasText); stroke-width: 1.3; stroke-linecap: round; }
sg-radio-group .sg-radio-ink { fill: none; stroke: var(--sg-accent-text, CanvasText); stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
sg-radio-group .sg-radio-dot { fill: var(--sg-accent-text, CanvasText); }
sg-radio-group input:user-invalid ~ .sg-radio-art .sg-radio-pencil { stroke: var(--sg-danger, CanvasText); }
sg-radio-group input:disabled ~ .sg-radio-art .sg-radio-pencil { stroke-dasharray: 1.6 1.6; }

/* playful: an inked circle, and for the chosen one a kolam flower in its place:
   four round petals in ink with notches between, and the pulli left as paper. */
sg-radio-group .sg-radio-ring { fill: none; stroke: var(--sg-accent-text, CanvasText); stroke-width: 1.9; stroke-linecap: round; }
sg-radio-group input:user-invalid ~ .sg-radio-art .sg-radio-ring { stroke: var(--sg-danger, CanvasText); }
sg-radio-group input:disabled ~ .sg-radio-art .sg-radio-ring { stroke: var(--sg-text-soft, GrayText); stroke-dasharray: 1.6 1.6; }
sg-radio-group .sg-radio-kolam { transform-box: view-box; transform-origin: 50% 50%; }
sg-radio-group .sg-radio-kolam path { fill: var(--sg-accent-text, CanvasText); fill-opacity: 0.88; stroke: var(--sg-accent-text, CanvasText); stroke-width: 0.9; stroke-linejoin: round; }
sg-radio-group .sg-radio-kolam circle { fill: var(--sg-surface-raised, Canvas); } /* the pulli, left as paper */

/* ── forced colours: the system's own radios, in the system's colours ── */
@media (forced-colors: active) {
  sg-radio-group input[type="radio"] {
    appearance: auto !important;
    width: auto !important;
    height: auto !important;
    border: revert !important;
    background: revert !important;
  }
  sg-radio-group input[type="radio"]::before,
  sg-radio-group .sg-radio-art { display: none !important; }
}

/* touch contract: press, release, keyboard-repeat and reduced motion (docs/contributing/touch-contract.md) */
sg-radio-group .sg-radio-art, sg-radio-group input[type="radio"] { transition: translate 120ms var(--sg-ease-out, ease-out), scale 150ms var(--sg-ease-spring, ease-out); }
sg-radio-group label:active input[type="radio"] { translate: 0 1px; border-color: color-mix(in oklab, var(--sg-rule-strong, CanvasText), var(--sg-text, CanvasText) 40%); transition: none !important; }
sg-radio-group:is([data-skin="warm"], [data-skin="playful"]) label:active input[type="radio"] { translate: none; border-color: transparent; }
sg-radio-group[data-skin="warm"] label:active .sg-radio-pencil { stroke: var(--sg-text, CanvasText); transition: none !important; }
sg-radio-group[data-skin="playful"] label:active .sg-radio-art { scale: 0.93; filter: brightness(0.82); transition: none !important; }
sg-radio-group[data-skin="playful"] label:active .sg-radio-ring { stroke: color-mix(in oklab, var(--sg-accent-text, CanvasText), var(--sg-text, CanvasText) 30%); }
@media (prefers-reduced-motion: reduce) {
  sg-radio-group label:active :is(input, .sg-radio-art) { translate: none !important; scale: none !important; }
  sg-radio-group .sg-radio-art, sg-radio-group input[type="radio"] { transition: none; }
}
:root[data-sg-input="key"] sg-radio-group *,
:root[data-sg-input="key"] sg-radio-group *::before,
:root[data-sg-input="key"] sg-radio-group *::after { transition: none !important; }

/* ── look="pill": each answer is a pill, 48 px at least, in every register ──
   The native radio is stretched, invisible, over its whole pill, so the arrow keys, the grouping and the
   click all stay the browser's. Every pill is dressed by the same rules: no selector here names a position
   or a value, so no answer can look better than another (radio.test.js reads these rules to prove it). The
   chosen answer is told by a tick in space every pill keeps, and by a filled ground, never by colour alone.
   Quiet leads: the warm and playful drawings are hidden, and the register changes only how a press answers. */
sg-radio-group[look="pill"] > fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sg-space-2, 0.5rem);
}
sg-radio-group[look="pill"] > fieldset > legend { flex-basis: 100%; }
sg-radio-group[look="pill"] label:has(> input[type="radio"]) {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  box-sizing: border-box;
  min-block-size: max(3rem, 48px);
  min-inline-size: max(3rem, 48px);
  max-inline-size: 100%;
  padding: 0.5rem 1.1rem 0.5rem 0.9rem;
  color: var(--sg-text, CanvasText);
  background: var(--sg-surface-raised, Canvas);
  border: var(--sg-stroke, 1.5px) solid var(--sg-rule-strong, CanvasText);
  border-radius: 1.5rem;
  overflow-wrap: anywhere;
  transition: background-color 120ms var(--sg-ease-out, ease-out), border-color 120ms var(--sg-ease-out, ease-out);
}
/* the tick's room is always there, so a chosen pill is never wider than a plain one */
sg-radio-group[look="pill"] label:has(> input[type="radio"])::before {
  content: "";
  flex: none;
  inline-size: 1em;
  block-size: 1em;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M2.5 8.6 6.4 12.4 13.5 4' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat;
  opacity: 0;
}
sg-radio-group[look="pill"] input[type="radio"],
sg-radio-group[look="pill"]:is([data-skin="warm"], [data-skin="playful"]) input[type="radio"] {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  margin: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  opacity: 0;
  cursor: pointer;
}
sg-radio-group[look="pill"] input[type="radio"]::before { display: none; }
sg-radio-group[look="pill"] .sg-radio-art { display: none; }
sg-radio-group[look="pill"] label:has(> input[type="radio"]:hover) { border-color: var(--sg-text-soft, CanvasText); }
sg-radio-group[look="pill"] label:has(> input[type="radio"]:checked) {
  color: var(--sg-on-accent, Canvas);
  background: var(--sg-accent, Highlight);
  border-color: var(--sg-accent, Highlight);
}
sg-radio-group[look="pill"] label:has(> input[type="radio"]:checked)::before { opacity: 1; }
/* WebKit reports no :focus-visible on a radio moved by an arrow key (a bare native radio too), so the group marks
   data-kbd while the keyboard is the last thing used, and the ring follows :focus then. A click clears it. */
sg-radio-group[look="pill"] label:has(> input[type="radio"]:focus-visible),
sg-radio-group[look="pill"][data-kbd] label:has(> input[type="radio"]:focus) {
  outline: var(--sg-focus-width, 2px) solid var(--sg-focus, Highlight);
  outline-offset: var(--sg-focus-offset, 2px);
}
sg-radio-group[look="pill"] label:has(> input[type="radio"]:user-invalid) { border-color: var(--sg-danger, CanvasText); }
sg-radio-group[look="pill"] label:has(> input[type="radio"]:disabled) {
  color: var(--sg-text-soft, GrayText);
  background: var(--sg-surface-sunk, Canvas);
  border-style: dashed;
  cursor: not-allowed;
}
sg-radio-group[look="pill"] input[type="radio"]:disabled { cursor: not-allowed; }
/* a press answers within a frame, by colour: the pill does not move */
sg-radio-group[look="pill"] label:has(> input[type="radio"]:active) {
  transition: none;
  background: color-mix(in oklab, var(--sg-surface-raised, Canvas), var(--sg-text, CanvasText) 12%);
}
sg-radio-group[look="pill"] label:has(> input[type="radio"]:checked:active) {
  background: color-mix(in oklab, var(--sg-accent, Highlight), var(--sg-text, CanvasText) 25%);
}
sg-radio-group[look="pill"] label:active input[type="radio"] { translate: none; }
@media (forced-colors: active) {
  /* the system's colours: a chosen pill is Highlight, and its tick stays */
  sg-radio-group[look="pill"] input[type="radio"] { appearance: none !important; inline-size: 100% !important; block-size: 100% !important; border: 0 !important; background: transparent !important; }
  sg-radio-group[look="pill"] label:has(> input[type="radio"]) { border: 1px solid CanvasText; forced-color-adjust: none; color: CanvasText; background: Canvas; }
  sg-radio-group[look="pill"] label:has(> input[type="radio"]:checked) { color: HighlightText; background: Highlight; border-color: Highlight; }
  sg-radio-group[look="pill"] label:has(> input[type="radio"]:disabled) { color: GrayText; background: Canvas; border-style: dashed; }
  sg-radio-group[look="pill"] label:has(> input[type="radio"]:focus-visible),
  sg-radio-group[look="pill"][data-kbd] label:has(> input[type="radio"]:focus) { outline-color: Highlight; }
}
@media (prefers-reduced-motion: reduce) { sg-radio-group[look="pill"] label:has(> input[type="radio"]) { transition: none; } }
:root[data-sg-input="key"] sg-radio-group[look="pill"] label:has(> input[type="radio"]) { transition: none !important; }
# Radio group

`<sg-radio-group>` wraps a `<fieldset>` of native radios. The fieldset, the legend and the radios do all the work, with or without JavaScript.

## Use

```html
<link rel="stylesheet" href="susegad/components/radio/radio.css">
<script type="module" src="susegad/components/radio/radio.js"></script>

<sg-radio-group>
  <fieldset>
    <legend>Arriving by</legend>
    <label><input type="radio" name="arrive" value="car" required> Car</label>
    <label><input type="radio" name="arrive" value="train" required> Train to Thivim</label>
    <label><input type="radio" name="arrive" value="boat" disabled> Boat (closed in the monsoon)</label>
  </fieldset>
</sg-radio-group>
```

Always give the group a `<legend>`: it is the question the radios answer, and what a screen reader says first.

## Attributes and properties

| | Values | Default |
|---|---|---|
| `orientation` | `column`, `row` | `column` |
| `seed` | any string | the legend |
| `look` | `pill` | the register's own circles |
| `register` | `quiet`, `warm`, `playful` | inherited |
| `value` (property) | the chosen radio's value, or `''`; setting it chooses and fires `change` | |
| `radios` (property) | the native radios, in order | |

A server can swap the options (htmx); the drawings follow.

## Registers

| | Look | Motion |
|---|---|---|
| quiet (and no JS) | hairline circles, a crisp dot | the dot scales in under 200ms |
| warm | pencil circles whose ends cross; the choice gets an ink dot and is circled in ink, a leaning oval a quarter bigger that runs past its start, as a pen circles an answer | the ring is drawn in when the choice moves |
| playful | bold inked circles; the choice becomes a four-petalled kolam flower in place of its circle | the kolam blooms with a small turn |

Reduced motion: no movement. Forced colours: the system radios.

## The pill look

`<sg-radio-group look="pill">` styles each option as a pill for short lists tapped with a thumb. The native radios remain intact and cover the full pill invisibly, preserving arrow-key navigation, grouping, and click handling with or without JavaScript.

```html
<sg-radio-group look="pill">
  <fieldset>
    <legend>Collect your loaf at</legend>
    <label><input type="radio" name="slot" value="8" checked> 8 am</label>
    <label><input type="radio" name="slot" value="10"> 10 am</label>
    <label><input type="radio" name="slot" value="2" disabled> 2 pm, all sold</label>
  </fieldset>
</sg-radio-group>
```

- **Size:** every pill is 48 px tall at least and 48 px wide at least. A long answer wraps inside its pill, so nothing runs out of it at 320 px or at 200 percent text.
- **One answer is never dressed better than another:** the pill's rules name no position and no value, so the first answer and the last look alike, and so do the answer a page hopes for and the one it doesn't. The chosen answer is filled with the accent and carries a tick, in room that every pill keeps, so a chosen pill is never wider than a plain one. A disabled answer is dashed.
- **The registers share the look:** the warm and playful drawings are hidden on a pill. All three registers draw the same pill. The press answers by colour within a frame, with no movement, and reduced motion removes the colour fade.
- **The focus ring is for the keyboard:** a 2 px ring outside the pill's edge, drawn on `:focus-visible`. WebKit reports no `:focus-visible` for a radio moved by an arrow key (a bare native radio too), so the group sets `data-kbd` on an arrow key and clears it on a pointer press, and the ring follows `:focus` while it is set. A click draws no ring. With JavaScript off, WebKit shows no ring after an arrow key.
- **Forced colours:** each pill keeps a system border, and the chosen one becomes the system highlight with its tick.

`radio.core.js` exports `biasedSelectors(css)`, which names any pill rule that singles out one answer: `:first-child`, `:nth-*`, a sibling combinator, or a selector on `value`, `id`, `name` or `lang`. `radio.test.js` runs it over `radio.css`, so a rule added later that favours an answer turns the test red.

## Accessibility

- Keyboard: native. Tab to the chosen radio, arrows to move and choose, disabled radios skipped.
- Required: put `required` on the radios; the browser stops the form and says why.
- Contrast: circles, rings and dots are 3:1 or more on every surface (WCAG 1.4.11), tested for every palette and theme.

### Conformance (WCAG 2.2 AA)

| Criterion | Status | How it was checked |
|---|---|---|
| 1.1.1 Non-text content | Meets | The drawn circles, rings and dots are `aria-hidden` and carry no meaning; the label text is the name: `packages/components/radio/radio.check.mjs`, "the drawings are hidden from assistive tech" in warm and playful. |
| 1.3.1 Info and relationships | Meets | A native `<fieldset>` with a `<legend>` and native radios in their `<label>`s. `radio.check.mjs`: "the group is announced by its legend, with its radios" (`group "Guests"`, `radio "6, the whole house" [checked]`) in each register, and with JavaScript off "the form submits one value per group". |
| 1.3.5 Identify input purpose | Not applicable | A choice among options holds no personal data of a kind the criterion's list names. |
| 1.4.1 Use of color | Meets | The chosen answer is a filled dot, a ring a quarter bigger or the kolam flower, never a colour change alone (`packages/components/radio/radio.check.mjs`: "exactly one mark per group, on the chosen radio"; warm "the chosen answer is circled in ink a quarter bigger"; playful "the chosen radio becomes the kolam flower in place of the circle"). The pill look fills the chosen pill and adds a tick in room every pill keeps, so the choice never rests on colour (`packages/components/radio/radio.check.mjs`: "the tick shows on the chosen pill alone, and every pill keeps the same room for it"). |
| 1.4.3 Contrast (minimum) | Meets | Labels are `--sg-text` on the page surface: `packages/tokens/tokens.test.js` ("AA: every text role on every surface is 4.5:1 or more") for every palette and theme. Axe: `tools/axe.mjs --url /packages/components/radio/demo.html`, 0 violations across 6 runs (3 registers, light and dark), desktop, 2026-10-07. Pill look: the chosen pill's words are 4.5:1 or more on the accent fill, and an unchosen pill's too, in light and dark, in all three registers (`radio.check.mjs`: "the chosen pill's words are 4.5:1 or more on its fill"; `radio.test.js`: "pill 1.4.3 and 1.4.11" for every palette). |
| 1.4.4 Resize text | Meets | Manual test, 2026-10-07: demo with the root font size at 200 percent, three registers, no sideways scroll and nothing clipped (throwaway Playwright script). `radio.check.mjs` also keeps the circle level with Marathi, Kannada and Konkani labels. |
| 1.4.10 Reflow | Meets | Manual test, 2026-10-07: demo at 320 CSS px, three registers, no sideways scroll (document width 320). A long label wraps beside its circle. Pill look: `radio.check.mjs` "pill, 390 px wide" and "pill, 320 px wide at 200% text" find no sideways scroll and every pill inside its card. |
| 1.4.11 Non-text contrast | Meets | `packages/components/radio/radio.test.js`: "1.4.11: <palette> <theme>: circles, rings and dots are 3:1 or more", for every palette in light and dark. The focus ring is tested 3:1 or more on every surface in `packages/tokens/tokens.test.js`. Pill look: an unchosen pill's edge is 3:1 or more on the page (`radio.check.mjs`: "an unchosen pill's edge is 3:1 or more on the page", light and dark). |
| 1.4.12 Text spacing | Meets | Manual test, 2026-10-07: the WCAG text-spacing values (line height 1.5, letter 0.12em, word 0.16em, paragraph 2em) injected on the demo, three registers, no clipped or overlapping text (throwaway Playwright script). Not yet covered by an automated check. |
| 2.1.1 Keyboard | Meets | `radio.check.mjs`: Tab lands on the chosen radio (or the first when none is chosen); the arrow keys move and choose, wrap from the first to the last, and skip a disabled radio, in each register. |
| 2.1.2 No keyboard trap | Meets | `packages/components/radio/radio.js` listens to `change` only: it binds no `keydown` and sets no `tabindex`, and the native radios give Tab and the arrows as for any group. |
| 2.4.3 Focus order | Meets | `radio.check.mjs`: with nothing chosen Tab lands on the first radio; with one chosen it lands there; the group is one stop, as the platform does it. |
| 2.4.7 Focus visible | Meets | `tools/touch.check.mjs` Tabs onto the group in each register and requires a focus style; `radio.check.mjs` moves focus with the arrows and `packages/tokens/tokens.test.js` asserts the ring colour 3:1. Pill look: the focused pill wears a 2 px ring outside its edge (`radio.check.mjs`: "the focused pill wears a 2 px ring outside its edge"). In WebKit the ring after an arrow key needs JavaScript, because WebKit reports no `:focus-visible` for a radio moved that way and the group's `data-kbd` marker supplies it (`radio.check.mjs` in WebKit reads the drawn ring). |
| 2.4.11 Focus not obscured (minimum) | Meets with author's part | Manual test, 2026-10-07: `packages/components/radio/radio.css` uses no `position: fixed` or `sticky`, and a document scan of the demo found none. A sticky header or banner the page adds can cover a radio that is scrolled to. |
| 2.5.3 Label in name | Meets | The accessible name is the visible label text: `radio.check.mjs` reads `radio "6, the whole house"`. |
| 2.5.8 Target size (minimum) | Meets with author's part | Manual test, 2026-10-07, 390 px touch: the circle alone is 18.5 by 18.5 px, but the click target is the whole `<label>`, 25.7 px tall in all three registers and 35.9 px or more wide for the shortest label ("2"). Meets only while each radio stays inside its `<label>`. Not yet covered by an automated check. Pill look: every pill is 48 px tall and wide or more (`radio.check.mjs`: "every pill is at least 48 px tall and 48 px wide", in each register and theme). |
| 3.2.2 On input | Meets | `radio.js` listens to `change` only and draws the mark; it submits nothing and moves no focus (`radio.check.mjs`: arrows choose, the form is sent only by its own button). |
| 3.3.1 Error identification | Meets with author's part | A `required` group with nothing chosen is stopped by the browser (`radio.check.mjs`, "no JS: a required group with nothing chosen stops the form"), which displays its native validation message. Pages requiring custom error copy can attach an `sg-field-note` or error message beside the group. |
| 3.3.2 Labels or instructions | Meets with author's part | The `<legend>` is the question and each `<label>` an answer, both native (`packages/components/radio/radio.check.mjs`, "the group is announced by its legend, with its radios"). Their text is the author's. |
| 4.1.2 Name, role, value | Meets | Native radios in a named group; the checked state is the native one (`radio.check.mjs`, `radio ... [checked]`, "value writes and reads"). Axe with JavaScript off: `tools/axe.mjs --no-js --url /packages/components/radio/demo.html`, 0 violations across 6 runs, 2026-10-07. |

**The page author owns:**

- The legend (the question) and each label, in the language of the page, and `lang` on a label in another language (3.1.2).
- Keeping each radio inside its `<label>`, so the whole row is the target (2.5.8).
- Custom error copy when replacing native validation messages (3.3.1).
- Sticky headers and banners that could cover a radio when it takes focus (2.4.11).
- The colours the page sets behind the group, if it overrides the tokens.

## Budget

Behaviour 5.8 KB of 12 KB (`radio.js` + `radio.core.js`); skins 0.3, 2.5 and 1.4 KB.
// <sg-radio-group>: one choice from a few. A real <fieldset> with a <legend>
// and native radios does the work: the arrow keys move and choose, one name
// allows one choice, `required` and the form submission are the browser's.
// This element adds the register's drawing to every radio in it.
//
//   <sg-radio-group>
//     <fieldset>
//       <legend>Guests</legend>
//       <label><input type="radio" name="guests" value="2" checked> 2 guests</label>
//       <label><input type="radio" name="guests" value="4"> 4 guests</label>
//     </fieldset>
//   </sg-radio-group>
//
// Attributes: orientation (column | row), seed (the hand-drawn rings), register.
// Property: value (the chosen radio's value, or '').

import { SgElement, defineComponent } from '../../core/component.js';

export class SgRadioGroup extends SgElement {
  static native = 'fieldset';
  static observedAttributes = ['register', 'orientation', 'seed'];
  static skins = {
    quiet: () => import('./skins/quiet.js'),
    warm: () => import('./skins/warm.js'),
    playful: () => import('./skins/playful.js'),
  };

  #off = null;
  #changes = 0;

  connected() {
    if (!this.native) { console.warn('sg-radio-group: wrap the radios in a <fieldset> with a <legend>.'); return; }
    const onChange = e => { if (e.target.type === 'radio') { this.#changes++; this.update(); } };
    this.native.addEventListener('change', onChange);
    // the keyboard moved the choice last (the pill look draws its ring from this where an engine reports no :focus-visible for an arrow key); a pointer press clears it
    const keys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    const onKey = e => { if (keys.has(e.key)) this.setAttribute('data-kbd', ''); };
    const onPointer = () => this.removeAttribute('data-kbd');
    this.native.addEventListener('keydown', onKey);
    this.addEventListener('pointerdown', onPointer);
    // A server may swap the options (htmx): redraw for the new set.
    const mo = new MutationObserver(() => this.update());
    mo.observe(this.native, { childList: true, subtree: true });
    this.#off = () => { this.native.removeEventListener('change', onChange); this.native.removeEventListener('keydown', onKey); this.removeEventListener('pointerdown', onPointer); mo.disconnect(); };
  }
  disconnected() { this.#off?.(); }

  get radios() { return this.native ? [...this.native.querySelectorAll('input[type="radio"]')] : []; }
  get value() { return this.radios.find(r => r.checked)?.value ?? ''; }
  set value(v) {
    const r = this.radios.find(x => x.value === String(v));
    if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  state() {
    const seed = this.getAttribute('seed') || this.native?.querySelector('legend')?.textContent.trim() || '';
    return {
      radios: this.radios.map((r, i) => ({ input: r, checked: r.checked, disabled: r.disabled, seed: `${seed}:${r.value || i}` })),
      changes: this.#changes,
      motion: this.motion,
    };
  }
}

defineComponent('sg-radio-group', SgRadioGroup);
# Radio group

*One choice from a few, the way a paper form circles an answer.*

A real `<fieldset>` of native radios. The browser keeps doing what it always has: the arrow keys move and choose, one name allows one choice, `required` stops the form, the chosen value is sent. The register only changes how the circles are drawn.

```html
<link rel="stylesheet" href="susegad/components/radio/radio.css">
<script type="module" src="susegad/components/radio/radio.js"></script>

<sg-radio-group orientation="row">
  <fieldset>
    <legend>Guests</legend>
    <label><input type="radio" name="guests" value="2" checked> 2</label>
    <label><input type="radio" name="guests" value="4"> 4</label>
  </fieldset>
</sg-radio-group>
```

| Attribute | Values | What it does |
|---|---|---|
| `orientation` | `column` (default), `row` | Lays the choices out down or across. |
| `seed` | any word | The hand-drawn rings. Defaults to the legend. |

## The prompt

Make a radio group web component that wraps a real `<fieldset>` with a `<legend>` and native radios in labels, so it works with JavaScript off and keeps the browser's arrow keys, grouping, `required` and submission. Style each radio with `appearance: none` as a hairline circle with a CSS dot that scales in when chosen, aligned to the first line of its label with the `lh` unit. Give it three registers. Quiet: exactly that. Warm: over each radio, in the same grid cell and `aria-hidden`, draw a pencil circle whose ends cross, and for the chosen one an ink dot and an inked ring drawn round it the way a pen circles an answer on a paper form: a leaning oval a quarter bigger than a plain ring, well past the radio's edge, whose radius wavers with seeded noise, started at a seeded angle and carried past its start, spreading outward as it goes so the overlap shows at 1x. When the choice moves, draw the new ring in. Playful: a bold inked circle for each, and for the chosen one a kolam flower in place of the circle: four round petal loops drawn round the pulli, filling the circle with a notch between each pair, the pulli left as a hole of paper, blooming with a small turn. Show disabled radios dashed in every register. In forced-colours mode bring back the native radios; under reduced motion, no movement. Add a pill look, `look="pill"`: each answer is a pill of 48 px at least in both directions, with the native radio stretched and invisible over the whole pill; style no pill by its place or its value, so one answer is never dressed better than another; fill the chosen pill with the accent and add a tick in room that every pill keeps; dash a disabled pill; hide the warm and playful drawings on a pill; and answer a press by colour within a frame.

## Words to code

| When you say | Technique | What happens |
|---|---|---|
| a real `<fieldset>` with a `<legend>` | native first | The group is announced by its legend ("group, Guests"). The browser's arrow keys, Tab stop on the chosen radio, skipping disabled ones and `required` all work with no script. |
| the way a pen circles an answer | noise | `handRing(seed, opts)` walks `1 + overlap` turns of a circle, adding seeded Perlin noise to the radius and starting at a seeded angle. `spread` ramps the radius outward over the last third of a turn, so the overrun runs outside the start instead of on top of it. |
| a leaning oval a quarter bigger | geometry | The chosen ring is `r: 10.4` (the old ring was 8.6), `squash: 0.8` and `tilt: -14`, carried 0.3 turns past its start with a `spread` of 1.5. It spills past the 20-unit box; the SVG has `overflow: visible`. The browser check measures it at 1.23 times the radio's width. |
| draw the new ring in | a real change | The group counts real `change` events; the ring's `stroke-dashoffset` animates only when a new radio has just been chosen, never on first paint. |
| a kolam flower in place of the circle | motif | Four cubic petals from the centre out to 8.4 units and back, round at the tip, filled in ink at 88%; the notches between them give the flower its outline at 20 px. The pulli is a 1.7-unit circle in the surface colour, and the plain ring is hidden while the flower shows. |
| dashed in every register | state | `input:disabled ~ .sg-radio-art` dashes the pencil and the ink circle; the native disabled state keeps it out of the arrow keys. |
| 48 px pills, no answer better than another | CSS and a test | Each `label` under `look="pill"` has `min-block-size: max(3rem, 48px)` and the same border, ground and radius whichever answer it holds; the native input is `position: absolute; inset: 0; opacity: 0`. `biasedSelectors(css)` reads `radio.css` and fails on any pill rule with `:first-child`, `:nth-*`, a sibling combinator or a `[value]`. |
| the chosen pill is filled with a tick | state | `label:has(> input:checked)` takes the accent and `--sg-on-accent`; a `::before` tick of fixed width is always laid out and shown at `opacity: 1` only when chosen, so no pill changes size. |
| bring back the native radios | forced colours | `appearance: auto` and the drawing hidden under `forced-colors: active`. |

## Accessibility

- Keyboard: Tab lands on the chosen radio (or the first, if none); the arrow keys move and choose and skip disabled radios; Tab leaves the group. All native.
- A screen reader hears the legend, then each radio's label and state.
- Circles, rings and dots are 3:1 or more on every surface in every palette and theme (tested).
- The drawing is `aria-hidden` and never takes a click. Forced colours: the system radios. Reduced motion: no movement.

## Credit

The kolam dot is a pulli with petal loops, from the dot-grid kolam drawn at thresholds across South India. Tier: shared practice with local forms, used here as a small ornament.
// Playful: every radio is an inked circle; the chosen one blooms into a kolam
// flower that fills the circle, four round petal loops drawn round the pulli,
// turning into place as it opens.

import { handRing, KOLAM, arrival } from '../radio.core.js';
import { arts, svgEl } from './warm.js';

export function mount(host, ctx) {
  const doc = host.ownerDocument;
  let changes = null;
  const set = arts(host, (svg, r) => {
    const ring = svgEl(doc, 'path', { class: 'sg-radio-ring', d: handRing(`${r.seed}:ring`, { r: 7.6, wobble: 0.3, overlap: 0.05 }).d });
    const kolam = svgEl(doc, 'g', { class: 'sg-radio-kolam' });
    for (const d of KOLAM.petals) kolam.append(svgEl(doc, 'path', { d }));
    kolam.append(svgEl(doc, 'circle', { cx: KOLAM.dot.cx, cy: KOLAM.dot.cy, r: KOLAM.dot.r }));
    svg.append(ring, kolam);
    return { kolam, ring, was: r.checked };
  });

  return {
    update(s) {
      const moved = changes !== null && s.changes !== changes;
      changes = s.changes;
      set.each(s.radios, (a, r) => {
        a.kolam.style.display = r.checked ? '' : 'none';
        a.ring.style.display = r.checked ? 'none' : ''; // the flower takes the circle's place
        const tm = moved && r.checked && !a.was && arrival(ctx.motion, 'bloom');
        if (tm) {
          a.anim?.cancel();
          a.anim = a.kolam.animate(tm.frames, tm.timing);
          a.anim.finished.then(x => x.cancel(), () => {});
        }
        a.was = r.checked;
      });
    },
    destroy() { set.destroy(); },
  };
}
// Quiet: radio.css draws it (hairline circles and a crisp dot). The skin adds
// nothing; the dot's only motion is the CSS scale-in under 200ms, which reduced
// motion takes to zero.

export function mount() {
  return { update() {}, destroy() {} };
}
// Warm: every radio gets a pencil circle whose ends cross; the chosen one gets
// an ink dot and is circled in ink the way a pen circles an answer on a paper
// form: a leaning oval a quarter bigger than the radio, carried past its start
// so the overlap shows. When the choice moves, the new ring is drawn in.

import { handRing, inkDot, arrival } from '../radio.core.js';

export const NS = 'http://www.w3.org/2000/svg';
export const svgEl = (doc, name, attrs = {}) => {
  const n = doc.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

/** One aria-hidden drawing per radio, placed straight after it; reused across updates. */
export function arts(host, build) {
  const made = new Map();
  return {
    each(radios, fn) {
      for (const r of radios) {
        let a = made.get(r.input);
        if (!a || !a.svg.isConnected) {
          const svg = svgEl(host.ownerDocument, 'svg', { class: 'sg-radio-art', viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' });
          a = { svg, ...build(svg, r) };
          r.input.after(svg);
          made.set(r.input, a);
        }
        fn(a, r);
      }
    },
    destroy() { for (const a of made.values()) { a.anim?.cancel(); a.svg.remove(); } made.clear(); },
  };
}

export function mount(host, ctx) {
  const doc = host.ownerDocument;
  let changes = null;
  const set = arts(host, (svg, r) => {
    const pencil = svgEl(doc, 'path', { class: 'sg-radio-pencil', d: handRing(`${r.seed}:pencil`, { r: 7.4, wobble: 0.35, overlap: 0.12, spread: 0.6 }).d });
    // the pen circles the answer: a leaning oval a quarter bigger than the radio, carried well past its start
    const ring = handRing(`${r.seed}:ink`, { r: 10.4, wobble: 0.5, overlap: 0.3, spread: 1.5, squash: 0.8, tilt: -14 });
    const ink = svgEl(doc, 'path', { class: 'sg-radio-ink', d: ring.d });
    ink.style.strokeDasharray = ring.length;
    const dot = svgEl(doc, 'path', { class: 'sg-radio-dot', d: inkDot(r.seed) });
    svg.append(pencil, ink, dot);
    return { ink, dot, length: ring.length, was: r.checked };
  });

  return {
    update(s) {
      const moved = changes !== null && s.changes !== changes;
      changes = s.changes;
      set.each(s.radios, (a, r) => {
        a.ink.style.display = a.dot.style.display = r.checked ? '' : 'none';
        const tm = moved && r.checked && !a.was && arrival(ctx.motion, 'ring');
        if (tm) {
          a.anim?.cancel();
          a.anim = a.ink.animate([{ strokeDashoffset: a.length }, { strokeDashoffset: 0 }], tm.timing);
          a.anim.finished.then(x => x.cancel(), () => {});
        }
        a.was = r.checked;
      });
    },
    destroy() { set.destroy(); },
  };
}
