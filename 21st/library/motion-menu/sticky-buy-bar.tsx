// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sticky buy bar — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">589</span><h3>Sticky buy bar</h3><div class=\"tags\"><i>product</i><i>buy-bar</i><i>sticky</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sticky-buy-bar\" href=\"/r/sticky-buy-bar.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"pbb-wrap\">\n  <div class=\"pbb-id\">\n    <span class=\"pbb-thumb\" aria-hidden=\"true\"></span>\n    <span class=\"pbb-info\"><span class=\"pbb-name\">Alpine bench, walnut</span><span class=\"pbb-price\">$2,400</span></span>\n  </div>\n  <div class=\"pbb-actions\">\n    <div class=\"pbb-qty\">\n      <button class=\"pbb-step\" type=\"button\" aria-label=\"Decrease quantity\">&#8722;</button>\n      <span class=\"pbb-num\">1</span>\n      <button class=\"pbb-step\" type=\"button\" aria-label=\"Increase quantity\">+</button>\n    </div>\n    <button class=\"pbb-cta\" type=\"button\">Add to cart</button>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;buy bar is &lt;n&gt;&quot; \u2014 a horizontal bar with the item, a quantity stepper, and add-to-cart, meant to pin to the viewport; reach for it once the price is scrolled out of view but the decision isn't made yet.</p>\n      </article>";

export function StickyBuyBar() {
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
        console.warn("[motion-menu] sticky-buy-bar failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StickyBuyBar;
