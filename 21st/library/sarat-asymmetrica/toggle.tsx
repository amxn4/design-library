// Playful: a clay diya. Off, the wick is dark; on, a flame stands on it with
// a glow behind. While it is lit and on screen the flame flickers, from seeded
// noise so two lamps never flicker in step; in quiet, under reduced motion and
// off screen it holds still.

import { LAMP, flameAnimation } from '../toggle.core.js';
import { art, svgEl } from './warm.js';

export function mount(host, ctx) {
  const doc = host.ownerDocument;
  const svg = art(host, '0 0 32 32');
  const light = svgEl(doc, 'g', { class: 'sg-toggle-light' });
  const fire = svgEl(doc, 'g', { class: 'sg-toggle-fire' });
  fire.append(svgEl(doc, 'path', { class: 'sg-toggle-flame', d: LAMP.flame }), svgEl(doc, 'path', { class: 'sg-toggle-flame-core', d: LAMP.flameCore }));
  light.append(svgEl(doc, 'circle', { class: 'sg-toggle-glow', cx: LAMP.glow.cx, cy: LAMP.glow.cy, r: LAMP.glow.r }), fire);
  const w = LAMP.wick;
  svg.append(
    light,
    svgEl(doc, 'path', { class: 'sg-toggle-bowl', d: LAMP.bowl }),
    svgEl(doc, 'path', { class: 'sg-toggle-rim', d: LAMP.rim }),
    svgEl(doc, 'line', { class: 'sg-toggle-wick', x1: w.x1, y1: w.y1, x2: w.x2, y2: w.y2 }),
  );
  let anim = null, key = '';

  return {
    update(s) {
      svg.toggleAttribute('data-on', s.on);
      const want = flameAnimation(ctx.motion, s.on, s.seed);
      const k = want ? `${s.seed}|${ctx.motion}` : '';
      if (k !== key) { anim?.cancel(); anim = want ? fire.animate(want.frames, want.timing) : null; key = k; }
      if (anim) s.visible ? anim.play() : anim.pause();
    },
    destroy() { anim?.cancel(); svg.remove(); },
  };
}
// Quiet: toggle.css draws it (a plain track and a thumb that slides across).
// The skin adds nothing; the slide is a CSS transition under 200ms, and
// reduced motion takes it to zero.

export function mount() {
  return { update() {}, destroy() {} };
}
// Warm: a brass tower bolt, the latch on a Goan door. Off, the bolt is drawn
// back with its handle up; on, it slides into the keeper and the handle turns
// down. The slide is a CSS transition on the register's own duration and
// spring, so reduced motion makes it instant with no extra code.

import { LATCH } from '../toggle.core.js';

