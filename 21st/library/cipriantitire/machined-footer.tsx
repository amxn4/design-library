/**
 * Machined Footer — TACTILE UI block, cut 3 (00.3).
 *
 * A site footer made as the bottom panel of a device: a screwed face plate
 * with a row of machined vents, the brand and a changelog field with its one
 * contrast key, four columns of links printed on the plate, a recessed status
 * window with a real lamp (green, amber or red), a two-position finish
 * selector that switches the whole page between aluminium and graphite, and
 * along the base the legal line and a stamped build number.
 *
 * Mechanism: CSS and a little DOM. The finish selector is a native radio
 * group dressed as a slide switch; it writes `data-finish` on <html> and
 * remembers it in localStorage['tui-finish'] exactly as the kit's own key does,
 * and follows a finish changed elsewhere. The changelog form validates with
 * the platform (type=email, required), says how to fix a mistake, and either
 * posts to `action` or fires `mf-subscribe` with the address.
 *
 * Cost at rest: nothing runs. The thumb slides 180ms; reduced motion snaps.
 *
 * Accessibility: a <footer> (contentinfo when it is the page's), a nav named
 * "Footer" with an h2 per column, a status line whose words say what the lamp
 * means, a fieldset with a legend for the selector, a labelled field whose
 * hint is live and tied to it.
 */

export const COLUMNS = Object.freeze([
  Object.freeze({ id: 'product', title: 'Product', links: Object.freeze(['Runtime', 'Deploys', 'Traces', 'Pricing', 'Changelog']) }),
  Object.freeze({ id: 'docs', title: 'Docs', links: Object.freeze(['Quickstart', 'API reference', 'CLI', 'SDKs', 'Self-hosting']) }),
  Object.freeze({ id: 'company', title: 'Company', links: Object.freeze(['About', 'Customers', 'Careers', 'Security', 'Contact']) }),
  Object.freeze({ id: 'legal', title: 'Legal', links: Object.freeze(['Terms', 'Privacy', 'DPA', 'Sub-processors', 'Cookies']) }),
]);

/** What the lamp in the status window says, in words beside it. */
export const STATUSES = Object.freeze({
  normal: Object.freeze({ lamp: 'green', words: 'All systems normal', detail: '99.99% uptime over 90 days' }),
  degraded: Object.freeze({ lamp: 'amber', words: 'Degraded: slower cold starts in eu-west', detail: 'Investigating since 14:02 UTC' }),
  outage: Object.freeze({ lamp: 'red', words: 'Partial outage: run scheduling', detail: 'Next update in 15 minutes' }),
});

export const FINISHES = Object.freeze(['auto', 'aluminium', 'graphite']);
export const STORAGE_KEY = 'tui-finish';

export const DEFAULTS = Object.freeze({
  brand: 'Lode',
  tagline: 'The runtime for agents that touch production.',
  status: 'normal',
  newsletter: true,
  action: '',
  finishSwitch: true,
  rev: '2026.09',
  build: '4f2a91c',
  legal: '© 2026 Lode Systems Ltd. Registered in England and Wales.',
  finish: 'auto',
});

/** A kebab slug for a link's href: "API reference" → "api-reference". */
export const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');

/** The stamp on the base, as a fitter would read it. */
export const stamp = (rev, build) => `Rev. ${rev} · Build ${build}`;

/** Only a plausible address passes; the platform's own check runs in the browser. */
export const looksLikeEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s).trim());

/** What the hint under the field says for an address. */
export function hintFor(value) {
  const v = String(value).trim();
  if (!v) return { error: true, text: 'Add your email address, e.g. you@company.example.' };
  if (!v.includes('@')) return { error: true, text: 'Add the @ and the part after it, e.g. you@company.example.' };
  if (!looksLikeEmail(v)) return { error: true, text: 'Add the part after the @, e.g. you@company.example.' };
  return { error: false, text: `Added. The next changelog reaches ${v} on Thursday.` };
}

