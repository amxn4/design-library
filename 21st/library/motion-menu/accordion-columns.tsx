// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// accordion columns — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">72</span><h3>Accordion columns</h3><div class=\"tags\"><i>CSS</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"accordion-columns\" href=\"/r/accordion-columns.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"accordion-cols\" id=\"accordion-cols\"></div>\n        </div>\n        <p class=\"order\">Say: <b>\"category strip = 72\"</b> \u2014 columns that yawn open on hover. Five categories, one elegant row.</p>\n      </article>";

export function AccordionColumns() {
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
        /* ---- 72 · accordion columns ---- */
        {
          const wrap = document.getElementById('accordion-cols');
          const cols = [
            ['Rings', 'linear-gradient(160deg,#b7ff2e,#3a6600)'],
            ['Chains', 'linear-gradient(160deg,#7a5cff,#241a66)'],
            ['Cuffs', 'linear-gradient(160deg,#0ea5b7,#063a44)'],
            ['Studs', 'linear-gradient(160deg,#ff6e9c,#66102e)'],
            ['Gifts', 'linear-gradient(160deg,#ffd76e,#664c06)'],
          ];
          cols.forEach(([label, bg]) => {
            const col = document.createElement('div');
            col.className = 'acc-col';
            col.style.background = bg;
            col.innerHTML = `<span>${label}</span>`;
            wrap.appendChild(col);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] accordion-columns failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AccordionColumns;