export const NS = 'http://www.w3.org/2000/svg';
export const svgEl = (doc, name, attrs = {}) => {
  const n = doc.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

/** The aria-hidden drawing, straight after the input; `data-on` carries the state for the CSS. */
export function art(host, viewBox) {
  const svg = svgEl(host.ownerDocument, 'svg', { class: 'sg-toggle-art', viewBox, 'aria-hidden': 'true', focusable: 'false' });
  host.native.after(svg);
  return svg;
}

export function mount(host) {
  const doc = host.ownerDocument;
  const svg = art(host, '0 0 44 24');
  const { plate, screws, keeper, shaft, handle, knob } = LATCH;
  svg.append(svgEl(doc, 'rect', { class: 'sg-toggle-plate', x: plate.x, y: plate.y, width: plate.w, height: plate.h, rx: plate.r }));
  for (const s of screws) svg.append(svgEl(doc, 'circle', { class: 'sg-toggle-screw', cx: s.cx, cy: s.cy, r: 1.3 }));
  const bolt = svgEl(doc, 'g', { class: 'sg-toggle-bolt' });
  bolt.append(
    svgEl(doc, 'rect', { class: 'sg-toggle-shaft', x: shaft.x, y: shaft.y, width: shaft.w, height: shaft.h, rx: shaft.r }),
    svgEl(doc, 'path', { class: 'sg-toggle-handle sg-toggle-when-off', d: handle.off }),
    svgEl(doc, 'circle', { class: 'sg-toggle-knob sg-toggle-when-off', cx: knob.off.cx, cy: knob.off.cy, r: 1.9 }),
    svgEl(doc, 'path', { class: 'sg-toggle-handle sg-toggle-when-on', d: handle.on }),
    svgEl(doc, 'circle', { class: 'sg-toggle-knob sg-toggle-when-on', cx: knob.on.cx, cy: knob.on.cy, r: 1.9 }),
  );
  // The keeper is drawn after the bolt, so the bolt slides in under it.
  svg.append(bolt, svgEl(doc, 'path', { class: 'sg-toggle-keeper', d: keeper }));

  return {
    update(s) { svg.toggleAttribute('data-on', s.on); },
    destroy() { svg.remove(); },
  };
}
// Toggle: the pure core. Runs in Node.
//
// The native <input type="checkbox" role="switch"> is the switch: it submits,
// takes Space, and a screen reader says "switch, on" or "off". This file holds
// the drawings: the brass latch (warm) and the lamp (playful), as plain data,
// and the lamp's flicker as a pure function of time.

import { makeNoise } from '../../engine/src/noise.js';

/** The component adds no words of its own: the label is the builder's. */
export const STRINGS = {};

/**
 * The warm latch: a tower bolt from a Goan door, on a 44 × 24 grid. A brass
 * plate with two screws, a keeper on the right, and the bolt that slides into
 * it with its handle turned down when the switch is on.
 */
export const LATCH = {
  plate: { x: 2, y: 6.5, w: 27, h: 11, r: 2 },
  screws: [{ cx: 6, cy: 12 }, { cx: 25, cy: 12 }],
  keeper: 'M33 6.5H40.5V17.5H33V14.6H37.6V9.4H33Z',
  shaft: { x: 8, y: 10.2, w: 21, h: 3.6, r: 1.2 },
  handle: { off: 'M13 10.2V4.6', on: 'M13 13.8V19.4' },
  knob: { off: { cx: 13, cy: 4.2 }, on: { cx: 13, cy: 19.8 } },
  /** How far the bolt slides to reach the keeper. */
  slide: 8.5,
};

/** Where the bolt's far end sits: short of the keeper when off, inside it when on. */
export const boltEnd = on => LATCH.shaft.x + LATCH.shaft.w + (on ? LATCH.slide : 0);

/**
 * The playful lamp: a clay diya on a 32 × 32 grid, its wick at the spout, and
 * the flame that stands on the wick when the switch is on.
 */
export const LAMP = {
  // one outline: the bowl, and the spout drawn out of it to the right
  bowl: 'M1.5 17.5C3 24.8 8 28.5 13.5 28.5C18.6 28.5 22 25.8 24 21.8C25.4 20.8 26.8 19 27.6 16.8C24.8 18.8 21.8 19.8 19.2 20.3C17.4 20.7 15.5 20.9 13.5 20.9C8.8 20.9 4.8 19.6 1.5 17.5Z',
  rim: 'M1.5 17.5C4.8 19.8 8.8 21.2 13.5 21.2C15.8 21.2 17.9 20.9 19.8 20.5',
  wick: { x1: 26.4, y1: 17.4, x2: 27.2, y2: 14.8 },
  flame: 'M27.1 14.6C23.7 12.8 23.4 8.2 26.6 2.8C27.4 6.6 30.8 8.8 29.8 12C29.3 13.6 28.4 14.4 27.1 14.6Z',
  flameCore: 'M27.1 13.4C25.8 12.4 25.9 10.4 26.9 8.6C27.4 10.2 28.6 11 28.2 12.4C28 13 27.6 13.3 27.1 13.4Z',
  glow: { cx: 26.8, cy: 9, r: 8 },
};

/**
 * The flame's flicker at time t (seconds): scale and lean, always small, from
 * seeded noise so two lamps on a page never flicker in step. Pure.
 */
export function flicker(t, seed = 'lamp') {
  const n = makeNoise(`toggle-flame:${seed}`);
  return {
    sy: +(1 + n(t * 2.2, 0.3) * 0.12).toFixed(3),
    sx: +(1 + n(t * 1.7, 4.1) * 0.06).toFixed(3),
    lean: +(n(t * 1.3, 9.2) * 6).toFixed(2),
  };
}

/**
 * Flicker keyframes for Web Animations, sampled from `flicker`, or null when
 * the flame should be still: quiet, reduced motion, or the lamp is out.
 * @param {'still'|'state'|'ambient'|'full'} motion
 */
export function flameAnimation(motion, on, seed) {
  if (!on || motion === 'still' || motion === 'state') return null;
  const frames = [];
  for (let i = 0; i <= 12; i++) {
    const { sx, sy, lean } = flicker(i * 0.25, seed);
    frames.push({ transform: `rotate(${lean}deg) scale(${sx}, ${sy})` });
  }
  frames[12] = frames[0]; // loop without a jump
  return { frames, timing: { duration: 3000, iterations: Infinity, easing: 'ease-in-out' } };
}
/* <sg-toggle>. Without JavaScript, and in the quiet register, this is the
   native switch drawn as a plain track and thumb with CSS only; the thumb's
   side says on or off. Warm lays a brass latch over it, playful a clay lamp;
   the native input stays underneath, the size of the drawing, and takes every
   click and key. In forced-colours mode the native control comes back. */

sg-toggle[hidden] { display: none; } /* our display rule would otherwise beat the browser's [hidden] */

sg-toggle {
  --sg-toggle-w: 2.3em;
  --sg-toggle-h: 1.3em;
  /* decoration only: the state is always carried by a shape outlined in the text colour */
  --sg-toggle-brass: light-dark(oklch(0.8 0.11 84), oklch(0.66 0.1 80));
  --sg-toggle-brass-deep: light-dark(oklch(0.62 0.1 70), oklch(0.5 0.08 68));
  --sg-toggle-clay: light-dark(oklch(0.6 0.12 40), oklch(0.52 0.1 38));
  --sg-toggle-flame: light-dark(oklch(0.84 0.15 82), oklch(0.86 0.15 86));
  --sg-toggle-flame-core: light-dark(oklch(0.97 0.05 95), oklch(0.98 0.04 95));
  display: block;
  color: var(--sg-text, CanvasText);
  font: var(--sg-step-0, 1rem) / var(--sg-leading-body, 1.5) var(--sg-font-body, system-ui, sans-serif);
}
sg-toggle[data-skin="warm"] { --sg-toggle-w: 2.75em; --sg-toggle-h: 1.5em; }
sg-toggle[data-skin="playful"] { --sg-toggle-w: 2.1em; --sg-toggle-h: 2.1em; }

sg-toggle label:has(> input[type="checkbox"]),
sg-toggle:has(> input[type="checkbox"]) {
  display: inline-grid;
  grid-template-columns: var(--sg-toggle-w) minmax(0, 1fr);
  column-gap: 0.7em;
  align-items: start;
  cursor: pointer;
}
sg-toggle input[type="checkbox"],
sg-toggle .sg-toggle-art { grid-area: 1 / 1; }

/* ── the plain switch: quiet and the no-JS path ───────────────────────── */
sg-toggle input[type="checkbox"] {
  appearance: none;
  box-sizing: border-box;
  position: relative;
  width: var(--sg-toggle-w);
  height: var(--sg-toggle-h);
  margin: max(0px, calc((1lh - var(--sg-toggle-h)) / 2)) 0 0;
  font: inherit;
  border: var(--sg-stroke, 1.5px) solid var(--sg-rule-strong, CanvasText);
  border-radius: 999px;
  background: var(--sg-surface-sunk, Canvas);
  cursor: pointer;
  transition: background-color var(--sg-dur-quick, 120ms) var(--sg-ease-out, ease-out), border-color var(--sg-dur-quick, 120ms);
}
sg-toggle input[type="checkbox"]::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0.14em;
  width: 0.82em;
  height: 0.82em;
  border-radius: 50%;
  background: var(--sg-text-soft, CanvasText);
  transform: translate(0, -50%);
  transition: transform var(--sg-dur-quick, 120ms) var(--sg-ease-out, ease-out), background-color var(--sg-dur-quick, 120ms);
}
sg-toggle input[type="checkbox"]:checked {
  background: var(--sg-accent, Highlight);
  border-color: var(--sg-accent, Highlight);
}
sg-toggle input[type="checkbox"]:checked::before {
  background: var(--sg-on-accent, HighlightText);
  transform: translate(calc(var(--sg-toggle-w) - 0.82em - 0.28em - 2 * var(--sg-stroke, 1.5px)), -50%);
}
sg-toggle input[type="checkbox"]:focus-visible {
  outline: var(--sg-focus-width, 2px) solid var(--sg-focus, Highlight);
  outline-offset: var(--sg-focus-offset, 2px);
}
sg-toggle:has(input:disabled) { color: var(--sg-text-soft, GrayText); }
sg-toggle:has(input:disabled) label,
sg-toggle input[type="checkbox"]:disabled { cursor: not-allowed; }
sg-toggle input[type="checkbox"]:disabled { border-style: dashed; opacity: 0.75; }