export function normalise(opts = {}, prev = DEFAULTS) {
  const o = { ...prev, ...opts };
  for (const k of ['brand', 'tagline', 'action', 'rev', 'build', 'legal']) o[k] = String(o[k] ?? '');
  if (!STATUSES[o.status]) o.status = DEFAULTS.status;
  o.newsletter = o.newsletter !== false && o.newsletter !== 'false';
  o.finishSwitch = o.finishSwitch !== false && o.finishSwitch !== 'false';
  if (!FINISHES.includes(o.finish)) o.finish = 'auto';
  // A form may post only to http(s) or a relative path: never javascript: or data:.
  if (o.action && !/^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(o.action.trim())) o.action = '';
  return o;
}

export function resolveFinish(own, around, prefersDark, tone) {
  if (own === 'aluminium' || own === 'graphite') return own;
  if (around === 'aluminium' || around === 'graphite') return around;
  // Any other finish around it (another family's: porcelain, black) by its tone.
  if (tone === 'light' || tone === 'dark') return tone === 'dark' ? 'graphite' : 'aluminium';
  return prefersDark ? 'graphite' : 'aluminium';
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let seq = 0;

/**
 * @param {HTMLElement} host
 * @param {object} opts see DEFAULTS
 * @returns {{ root: HTMLElement, update(opts: object): void, destroy(): void, setStatus(s: string): void }}
 */
export function mount(host, opts = {}) {
  let o = normalise(opts);
  const uid = `mf${(seq += 1)}`;
  const root = document.createElement('footer');
  root.className = 'mf';
  root.dataset.block = 'machined-footer';
  host.append(root);
  const page = document.documentElement;
  const dark = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;

  const render = () => {
    const st = STATUSES[o.status];
    const cols = COLUMNS.map((c) => `<div class="mf-col">
        <h2 class="mf-h" id="${uid}-${c.id}">${c.title}</h2>
        <ul role="list" aria-labelledby="${uid}-${c.id}">${c.links.map((l) => `<li><a href="#${slug(l)}">${esc(l)}</a></li>`).join('')}</ul>
      </div>`).join('');
    root.dataset.status = o.status;
    root.innerHTML = `<div class="mf-wrap">
  <div class="mf-panel">
    <span class="mf-screw mf-screw--tl" aria-hidden="true"></span><span class="mf-screw mf-screw--tr" aria-hidden="true"></span>
    <span class="mf-screw mf-screw--bl" aria-hidden="true"></span><span class="mf-screw mf-screw--br" aria-hidden="true"></span>
    <div class="mf-top">
      <div class="mf-brandcol">
        <a class="mf-brand" href="#top"><span class="mf-lamp" data-lamp="green" data-on aria-hidden="true"></span><span data-f="brand"></span></a>
        <p class="mf-tag" data-f="tagline"></p>
        ${o.newsletter ? `<form class="mf-form" novalidate${o.action ? ` action="${esc(o.action)}" method="post"` : ''}>
          <label class="mf-label" for="${uid}-email">Changelog, every other Thursday</label>
          <div class="mf-combo">
            <input class="mf-input" id="${uid}-email" name="email" type="email" required autocomplete="email" placeholder="you@company.example" aria-describedby="${uid}-hint">
            <button class="mf-key" type="submit">Subscribe</button>
          </div>
          <p class="mf-hint" id="${uid}-hint" aria-live="polite">One email, no tracking pixels. Leave any time.</p>
        </form>` : ''}
      </div>
      <nav class="mf-nav" aria-label="Footer">${cols}</nav>
      <div class="mf-vents" aria-hidden="true"></div>
    </div>
    <div class="mf-strip">
      <p class="mf-status" role="status"><span class="mf-lamp" data-lamp="${st.lamp}" data-on aria-hidden="true"></span><span class="mf-status-words" data-f="words">${esc(st.words)}</span><span class="mf-status-detail" data-f="detail">${esc(st.detail)}</span><a class="mf-status-link" href="#status">Status page<span aria-hidden="true"> →</span></a></p>
      ${o.finishSwitch ? `<fieldset class="mf-finish">
        <legend class="mf-label">Finish</legend>
        <div class="mf-slide">
          <label class="mf-pos"><input type="radio" name="${uid}-finish" value="aluminium"><span>Aluminium</span></label>
          <span class="mf-track" aria-hidden="true"><span class="mf-thumb"></span></span>
          <label class="mf-pos"><input type="radio" name="${uid}-finish" value="graphite"><span>Graphite</span></label>
        </div>
      </fieldset>` : ''}
    </div>
    <div class="mf-base">
      <p class="mf-legal" data-f="legal"></p>
      <p class="mf-stamp" data-f="stamp"></p>
    </div>
  </div>
</div>`;
    const $ = (f) => root.querySelector(`[data-f="${f}"]`);
    $('brand').textContent = o.brand;
    $('tagline').textContent = o.tagline;
    $('legal').textContent = o.legal;
    $('stamp').textContent = stamp(o.rev, o.build);
    syncSwitch();
  };

  // ---------------------------------------------------------------- the finish: its own, and the page's selector
  const pageFinish = () => {
    const f = page.dataset.finish;
    const t = page.dataset.tone;
    return f === 'aluminium' || f === 'graphite' ? f : ((t === 'light' || t === 'dark' ? t === 'dark' : dark?.matches) ? 'graphite' : 'aluminium');
  };
  const applyFinish = () => {
    const f = resolveFinish(o.finish, host.closest('[data-finish]')?.dataset.finish, dark?.matches, host.closest('[data-tone="light"], [data-tone="dark"]')?.dataset.tone);
    if (root.dataset.finish !== f) root.dataset.finish = f;
  };
  function syncSwitch() {
    const f = pageFinish();
    for (const r of root.querySelectorAll('.mf-finish input')) r.checked = r.value === f;
  }
  const onFinishObs = () => { applyFinish(); syncSwitch(); };
  const finishObs = new MutationObserver(onFinishObs);
  finishObs.observe(page, { attributes: true, attributeFilter: ['data-finish'], subtree: true });
  dark?.addEventListener('change', onFinishObs);

  const onChange = (e) => {
    const r = e.target;
    if (!r.matches?.('.mf-finish input') || !r.checked) return;
    page.dataset.finish = r.value;
    try { localStorage.setItem(STORAGE_KEY, r.value); } catch { /* the choice lasts the page */ }
  };

  // ---------------------------------------------------------------- the changelog field
  const onSubmit = (e) => {
    const form = e.target.closest('.mf-form');
    if (!form) return;
    const input = form.querySelector('input');
    const hint = form.querySelector('.mf-hint');
    const h = hintFor(input.value);
    const bad = h.error || !input.checkValidity();
    form.toggleAttribute('data-error', bad);
    input.setAttribute('aria-invalid', String(bad));
    if (bad) {
      e.preventDefault();
      hint.textContent = h.error ? h.text : hintFor('x@').text;
      input.focus();
      return;
    }
    root.dispatchEvent(new CustomEvent('mf-subscribe', { bubbles: true, detail: { email: input.value.trim() } }));
    if (o.action) return; // the platform posts it
    e.preventDefault();
    hint.textContent = h.text;
    form.setAttribute('data-done', '');
    input.value = '';
  };
  const onInput = (e) => {
    const form = e.target.closest?.('.mf-form');
    if (!form || !form.hasAttribute('data-error')) return;
    if (!hintFor(e.target.value).error) {
      form.removeAttribute('data-error');
      e.target.setAttribute('aria-invalid', 'false');
    }
  };
  root.addEventListener('change', onChange);
  root.addEventListener('submit', onSubmit);
  root.addEventListener('input', onInput);

  render();
  applyFinish();

  return {
    root,
    /** Set the lamp and its words from outside: 'normal' | 'degraded' | 'outage'. */
    setStatus(s) {
      o = normalise({ status: s }, o);
      const st = STATUSES[o.status];
      root.dataset.status = o.status;
      root.querySelector('.mf-status .mf-lamp').dataset.lamp = st.lamp;
      root.querySelector('[data-f="words"]').textContent = st.words;
      root.querySelector('[data-f="detail"]').textContent = st.detail;
    },
    update(next = {}) {
      o = normalise(next, o);
      render();
      applyFinish();
    },
    destroy() {
      root.removeEventListener('change', onChange);
      root.removeEventListener('submit', onSubmit);
      root.removeEventListener('input', onInput);
      finishObs.disconnect();
      dark?.removeEventListener('change', onFinishObs);
      root.remove();
    },
  };
}

export default { mount };
/* Machined Footer — TACTILE UI block, cut 3 (00.3). Everything under .mf.
   Face: Instrument Sans (SIL OFL 1.1), shipped beside this file with its
   licence. The tokens are the Tactile UI Kit's own names and values, defined
   here so the block needs nothing else; machined-footer.mjs writes the
   resolved finish on the root. */

@font-face { font-family: 'MF Instrument Sans'; src: url('./InstrumentSans-Regular.woff2') format('woff2'), url('https://tactileui.dev/originals/blocks/machined-footer/InstrumentSans-Regular.woff2') format('woff2'); font-weight: 400; font-style: normal; font-display: swap; }
@font-face { font-family: 'MF Instrument Sans'; src: url('./InstrumentSans-Bold.woff2') format('woff2'), url('https://tactileui.dev/originals/blocks/machined-footer/InstrumentSans-Bold.woff2') format('woff2'); font-weight: 700; font-style: normal; font-display: swap; }

/* ------------------------------------------------------------------ tokens */
.mf {
  color-scheme: light;
  --tui-desk: #d8d7d2;
  --tui-face: #e6e6e2;
  --tui-face-hi: #f2f2ef;
  --tui-face-lo: #cbccc8;
  --tui-well: #d3d4d0;
  --tui-skirt: #a4a5a1;
  --tui-ink: #1b1c1e;
  --tui-ink-2: #4b4d51;
  --tui-ink-3: #6c6e72;
  --tui-rule: rgb(27 28 30 / 0.16);
  --tui-cap: #1e1f21;
  --tui-cap-hi: #2d2e31;
  --tui-cap-skirt: #070708;
  --tui-cap-ink: #efede8;
  --tui-cap-hl: rgb(255 255 255 / 0.14);
  --tui-hl: rgb(255 255 255 / 0.9);
  --tui-sh: 24 25 28;
  --tui-sh-a: 0.24;
  --tui-grain: 0.5;
  --tui-focus: #1b1c1e;
  --tui-green: #3fa34d;
  --tui-amber: #f29f05;
  --tui-red: #d93a2b;
  --tui-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --tui-well-fill: linear-gradient(to bottom, color-mix(in oklab, var(--tui-well) 86%, rgb(var(--tui-sh))), var(--tui-well) 55%);
  --tui-raised:
    inset 0 1px 0 var(--tui-hl),
    0 0 0 1px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 0.35)),
    0 1px 1.5px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.2)),
    0 5px 12px -5px rgb(var(--tui-sh) / var(--tui-sh-a));
  --tui-inset:
    inset 0 3px 3px -2px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 2.6)),
    inset 0 9px 12px -9px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.8)),
    inset 0 0 0 1px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 0.45)),
    inset 0 -1px 0 color-mix(in oklab, var(--tui-hl) 60%, transparent),
    0 1px 0 var(--tui-hl),
    0 -1px 0 rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 0.35));
  --tui-pressed:
    inset 0 5px 5px -4px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 3)),
    inset 4px 0 4px -4px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.4)),
    inset -4px 0 4px -4px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.4)),
    0 -1px 0 rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.3)),
    0 1px 0 var(--tui-hl);
  --tui-screw: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3CradialGradient id='g' cx='.38' cy='.32' r='.75'%3E%3Cstop offset='0' stop-color='%23fbfbf9'/%3E%3Cstop offset='1' stop-color='%239d9e9a'/%3E%3C/radialGradient%3E%3Ccircle cx='5' cy='5' r='4.3' fill='url(%23g)' stroke='%23000' stroke-opacity='.35' stroke-width='.5'/%3E%3Cpath d='M2.4 6.3 7.6 3.7' stroke='%23000' stroke-opacity='.55' stroke-width='.9' stroke-linecap='round'/%3E%3C/svg%3E");
  --tui-noise: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.28 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  /* A machined vent slot: dark, its right wall catching the lamp. */
  --mf-slot: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='28' viewBox='0 0 12 28'%3E%3Crect x='4' y='1' width='4.4' height='26' rx='2.2' fill='black' fill-opacity='.62'/%3E%3Crect x='4.4' y='1.5' width='1.6' height='24' rx='.8' fill='black' fill-opacity='.4'/%3E%3Crect x='7.3' y='4' width='1.1' height='21' rx='.55' fill='white' fill-opacity='.6'/%3E%3Crect x='4.6' y='25.2' width='3.4' height='1.2' rx='.6' fill='white' fill-opacity='.45'/%3E%3C/svg%3E");
  --mf-slot-dark: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='28' viewBox='0 0 12 28'%3E%3Crect x='4' y='1' width='4.4' height='26' rx='2.2' fill='black' fill-opacity='.85'/%3E%3Crect x='4.4' y='1.5' width='1.6' height='24' rx='.8' fill='black' fill-opacity='.4'/%3E%3Crect x='7.3' y='4' width='1.1' height='21' rx='.55' fill='white' fill-opacity='.16'/%3E%3Crect x='4.6' y='25.2' width='3.4' height='1.2' rx='.6' fill='white' fill-opacity='.12'/%3E%3C/svg%3E");
  --mf-sans: 'MF Instrument Sans', 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;

  position: relative;
  display: block;
  container: mf / inline-size;
  background: var(--tui-desk);
  color: var(--tui-ink);
  font: 400 14px/1.5 var(--mf-sans);
  font-feature-settings: 'tnum' 1;
  -webkit-font-smoothing: antialiased;
}
.mf[data-finish='graphite'] {
  color-scheme: dark;
  --tui-desk: #0e0f10;
  --tui-face: #1b1c1e;
  --tui-face-hi: #28292c;
  --tui-face-lo: #141516;
  --tui-well: #121315;
  --tui-skirt: #09090a;
  --tui-ink: #e8e6e1;
  --tui-ink-2: #a6a7a9;
  --tui-ink-3: #7a7c7f;
  --tui-rule: rgb(232 230 225 / 0.11);
  --tui-cap: #e9e7e2;
  --tui-cap-hi: #f6f4ef;
  --tui-cap-skirt: #a8a7a3;
  --tui-cap-ink: #17181a;
  --tui-cap-hl: rgb(255 255 255 / 0.8);
  --tui-hl: rgb(255 255 255 / 0.11);
  --tui-well-fill: linear-gradient(to bottom, #070808, var(--tui-well) 45%, #17181a);
  --tui-sh: 0 0 0;
  --tui-sh-a: 0.55;
  --tui-grain: 0.35;
  --tui-focus: #e8e6e1;
  --mf-slot: var(--mf-slot-dark);
}
.mf *, .mf *::before, .mf *::after { box-sizing: border-box; }
.mf p, .mf ul, .mf h2, .mf fieldset { margin: 0; }

/* ------------------------------------------------------------------ the panel */
.mf-wrap {
  width: min(100% - 2 * clamp(12px, 3cqi, 40px), 1320px);
  margin-inline: auto;
  padding-block: clamp(32px, 5cqi, 72px) clamp(16px, 2.4cqi, 32px);
}
.mf-panel {
  position: relative;
  isolation: isolate;
  padding: clamp(40px, 4.4cqi, 56px) clamp(22px, 3.6cqi, 52px) 0;
  border-radius: 14px;
  background: var(--tui-face);
  box-shadow: var(--tui-raised);
}
.mf-panel::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--tui-noise), linear-gradient(170deg, rgb(255 255 255 / 0.06), transparent 40%);
  opacity: var(--tui-grain);
  pointer-events: none;
}
.mf-screw {
  position: absolute;
  width: 9px;
  height: 9px;
  background: var(--tui-screw) center / contain no-repeat;
  filter: drop-shadow(0 0.5px 0 var(--tui-hl));
}
.mf-screw--tl { left: 12px; top: 12px; }
.mf-screw--tr { right: 12px; top: 12px; }
.mf-screw--bl { left: 12px; bottom: 12px; }
.mf-screw--br { right: 12px; bottom: 12px; }
/* Vents cut along the top edge of the plate, between the upper screws. */
.mf-vents {
  position: absolute;
  top: 16px;
  right: clamp(40px, 5cqi, 64px);
  width: min(30%, 288px);
  height: 28px;
  background: var(--mf-slot) 0 0 / 12px 28px repeat-x;
}

