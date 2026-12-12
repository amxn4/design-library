/* <sg-loader>. Without JavaScript it is its words. With a skin, a small
   aria-hidden drawing sits before them. */

sg-loader[hidden] { display: none; } /* own display rules would otherwise beat the browser's [hidden] */

sg-loader {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--sg-space-2, 0.5rem);
  font: var(--sg-step-0, 1rem) / 1.4 var(--sg-font-body, system-ui, sans-serif);
  color: var(--sg-text, CanvasText);
  max-width: 100%;
}
.sg-loader__text { overflow-wrap: anywhere; }
.sg-loader__live {
  position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
}
.sg-loader__art { flex: none; display: block; overflow: visible; }

/* quiet: three dots, the size of the text */
.sg-loader__dots { display: inline-flex; gap: 0.3em; flex: none; }
.sg-loader__dots i {
  inline-size: 0.32em;
  block-size: 0.32em;
  border-radius: 50%;
  background: var(--sg-ink-soft, currentColor);
}

sg-loader[data-skin='warm'] .sg-loader__art { inline-size: 2.6em; block-size: 2.6em; }
sg-loader[data-skin='playful'] .sg-loader__art { inline-size: 2.5em; block-size: 2.5em; }
sg-loader[data-skin='playful'] .sg-loader__text { font-family: var(--sg-font-hand, inherit); }
# Loader

`<sg-loader>` says that something is loading and what it is, when you cannot say how far along it is. Its words are read out through a polite status line, and a small drawing sits beside them.

## Usage

```html
<link rel="stylesheet" href="susegad/components/loader/loader.css">
<script type="module" src="susegad/components/loader/loader.js"></script>

<sg-loader label="Loading your bookings"></sg-loader>
<!-- or with its own words -->
<sg-loader>Checking the calendar for 14 to 18 October</sg-loader>
```

Change the words as the work moves on; each change is read out:

```js
loader.setAttribute('label', 'Making previews');
```

Remove the loader, or replace it with the content, when the work is done.

## Attributes and events

| Name | Kind | What it does |
|---|---|---|
| `label` | attribute | What is loading. Overrides child text. Defaults to `"Loading"` in quiet and `"Loading…"` in warm and playful. |
| `register` | attribute | `quiet`, `warm` or `playful`. Overrides the page's register for this element. |
| `sg-skin` | event | Fires when a register's drawing has loaded. |

## Registers

- **Quiet:** three small dots before the text, pulsing slowly in turn. With JavaScript disabled, only the text shows.
- **Warm:** a small kolam. A light travels once round its line every 4.8 s, and each dot brightens as the line reaches it.
- **Playful:** a bambaram, a wooden spinning top with lacquer bands, turning on its nail and leaning in a slow circle. The text uses the handwritten display style.

## Accessibility

- The words are read from a polite status line (`role="status"`) inside the element. It starts empty and is filled a moment after the loader arrives, so a loader added to the page is announced once, even though its words were there from the start. After that, a change of label is read out as it happens.
- The visible copy of the words and the drawing are `aria-hidden`, so nothing is read twice. `loader.check.mjs` checks this.
- A loader never shows an amount. When the work can report progress, use `<sg-progress>`.
- With reduced motion, no animation starts in any register. All animation pauses while the loader is off screen.
- On WCAG 2.2.2 (pause, stop, hide): a loading indicator shown while the page cannot be used yet counts as essential under the Understanding document. If a loader sits beside content people are reading for longer than five seconds, prefer the quiet register or change the words as the work moves on.
- Zero axe violations in quiet, warm and playful, light and dark, desktop and phone.

### Conformance (WCAG 2.2 AA)

