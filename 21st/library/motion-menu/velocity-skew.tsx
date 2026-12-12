// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// velocity skew — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">49</span><h3>Velocity skew</h3><div class=\"tags\"><i>Lenis</i><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"velocity-skew\" href=\"/r/velocity-skew.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"skew-lines\" id=\"skew-lines\">\n            <span class=\"sk\">Scroll fast</span>\n            <span class=\"sk\">and I lean</span>\n            <span class=\"sk\">into it</span>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"type leans with 49\"</b> \u2014 text shears with your scroll speed and settles when you stop. Pure feel.</p>\n      </article>";

export function VelocitySkew() {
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
        /* ---- 49 · velocity skew ---- */
        {
          const el = document.getElementById('skew-lines');
          const s = { skew: 0, target: 0 };
          lenis.on('scroll', ({ velocity }) => {
            s.target = gsap.utils.clamp(-14, 14, velocity * 1.6);
          });
          gsap.ticker.add((time, deltaMS) => {
            const delta = Math.min(deltaMS / 1000, 0.05);
            s.target *= Math.pow(0.2, delta);
            s.skew += (s.target - s.skew) * (1 - Math.pow(1 - 0.12, delta * 60));
            el.style.transform = `skewX(${-s.skew}deg)`;
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] velocity-skew failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VelocitySkew;
