// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// shape morph — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">45</span><h3>Shape morph</h3><div class=\"tags\"><i>SVG</i><i>GSAP</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"shape-morph\" href=\"/r/shape-morph.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\">\n          <svg class=\"morph-svg\" width=\"170\" viewBox=\"0 0 200 200\">\n            <path id=\"morph-path\" d=\"M100,20 C150,20 180,60 180,100 C180,150 140,180 100,180 C60,180 20,150 20,100 C20,50 50,20 100,20 Z\" />\n          </svg>\n        </div>\n        <p class=\"order\">Say: <b>\"brand mark breathes with 45\"</b> \u2014 vector shapes flow between forms. Logos, icons, section dividers.</p>\n      </article>";

export function ShapeMorph() {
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
        /* ---- 45 · shape morph ---- */
        gsap.to('#morph-path', {
          attr: { d: 'M100,35 C160,10 190,80 170,115 C155,170 120,190 85,175 C45,165 10,130 30,90 C45,45 60,50 100,35 Z' },
          duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true,
        });
      } catch (err: any) {
        console.warn("[motion-menu] shape-morph failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ShapeMorph;
