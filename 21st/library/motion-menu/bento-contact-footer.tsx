// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Bento contact footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">558</span><h3>Bento contact footer</h3><div class=\"tags\"><i>footer</i><i>grid</i><i>contact</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"bento-contact-footer\" href=\"/r/bento-contact-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><footer class=\"fbc-wrap\">\n  <div class=\"fbc-grid\">\n    <div class=\"fbc-cell fbc-contact\"><span class=\"fbc-k\">Get in touch</span><a href=\"#\">hello@example.com</a></div>\n    <div class=\"fbc-cell fbc-social\"><a href=\"#\">Instagram</a><a href=\"#\">LinkedIn</a></div>\n    <div class=\"fbc-cell fbc-loc\"><span class=\"fbc-k\">Based in</span><p>Kelowna, BC</p></div>\n    <div class=\"fbc-cell fbc-legal\"><span>\u00a9 2026</span><a href=\"#\">Privacy</a></div>\n  </div>\n</footer></div>\n        <p class=\"order\">Say: &quot;lay the footer out as a bento&quot; \u2014 asymmetric grid-template-areas cells for contact, social, location and legal instead of equal columns.</p>\n      </article>";

export function BentoContactFooter() {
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
        console.warn("[motion-menu] bento-contact-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BentoContactFooter;
