// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sign-off rule footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">279</span><h3>Sign-off rule footer</h3><div class=\"tags\"><i>footer</i><i>minimal</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sign-off-rule-footer\" href=\"/r/sign-off-rule-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"fsr\">\n  <div class=\"fsr-rule\"></div>\n  <div class=\"fsr-row\">\n    <span class=\"fsr-mark\">STUDIO</span>\n    <nav class=\"fsr-nav\"><a href=\"#\">Work</a><a href=\"#\">About</a><a href=\"#\">Contact</a></nav>\n  </div>\n  <div class=\"fsr-meta\"><span class=\"fsr-dot\"></span><span>All systems normal</span><span class=\"fsr-year\">\u00a9 2026</span></div>\n</div></div>\n        <p class=\"order\">Say: &quot;close it with the sign-off rule&quot; \u2014 hairline, wordmark, links, a live status dot. The quietest possible ending.</p>\n      </article>";

export function SignOffRuleFooter() {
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
        console.warn("[motion-menu] sign-off-rule-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SignOffRuleFooter;
