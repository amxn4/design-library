// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Single-price statement panel — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">364</span><h3>Single-price statement panel</h3><div class=\"tags\"><i>pricing</i><i>statement</i><i>single-plan</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"single-price-statement-panel\" href=\"/r/single-price-statement-panel.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"psp-wrap\">\n  <p class=\"psp-kicker\">One plan. Everything included.</p>\n  <p class=\"psp-price\"><span class=\"psp-cur\">$</span>39<span class=\"psp-per\">/month</span></p>\n  <p class=\"psp-note\">Billed monthly. Cancel anytime.</p>\n  <button class=\"psp-btn\" type=\"button\">Start free trial</button>\n</section></div>\n        <p class=\"order\">Say: &quot;give me a single-price panel&quot; \u2014 one plan, one number, stated plainly; reach for it when there is nothing to compare and the offer is intentionally simple.</p>\n      </article>";

export function SinglePriceStatementPanel() {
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
        console.warn("[motion-menu] single-price-statement-panel failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SinglePriceStatementPanel;
