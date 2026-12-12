// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// spotlight reveal — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">68</span><h3>Spotlight reveal</h3><div class=\"tags\"><i>CSS mask</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"spotlight-reveal\" href=\"/r/spotlight-reveal.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"spot-card\" id=\"spot-card\">\n            <span style=\"font-family:var(--mono); font-size:.7rem; color:var(--dim);\">move your light around</span>\n            <div class=\"spot-inner\">hidden layer found</div>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"secret layer via 68\"</b> \u2014 content only visible inside a torch beam that follows the cursor.</p>\n      </article>";

export function SpotlightReveal() {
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
        /* ---- 68 · spotlight reveal ---- */
        {
          const card = document.getElementById('spot-card');
          card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            card.querySelector('.spot-inner').style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.querySelector('.spot-inner').style.setProperty('--my', `${e.clientY - r.top}px`);
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] spotlight-reveal failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SpotlightReveal;