.mf-top {
  display: grid;
  grid-template-columns: minmax(250px, 1fr) minmax(0, 2fr);
  gap: 40px clamp(32px, 5cqi, 80px);
  padding-bottom: clamp(28px, 3.4cqi, 44px);
}
.mf-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font: 700 22px/1 var(--mf-sans);
  letter-spacing: -0.03em;
  color: var(--tui-ink);
  text-decoration: none;
  border-radius: 4px;
}
.mf-tag { margin-top: 10px; max-width: 30ch; color: var(--tui-ink-2); font-size: 14px; text-wrap: pretty; }
.mf-label {
  display: block;
  padding: 0;
  font: 700 10.5px/1.2 var(--mf-sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--tui-ink-2);
}

/* The changelog field: a cut in the plate with the one contrast key in it. */
.mf-form { display: grid; gap: 8px; margin-top: 28px; max-width: 380px; }
.mf-combo {
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  background: var(--tui-well-fill) var(--tui-well);
  box-shadow: var(--tui-inset);
}
.mf-combo:has(.mf-input:focus-visible) { outline: 2px solid var(--tui-focus); outline-offset: 2px; }
.mf-form[data-error] .mf-combo { box-shadow: 0 0 0 1.5px color-mix(in oklab, var(--tui-red) 85%, transparent), 0 0 8px -2px color-mix(in oklab, var(--tui-red) 45%, transparent), var(--tui-inset); }
.mf-input {
  flex: 1;
  min-width: 0;
  height: 36px;
  padding: 0 10px;
  border: 0;
  background: transparent;
  font: 400 14px/1 var(--mf-sans);
  color: var(--tui-ink);
  outline: none;
}
.mf-input::placeholder { color: var(--tui-ink-3); }
.mf-key {
  appearance: none;
  flex: none;
  height: 36px;
  padding: 0 16px;
  border: 0;
  border-radius: 7px;
  font: 700 12.5px/1 var(--mf-sans);
  letter-spacing: 0.01em;
  color: var(--tui-cap-ink);
  cursor: pointer;
  background:
    radial-gradient(120% 90% at 50% 0%, rgb(255 255 255 / 0.1), transparent 60%),
    linear-gradient(var(--tui-cap-hi), var(--tui-cap));
  box-shadow:
    inset 0 1px 0 var(--tui-cap-hl),
    0 2px 0 var(--tui-cap-skirt),
    0 3px 2px rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.4)),
    0 8px 12px -6px rgb(var(--tui-sh) / var(--tui-sh-a));
  transition: transform 70ms var(--tui-ease), box-shadow 70ms var(--tui-ease);
}
.mf-key:active { transform: translateY(2px); box-shadow: var(--tui-pressed); }
.mf-hint { font-size: 12.5px; color: var(--tui-ink-2); padding-left: 2px; }
/* The words of an error are the lamp's red, darkened on aluminium and lightened
   on graphite until they read at 4.5:1; the well's red lip is the lamp's own. */
