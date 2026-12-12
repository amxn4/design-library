// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Asymmetric bento — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">565</span><h3>Asymmetric bento</h3><div class=\"tags\"><i>gallery</i><i>grid</i><i>bento</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"asymmetric-bento\" href=\"/r/asymmetric-bento.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"gab-grid\">\n  <figure class=\"gab-c gab-hero\"></figure>\n  <figure class=\"gab-c gab-tall\"></figure>\n  <figure class=\"gab-c gab-wide\"></figure>\n  <figure class=\"gab-c gab-small\"></figure>\n</div></div>\n        <p class=\"order\">Say: &quot;lay it out as an asymmetric bento&quot; \u2014 named grid areas instead of a span, so one tall cell and one wide cell can both break the rhythm at once.</p>\n      </article>";

export function AsymmetricBento() {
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
        console.warn("[motion-menu] asymmetric-bento failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default AsymmetricBento;
