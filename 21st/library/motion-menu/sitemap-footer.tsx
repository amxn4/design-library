// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sitemap footer — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">280</span><h3>Sitemap footer</h3><div class=\"tags\"><i>footer</i><i>sitemap</i><i>css</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sitemap-footer\" href=\"/r/sitemap-footer.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><footer class=\"fsc-wrap\">\n  <div class=\"fsc-grid\">\n    <div class=\"fsc-col fsc-brand\">\n      <div class=\"fsc-mark\">Studio</div>\n      <p class=\"fsc-tag\">A line about the work.</p>\n    </div>\n    <div class=\"fsc-col\">\n      <h3 class=\"fsc-h\">Work</h3>\n      <ul class=\"fsc-list\">\n        <li><a href=\"#0\">Projects</a></li>\n        <li><a href=\"#0\">Process</a></li>\n        <li><a href=\"#0\">Journal</a></li>\n      </ul>\n    </div>\n    <div class=\"fsc-col\">\n      <h3 class=\"fsc-h\">Studio</h3>\n      <ul class=\"fsc-list\">\n        <li><a href=\"#0\">About</a></li>\n        <li><a href=\"#0\">Contact</a></li>\n        <li><a href=\"#0\">Careers</a></li>\n      </ul>\n    </div>\n  </div>\n  <div class=\"fsc-bottom\"><span>\u00a9 2026 Studio</span><span>Privacy \u00b7 Terms</span></div>\n</footer></div>\n        <p class=\"order\">Say: &quot;give me a real sitemap footer&quot; \u2014 a brand column plus grouped link lists, for pages with enough to actually list.</p>\n      </article>";

export function SitemapFooter() {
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
        console.warn("[motion-menu] sitemap-footer failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default SitemapFooter;
