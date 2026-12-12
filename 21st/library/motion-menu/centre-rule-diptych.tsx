// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Centre-rule diptych — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">462</span><h3>Centre-rule diptych</h3><div class=\"tags\"><i>gallery</i><i>layout</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"centre-rule-diptych\" href=\"/r/centre-rule-diptych.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gcd-wrap\">\n  <figure class=\"gcd-a\"></figure>\n  <span class=\"gcd-rule\" aria-hidden=\"true\"></span>\n  <figure class=\"gcd-b\"></figure>\n</div></div>\n        <p class=\"order\">Say: &quot;split it into a diptych with a centre rule&quot; \u2014 two frames divided by a hairline instead of a gap, reads as one composed pair.</p>\n      </article>";

export function CentreRuleDiptych() {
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
        console.warn("[motion-menu] centre-rule-diptych failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CentreRuleDiptych;
