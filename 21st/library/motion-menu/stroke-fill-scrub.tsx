// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// stroke-fill scrub — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">179</span><h3>Stroke-fill scrub</h3><div class=\"tags\"><i>ScrollTrigger</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stroke-fill-scrub\" href=\"/r/stroke-fill-scrub.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"strokefill\"><span class=\"sf-outline\">FILLED</span><span class=\"sf-fill\" id=\"sf-fill\">FILLED</span></div><p class=\"demo-hint\">scroll \u2014 the outline floods with color</p></div>\n        <p class=\"order\">Say: <b>\"headlines flood with 179\"</b> \u2014 hollow type filling as you scroll past. The SOTD hero staple.</p>\n      </article>";

export function StrokeFillScrub() {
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
        /* ---- 179 · stroke-fill scrub ---- */
        gsap.to('#sf-fill', {
          clipPath: 'inset(0 0% 0 0)', ease: 'none',
          scrollTrigger: { trigger: '#sf-fill', start: 'top 90%', end: 'top 35%', scrub: true },
        });
      } catch (err: any) {
        console.warn("[motion-menu] stroke-fill-scrub failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StrokeFillScrub;
