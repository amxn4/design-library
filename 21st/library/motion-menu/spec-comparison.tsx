// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// spec comparison — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">121</span><h3>Spec comparison</h3><div class=\"tags\"><i>furniture</i><i>SaaS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"spec-comparison\" href=\"/r/spec-comparison.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"flex-direction:column; gap:1rem; padding:1.2rem 0;\">\n          <div class=\"compare\"><table id=\"cmp-table\"></table></div>\n          <button class=\"btn\" id=\"cmp-btn\">highlight differences</button>\n        </div>\n        <p class=\"order\">Say: <b>\"compare with 121\"</b> \u2014 side-by-side specs where the differences light up. Kills choice paralysis at the decision moment.</p>\n      </article>";

export function SpecComparison() {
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
        /* ---- 121 · spec comparison ---- */
        {
          const ROWS = [
            ['Price', '$1,240', '$980', 1],
            ['Lead time', '2 wk', '8 wk', 0],
            ['Frame', 'aluminium', 'polymer', 0],
            ['Warranty', '10 yr', '10 yr', -1],
            ['Assembly', 'pre-built', 'flat-pack', 0],
          ];
          const table = document.getElementById('cmp-table');
          table.innerHTML = '<tr><th></th><th>Model A</th><th>Model B</th></tr>' +
            ROWS.map(([k, a, b]) => `<tr><td>${k}</td><td>${a}</td><td>${b}</td></tr>`).join('');
          let shown = false;
          document.getElementById('cmp-btn').addEventListener('click', function () {
            shown = !shown;
            this.textContent = shown ? 'clear highlights' : 'highlight differences';
            const trs = [...table.querySelectorAll('tr')].slice(1);
            trs.forEach((tr, i) => {
              const [, a, b, win] = ROWS[i];
              const differs = a !== b;
              gsap.delayedCall(shown ? i * 0.1 : 0, () => {
                tr.classList.toggle('diff', shown && differs);
                const cells = tr.querySelectorAll('td');
                cells.forEach((c) => c.querySelector('.win')?.remove());
                if (shown && differs && win >= 0) {
                  const mark = document.createElement('span');
                  mark.className = 'win';
                  mark.textContent = ' ✓';
                  cells[win + 1].appendChild(mark);
                }
              });
            });
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] spec-comparison failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpecComparison;
