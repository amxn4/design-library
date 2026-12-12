// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Aurora drift — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">319</span><h3>Aurora drift</h3><div class=\"tags\"><i>background</i><i>gradient</i><i>ambient</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"aurora-drift\" href=\"/r/aurora-drift.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"adr\"><i class=\"adr-a\"></i><i class=\"adr-b\"></i><i class=\"adr-c\"></i></div></div>\n        <p class=\"order\">Say: &quot;aurora behind the hero&quot; \u2014 slow colour fields that never repeat visibly. Costs nothing; no canvas, no GL.</p>\n      </article>";

export function AuroraDrift() {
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
        console.warn("[motion-menu] aurora-drift failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AuroraDrift;
