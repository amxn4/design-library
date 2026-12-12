// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// zoom portal — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">161</span><h3>Zoom portal</h3><div class=\"tags\"><i>scroll</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"zoom-portal\" href=\"/r/zoom-portal.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"portal-outer\" data-lenis-prevent>\n            <div class=\"portal-track\">\n              <div class=\"portal-stick\">\n                <div class=\"portal-img\" id=\"portal-img\"></div>\n                <div class=\"portal-next\" id=\"portal-next\">you're inside \u2014 section two</div>\n              </div>\n            </div>\n          </div>\n          <p class=\"demo-hint\">scroll in here \u2014 you dive through the image</p>\n        </div>\n        <p class=\"order\">Say: <b>\"chapters dive via 161\"</b> \u2014 scroll zooms INTO the image until it becomes the next section. The Apple transition.</p>\n      </article>";

export function ZoomPortal() {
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
        /* ---- 161 · zoom portal ---- */
        {
          const outer = document.querySelector('.portal-outer');
          const image = document.getElementById('portal-img');
          const next = document.getElementById('portal-next');
          outer.addEventListener('scroll', () => {
            const p = outer.scrollTop / (outer.scrollHeight - outer.clientHeight);
            const scale = 1 + p * 7;
            image.style.transform = `scale(${scale})`;
            image.style.borderRadius = Math.max(0, 14 - p * 30) + 'px';
            next.style.opacity = gsap.utils.clamp(0, 1, (p - 0.72) / 0.22);
            image.style.opacity = 1 - Math.max(0, (p - 0.85) / 0.15);
          }, { passive: true });
        }
      } catch (err: any) {
        console.warn("[motion-menu] zoom-portal failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ZoomPortal;
