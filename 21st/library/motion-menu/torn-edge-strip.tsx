// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Torn-edge strip — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">571</span><h3>Torn-edge strip</h3><div class=\"tags\"><i>gallery</i><i>clip-path</i><i>texture</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"torn-edge-strip\" href=\"/r/torn-edge-strip.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gte-row\">\n  <figure class=\"gte-f gte-1\"></figure>\n  <figure class=\"gte-f gte-2\"></figure>\n  <figure class=\"gte-f gte-3\"></figure>\n</div></div>\n        <p class=\"order\">Say: &quot;tear the edges where they overlap&quot; \u2014 a zigzag clip-path on the trailing edge of each frame, like torn perforated sheets fanned out.</p>\n      </article>";

export function TornEdgeStrip() {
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
        console.warn("[motion-menu] torn-edge-strip failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TornEdgeStrip;
