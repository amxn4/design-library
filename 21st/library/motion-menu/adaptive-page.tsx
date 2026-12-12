// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// adaptive page — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card ai-card\" data-tier=\"B\">\n        <header><span class=\"num\">53</span><h3>Adaptive page</h3><div class=\"tags\"><i>personalization</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"adaptive-page\" href=\"/r/adaptive-page.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <span class=\"ai-badge\">simulation</span>\n          <div class=\"persona-demo\">\n            <div class=\"persona-tag\" id=\"persona-tag\"></div>\n            <div class=\"persona-h\" id=\"persona-h\"></div>\n            <span class=\"persona-cta\" id=\"persona-cta\"></span>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"homepage adapts with 53\"</b> \u2014 hero, copy, and CTA re-rank per visitor context. One page, many faces.</p>\n      </article>";

export function AdaptivePage() {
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
        /* ---- 53 · adaptive page ---- */
        (async function personaLoop() {
          const tag = document.getElementById('persona-tag');
          const h = document.getElementById('persona-h');
          const cta = document.getElementById('persona-cta');
          const personas = [
            ['first visit · from a gift guide', 'Find something they’ll actually wear', 'Take the 60-second gift quiz'],
            ['returning · viewed the 27Q monitor twice', 'The 27Q monitor is back in stock', 'Reserve it — 2 left'],
            ['trade visitor · furniture pages', 'Fit-out plans, costed in minutes', 'Start a procurement brief'],
          ];
          let i = 0;
          while (true) {
            const [t, hh, c] = personas[i % personas.length];
            gsap.to([tag, h, cta], { opacity: 0, y: -8, duration: 0.35, stagger: 0.05, ease: 'power2.in' });
            await wait(500);
            tag.textContent = t; h.textContent = hh; cta.textContent = c;
            gsap.fromTo([tag, h, cta], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: 'power3.out' });
            await wait(3400);
            i++;
          }
        })();
      } catch (err: any) {
        console.warn("[motion-menu] adaptive-page failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AdaptivePage;
