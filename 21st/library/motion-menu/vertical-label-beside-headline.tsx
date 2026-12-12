// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Vertical label beside headline — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">496</span><h3>Vertical label beside headline</h3><div class=\"tags\"><i>type</i><i>layout</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"vertical-label-beside-headline\" href=\"/r/vertical-label-beside-headline.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"tvl-row\">\n  <span class=\"tvl-tag\">Chapter 01</span>\n  <h3 class=\"tvl-head\">Built for the long project</h3>\n</div></div>\n        <p class=\"order\">Say: &quot;run a vertical tag beside the headline&quot; \u2014 a rotated writing-mode label doing the job a kicker usually does, without eating a line.</p>\n      </article>";

export function VerticalLabelBesideHeadline() {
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
        console.warn("[motion-menu] vertical-label-beside-headline failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default VerticalLabelBesideHeadline;
