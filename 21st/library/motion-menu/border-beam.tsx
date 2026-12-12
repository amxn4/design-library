// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Border beam — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">69</span><h3>Border beam</h3><div class=\"tags\"><i>CSS @property</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"border-beam\" href=\"/r/border-beam.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"beam-wrap\"><div class=\"beam-core\">a light orbits this card forever</div></div></div>\n        <p class=\"order\">Say: <b>\"featured card wears 69\"</b> \u2014 a comet circles the border. Marks the one thing you want eyes on.</p>\n      </article>";

export function BorderBeam() {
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
        console.warn("[motion-menu] border-beam failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default BorderBeam;