.mf-form[data-error] .mf-hint { color: #b3261a; }
.mf[data-finish='graphite'] .mf-form[data-error] .mf-hint { color: #ff8a7e; }

/* Printed columns. */
.mf-nav { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px 24px; }
.mf-h {
  margin-bottom: 16px;
  font: 700 10.5px/1.2 var(--mf-sans);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--tui-ink-2);
}
.mf-col ul { display: grid; gap: 11px; padding: 0; list-style: none; }
.mf-col a, .mf-status-link {
  color: var(--tui-ink);
  font-size: 14px;
  text-decoration: none;
  border-radius: 3px;
}
.mf-col a:hover, .mf-status-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.mf :focus-visible { outline: 2px solid var(--tui-focus); outline-offset: 3px; }

/* ------------------------------------------------------------------ the status window and the selector */
.mf-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px 32px;
  padding: 12px 12px 12px 18px;
  border-radius: 11px;
  background: var(--tui-well-fill) var(--tui-well);
  box-shadow: var(--tui-inset);
}
.mf-status { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; min-width: 0; font-size: 13.5px; }
.mf-status-words { font-weight: 700; }
.mf-status-detail { color: var(--tui-ink-2); }
.mf-status-link { font-size: 13.5px; font-weight: 700; }

/* A lamp: always visible; lit, it glows its colour. */
.mf-lamp {
  --c: var(--tui-green);
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.25), transparent 55%), color-mix(in oklab, var(--c) 22%, var(--tui-face-lo));
  box-shadow: inset 0 1px 1.5px rgb(0 0 0 / 0.45), 0 1px 0 var(--tui-hl);
}
.mf-lamp[data-lamp='amber'] { --c: var(--tui-amber); }
.mf-lamp[data-lamp='red'] { --c: var(--tui-red); }
.mf-lamp[data-on] {
  background: radial-gradient(circle at 35% 30%, rgb(255 255 255 / 0.85), transparent 45%), var(--c);
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.2), 0 0 6px 1px color-mix(in oklab, var(--c) 70%, transparent), 0 0 14px 2px color-mix(in oklab, var(--c) 30%, transparent);
}
.mf-brand .mf-lamp { width: 7px; height: 7px; }

