// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// What changes by tier — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">520</span><h3>What changes by tier</h3><div class=\"tags\"><i>pricing</i><i>compare</i><i>clarity</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"what-changes-by-tier\" href=\"/r/what-changes-by-tier.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"pwc\">\n  <div class=\"pwc-h\"><span></span><b>Solo</b><b class=\"pwc-on\">Studio</b></div>\n  <div class=\"pwc-r\"><span>Seats</span><b>1</b><b class=\"pwc-on\">5</b></div>\n  <div class=\"pwc-r\"><span>Publish</span><b>\u2014</b><b class=\"pwc-on\">Yes</b></div>\n  <div class=\"pwc-r\"><span>Support</span><b>Email</b><b class=\"pwc-on\">Priority</b></div>\n</div></div>\n        <p class=\"order\">Say: &quot;show only what CHANGES between tiers&quot; \u2014 the rows that are identical are noise. Cut them.</p>\n      </article>";

export function WhatChangesByTier() {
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
        console.warn("[motion-menu] what-changes-by-tier failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default WhatChangesByTier;
