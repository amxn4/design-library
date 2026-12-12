// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Three-tier pricing row — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">365</span><h3>Three-tier pricing row</h3><div class=\"tags\"><i>pricing</i><i>tiers</i><i>cards</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"three-tier-pricing-row\" href=\"/r/three-tier-pricing-row.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"pte-wrap\">\n  <article class=\"pte-card\">\n    <h3 class=\"pte-name\">Starter</h3>\n    <p class=\"pte-price\">$19<span class=\"pte-per\">/mo</span></p>\n    <ul class=\"pte-list\"><li>Core features</li><li>Email support</li></ul>\n  </article>";

export function ThreeTierPricingRow() {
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
        console.warn("[motion-menu] three-tier-pricing-row failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default ThreeTierPricingRow;