/* The finish selector: a two-position slide, its legends printed either side. */
.mf-finish { display: flex; align-items: center; gap: 14px; padding: 0; border: 0; min-inline-size: 0; }
.mf-finish legend { float: left; margin-right: 4px; }
.mf-slide { display: flex; align-items: center; gap: 10px; }
.mf-pos { position: relative; cursor: pointer; font-size: 12.5px; font-weight: 700; color: var(--tui-ink-2); user-select: none; }
.mf-pos input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; pointer-events: none; }
.mf-pos:has(input:checked) { color: var(--tui-ink); }
.mf-track {
  position: relative;
  width: 48px;
  height: 24px;
  border-radius: 7px;
  background: var(--tui-well-fill) var(--tui-well);
  box-shadow: var(--tui-inset);
}
/* Cut again inside the window, so it reads a step deeper. */
.mf-strip .mf-track { background: linear-gradient(to bottom, rgb(0 0 0 / 0.22), rgb(0 0 0 / 0.06)), var(--tui-well); }
.mf-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 24px;
  height: 20px;
  border-radius: 5px;
  background:
    repeating-linear-gradient(90deg, transparent 0 2px, rgb(var(--tui-sh) / 0.22) 2px 3px, var(--tui-hl) 3px 4px) center / 11px 9px no-repeat,
    linear-gradient(var(--tui-face-hi), color-mix(in oklab, var(--tui-face-hi) 90%, rgb(var(--tui-sh))));
  box-shadow: var(--tui-raised);
  transition: transform 180ms var(--tui-ease);
}
.mf-slide:has(input[value='graphite']:checked) .mf-thumb { transform: translateX(20px); }
.mf-slide:has(input:focus-visible) .mf-track { outline: 2px solid var(--tui-focus); outline-offset: 3px; }

