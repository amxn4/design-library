// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// shimmer resolve — Motion Menu
// Calls the Motion Menu shared runtime (webglDemo / canvas2dDemo / art helpers).
// Install `motion-menu-runtime` and mount it once at the app root, or the effect
// below throws ReferenceError on first paint.
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">196</span><h3>Shimmer resolve</h3><div class=\"tags\"><i>AI-UI</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"shimmer-resolve\" href=\"/r/shimmer-resolve.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"align-items:flex-start; padding:1.4rem 0;\"><span class=\"ai-badge\">simulation</span><div class=\"shimres\" id=\"shimres\"></div></div>\n        <p class=\"order\">Say: <b>\"answers resolve via 196\"</b> \u2014 skeleton shimmer crystallizing into words, line by line. How 2026 AI products feel fast.</p>\n      </article>";

export function ShimmerResolve() {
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
        /* ---- 196 · shimmer resolve ---- */
        (async function shimLoop() {
          const wrap = document.getElementById('shimres');
          const LINES = ['Three picks match that brief.', 'The 27Q monitor ships fastest — 48 hours.', 'Want delivery with setup included?'];
          while (true) {
            wrap.innerHTML = LINES.map(() => '<div class="sh-line wait">…</div>').join('');
            await wait(1300);
            const els = wrap.querySelectorAll('.sh-line');
            for (let i = 0; i < els.length; i++) {
              els[i].classList.remove('wait');
              els[i].textContent = '';
              await typeInto(els[i], LINES[i], 13);
            }
            await wait(3000);
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] shimmer-resolve failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ShimmerResolve;