/* ── warm and playful: the drawing replaces the look, not the control ─── */
sg-toggle .sg-toggle-art {
  width: var(--sg-toggle-w);
  height: var(--sg-toggle-h);
  margin-top: max(0px, calc((1lh - var(--sg-toggle-h)) / 2));
  overflow: visible;
  pointer-events: none;
}
sg-toggle:is([data-skin="warm"], [data-skin="playful"]) input[type="checkbox"] {
  border-color: transparent;
  background: transparent;
  border-radius: var(--sg-radius-2, 4px);
}
sg-toggle:is([data-skin="warm"], [data-skin="playful"]) input[type="checkbox"]::before { visibility: hidden; }
sg-toggle .sg-toggle-art :is(path, rect, circle, line) { vector-effect: non-scaling-stroke; }
sg-toggle input:disabled ~ .sg-toggle-art { opacity: 0.55; }

/* warm: the brass latch. The bolt's position is the state. */
sg-toggle .sg-toggle-plate { fill: var(--sg-toggle-brass); stroke: var(--sg-text, CanvasText); stroke-width: 1.1; }
sg-toggle .sg-toggle-screw { fill: var(--sg-toggle-brass-deep); stroke: var(--sg-text, CanvasText); stroke-width: 0.8; }
sg-toggle .sg-toggle-keeper { fill: var(--sg-toggle-brass-deep); stroke: var(--sg-text, CanvasText); stroke-width: 1.1; }
sg-toggle .sg-toggle-bolt { transition: transform var(--sg-dur-calm, 280ms) var(--sg-ease-spring, ease-out); }
sg-toggle .sg-toggle-art[data-on] .sg-toggle-bolt { transform: translateX(8.5px); }
sg-toggle .sg-toggle-shaft { fill: var(--sg-toggle-brass); stroke: var(--sg-text, CanvasText); stroke-width: 1.2; }
sg-toggle .sg-toggle-handle { fill: none; stroke: var(--sg-text, CanvasText); stroke-width: 1.8; stroke-linecap: round; }
sg-toggle .sg-toggle-knob { fill: var(--sg-toggle-brass-deep); stroke: var(--sg-text, CanvasText); stroke-width: 1; }
sg-toggle .sg-toggle-art:not([data-on]) .sg-toggle-when-on,
sg-toggle .sg-toggle-art[data-on] .sg-toggle-when-off { opacity: 0; }
sg-toggle .sg-toggle-when-on,
sg-toggle .sg-toggle-when-off { transition: opacity var(--sg-dur-quick, 120ms) var(--sg-ease-out, ease-out); }

