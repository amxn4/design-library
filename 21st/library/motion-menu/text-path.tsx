// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// text on a path — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">59</span><h3>Text on a path</h3><div class=\"tags\"><i>SVG</i><i>ScrollTrigger</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"text-path\" href=\"/r/text-path.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <svg class=\"pathtext-svg\" width=\"88%\" viewBox=\"0 0 420 180\">\n            <defs><path id=\"ride-path\" d=\"M10,150 C110,20 180,190 260,80 C310,15 370,60 412,30\"/></defs>\n            <path d=\"M10,150 C110,20 180,190 260,80 C310,15 370,60 412,30\" fill=\"none\" stroke=\"rgba(255,255,255,0.12)\" stroke-width=\"1.5\"/>\n            <text><textPath id=\"ride-text\" href=\"#ride-path\" startOffset=\"0%\">scroll moves me \u2192</textPath></text>\n          </svg>\n        </div>\n        <p class=\"order\">Say: <b>\"caption rides 59\"</b> \u2014 words travel along a drawn curve as you scroll. Scroll up and down over this card.</p>\n      </article>";

export function TextPath() {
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
        /* ---- 59 · text on a path ---- */
        gsap.fromTo('#ride-text', { attr: { startOffset: '0%' } }, {
          attr: { startOffset: '62%' }, ease: 'none',
          scrollTrigger: { trigger: '#ride-text', start: 'top bottom', end: 'bottom top', scrub: true },
        });
      } catch (err: any) {
        console.warn("[motion-menu] text-path failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TextPath;
