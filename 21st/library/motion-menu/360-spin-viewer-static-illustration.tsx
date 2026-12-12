// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// 360 spin viewer, static illustration — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">594</span><h3>360 spin viewer, static illustration</h3><div class=\"tags\"><i>product</i><i>spin</i><i>360</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"360-spin-viewer-static-illustration\" href=\"/r/360-spin-viewer-static-illustration.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"psv-wrap\">\n  <div class=\"psv-stage\">\n    <div class=\"psv-ring\" aria-hidden=\"true\"></div>\n    <div class=\"psv-obj\" aria-hidden=\"true\"></div>\n  </div>\n  <p class=\"psv-hint\"><span class=\"psv-arrow\" aria-hidden=\"true\">&#8635;</span>Drag to rotate</p>\n</div></div>\n        <p class=\"order\">Say: &quot;spin viewer is &lt;n&gt;&quot; \u2014 a slow-turning ring and a drag hint standing in for a 360 product viewer; a static illustration of the affordance, wire the actual frame-swap in yourself.</p>\n      </article>";

export function 360SpinViewerStaticIllustration() {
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
        console.warn("[motion-menu] 360-spin-viewer-static-illustration failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default 360SpinViewerStaticIllustration;