/* playful: the lamp. The flame is the state; its outline keeps it 3:1 on any paper. */
sg-toggle .sg-toggle-bowl { fill: var(--sg-toggle-clay); stroke: var(--sg-text, CanvasText); stroke-width: 1.1; stroke-linejoin: round; }
sg-toggle .sg-toggle-rim { fill: none; stroke: var(--sg-text, CanvasText); stroke-width: 0.9; }
sg-toggle .sg-toggle-wick { stroke: var(--sg-text, CanvasText); stroke-width: 1.4; stroke-linecap: round; }
sg-toggle .sg-toggle-glow { fill: var(--sg-toggle-flame); opacity: 0.35; }
sg-toggle .sg-toggle-flame { fill: var(--sg-toggle-flame); stroke: var(--sg-text, CanvasText); stroke-width: 0.9; stroke-linejoin: round; }
sg-toggle .sg-toggle-flame-core { fill: var(--sg-toggle-flame-core); stroke: none; }
sg-toggle .sg-toggle-fire { transform-box: fill-box; transform-origin: 50% 100%; }
sg-toggle .sg-toggle-light { transition: opacity var(--sg-dur-calm, 280ms) var(--sg-ease-out, ease-out); }
sg-toggle .sg-toggle-art:not([data-on]) .sg-toggle-light { opacity: 0; }