/* ------------------------------------------------------------------ the base */
.mf-base {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 24px;
  padding: 18px 0 24px;
}
.mf-legal { font-size: 12.5px; color: var(--tui-ink-2); }
/* The build number, stamped into the plate: the letters sit below the
   surface, so their lower edge catches the lamp. */
.mf-stamp {
  font: 700 10.5px/1 var(--mf-sans);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--tui-ink-2);
  text-shadow: 0 1px 0 var(--tui-hl), 0 -0.5px 0 rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.2));
  font-variant-numeric: tabular-nums;
  /* A stamped box round it, pressed in like the letters. */
  padding: 6px 9px 5px;
  border-radius: 4px;
  box-shadow: inset 0 1px 0 rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 1.1)), inset 0 -1px 0 var(--tui-hl), inset 1px 0 0 rgb(var(--tui-sh) / calc(var(--tui-sh-a) * 0.6)), inset -1px 0 0 var(--tui-hl);
  margin-right: 10px;
}

/* ------------------------------------------------------------------ re-composed by the width it is given */
@container mf (max-width: 959px) {
  .mf-top { grid-template-columns: minmax(0, 1fr); }
  .mf-nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mf-panel { padding-top: 60px; }
  /* A tablet: the brand on the left, the field beside it, then the links. */
  .mf-brandcol { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); column-gap: 40px; align-items: start; }
  .mf-brandcol > .mf-brand { justify-self: start; }
  .mf-form { grid-column: 2; grid-row: 1 / span 2; margin-top: 0; max-width: none; }
}
@container mf (max-width: 559px) {
  .mf-brandcol { display: block; }
  .mf-form { margin-top: 28px; }
  .mf-nav { grid-template-columns: minmax(0, 1fr); gap: 22px; }
  /* One column of groups; inside each, the links flow in a line, each a 32px target. */
  .mf-h { margin-bottom: 6px; }
  .mf-col ul { display: flex; flex-wrap: wrap; gap: 0 20px; }
  .mf-col a { display: inline-block; padding: 6px 0; }
  .mf-vents { top: 14px; right: 36px; width: 38%; height: 22px; background-size: 10px 22px; }
  .mf-strip { flex-direction: column; align-items: flex-start; padding: 14px 14px 16px; }
  .mf-status { gap: 6px 10px; }
  .mf-status-detail { flex-basis: 100%; padding-left: 20px; }
  .mf-status-link { padding-left: 20px; }
  .mf-base { flex-direction: column; align-items: flex-start; padding-bottom: 30px; }
}

