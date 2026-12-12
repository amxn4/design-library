// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Stroke headline — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">372</span><h3>Stroke headline</h3><div class=\"tags\"><i>type</i><i>display</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stroke-headline\" href=\"/r/stroke-headline.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><h3 class=\"tsh\"><span class=\"tsh-out\">Built</span> <span class=\"tsh-in\">properly</span></h3></div>\n        <p class=\"order\">Say: &quot;outline the headline, fill one word&quot; \u2014 hollow display type with a single solid word carrying the emphasis.</p>\n      </article>";

export function StrokeHeadline() {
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
        console.warn("[motion-menu] stroke-headline failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StrokeHeadline;
