// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Care instructions — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">482</span><h3>Care instructions</h3><div class=\"tags\"><i>product</i><i>spec</i><i>list</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"care-instructions\" href=\"/r/care-instructions.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"pci\">\n  <h4 class=\"pci-h\">Care</h4>\n  <ul class=\"pci-l\">\n    <li><span class=\"pci-s\">\u25cd</span>A plain instruction line</li>\n    <li><span class=\"pci-s\">\u25c8</span>A second instruction</li>\n    <li><span class=\"pci-s\">\u25c7</span>A third, with the caveat</li>\n  </ul>\n</div></div>\n        <p class=\"order\">Say: &quot;spell out the care&quot; \u2014 symbols and plain rules. The page a buyer returns to after the sale.</p>\n      </article>";

export function CareInstructions() {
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
        console.warn("[motion-menu] care-instructions failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CareInstructions;