/* ── forced colours: the system's own checkbox, in the system's colours ── */
@media (forced-colors: active) {
  sg-toggle input[type="checkbox"] {
    appearance: auto !important;
    width: auto !important;
    height: auto !important;
    border: revert !important;
    background: revert !important;
  }
  sg-toggle label:has(> input[type="checkbox"]),
  sg-toggle:has(> input[type="checkbox"]) { grid-template-columns: auto minmax(0, 1fr) !important; }
  sg-toggle input[type="checkbox"]::before,
  sg-toggle .sg-toggle-art { display: none !important; }
}

/* touch contract: press, release, keyboard-repeat and reduced motion (docs/contributing/touch-contract.md) */
sg-toggle .sg-toggle-art, sg-toggle input[type="checkbox"] { transition: translate 120ms var(--sg-ease-out, ease-out), scale 150ms var(--sg-ease-spring, ease-out); }
sg-toggle:active input[type="checkbox"] { translate: 0 1px; border-color: color-mix(in oklab, var(--sg-rule-strong, CanvasText), var(--sg-text, CanvasText) 40%); transition: none !important; }
sg-toggle:is([data-skin="warm"], [data-skin="playful"]):active input[type="checkbox"] { translate: none; border-color: transparent; }
sg-toggle[data-skin="warm"]:active .sg-toggle-plate { fill: color-mix(in oklab, var(--sg-toggle-brass, CanvasText), var(--sg-text, CanvasText) 25%); transition: none !important; }
sg-toggle[data-skin="warm"]:active .sg-toggle-keeper { fill: color-mix(in oklab, var(--sg-toggle-brass-deep, CanvasText), var(--sg-text, CanvasText) 25%); }
sg-toggle[data-skin="playful"]:active .sg-toggle-art { scale: 0.93; transition: none !important; }
sg-toggle[data-skin="playful"]:active .sg-toggle-bowl { fill: color-mix(in oklab, var(--sg-toggle-clay, CanvasText), var(--sg-text, CanvasText) 20%); }
@media (prefers-reduced-motion: reduce) {
  sg-toggle:active :is(input, .sg-toggle-art) { translate: none !important; scale: none !important; }
  sg-toggle .sg-toggle-art, sg-toggle input[type="checkbox"] { transition: none; }
}
# Toggle

`<sg-toggle>` wraps one native `<input type="checkbox" role="switch">` and its label. It submits in forms and toggles with Space even without JS, and screen readers announce it as a switch.

## Use

```html
<link rel="stylesheet" href="susegad/components/toggle/toggle.css">
<script type="module" src="susegad/components/toggle/toggle.js"></script>

<sg-toggle>
  <label><input type="checkbox" role="switch" switch name="reminder" value="whatsapp" checked> A WhatsApp reminder the day before</label>
</sg-toggle>
```

When off, a switch sends nothing (like any checkbox). Read it on the server as "present means on".

## Attributes and properties

| | Values | Default |
|---|---|---|
| `seed` | any string, for the lamp's flicker | the label |
| `register` | `quiet`, `warm`, `playful` | inherited |
| `checked` (property) | boolean; setting it fires `input` and `change` | the input's |

## Registers

| | Look | Motion |
|---|---|---|
| quiet (and no JS) | a plain track and thumb; on fills the track with the accent | the thumb slides under 200ms |
| warm | a brass tower bolt; on, the bolt is in the keeper and the handle is down | the bolt slides on the register's spring |
| playful | a clay diya; on, a flame and a glow | the flame flickers while lit and on screen |

Reduced motion: no movement anywhere, the bolt already home, the flame still. Forced colours: the system control.

## Accessibility

- Keyboard: Tab to it, Space to switch.
- The state is always a shape (thumb side, bolt position, flame) outlined in the text colour, never colour alone.
- Contrast: track edge, filled track, thumb and outlines are 3:1 or more (WCAG 1.4.11), tested for every palette and theme.

### Conformance (WCAG 2.2 AA)

