// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Anchor list with progress — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">391</span><h3>Anchor list with progress</h3><div class=\"tags\"><i>nav</i><i>index</i><i>chrome</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"anchor-list-progress\" href=\"/r/anchor-list-progress.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><nav class=\"nap\" aria-label=\"Sections\">\n  <a href=\"#\" class=\"nap-on\"><span class=\"nap-b\"></span>Overview</a>\n  <a href=\"#\"><span class=\"nap-b\"></span>Process</a>\n  <a href=\"#\"><span class=\"nap-b\"></span>Pricing</a>\n  <a href=\"#\"><span class=\"nap-b\"></span>Contact</a>\n</nav></div>\n        <p class=\"order\">Say: &quot;index the page down the side&quot; \u2014 anchors with an active marker. Orientation is what stops long pages feeling long.</p>\n      </article>";

export function AnchorListProgress() {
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
        console.warn("[motion-menu] anchor-list-progress failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AnchorListProgress;
