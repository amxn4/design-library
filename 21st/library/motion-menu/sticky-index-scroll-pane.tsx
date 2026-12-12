// @ts-nocheck — generated wrapper; inlined pattern JS is imperative DOM code, not authored TS.
"use client";
// Sticky index scroll pane — Motion Menu
import { useEffect, useRef } from "react";

const MARKUP = "<article class=\"card\" data-tier=\"C\">\n        <header><span class=\"num\">547</span><h3>Sticky index scroll pane</h3><div class=\"tags\"><i>content</i><i>list</i><i>sticky</i></div><a class=\"format-action\" data-format-link data-pattern-slug=\"sticky-index-scroll-pane\" href=\"/r/sticky-index-scroll-pane.json?framework=react\" title=\"Open the React registry output\">React \u2197</a></header>\n        <div class=\"demo\"><div class=\"csi-wrap\">\n  <div class=\"csi-scroll\" tabindex=\"0\" aria-label=\"Grouped list, scrollable\">\n    <div class=\"csi-group\">\n      <p class=\"csi-label\">Included</p>\n      <p class=\"csi-item\">Sourcing and landed-cost pricing</p>\n      <p class=\"csi-item\">Supplier coordination</p>\n      <p class=\"csi-item\">Delivery scheduling</p>\n    </div>\n    <div class=\"csi-group\">\n      <p class=\"csi-label\">Add-on</p>\n      <p class=\"csi-item\">Install and placement</p>\n      <p class=\"csi-item\">Post-install adjustments</p>\n    </div>\n    <div class=\"csi-group\">\n      <p class=\"csi-label\">Not included</p>\n      <p class=\"csi-item\">Structural changes</p>\n    </div>\n  </div>\n</div></div>\n        <p class=\"order\">Say: &quot;pin the group labels as it scrolls&quot; \u2014 position:sticky category headers inside their own scroll pane, the iOS-contacts move. For scope lists long enough to need it.</p>\n      </article>";

export function StickyIndexScrollPane() {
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
        console.warn("[motion-menu] sticky-index-scroll-pane failed to start:", err);
      }
    })();

    return () => {
      disposed = true;
      cleanup.forEach((fn) => { try { fn(); } catch (_) {} });
    };
  }, []);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}

export default StickyIndexScrollPane;
