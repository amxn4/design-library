// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// theme flip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">78</span><h3>Theme flip</h3><div class=\"tags\"><i>GSAP</i><i>clip-path</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"theme-flip\" href=\"/r/theme-flip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <div class=\"theme-stage\">\n            <div class=\"theme-panel dark\">Dark by default<small>the whole page can do this</small></div>\n            <div class=\"theme-panel light\" id=\"theme-light\">Light on demand<small>the whole page can do this</small></div>\n            <button class=\"btn theme-btn\" id=\"theme-btn\">flip theme</button>\n          </div>\n        </div>\n        <p class=\"order\">Say: <b>\"theme switch = 78\"</b> \u2014 the new theme floods outward in a circle from the toggle. No hard swap.</p>\n      </article>";

export function ThemeFlip() {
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
        /* ---- 78 · theme flip ---- */
        {
          const light = document.getElementById('theme-light');
          let on = false;
          document.getElementById('theme-btn').addEventListener('click', () => {
            on = !on;
            gsap.to(light, { clipPath: on ? 'circle(140% at 50% 82%)' : 'circle(0% at 50% 82%)', duration: 0.9, ease: 'power3.inOut' });
          });
        }
      } catch (err: any) {
        console.warn("[motion-menu] theme-flip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ThemeFlip;
