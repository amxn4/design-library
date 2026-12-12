// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Stitched rule — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">512</span><h3>Stitched rule</h3><div class=\"tags\"><i>seam</i><i>divider</i><i>texture</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"stitched-rule\" href=\"/r/stitched-rule.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"ssr2\"><span class=\"ssr2-d\"></span><span class=\"ssr2-c\"></span><span class=\"ssr2-d\"></span></div></div>\n        <p class=\"order\">Say: &quot;stitch the seam&quot; \u2014 a dashed rule with a solid centre run. Reads bound rather than cut.</p>\n      </article>";

export function StitchedRule() {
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
        console.warn("[motion-menu] stitched-rule failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StitchedRule;