| Criterion | Status | How it was checked |
|---|---|---|
| 1.1.1 Non-text content | Meets | The drawing (bolt, lamp) is `aria-hidden="true"` and the label is the name: `packages/components/toggle/toggle.check.mjs`, "the drawing is hidden from assistive tech" in warm and playful. |
| 1.3.1 Info and relationships | Meets | A native `<input type="checkbox" role="switch">` inside its `<label>`. `toggle.check.mjs` reads the accessibility tree with JavaScript off and on and finds `switch "Daily housekeeping, ..."`, named by its label. |
| 1.3.5 Identify input purpose | Not applicable | A switch holds no personal data. |
| 1.4.1 Use of color | Meets | State is the thumb side, the bolt position or the flame, never colour alone. `packages/components/toggle/toggle.test.js` asserts every state-carrying shape is stroked in the text colour; `toggle.check.mjs` asserts the drawing follows the state in each register. |
| 1.4.3 Contrast (minimum) | Meets | The label is page text in `--sg-text`. `packages/tokens/tokens.test.js` ("AA: every text role on every surface is 4.5:1 or more") for every palette and theme; axe `color-contrast` is clean (`tools/axe.mjs --url /packages/components/toggle/demo.html`: 0 violations across 3 registers and 2 themes, desktop, phone and JavaScript off, 2026-10-06). |
| 1.4.4 Resize text | Meets | Manual test: demo with the root font size at 200 percent, three registers, nothing clipped, nothing wider than the screen (throwaway Playwright script, 2026-10-06). Sizes are in `em`, in `packages/components/toggle/toggle.css`. |
| 1.4.10 Reflow | Meets | Manual test: demo at 320 CSS px, three registers, no sideways scroll and no clipped label (throwaway Playwright script, 2026-10-06). The label column is `minmax(0, 1fr)` in `packages/components/toggle/toggle.css`, so a long label wraps. No check in the repository asserts it yet. |
| 1.4.11 Non-text contrast | Meets | `packages/components/toggle/toggle.test.js`: "1.4.11: <palette> <theme>" asserts the off track edge, on track, thumb and latch and lamp outlines are 3:1 or more on both grounds, for every palette in light and dark. The focus ring and control borders are tested 3:1 or more on every surface for every palette and theme in `packages/tokens/tokens.test.js`. |
| 1.4.12 Text spacing | Meets | Manual test: the WCAG text-spacing values (line height 1.5, letter 0.12em, word 0.16em) injected on the demo, three registers, no clipping or overlap (throwaway Playwright script, 2026-10-06). No check in the repository asserts it yet. |
| 2.1.1 Keyboard | Meets | `packages/components/toggle/toggle.check.mjs`: Space turns it on and off with JavaScript off and in each register; disabled switches stay out of the form. |
| 2.1.2 No keyboard trap | Meets | Manual test: `packages/components/toggle/toggle.js` and its skins bind no `keydown` and set no `tabindex`; the native input takes Tab and Shift+Tab as any checkbox does. |
| 2.2.2 Pause, stop, hide | Meets with author's part | The playful lamp's flame flickers while lit and on screen, stopping under `prefers-reduced-motion` and pausing off screen (`toggle.check.mjs`: "playful, reduced motion: the flame stands still", "a lit flame pauses when it leaves the screen"). Because no built-in pause button exists, pages using the playful register should offer the quiet register or a motion setting. |
| 2.3.1 Three flashes or below threshold | Meets | The flicker is a transform only (rotate and scale, no colour or brightness change), within 12 percent and 6 degrees: `packages/components/toggle/toggle.test.js`, "the flicker is small, deterministic". |
| 2.3.3 Animation from interactions | Meets | AAA, informative. Under reduced motion no animation runs and the bolt is already home: `toggle.check.mjs`, "warm, reduced motion" and "playful, reduced motion". |
| 2.4.3 Focus order | Meets | Manual test: the native input is the only tab stop and keeps its place in the page's order; the drawing is `aria-hidden` and takes no focus (`packages/components/toggle/toggle.js` sets no `tabindex`). |
| 2.4.7 Focus visible | Meets | `tools/touch.check.mjs` Tabs onto the control in each register and requires a focus style; `packages/components/toggle/toggle.test.js` asserts the `:focus-visible` rule. |
| 2.4.11 Focus not obscured (minimum) | Meets with author's part | Manual test: `packages/components/toggle/toggle.css` uses no `position: fixed` or `sticky` and no overlay. A sticky header or banner the page adds can cover a switch that is scrolled to. |
| 2.5.3 Label in name | Meets | The accessible name is the visible label text: `toggle.check.mjs` reads `switch "Daily housekeeping, between 11 am and 1 pm"` for that label. |
| 2.5.8 Target size (minimum) | Meets with author's part | Manual test, 2026-10-06: the click target is the whole label (25.7 px tall on one line, the width of the text and more, in all registers). The drawn switch alone is 36.9 by 20.9 px in quiet at 16 px type, under 24 px high, and the warm (44 by 24) and playful (34 by 34) drawings are larger. The label must stay inside the `<label>`. No check in the repository asserts target size for the toggle yet. |
| 3.2.2 On input | Meets | `packages/components/toggle/toggle.js` fires `input` and `change` and nothing else; `toggle.check.mjs` turns switches on and off and the page stays put until the Save button is pressed. |
| 3.3.1 Error identification | Not applicable | A switch has no invalid state: it is on or off, with no pattern, no range and no required value. |
| 3.3.2 Labels or instructions | Meets with author's part | The component keeps the native `<label>` as the name (`toggle.check.mjs`, `switch "Daily housekeeping, ..."`). The label and any instruction text are the author's. |
| 4.1.2 Name, role, value | Meets | `toggle.check.mjs`: still announced as a switch by its label in each register, with and without the `switch` attribute, with JavaScript off; checked state is the native one. axe: 0 violations (`tools/axe.mjs --url /packages/components/toggle/demo.html`, 2026-10-06). |

