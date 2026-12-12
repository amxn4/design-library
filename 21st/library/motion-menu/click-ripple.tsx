// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// click ripple — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">186</span><h3>Click ripple</h3><div class=\"tags\"><i>Material</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"click-ripple\" href=\"/r/click-ripple.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><button class=\"btn ripplebtn\" id=\"ripplebtn\" style=\"padding:1.3em 3em;\">click anywhere on me</button></div>\n        <p class=\"order\">Say: <b>\"taps ripple via 186\"</b> \u2014 the press radiates from the exact touch point. Tactile confirmation.</p>\n      </article>";

export function ClickRipple() {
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
        /* ---- 186 · click ripple ---- */
        document.getElementById('ripplebtn').addEventListener('pointerdown', function (e) {
          const r = this.getBoundingClientRect();
          const rp = document.createElement('span');
          rp.className = 'rp';
          const size = Math.max(r.width, r.height) * 2.2;
          rp.style.width = rp.style.height = size + 'px';
          rp.style.left = e.clientX - r.left + 'px';
          rp.style.top = e.clientY - r.top + 'px';
          this.appendChild(rp);
          gsap.to(rp, { scale: 1, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => rp.remove() });
        });
      } catch (err: any) {
        console.warn("[motion-menu] click-ripple failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ClickRipple;
