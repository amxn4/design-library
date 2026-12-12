// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// shared-element handoff — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"A\">\n        <header><span class=\"num\">241</span><h3>Shared-element handoff</h3><div class=\"tags\"><i>scroll</i><i>seam</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"shared-element-handoff\" href=\"/r/shared-element-handoff.json?framework=react\" title=\"Open the React registry output\">React \u2197</a><a class=\"see-code\" href=\"/patterns/shared-element-handoff\">See the code \u2192</a></header>\n        <div class=\"demo\">\n          <div class=\"sh-outer\" id=\"sh-outer\" data-lenis-prevent>\n            <div class=\"sh-track\">\n              <div class=\"sh-stick\">\n                <div class=\"sh-bgA\"></div><div class=\"sh-bgB\" id=\"sh-bgB\"></div>\n                <div class=\"sh-label\" id=\"sh-label\">act I \u00b7 the work</div>\n                <div class=\"sh-slotA\" id=\"sh-slotA\"></div>\n                <div class=\"sh-slotB\" id=\"sh-slotB\"></div>\n                <div class=\"sh-img\" id=\"sh-img\"></div>\n                <div class=\"sh-cap\" id=\"sh-cap\">same object \u2014 now the hero of act II</div>\n              </div>\n            </div>\n          </div>\n          <p class=\"demo-hint\">scroll \u2014 the thumbnail travels into the next act and becomes its hero</p>\n        </div>\n        <p class=\"order\">Say: <b>\"carry it across via 241\"</b> \u2014 one element persists through the seam, scrubbed and reversible. The single-continuous-surface trick.</p>\n      </article>";

export function SharedElementHandoff() {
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
        /* ---- 241 · shared-element handoff ---- */
        {
          const outer = document.getElementById('sh-outer');
          const img = document.getElementById('sh-img');
          const slotA = document.getElementById('sh-slotA');
          const slotB = document.getElementById('sh-slotB');
          const bgB = document.getElementById('sh-bgB');
          const cap = document.getElementById('sh-cap');
          const label = document.getElementById('sh-label');
          const ease = (x) => x * x * (3 - 2 * x);
          const layout = () => {
            const max = outer.scrollHeight - outer.clientHeight;
            const p = max ? outer.scrollTop / max : 0;
            const k = ease(Math.min(Math.max((p - 0.15) / 0.6, 0), 1));
            const a = { x: slotA.offsetLeft, y: slotA.offsetTop, w: slotA.offsetWidth, h: slotA.offsetHeight };
            const bx = slotB.offsetLeft - slotB.offsetWidth / 2, by = slotB.offsetTop - slotB.offsetHeight * 0.46;
            const bw = slotB.offsetWidth, bh = slotB.offsetHeight;
            img.style.left = a.x + (bx - a.x) * k + 'px';
            img.style.top = a.y + (by - a.y) * k + 'px';
            img.style.width = a.w + (bw - a.w) * k + 'px';
            img.style.height = a.h + (bh - a.h) * k + 'px';
            bgB.style.opacity = k;
            cap.style.opacity = Math.max(0, (k - 0.75) * 4);
            label.textContent = k > 0.6 ? 'act II · the hero' : 'act I · the work';
          };
          outer.addEventListener('scroll', layout, { passive: true });
          new IntersectionObserver(([e]) => { if (e.isIntersecting) layout(); }, { rootMargin: '40px' }).observe(outer);
          layout();
        }
      } catch (err: any) {
        console.warn("[motion-menu] shared-element-handoff failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SharedElementHandoff;