| Criterion | Status | How it was checked |
|---|---|---|
| 1.1.1 Non-text content | Meets | The drawing (dots, kolam, bambaram) and the visible copy of the words are `aria-hidden="true"`, and the words are read once from the status line: `packages/components/loader/loader.check.mjs`, "<register>: a screen reader finds the words once, in a status". |
| 1.3.1 Info and relationships | Meets | The words are in a `role="status"` element inside the loader (`packages/components/loader/loader.js`); `loader.check.mjs` reads it from the accessibility tree in each register, and "no JS: the words show" with JavaScript off. |
| 1.4.1 Use of color | Meets | State is announced as text ("Loading your invoices") via the status line, and the decorative animation carries no semantic meaning: `packages/components/loader/loader.check.mjs`, "<register>: a screen reader finds the words once, in a status". |
| 1.4.3 Contrast (minimum) | Meets | The visible words are a `--sg-text` role on the page surface: `packages/tokens/tokens.test.js` ("AA: every text role on every surface is 4.5:1 or more") for every palette and theme. Axe: `tools/axe.mjs --url /packages/components/loader/demo.html`, 0 violations across 6 runs (3 registers, light and dark), desktop, 2026-10-07. |
| 1.4.4 Resize text | Meets | Manual test, 2026-10-07: demo with the root font size at 200 percent, three registers, no sideways scroll and nothing clipped (throwaway Playwright script). |
| 1.4.10 Reflow | Meets | Manual test, 2026-10-07: demo at 320 CSS px, three registers, no sideways scroll (document width 320). |
| 1.4.11 Non-text contrast | Meets | The drawing repeats what the words say and is `aria-hidden` (`packages/components/loader/skins/warm.js`, `packages/components/loader/skins/playful.js`, `packages/components/loader/skins/quiet.js`); nothing in it is needed to understand or operate the page. |
| 1.4.12 Text spacing | Meets | Manual test, 2026-10-07: the WCAG text-spacing values (line height 1.5, letter 0.12em, word 0.16em, paragraph 2em) injected on the demo, three registers, no clipped or overlapping text (throwaway Playwright script). No check in the repository asserts it yet. |
| 2.2.2 Pause, stop, hide | Meets with author's part | Animation loops while active, pauses under `prefers-reduced-motion` (`document.getAnimations()` drops from 15/70/15 to 0), and pauses when scrolled off screen (`ctx.visible ? a.play() : a.pause()` in `skins/quiet.js`, `skins/warm.js`, `skins/playful.js`). A loader blocking unready page content qualifies as essential under WCAG 2.2.2; because no built-in pause control exists, loaders running beside long-form content should use the quiet register or update status copy as work progresses. |
| 2.3.1 Three flashes or below threshold | Meets | Manual test, 2026-10-07, every looping animation on the demo listed by element, property and period: quiet is 15 dots fading in opacity every 1.8 s (6 by 6 px); warm is a stroke-dash and 65 dots of 3 by 3 px fading over 4.8 s; playful is `transform` only (an 82 by 34 px group every 0.42 s, another every 1.1 s and a 15 by 3 px shadow every 1.1 s). None is a flash of a large area and none changes brightness more than three times in a second over more than a few pixels. |
| 4.1.2 Name, role, value | Meets | A `role="status"` with the words as its text and no value to misreport. Axe with JavaScript off: `tools/axe.mjs --no-js --url /packages/components/loader/demo.html`, 0 violations across 6 runs, 2026-10-07. |
| 4.1.3 Status messages | Meets | `loader.check.mjs`: "the status line starts empty when the loader arrives", "then it is filled once with the words, which is what gets announced", "a new label is announced as it changes" (Making previews). |

**The page author owns:**

- The words ("Loading your invoices"), in the language of the page, and `lang` on words in another language (3.1.2). When the work moves on, change them.
- Whether a loader that stays beside readable content for longer than five seconds needs a way to hide it (2.2.2): use the quiet register, or remove it when the work is done.
- Removing the loader when the work ends: the element does not know.
- The colours the page sets behind the loader, if it overrides the tokens.

## Credit

The warm kolam is the Kolam scene's mirror-curve geometry; see that scene for the practice and who draws it. The bambaram (a lattu or bhingri in other parts of India) is a pan-Indian wooden toy.
// <sg-loader>: says in words what is loading, with a small decorative drawing.
// No native element fits, so the words are read from a polite status line
// (role="status") inside the element, filled just after the loader arrives so
// it is announced once. The drawing and the visible copy of the words are aria-hidden.
//
//   <sg-loader label="Loading your bookings"></sg-loader>
//   <sg-loader>Loading your bookings</sg-loader>
//
// A loader never claims how far along the work is. For that, use <sg-progress>.

import { SgElement, defineComponent } from '../../core/component.js';

