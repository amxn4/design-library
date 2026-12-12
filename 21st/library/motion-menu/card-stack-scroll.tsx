// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// card stack scroll — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"S\">\n        <header><span class=\"num\">228</span><h3>Card stack scroll</h3><div class=\"tags\"><i>scroll</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"card-stack-scroll\" href=\"/r/card-stack-scroll.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/card-stack-scroll\">See the code \u2192</a></header>\n        <div class=\"demo\">\n          <div class=\"stx-outer\" id=\"stx-outer\" data-lenis-prevent>\n            <div class=\"stx-track\">\n              <div class=\"stx-stick\">\n                <div class=\"stx-card\" style=\"background:linear-gradient(135deg,#b7ff2e,#5fd97a);\">01 \u00b7 DESIGN</div>\n                <div class=\"stx-card\" style=\"background:linear-gradient(135deg,#7fd8ff,#5a8cff);\">02 \u00b7 PROCURE</div>\n                <div class=\"stx-card\" style=\"background:linear-gradient(135deg,#ffb46b,#ff7e5f);\">03 \u00b7 INSTALL</div>\n                <div class=\"stx-card\" style=\"background:linear-gradient(135deg,#d9a8ff,#9a6bff);\">04 \u00b7 REFURBISH</div>\n              </div>\n            </div>\n          </div>\n          <p class=\"demo-hint\">scroll in here \u2014 each chapter climbs onto the last</p>\n        </div>\n        <p class=\"order\">Say: <b>\"sections stack via 228\"</b> \u2014 panels pile up and settle as you scroll; the one beneath dims and recedes. The Apple keynote scroll.</p>\n      </article>";

export function CardStackScroll() {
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
        /* ---- 228 · card stack scroll ---- */
        {
          const outer = document.getElementById('stx-outer');
          const cards = [...outer.querySelectorAll('.stx-card')];
          const N = cards.length;
          const clamp01 = (x) => Math.max(0, Math.min(1, x));
          const easeOut = (x) => 1 - Math.pow(1 - x, 3);
          const layout = () => {
            const max = outer.scrollHeight - outer.clientHeight;
            const prog = max ? outer.scrollTop / max : 0;
            cards.forEach((c, i) => {
              const enter = i === 0 ? 1 : clamp01(prog * (N - 1) - (i - 1));
              const cover = i === N - 1 ? 0 : clamp01(prog * (N - 1) - i);
              c.style.transform = `translateY(${(1 - easeOut(enter)) * 115}%) scale(${1 - cover * 0.07})`;
              c.style.filter = `brightness(${1 - cover * 0.45})`;
            });
          };
          outer.addEventListener('scroll', layout, { passive: true });
          layout();
        }
      } catch (err: any) {
        console.warn("[motion-menu] card-stack-scroll failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CardStackScroll;
