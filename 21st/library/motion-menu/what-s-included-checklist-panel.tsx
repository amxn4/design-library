// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// What's included checklist panel — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">361</span><h3>What's included checklist panel</h3><div class=\"tags\"><i>pricing</i><i>checklist</i><i>included</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"what-s-included-checklist-panel\" href=\"/r/what-s-included-checklist-panel.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><section class=\"pic-wrap\">\n  <h3 class=\"pic-title\">What's included</h3>\n  <ul class=\"pic-list\">\n    <li class=\"pic-item\"><span class=\"pic-mark\" aria-hidden=\"true\">\u2713</span>Unlimited projects</li>\n    <li class=\"pic-item\"><span class=\"pic-mark\" aria-hidden=\"true\">\u2713</span>Team collaboration</li>\n    <li class=\"pic-item\"><span class=\"pic-mark\" aria-hidden=\"true\">\u2713</span>Priority support</li>\n    <li class=\"pic-item\"><span class=\"pic-mark\" aria-hidden=\"true\">\u2713</span>Custom exports</li>\n  </ul>\n  <p class=\"pic-price\">$79 <span class=\"pic-per\">one-time</span></p>\n</section></div>\n        <p class=\"order\">Say: &quot;give me a what's-included panel&quot; \u2014 a checked list of what the price covers, with the number underneath; reach for it when the sell is completeness, not comparison.</p>\n      </article>";

export function WhatSIncludedChecklistPanel() {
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
        console.warn("[motion-menu] what-s-included-checklist-panel failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WhatSIncludedChecklistPanel;