**The page author owns:**

- The label text: it says what the switch controls, in the language of the page, and stays inside the `<label>` that wraps the input.
- `lang` on a label in another language (3.1.2); the demo does it for Marathi, Kannada and Konkani.
- Sticky headers and banners that could cover a switch when it takes focus (2.4.11).
- A way to turn the playful lamp's flicker off, such as offering the quiet register (2.2.2).
- The colours the page sets behind the switch, if it overrides the tokens.

## Budget

Behaviour 5.3 KB of 12 KB (`toggle.js` + `toggle.core.js`); skins 0.3, 2.2 and 1.6 KB.

## Touch

The element adds the native `switch` attribute, so on an iPhone a real tap gives the system haptic; other engines ignore it. A press answers in every register (quiet settles 1 px, warm shades the brass, playful gives a little), turning it on plays the `confirm` sound and haptic behind the sound switch, and a held arrow key never animates. The rules are in `docs/contributing/touch-contract.md`.
// <sg-toggle>: an on/off switch. The native <input type="checkbox"
// role="switch"> inside it does the work: it submits with the form, takes
// Space, and a screen reader says "switch, on" or "off". This element adds
// the register's drawing.
//
//   <sg-toggle>
//     <label><input type="checkbox" role="switch" switch name="breakfast" value="yes"> Breakfast every morning</label>
//   </sg-toggle>
//
// Attributes: seed (the lamp's flicker), register. Property: checked.
// Use a switch for something that takes effect now or is a setting; use a
// checkbox for a choice that is sent with the form later. Both submit.

import { SgElement, defineComponent } from '../../core/component.js';
import { cue } from '../../sound/index.js';

export class SgToggle extends SgElement {
  static native = 'input[type="checkbox"]';
  static observedAttributes = ['register', 'seed'];
  static skins = {
    quiet: () => import('./skins/quiet.js'),
    warm: () => import('./skins/warm.js'),
    playful: () => import('./skins/playful.js'),
  };

  #off = null;