@media (prefers-reduced-motion: reduce) {
  .mf-thumb, .mf-key { transition: none; }
}
Copyright 2022 The Instrument Sans Project Authors (https://github.com/Instrument/instrument-sans)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
<!doctype html>
<html lang="en">
<!-- Machined Footer v0.1.0: Tactile UI
     Put this file beside the folder and serve them over HTTP (any static
     server that knows .woff2):
       ./machined-footer/   machined-footer.mjs, machined-footer.css, InstrumentSans-Regular.woff2, InstrumentSans-Bold.woff2, InstrumentSans-OFL.txt
     No framework, no build step, no image. The finish selector writes
     data-finish on <html> and remembers it in localStorage['tui-finish'];
     the script in <head> restores it before first paint. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>(function(){var f;try{f=localStorage.getItem('tui-finish')}catch(e){}if(f==='aluminium'||f==='graphite')document.documentElement.dataset.finish=f})()</script>
<title>Footer</title>
<link rel="stylesheet" href="./machined-footer/machined-footer.css">
<style>
  body { margin: 0; }
</style>
</head>
<body>
<main style="min-height: 40vh"></main>
<div id="footer"></div>
<script type="module">
import { mount } from './machined-footer/machined-footer.mjs';

const footer = mount(document.getElementById('footer'), {
  brand: "Lode",
  tagline: "The runtime for agents that touch production.",
  status: "normal",
  newsletter: true,
  action: "",
  finishSwitch: true,
  rev: "2026.09",
  build: "4f2a91c",
  legal: "© 2026 Lode Systems Ltd. Registered in England and Wales.",
  finish: "auto",
});

// footer.setStatus('outage')      the lamp turns red and the words say why
// footer.root.addEventListener('mf-subscribe', (e) => fetch('/subscribe', { method: 'POST', body: e.detail.email }))
// footer.destroy()                removes the footer and its listeners
</script>
</body>
</html>MIT License

Copyright (c) 2026 Ciprian Titire

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
