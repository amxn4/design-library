// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// tilt card — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">23</span><h3>3D tilt card</h3><div class=\"tags\"><i>JS</i><i>CSS 3D</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"tilt-card\" href=\"/r/tilt-card.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\" style=\"perspective: 800px;\">\n          <div class=\"tilt-card\" id=\"tilt-target\">move your cursor over me<div class=\"shine\"></div></div>\n        </div>\n        <p class=\"order\">Say: <b>\"product cards get 23\"</b> \u2014 perspective tilt following the cursor, with a moving light sheen.</p>\n      </article>";

export function TiltCard() {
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
        /* ============ 23 · tilt card ============ */
        {
          const card = document.getElementById('tilt-target');
          const zone = card.parentElement;
          zone.addEventListener('mousemove', (e) => {
            const r = zone.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            gsap.to(card, { rotationY: nx * 22, rotationX: -ny * 22, duration: 0.5, ease: 'power2.out' });
            card.style.setProperty('--mx', `${(nx + 0.5) * 100}%`);
            card.style.setProperty('--my', `${(ny + 0.5) * 100}%`);
          });
          zone.addEventListener('mouseleave', () => {
            gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] tilt-card failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TiltCard;
