// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Chevron notch seam — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">485</span><h3>Chevron notch seam</h3><div class=\"tags\"><i>seam</i><i>divider</i><i>detail</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"chevron-notch-seam\" href=\"/r/chevron-notch-seam.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"scn-seam\">\n  <span class=\"scn-line\"></span>\n  <span class=\"scn-chev\" aria-hidden=\"true\"></span>\n  <span class=\"scn-line\"></span>\n</div></div>\n        <p class=\"order\">Say: &quot;notch the seam with a chevron&quot; \u2014 a downward chevron sitting on the rule, marking the break without a label.</p>\n      </article>";

export function ChevronNotchSeam() {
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

      } catch (err: any) {
        console.warn("[motion-menu] chevron-notch-seam failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ChevronNotchSeam;
