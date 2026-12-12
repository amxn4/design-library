// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Statement CTA — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">274</span><h3>Statement CTA</h3><div class=\"tags\"><i>cta</i><i>type</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"statement-cta\" href=\"/r/statement-cta.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"csb\">\n  <h3 class=\"csb-line\">Start the <span class=\"csb-em\">brief</span></h3>\n  <a class=\"csb-go\" href=\"#\">Begin <span class=\"csb-arrow\">&#8594;</span></a>\n</div></div>\n        <p class=\"order\">Say: &quot;the ask is a statement&quot; \u2014 one full-bleed line and an arrow link. No box, no button, no noise.</p>\n      </article>";

export function StatementCta() {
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
        console.warn("[motion-menu] statement-cta failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StatementCta;
