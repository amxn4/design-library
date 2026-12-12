// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// command palette (wired to the whole menu) — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">149</span><h3>Command palette</h3><div class=\"tags\"><i>\u2318K</i><i>wired live</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"command-palette-wired-whole-menu\" href=\"/r/command-palette-wired-whole-menu.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem;\">\n          <button class=\"btn\" id=\"palette-open\">open the palette \u2014 or press \u2318K</button>\n          <p style=\"font-family:var(--mono); font-size:.68rem; color:var(--dim); text-align:center;\">it indexes every pattern on this page (<span id=\"mm-lab-count\">\u2026</span>) \u2014<br>type a name or number, Enter jumps you there</p>\n        </div>\n        <p class=\"order\">Say: <b>\"add 149\"</b> \u2014 the defining SaaS interaction. This one actually navigates the menu: try \"glass\" or \"128\".</p>\n      </article>";

export function CommandPaletteWiredWholeMenu() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const $ = (s: string) => host.querySelector(s) as HTMLElement | null;
    let disposed = false;
    const cleanup: Array<() => void> = [];

    (async () => {
      if (disposed) return;
      try {
        /* ---- 149 · command palette (wired to the whole menu) ---- */
        {
          const overlay = document.createElement('div');
          overlay.id = 'palette-overlay';
          overlay.innerHTML = `<div class="palette">
            <input id="palette-input" placeholder="search patterns — try 'glass', 'quote', or a number…" autocomplete="off">
            <div class="p-list" id="palette-list"></div>
            <div class="p-hint">↑↓ navigate · Enter jump · Esc close</div>
          </div>`;
          document.body.appendChild(overlay);
          const input = overlay.querySelector('#palette-input');
          const listEl = overlay.querySelector('#palette-list');
          let index = null, results = [], sel = 0;
          function buildIndex() {
            if (index) return;
            index = [...document.querySelectorAll('article.card')].map((card) => ({
              num: card.querySelector('.num')?.textContent.trim() || '',
              title: card.querySelector('h3')?.textContent.trim() || '',
              card,
            })).filter((x) => x.num);
          }
          // The palette indexes every article.card on the page — state that count instead of a
          // number typed at authoring time, which drifts the moment a card is added or removed
          // (this one read "158" while the page had grown to 566).
          buildIndex();
          input.placeholder = `search ${index.length} patterns — try 'glass', 'quote', or a number…`;
          const labCount = document.getElementById('mm-lab-count');
          if (labCount) labCount.textContent = index.length;
          function renderList(q) {
            const query = q.trim().toLowerCase();
            results = index.filter((x) => !query || x.num.includes(query) || x.title.toLowerCase().includes(query))
              .sort((a, b) => {
                const as = a.title.toLowerCase().startsWith(query) || a.num === query ? 0 : 1;
                const bs = b.title.toLowerCase().startsWith(query) || b.num === query ? 0 : 1;
                return as - bs;
              }).slice(0, 9);
            sel = 0;
            listEl.innerHTML = results.map((x, i) =>
              `<div class="p-item${i === 0 ? ' sel' : ''}" data-i="${i}"><span class="pn">${x.num}</span><span>${x.title}</span></div>`).join('')
              || '<div class="p-item">nothing matches</div>';
            listEl.querySelectorAll('.p-item[data-i]').forEach((el) => el.addEventListener('click', () => jump(results[Number(el.dataset.i)])));
          }
          function jump(hit) {
            if (!hit) return;
            close();
            const body = hit.card.closest('.sec-body');
            if (body?.classList.contains('closed')) {
              body.previousElementSibling.querySelector('.section-head').click();
            }
            requestAnimationFrame(() => {
              const y = window.scrollY + hit.card.getBoundingClientRect().top - innerHeight * 0.18;
              (window.lenis ? window.lenis.scrollTo(y, { duration: 1 }) : window.scrollTo(0, y));
              gsap.fromTo(hit.card, { boxShadow: '0 0 0 2px rgba(183,255,46,0.9)' },
                { boxShadow: '0 0 0 2px rgba(183,255,46,0)', duration: 1.6, delay: 0.6 });
            });
          }
          function open() {
            buildIndex();
            overlay.classList.add('show');
            input.value = '';
            renderList('');
            input.focus();
          }
          function close() { overlay.classList.remove('show'); }
          document.getElementById('palette-open').addEventListener('click', open);
          window.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); overlay.classList.contains('show') ? close() : open(); }
            if (!overlay.classList.contains('show')) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, results.length - 1); paint(); e.preventDefault(); }
            if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
            if (e.key === 'Enter') jump(results[sel]);
          });
          function paint() {
            listEl.querySelectorAll('.p-item').forEach((el, i) => el.classList.toggle('sel', i === sel));
          }
          input.addEventListener('input', () => renderList(input.value));
          overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
        }
      } catch (err: any) {
        console.warn("[motion-menu] command-palette-wired-whole-menu failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CommandPaletteWiredWholeMenu;
