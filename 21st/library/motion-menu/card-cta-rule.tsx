// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Card CTA with rule — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">299</span><h3>Card CTA with rule</h3><div class=\"tags\"><i>cta</i><i>card</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"card-cta-rule\" href=\"/r/card-cta-rule.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ccr-wrap\">\n  <h3 class=\"ccr-h\">Ready when you are.</h3>\n  <p class=\"ccr-sub\">One bench slot opens each month. This month it's yours.</p>\n  <hr class=\"ccr-rule\">\n  <a class=\"ccr-link\" href=\"#0\">Claim the slot<span class=\"ccr-arrow\" aria-hidden=\"true\"> \u2192</span></a>\n</div></div>\n        <p class=\"order\">Say: &quot;CTA in a card, with a rule&quot; \u2014 heading, a hairline, then an arrow link that slides on hover.</p>\n      </article>";

export function CardCtaRule() {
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
        console.warn("[motion-menu] card-cta-rule failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CardCtaRule;
