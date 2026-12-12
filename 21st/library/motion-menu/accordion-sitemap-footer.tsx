// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Accordion sitemap footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">557</span><h3>Accordion sitemap footer</h3><div class=\"tags\"><i>footer</i><i>sitemap</i><i>native</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"accordion-sitemap-footer\" href=\"/r/accordion-sitemap-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><footer class=\"fas-wrap\">\n  <details class=\"fas-group\" open>\n    <summary class=\"fas-sum\">Work<span class=\"fas-chev\" aria-hidden=\"true\"></span></summary>\n    <div class=\"fas-links\"><a href=\"#\">Projects</a><a href=\"#\">Process</a><a href=\"#\">Journal</a></div>\n  </details>\n  <details class=\"fas-group\">\n    <summary class=\"fas-sum\">Studio<span class=\"fas-chev\" aria-hidden=\"true\"></span></summary>\n    <div class=\"fas-links\"><a href=\"#\">About</a><a href=\"#\">Careers</a></div>\n  </details>\n  <details class=\"fas-group\">\n    <summary class=\"fas-sum\">Legal<span class=\"fas-chev\" aria-hidden=\"true\"></span></summary>\n    <div class=\"fas-links\"><a href=\"#\">Terms</a><a href=\"#\">Privacy</a></div>\n  </details>\n</footer></div>\n        <p class=\"order\">Say: &quot;collapse the sitemap into an accordion&quot; \u2014 real &lt;details&gt; groups, no JS, the mobile-footer move. First group shown open, the rest close to one row.</p>\n      </article>";

export function AccordionSitemapFooter() {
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
        console.warn("[motion-menu] accordion-sitemap-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AccordionSitemapFooter;
