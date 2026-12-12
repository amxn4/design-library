// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Case strip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">521</span><h3>Case strip</h3><div class=\"tags\"><i>testimonial</i><i>proof</i><i>case</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"case-strip\" href=\"/r/case-strip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"pcst\">\n  <span class=\"pcst-k\">Case</span>\n  <div class=\"pcst-rows\">\n    <div><span>What</span><b>64-seat showroom fit-out</b></div>\n    <div><span>Change</span><b>+38% weekend conversion</b></div>\n    <div><span>Over</span><b>One quarter, 2026</b></div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;strip the case study down&quot; \u2014 what, what changed, over how long. Three facts beat three paragraphs.</p>\n      </article>";

export function CaseStrip() {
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
        console.warn("[motion-menu] case-strip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default CaseStrip;