  connected() {
    const input = this.native;
    if (!input) { console.warn('sg-toggle: put an <input type="checkbox" role="switch"> inside it.'); return; }
    // Say "switch", not "checkbox". Written in the HTML it works without JavaScript too.
    if (input.getAttribute('role') !== 'switch') input.setAttribute('role', 'switch');
    // The native switch: iPhones give a system haptic on a real tap; other engines ignore the attribute.
    input.toggleAttribute('switch', true);
    // Sound and haptic on confirm only: turning it on says so, turning it off is quiet (behind the sound switch, never on load).
    const onChange = () => { if (input.checked) cue('confirm', { register: this.register }); this.update(); };
    input.addEventListener('change', onChange);
    this.#off = () => input.removeEventListener('change', onChange);
  }
  disconnected() { this.#off?.(); }

  get checked() { return !!this.native?.checked; }
  set checked(v) {
    if (!this.native || this.native.checked === !!v) return;
    this.native.checked = !!v;
    this.native.dispatchEvent(new Event('input', { bubbles: true }));
    this.native.dispatchEvent(new Event('change', { bubbles: true }));
  }

  state() {
    const i = this.native;
    return {
      on: !!i?.checked,
      disabled: !!i?.disabled,
      seed: this.getAttribute('seed') || this.textContent.trim(),
      motion: this.motion,
      visible: this.visible,
    };
  }
}

defineComponent('sg-toggle', SgToggle);
# Toggle

*On or off, now: a latch on a door, a lamp in a niche.*

A native switch: a checkbox with `role="switch"`, so a screen reader says "switch, on" or "off", and it submits with the form like any checkbox, with or without JavaScript. Warm draws the brass tower bolt from a Goan door; playful lights a clay diya.

```html
<link rel="stylesheet" href="susegad/components/toggle/toggle.css">
<script type="module" src="susegad/components/toggle/toggle.js"></script>

<sg-toggle>
  <label><input type="checkbox" role="switch" switch name="breakfast" value="yes" checked> Breakfast every morning</label>
</sg-toggle>
```

| Attribute | Values | What it does |
|---|---|---|
| `seed` | any word | The lamp's flicker, so two lamps never flicker in step. Defaults to the label. |

## The prompt

Make a toggle web component around a real `<input type="checkbox" role="switch">` inside its label, so it works without JavaScript and a screen reader calls it a switch. Draw the quiet switch with CSS on the native input: `appearance: none`, a pill track, and a `::before` thumb that slides across when checked, the track filling with the accent and the thumb turning to the on-accent colour. Give it three registers. Quiet: exactly that. Warm: a brass tower bolt from a Goan door, as an `aria-hidden` SVG over the input: a plate with two screws, a keeper on the right, and a bolt with a handle; off, the bolt is drawn back with the handle up; on, it slides into the keeper and the handle turns down. Drive the slide with a CSS transition on the register's duration and spring, keyed off a `data-on` attribute, so reduced motion makes it instant with no extra code. Playful: a clay diya; off, a dark wick; on, a flame and a soft glow; while it is lit and on screen, the flame flickers from seeded noise, looping without a jump, and it pauses off screen and holds still under reduced motion. Outline every shape that shows the state in the text colour, so the state is 3:1 against the page even though brass and flame are pale. Size the native input to the drawing so every click lands on it. In forced colours, bring back the native control.

## Words to code

| When you say | Technique | What happens |
|---|---|---|
| `switch` attribute | native first | On an iPhone a real tap on a native switch gives the system haptic; other engines ignore it. The element adds it if a builder forgot. Never click a hidden switch from script to fake it. |
| `role="switch"` | native first | The browser exposes a switch with on and off. Written in the HTML it works without JavaScript; the element adds it if a builder forgot. |
| a `::before` thumb that slides across | CSS | The thumb is translated by the track's width minus its own; the transition uses `--sg-dur-quick`, which the tokens take to 0.01ms under reduced motion. |
| slides into the keeper … keyed off `data-on` | CSS transition | The skin only toggles `data-on` on the SVG. The bolt group moves 8.5 units, exactly far enough to seat inside the keeper's inner wall (the tests check it), with `--sg-dur-calm` and `--sg-ease-spring`. |
| the handle turns down | state by shape | Off and on are different drawings, not colours: the handle up with a gap before the keeper, or down with the bolt inside it. |
| flickers from seeded noise, looping without a jump | noise | `flicker(t, seed)` gives scale and lean from Perlin noise; `flameAnimation` samples twelve frames and ends on the first, as a looping Web Animation. |
| pauses off screen | calm | The component base reports visibility; the skin pauses and plays the flame. The browser check scrolls a lit lamp away and sees it paused. |
| outline every shape that shows the state | contrast | Bolt, keeper, bowl and flame are stroked in `--sg-text`, so the state reads at 3:1 or more against any surface while brass and flame stay decorative. |
| size the native input to the drawing | hit area | The input takes the drawing's size and sits under it in the same grid cell; the drawing has `pointer-events: none`. |

## Accessibility

- A screen reader hears "switch", the label, and "on" or "off". Space toggles it.
- Use a switch for something that takes effect now or a setting; use a checkbox for a choice sent later. Both submit.
- Track, thumb and outlines are 3:1 or more in every palette and theme (tested).
- The flame moves only while lit, on screen, in playful motion. Forced colours: the system control.

## Credit

The tower bolt is the iron and brass latch on the teak doors of Goan houses. The diya is the clay oil lamp lit across India. Tier: pan-Indian (the diya) and local (the Goan bolt), both everyday objects.
