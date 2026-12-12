// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// warranty flow — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">217</span><h3>Warranty flow</h3><div class=\"tags\"><i>service</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"warranty-flow\" href=\"/r/warranty-flow.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"padding:1.2rem 0;\"><div class=\"warranty\" id=\"warranty\"></div></div>\n        <p class=\"order\">Say: <b>\"claims resolve via 217\"</b> \u2014 photo, issue, resolution path in three taps. Service as a product feature.</p>\n      </article>";

export function WarrantyFlow() {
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
        /* ---- 217 · warranty flow ---- */
        {
          const wrap = document.getElementById('warranty');
          wrap.innerHTML = 'what happened?<div class="wr-opts" id="wr-opts"></div><div class="wr-out" id="wr-out"></div>';
          const CASES = [
            ['gas lift sagging', 'Covered — year 3 of 10. Replacement cylinder ships tomorrow; 10-minute swap, tool included.'],
            ['fabric wear', 'Covered under refresh — we re-cover the seat pan at cost. Photo → quote in 24h.'],
            ['motor noise', 'Covered — a tech calls within 48h; most units fixed by firmware or a leg-set swap on site.'],
          ];
          const opts = document.getElementById('wr-opts');
          CASES.forEach(([label, resp]) => {
            const b = document.createElement('button');
            b.textContent = label;
            b.addEventListener('click', () => typeInto(document.getElementById('wr-out'), '→ ' + resp, 12));
            opts.appendChild(b);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] warranty-flow failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WarrantyFlow;