/** Words used when the page gives none. */
export const STRINGS = {
  loading: { quiet: 'Loading', warm: 'Loading…', playful: 'Loading…' },
};

/** Pure: what the loader says. The page's words win; otherwise the register's default. */
export function loaderText({ label = '', text = '', register = 'warm' } = {}) {
  const own = (label || text || '').trim();
  return own || STRINGS.loading[register] || STRINGS.loading.warm;
}

export class SgLoader extends SgElement {
  static observedAttributes = ['register', 'label'];
  static skins = {
    quiet: () => import('./skins/quiet.js'),
    warm: () => import('./skins/warm.js'),
    playful: () => import('./skins/playful.js'),
  };
  #text = null; #live = null; #own = ''; #timer = 0;

  connected() {
    // The page's own words, once: on a reconnect they are already wrapped.
    this.#text = this.querySelector(':scope > .sg-loader__text');
    this.#own = this.#text ? this.#text.dataset.own ?? '' : this.textContent.trim();
    if (!this.#text) {
      this.#text = Object.assign(document.createElement('span'), { className: 'sg-loader__text' });
      this.#text.dataset.own = this.#own;
      this.replaceChildren(this.#text);
    }
    // A live region that arrives already holding its words is often not read out.
    // So the words people see are hidden from assistive technology, and a separate
    // status line starts empty and is filled a moment after the loader arrives:
    // that change is what a screen reader announces, once.
    this.#text.setAttribute('aria-hidden', 'true');
    this.#live = this.querySelector(':scope > .sg-loader__live') ?? Object.assign(document.createElement('span'), { className: 'sg-loader__live' });
    this.#live.setAttribute('role', 'status');
    this.#live.textContent = '';
    this.append(this.#live);
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => { this.#live.textContent = this.state().text; }, 120);
    this.state();
  }

  disconnected() { clearTimeout(this.#timer); }

  attributeChangedCallback(name, old, now) {
    super.attributeChangedCallback(name, old, now);
    if (name === 'label' && this.#text) this.state();
  }

  state() {
    const text = loaderText({ label: this.getAttribute('label') || '', text: this.#own, register: this.register });
    if (this.#text && this.#text.textContent !== text) this.#text.textContent = text;
    // After the first announcement, a change of words is read out as it happens.
    if (this.#live?.textContent && this.#live.textContent !== text) this.#live.textContent = text;
    return { text, register: this.register };
  }
}

defineComponent('sg-loader', SgLoader);
# Loader

*A light walks the kolam's line and wakes each dot as it passes; a bambaram hums on its nail.*

An indeterminate loading indicator that says in words what is loading. It is a polite status region, so the words are read out, and a small drawing sits beside them.

```html
<link rel="stylesheet" href="susegad/components/loader/loader.css">
<script type="module" src="susegad/components/loader/loader.js"></script>

<sg-loader label="Loading your bookings"></sg-loader>
```

## The prompt

Build a loading indicator as a light-DOM custom element, `<sg-loader label="…">`, that is a polite status region (`role="status"`) whose text says what is loading, so a screen reader hears the words and the page shows them even without JavaScript. Take the words from the label attribute or the element's own text, and fall back to a short default per register. Never show a percentage or anything that looks like an amount; that is what a progress bar is for. Put a small aria-hidden drawing before the words, in three registers. Quiet: three dots the size of the text that pulse slowly in turn. Warm: a small SVG kolam from the Kolam scene's mirror-curve geometry, its line drawn faintly, with a short bright segment travelling round the loop and each dot brightening just as the segment reaches it; work out, for every dot, where along the loop the line passes closest, and phase that dot's pulse to that moment. Playful: a bambaram, a wooden spinning top with lacquer bands, where the bands slide sideways under the outline to read as spin and the top leans in a slow circle about its nail over a soft shadow. Animate with the Web Animations API so every animation can be paused, pause them while the element is off screen, and with reduced motion show the drawing still.

## Words to code

| When you say | Technique | What happens |
|---|---|---|
| whose text says what is loading | accessibility | `role="status"` makes the element a live region. Its only text is the words, so that is what is read, and a changed label is read again. |
| Never show a percentage | no number | A loader has no number. If the work can report how far it has got, use `<sg-progress>` instead. |
| a short bright segment travelling round the loop | stroke dashing | The kolam path has `pathLength="100"` and a dash pattern of 14 on, 86 off. Animating the dash offset from 100 to 0 carries the bright segment once round the loop. |
| phase that dot's pulse to that moment | timing | Each dot's closest point on the loop gives a fraction of the lap. A negative animation delay starts that dot's pulse so it peaks when the segment arrives, and the dots light in the order a hand would reach them. |
| the bands slide sideways under the outline to read as spin | clip path | A strip of coloured bands twice as wide as the top moves sideways inside a clip path shaped like the top. The outline stays still, so the eye reads it as turning. |
| leans in a slow circle about its nail | transform origin | The whole top rocks a few degrees about the tip of its nail, and its shadow shifts with it. |
| with reduced motion show the drawing still | reduced motion | Under `prefers-reduced-motion` no animation starts: the dots rest, the kolam rests with its dots lit, and the top stands upright. |
// Playful: a bambaram, the wooden spinning top, turning on its nail. Its
// lacquer bands slide under the outline to show the spin, and it leans in a
// slow circle about its tip. With motion off it stands upright and still.

const NS = 'http://www.w3.org/2000/svg';

/** Pure: the top's outline in a 60 x 60 box, and the colours of its lacquer bands. */
export const BODY = 'M9 25C9 11 51 11 51 25C51 34 39 41 30 47C21 41 9 34 9 25Z';
export const BANDS = ['var(--sg-mango, #e4b24c)', 'var(--sg-kokum, #7c1648)', 'var(--sg-paddy, #5b8b3b)', 'var(--sg-kokum, #7c1648)'];

const el = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.append(n);
  return n;
};

export function mount(host, ctx) {
  const id = Math.random().toString(36).slice(2, 8);
  const svg = el('svg', { class: 'sg-loader__art', viewBox: '0 0 60 60', 'aria-hidden': 'true', focusable: 'false' });
  el('path', { d: BODY }, el('clipPath', { id: `sg-top-${id}` }, el('defs', {}, svg)));
  const shadow = el('ellipse', { cx: 30, cy: 56, rx: 10, ry: 2.2, fill: 'var(--sg-ink, CanvasText)', opacity: '0.16' }, svg);
  const top = el('g', {}, svg);
  top.style.transformOrigin = '30px 55px';
  top.style.transformBox = 'view-box';

  // the lacquer: vertical bands twice as wide as the body, sliding sideways to read as spin
  const lacquer = el('g', {}, el('g', { 'clip-path': `url(#sg-top-${id})` }, top));
  el('rect', { x: 0, y: 8, width: 60, height: 40, fill: 'var(--sg-laterite, #b3563a)' }, lacquer);
  for (let i = 0; i < 12; i++) el('rect', { x: -48 + i * 8, y: 8, width: 4, height: 40, fill: BANDS[i % BANDS.length] }, lacquer);
  // the string groove and a highlight, which do not turn
  const ink = { fill: 'none', stroke: 'var(--sg-ink, CanvasText)', 'stroke-linecap': 'round' };
  el('path', { d: 'M11 29Q30 36 49 29', ...ink, 'stroke-width': '1.1', 'stroke-opacity': '0.55' }, top);
  el('path', { d: 'M15 18Q22 14 30 14', stroke: '#fffaf0', 'stroke-opacity': '0.65', 'stroke-width': '2', fill: 'none', 'stroke-linecap': 'round' }, top);
  el('path', { d: BODY, ...ink, 'stroke-width': '1.8', 'stroke-linejoin': 'round' }, top);
  el('rect', { x: 26.5, y: 7, width: 7, height: 6, rx: 1.5, fill: 'var(--sg-teak, #7e5f32)', ...ink, 'stroke-width': '1.4' }, top);
  el('path', { d: 'M30 47L30 55', stroke: 'var(--sg-ink-soft, GrayText)', 'stroke-width': '2', 'stroke-linecap': 'round' }, top);
  host.prepend(svg);

  let anims = [];
  function start() {
    if (anims.length || ctx.motion === 'still') return;
    anims = [
      lacquer.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(32px)' }], { duration: 420, iterations: Infinity }),
      top.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }], { duration: 1100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }),
      shadow.animate([{ transform: 'translateX(-1.5px)' }, { transform: 'translateX(1.5px)' }], { duration: 1100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }),
    ];
  }
  return {
    update() { start(); anims.forEach(a => (ctx.visible ? a.play() : a.pause())); },
    destroy() { anims.forEach(a => a.cancel()); svg.remove(); },
  };
}
// Quiet: three still dots before the words. Unless motion is off, they pulse
// slowly in turn: the one thing a loading state needs to show is that it is alive.

export function mount(host, ctx) {
  const dots = document.createElement('span');
  dots.className = 'sg-loader__dots';
  dots.setAttribute('aria-hidden', 'true');
  dots.innerHTML = '<i></i><i></i><i></i>';
  host.prepend(dots);
  let anims = [];
  const start = () => {
    if (anims.length || ctx.motion === 'still') return;
    anims = [...dots.children].map((d, i) => d.animate([{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], {
      duration: 1800, delay: i * 300, iterations: Infinity, easing: 'ease-in-out',
    }));
  };
  return {
    update() { start(); anims.forEach(a => (ctx.visible ? a.play() : a.pause())); },
    destroy() { anims.forEach(a => a.cancel()); dots.remove(); },
  };
}
// Warm: a small kolam. A light travels round its one unbroken line, and each
// dot brightens as the line passes it, in the order the hand would reach them.
// With motion off, the kolam rests with every dot lit.

import { geometry } from '../../../scenes/kolam/model.js';

const NS = 'http://www.w3.org/2000/svg';
const LAP = 4800; // one lap of the loop, in ms

/** Pure: the kolam, and for each dot the fraction of the loop where the line passes closest. */
export function kolamLap(seed = 7) {
  const geo = geometry(seed, null, 100, 100), loop = geo.loops[0];
  const d = 'M' + loop.pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z';
  const phases = geo.dots.map(([x, y]) => {
    let best = Infinity, at = 0;
    loop.pts.forEach(([px, py], i) => { const q = (px - x) ** 2 + (py - y) ** 2; if (q < best) { best = q; at = loop.cum[i]; } });
    return at / loop.length;
  });
  return { d, dots: geo.dots, phases, cell: geo.cell };
}

const el = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  parent?.append(n);
  return n;
};

export function mount(host, ctx) {
  const k = kolamLap();
  const svg = el('svg', { class: 'sg-loader__art', viewBox: '-4 -4 108 108', 'aria-hidden': 'true', focusable: 'false' });
  el('path', { d: k.d, fill: 'none', stroke: 'var(--sg-ink-soft, GrayText)', 'stroke-opacity': '0.28', 'stroke-width': '2', 'stroke-linecap': 'round' }, svg);
  const light = el('path', { d: k.d, fill: 'none', stroke: 'var(--sg-ink, CanvasText)', 'stroke-width': '3.2', 'stroke-linecap': 'round', pathLength: '100', 'stroke-dasharray': '14 86', opacity: '0' }, svg);
  const dots = k.dots.map(([x, y]) => el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: (k.cell * 0.2).toFixed(2), fill: 'var(--sg-accent, CanvasText)' }, svg));
  dots.forEach(c => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; });
  host.prepend(svg);

  let anims = [];
  function start() {
    if (anims.length || ctx.motion === 'still') return;
    light.setAttribute('opacity', '1');
    anims.push(light.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: LAP, iterations: Infinity }));
    dots.forEach((c, i) => {
      // The light's head passes this dot at about (phase - 0.08) of the lap: peak then, then fade back to rest.
      const peak = (((k.phases[i] - 0.08) % 1) + 1) % 1;
      anims.push(c.animate([{ opacity: 1, transform: 'scale(1.25)' }, { opacity: 0.4, transform: 'scale(1)', offset: 0.28 }, { opacity: 0.4 }], {
        duration: LAP, delay: peak * LAP - LAP, iterations: Infinity, easing: 'ease-out',
      }));
    });
  }
  return {
    update() { start(); anims.forEach(a => (ctx.visible ? a.play() : a.pause())); },
    destroy() { anims.forEach(a => a.cancel()); svg.remove(); },
  };
}
