// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Two-size stacked lockup — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"B\">\n        <header><span class=\"num\">495</span><h3>Two-size stacked lockup</h3><div class=\"tags\"><i>type</i><i>display</i><i>editorial</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"two-size-stacked-lockup\" href=\"/r/two-size-stacked-lockup.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"tsl-wrap\">\n  <span class=\"tsl-big\">Studio</span>\n  <span class=\"tsl-small\">for people who build things</span>\n</div></div>\n        <p class=\"order\">Say: &quot;stack a huge word over a tiny one&quot; \u2014 a display-size word with a mono caption underneath, the ratio doing the hierarchy.</p>\n      </article>";

export function TwoSizeStackedLockup() {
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
        console.warn("[motion-menu] two-size-stacked-lockup failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TwoSizeStackedLockup;
