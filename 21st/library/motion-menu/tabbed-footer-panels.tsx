// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Tabbed footer panels — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">562</span><h3>Tabbed footer panels</h3><div class=\"tags\"><i>footer</i><i>tabs</i><i>interactive</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"tabbed-footer-panels\" href=\"/r/tabbed-footer-panels.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><footer class=\"ftp-wrap\">\n  <div class=\"ftp-tabs\" role=\"tablist\" aria-label=\"Footer section\">\n    <input class=\"ftp-input\" type=\"radio\" name=\"ftp-t\" id=\"ftp-1\" checked aria-label=\"ftp-1\"><label class=\"ftp-tab\" for=\"ftp-1\">Contact</label>\n    <input class=\"ftp-input\" type=\"radio\" name=\"ftp-t\" id=\"ftp-2\" aria-label=\"ftp-2\"><label class=\"ftp-tab\" for=\"ftp-2\">Sitemap</label>\n    <input class=\"ftp-input\" type=\"radio\" name=\"ftp-t\" id=\"ftp-3\" aria-label=\"ftp-3\"><label class=\"ftp-tab\" for=\"ftp-3\">Legal</label>\n  </div>\n  <div class=\"ftp-panels\">\n    <div class=\"ftp-panel ftp-p1\"><a href=\"#\">hello@example.com</a><p>Based anywhere, working everywhere.</p></div>\n    <div class=\"ftp-panel ftp-p2\"><a href=\"#\">Work</a><a href=\"#\">Studio</a><a href=\"#\">Journal</a></div>\n    <div class=\"ftp-panel ftp-p3\"><a href=\"#\">Terms</a><a href=\"#\">Privacy</a><span>\u00a9 2026</span></div>\n  </div>\n</footer></div>\n        <p class=\"order\">Say: &quot;give the footer its own tabs&quot; \u2014 radio inputs and :has() switch between Contact, Sitemap and Legal without leaving the footer.</p>\n      </article>";

export function TabbedFooterPanels() {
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
        console.warn("[motion-menu] tabbed-footer-panels failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default TabbedFooterPanels;
