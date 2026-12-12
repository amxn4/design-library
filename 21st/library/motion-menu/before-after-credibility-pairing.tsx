// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Before/after credibility pairing — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">268</span><h3>Before/after credibility pairing</h3><div class=\"tags\"><i>testimonial</i><i>comparison</i><i>craft</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"before-after-credibility-pairing\" href=\"/r/before-after-credibility-pairing.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"bap-wrap\">\n  <div class=\"bap-panel bap-before\">\n    <div class=\"bap-swatch\" aria-hidden=\"true\"></div>\n    <p class=\"bap-tag\">Before</p>\n    <p class=\"bap-note\">A line about the starting point.</p>\n  </div>\n  <div class=\"bap-arrow\" aria-hidden=\"true\">\n    <svg viewBox=\"0 0 24 24\"><path d=\"M4 12 H20 M14 6 L20 12 L14 18\"></path></svg>\n  </div>\n  <div class=\"bap-panel bap-after\">\n    <div class=\"bap-swatch\" aria-hidden=\"true\"></div>\n    <p class=\"bap-tag\">After</p>\n    <p class=\"bap-note\">A line about where it landed.</p>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;proof is &lt;n&gt;&quot; \u2014 a plain panel next to a refined one; reach for it when the credibility argument is craft, not a number.</p>\n      </article>";

export function BeforeAfterCredibilityPairing() {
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
        console.warn("[motion-menu] before-after-credibility-pairing failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BeforeAfterCredibilityPairing;
